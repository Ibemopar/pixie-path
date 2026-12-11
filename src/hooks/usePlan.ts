'use client';
import { useState, useCallback } from 'react';
import type { FamilyProfile, ParkSnapshot, DayPlan } from '@/lib/types';

interface UsePlanResult {
  plan: DayPlan | null;
  generating: boolean;
  error: string | null;
  generatePlan: (profile: FamilyProfile, snapshot: ParkSnapshot) => Promise<void>;
}

export function usePlan(): UsePlanResult {
  const [plan, setPlan] = useState<DayPlan | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generatePlan = useCallback(async (profile: FamilyProfile, snapshot: ParkSnapshot) => {
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile, snapshot }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Failed to generate plan');
      setPlan(json as DayPlan);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
    } finally {
      setGenerating(false);
    }
  }, []);

  return { plan, generating, error, generatePlan };
}
