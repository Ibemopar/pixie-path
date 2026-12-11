import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import type { ParsedScreenshot } from '@/lib/types';

const client = new Anthropic();

const SYSTEM = `You are a Disneyland app screenshot parser. Extract wait times and Lightning Lane bookings.
Return JSON only — no prose, no markdown. Schema:
{
  "rides": [{"name": string, "waitMinutes": number|null, "status": "operating"|"down"|"closed"}],
  "llBookings": [{"rideName": string, "windowStart": "HH:MM", "windowEnd": "HH:MM"}]
}
If you see a wait time, include it. If a ride is closed/down, set waitMinutes to null.
For LL bookings, extract the return window times exactly as shown.`;

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const files = form.getAll('screenshots') as File[];

  if (!files.length) {
    return NextResponse.json({ error: 'No screenshots provided' }, { status: 400 });
  }

  const imageContents: Anthropic.ImageBlockParam[] = await Promise.all(
    files.map(async (file) => {
      const buf = await file.arrayBuffer();
      const b64 = Buffer.from(buf).toString('base64');
      const mt = (file.type || 'image/jpeg') as Anthropic.Base64ImageSource['media_type'];
      return {
        type: 'image' as const,
        source: { type: 'base64' as const, media_type: mt, data: b64 },
      };
    })
  );

  try {
    const msg = await client.messages.create({
      model: 'claude-sonnet-5',
      max_tokens: 1024,
      system: SYSTEM,
      messages: [
        {
          role: 'user',
          content: [
            ...imageContents,
            { type: 'text', text: 'Parse these Disneyland app screenshots and return JSON.' },
          ],
        },
      ],
    });

    const text = msg.content.find((b) => b.type === 'text')?.text ?? '{}';
    const clean = text.replace(/```json\n?|```/g, '').trim();
    const parsed: ParsedScreenshot = JSON.parse(clean);
    return NextResponse.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
