'use client';
import { useState, useCallback } from 'react';
import type { RideData } from '@/lib/types';

interface UseLiveDataResult {
  rides: RideData[];
  loading: boolean;
  error: string | null;
  fetchRides: (parkId: string) => Promise<RideData[]>;
}

export function useLiveData(): UseLiveDataResult {
  const [rides, setRides] = useState<RideData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRides = useCallback(async (parkId: string): Promise<RideData[]> => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/park-data?park=${parkId}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? 'Failed to fetch park data');
      setRides(json.rides);
      return json.rides as RideData[];
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  return { rides, loading, error, fetchRides };
}
