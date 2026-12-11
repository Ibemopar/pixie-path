import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import type { FamilyProfile, ParkSnapshot, DayPlan } from '@/lib/types';

const client = new Anthropic();

const SYSTEM = `You are a Disneyland expert who builds minute-by-minute day plans.
Return ONLY valid JSON — no prose, no markdown code fences.
Schema:
{
  "steps": [{
    "id": string,
    "type": "ride"|"lightning_lane"|"walk"|"break"|"food"|"show",
    "attractionName": string,
    "startTime": "HH:MM",
    "durationMinutes": number,
    "waitMinutes": number (optional),
    "priority": "must_do"|"high"|"medium"|"low",
    "llWindowOpensAt": "HH:MM" (optional),
    "notes": string (optional)
  }],
  "tips": [string]
}
Rules:
- Respect height requirements (heightInches in member profiles)
- Prioritize must_do attractions early when waits are shortest
- Use Lightning Lane strategically — book the next one right after using the current one
- Include meal breaks, restroom breaks, and walking time
- Build the plan for the WHOLE family — if one member can't ride, suggest alternatives
- 5–8 tips specific to this family and day`;

export async function POST(req: NextRequest) {
  const { profile, snapshot } = (await req.json()) as {
    profile: FamilyProfile;
    snapshot: ParkSnapshot;
  };

  const prompt = `
Family profile:
${JSON.stringify(profile, null, 2)}

Live park snapshot (${new Date().toLocaleTimeString()}):
Rides with wait times:
${snapshot.rides
  .filter((r) => r.status === 'operating')
  .map((r) => `  ${r.name}: ${r.waitMinutes ?? 'unknown'}min wait${r.hasLightningLane ? ' [LL available]' : ''}`)
  .join('\n')}

Already booked Lightning Lanes:
${
  snapshot.llBookings.length
    ? snapshot.llBookings.map((ll) => `  ${ll.rideName}: ${ll.windowStart}–${ll.windowEnd}`).join('\n')
    : '  None'
}

Build the optimal day plan. Return JSON only.`;

  try {
    const msg = await client.messages.create({
      model: 'claude-sonnet-5',
      max_tokens: 4096,
      system: SYSTEM,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = msg.content.find((b) => b.type === 'text')?.text ?? '{}';
    const clean = text.replace(/```json\n?|```/g, '').trim();
    const plan: Omit<DayPlan, 'generatedAt' | 'parkId'> = JSON.parse(clean);

    return NextResponse.json({
      ...plan,
      generatedAt: new Date().toISOString(),
      parkId: profile.parkId,
    } as DayPlan);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
