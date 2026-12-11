'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { FamilyProfile, ParkSnapshot, RideData, LLEntry, ParsedScreenshot } from '@/lib/types';
import { useLiveData } from '@/hooks/useLiveData';
import { usePlan } from '@/hooks/usePlan';
import { useScreenshotParser, mergeRides, mergeLLEntries } from '@/hooks/useScreenshotParser';
import { ScreenshotGuide } from '@/components/upload/ScreenshotGuide';
import { ScreenshotUpload } from '@/components/upload/ScreenshotUpload';
import { ItineraryView } from '@/components/plan/ItineraryView';

const LS_PROFILE_KEY = 'pixiepath_family_v1';

function buildSnapshot(parkId: string, apiRides: RideData[], llBookings: LLEntry[], parsed: ParsedScreenshot | null): ParkSnapshot {
  const rides = parsed ? mergeRides(apiRides, parsed.rides) : apiRides;
  const bookings = parsed ? mergeLLEntries(llBookings, parsed.llBookings) : llBookings;
  return { parkId, capturedAt: new Date().toISOString(), rides, llBookings: bookings };
}

type Step = 'park' | 'live' | 'screenshots' | 'plan';

export default function PlanPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<FamilyProfile | null>(null);
  const [parkId, setParkId] = useState<'DL' | 'DCA'>('DL');
  const [step, setStep] = useState<Step>('park');
  const [llBookings, setLlBookings] = useState<LLEntry[]>([]);
  const [parsedScreenshot, setParsedScreenshot] = useState<ParsedScreenshot | null>(null);

  const { rides, loading: liveLoading, error: liveError, fetchRides } = useLiveData();
  const { plan, generating, error: planError, generatePlan } = usePlan();
  const { parsing, error: parseError } = useScreenshotParser();

  // Load family profile from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LS_PROFILE_KEY);
      if (saved) {
        const p: FamilyProfile = JSON.parse(saved);
        setProfile({ ...p, parkId });
      }
    } catch {}
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function loadLiveData() {
    await fetchRides(parkId);
    setStep('screenshots');
  }

  function handleParsed(result: ParsedScreenshot) {
    setParsedScreenshot(result);
    // Merge new LL bookings
    const newBookings = mergeLLEntries(llBookings, result.llBookings);
    setLlBookings(newBookings);
  }

  async function handleGenerate() {
    if (!profile) return;
    const snapshot = buildSnapshot(parkId, rides, llBookings, parsedScreenshot);
    const updatedProfile = { ...profile, parkId };
    setProfile(updatedProfile);
    await generatePlan(updatedProfile, snapshot);
    setStep('plan');
  }

  async function handleReOptimize() {
    if (!profile) return;
    const freshRides = await fetchRides(parkId);
    const snapshot = buildSnapshot(parkId, freshRides, llBookings, parsedScreenshot);
    await generatePlan(profile, snapshot);
  }

  // ——— RENDER ———

  if (step === 'plan' && plan) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div
          className="px-6 pt-12 pb-6 text-white"
          style={{ background: 'linear-gradient(135deg, #0A1628 0%, #0D2353 100%)' }}
        >
          <div className="max-w-sm mx-auto flex items-center justify-between">
            <div>
              <p className="text-brand-blue text-sm">{parkId === 'DL' ? 'Disneyland' : 'Disney California Adventure'}</p>
              <h1 className="text-2xl font-bold">Your Day Plan</h1>
            </div>
            <button onClick={() => router.push('/')} className="text-sm text-blue-300 hover:text-white">
              ← Home
            </button>
          </div>
        </div>
        <div className="px-4 py-4 max-w-sm mx-auto">
          <ItineraryView plan={plan} onReOptimize={handleReOptimize} isRegenerating={generating} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div
        className="px-6 pt-12 pb-8 text-white"
        style={{ background: 'linear-gradient(135deg, #0A1628 0%, #0D2353 100%)' }}
      >
        <div className="max-w-sm mx-auto">
          <button onClick={() => router.back()} className="text-sm text-blue-300 hover:text-white mb-4 block">
            ← Back
          </button>
          <h1 className="text-2xl font-bold">Build Your Day Plan</h1>
          <p className="text-brand-blue mt-1 text-sm">Live data + AI optimization</p>
        </div>
      </div>

      <div className="px-4 py-6 max-w-sm mx-auto space-y-6">
        {/* Step 1: Park selector */}
        <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3">
          <h2 className="font-semibold text-gray-900 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-brand-blue text-white text-xs flex items-center justify-center font-bold">1</span>
            Choose your park
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {(['DL', 'DCA'] as const).map((id) => (
              <button
                key={id}
                onClick={() => setParkId(id)}
                className={`py-3 rounded-xl font-medium text-sm transition-colors ${
                  parkId === id ? 'bg-brand-blue text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {id === 'DL' ? '🏰 Disneyland' : '🎡 DCA'}
              </button>
            ))}
          </div>

          <button
            onClick={loadLiveData}
            disabled={liveLoading}
            className="btn-magic w-full py-3 rounded-xl text-white font-semibold text-sm disabled:opacity-40"
          >
            {liveLoading ? '⏳ Loading live waits…' : '⚡ Load Live Wait Times'}
          </button>

          {liveError && <p className="text-sm text-red-500">{liveError}</p>}

          {rides.length > 0 && (
            <p className="text-xs text-green-600 text-center">
              ✓ {rides.filter((r) => r.status === 'operating').length} attractions loaded
            </p>
          )}
        </div>

        {/* Step 2: Screenshots (optional) */}
        {(step === 'screenshots' || step === 'live') && (
          <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3">
            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-brand-blue text-white text-xs flex items-center justify-center font-bold">2</span>
              Add screenshots <span className="text-xs font-normal text-gray-400 ml-1">(optional)</span>
            </h2>
            <p className="text-xs text-gray-500">
              Share screenshots from the Disneyland app to include your booked Lightning Lanes.
            </p>
            <ScreenshotGuide />
            <ScreenshotUpload
              onParsed={handleParsed}
              hasExternalData={rides.length > 0}
              parsing={parsing}
              parseError={parseError}
              onGenerate={handleGenerate}
              isGenerating={generating}
              canGenerate={!!profile}
              parsedResult={parsedScreenshot}
            />
            {!profile && (
              <p className="text-xs text-amber-600 text-center">
                ⚠ No family profile found — <button onClick={() => router.push('/onboarding')} className="underline">set one up</button>
              </p>
            )}
            {planError && <p className="text-sm text-red-500">{planError}</p>}
          </div>
        )}

        {/* Quick generate if already loaded */}
        {step === 'screenshots' && rides.length > 0 && (
          <button
            onClick={handleGenerate}
            disabled={generating || !profile}
            className="btn-magic w-full py-4 rounded-2xl text-white font-bold text-lg disabled:opacity-40 disabled:pointer-events-none"
          >
            {generating ? '✨ Building your plan…' : '✨ Generate My Day Plan'}
          </button>
        )}
      </div>
    </div>
  );
}
