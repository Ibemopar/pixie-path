'use client';
import { useState, useCallback } from 'react';
import type { RideData, LLEntry, ParsedScreenshot } from '@/lib/types';

interface UseScreenshotParserResult {
  parsing: boolean;
  error: string | null;
  parseFiles: (files: File[]) => Promise<ParsedScreenshot | null>;
}

export function mergeRides(apiRides: RideData[], screenshotRides: ParsedScreenshot['rides']): RideData[] {
  const merged = [...apiRides];
  for (const sr of screenshotRides) {
    const idx = merged.findIndex(
      (r) => r.name.toLowerCase().includes(sr.name.toLowerCase()) ||
             sr.name.toLowerCase().includes(r.name.toLowerCase())
    );
    if (idx >= 0) {
      // Screenshot data takes priority for wait times (more up-to-date)
      merged[idx] = {
        ...merged[idx],
        waitMinutes: sr.waitMinutes,
        status: sr.status as RideData['status'],
        source: 'screenshot',
      };
    } else {
      merged.push({
        id: `screenshot-${sr.name}`,
        name: sr.name,
        waitMinutes: sr.waitMinutes,
        status: sr.status as RideData['status'],
        hasLightningLane: false,
        source: 'screenshot',
      });
    }
  }
  return merged;
}

export function mergeLLEntries(existing: LLEntry[], parsed: ParsedScreenshot['llBookings']): LLEntry[] {
  const result = [...existing];
  for (const ll of parsed) {
    const already = result.find(
      (e) => e.rideName.toLowerCase() === ll.rideName.toLowerCase() &&
             e.windowStart === ll.windowStart
    );
    if (!already) {
      result.push({
        rideId: `screenshot-${ll.rideName}`,
        rideName: ll.rideName,
        windowStart: ll.windowStart,
        windowEnd: ll.windowEnd,
        memberId: ll.memberId ?? 'unknown',
        source: 'screenshot',
      });
    }
  }
  return result;
}

export function useScreenshotParser(): UseScreenshotParserResult {
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parseFiles = useCallback(async (files: File[]): Promise<ParsedScreenshot | null> => {
    setParsing(true);
    setError(null);
    try {
      const form = new FormData();
      files.forEach((f) => form.append('screenshots', f));
      const res = await fetch('/api/parse-screenshot', { method: 'POST', body: form });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Parse failed');
      return json as ParsedScreenshot;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
      return null;
    } finally {
      setParsing(false);
    }
  }, []);

  return { parsing, error, parseFiles };
}
