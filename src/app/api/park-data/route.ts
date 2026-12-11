import { NextRequest, NextResponse } from 'next/server';
import type { RideData } from '@/lib/types';

const PARK_IDS: Record<string, string> = {
  DL:  'bfc89fd6-314d-44b4-b89e-df1a89cf991e',
  DCA: '832fcd51-ea19-4e77-85c7-75d5843b127d',
};

// 5-minute in-memory cache
const cache = new Map<string, { data: RideData[]; ts: number }>();
const CACHE_MS = 5 * 60 * 1000;

async function fetchParkLive(entityId: string): Promise<RideData[]> {
  const url = `https://api.themeparks.wiki/v1/entity/${entityId}/live`;
  const res = await fetch(url, { headers: { 'User-Agent': 'PixiePath/1.0' }, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`ThemeParks API ${res.status}`);
  const json = await res.json();

  const rides: RideData[] = [];
  for (const e of json.liveData ?? []) {
    if (e.entityType !== 'ATTRACTION') continue;
    const wait = e.queue?.STANDBY?.waitTime ?? null;
    const ll = e.queue?.RETURN_TIME ?? e.queue?.PAID_RETURN_TIME;
    rides.push({
      id:               e.id,
      name:             e.name,
      waitMinutes:      typeof wait === 'number' ? wait : null,
      status:           (e.status ?? 'closed').toLowerCase() as RideData['status'],
      hasLightningLane: !!ll,
      llPrice:          ll?.price ?? undefined,
      llNextAvailable:  ll?.returnStart ?? undefined,
      source:           'api',
    });
  }
  return rides;
}

export async function GET(req: NextRequest) {
  const park = req.nextUrl.searchParams.get('park') ?? 'DL';
  const entityId = PARK_IDS[park];
  if (!entityId) return NextResponse.json({ error: 'Unknown park' }, { status: 400 });

  const cached = cache.get(park);
  if (cached && Date.now() - cached.ts < CACHE_MS) {
    return NextResponse.json({ rides: cached.data, cached: true });
  }

  try {
    const rides = await fetchParkLive(entityId);
    cache.set(park, { data: rides, ts: Date.now() });
    return NextResponse.json({ rides, cached: false });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
