'use client';
import { useState, useEffect, useRef } from 'react';
import type { DayPlan } from '@/lib/types';
import { PlanStepCard } from './PlanStepCard';

interface Props {
  plan: DayPlan;
  onReOptimize: () => void;
  isRegenerating: boolean;
}

function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function nowHHMM(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function findActiveIndex(steps: DayPlan['steps']): number {
  const now = timeToMinutes(nowHHMM());
  for (let i = steps.length - 1; i >= 0; i--) {
    if (timeToMinutes(steps[i].startTime) <= now) return i;
  }
  return 0;
}

function findNextLL(steps: DayPlan['steps'], doneSet: Set<string>): string | null {
  const now = timeToMinutes(nowHHMM());
  for (const step of steps) {
    if (!doneSet.has(step.id) && step.llWindowOpensAt) {
      const llTime = timeToMinutes(step.llWindowOpensAt);
      if (llTime > now) return step.llWindowOpensAt;
    }
  }
  return null;
}

export function ItineraryView({ plan, onReOptimize, isRegenerating }: Props) {
  const [doneIds, setDoneIds] = useState<Set<string>>(new Set());
  const [activeIdx, setActiveIdx] = useState(() => findActiveIndex(plan.steps));
  const activeRef = useRef<HTMLDivElement>(null);

  // Update active step every 60 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIdx(findActiveIndex(plan.steps));
    }, 60_000);
    return () => clearInterval(interval);
  }, [plan.steps]);

  // Auto-scroll to active step on mount
  useEffect(() => {
    setTimeout(() => {
      activeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 400);
  }, []);

  const donePct = plan.steps.length ? Math.round((doneIds.size / plan.steps.length) * 100) : 0;
  const nextLL = findNextLL(plan.steps, doneIds);

  return (
    <div className="space-y-4 pb-24">
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{doneIds.size} of {plan.steps.length} done</p>
          <div className="w-32 h-1.5 bg-gray-200 rounded-full mt-1 overflow-hidden">
            <div
              className="h-full bg-brand-blue rounded-full transition-all duration-500"
              style={{ width: `${donePct}%` }}
            />
          </div>
        </div>
        <button
          onClick={onReOptimize}
          disabled={isRegenerating}
          className="text-sm text-brand-blue font-medium hover:underline disabled:opacity-40"
        >
          {isRegenerating ? 'Re-optimizing…' : '↻ Re-optimize'}
        </button>
      </div>

      {/* Next LL banner */}
      {nextLL && (
        <div className="bg-brand-purple/10 border border-brand-purple/20 rounded-xl px-4 py-3 flex items-center gap-2">
          <span className="text-brand-purple ll-timer-active">⚡</span>
          <span className="text-sm text-brand-purple font-medium">
            Next Lightning Lane booking opens at {nextLL}
          </span>
        </div>
      )}

      {/* Steps */}
      <div className="space-y-3">
        {plan.steps.map((step, idx) => (
          <div key={step.id} ref={idx === activeIdx ? activeRef : undefined}>
            <PlanStepCard
              step={step}
              isActive={idx === activeIdx && !doneIds.has(step.id)}
              isDone={doneIds.has(step.id)}
              onMarkDone={() => {
                setDoneIds((prev) => new Set(Array.from(prev).concat(step.id)));
                // Advance active to next undone step
                const next = plan.steps.findIndex((s, i) => i > idx && !doneIds.has(s.id));
                if (next >= 0) setActiveIdx(next);
              }}
            />
          </div>
        ))}
      </div>

      {/* Pixie Tips */}
      {plan.tips.length > 0 && (
        <div className="bg-brand-gold/10 border border-brand-gold/30 rounded-2xl p-4 space-y-2">
          <h3 className="font-semibold text-brand-gold flex items-center gap-2">
            <span>✨</span> Pixie Tips
          </h3>
          <ul className="space-y-1">
            {plan.tips.map((tip, i) => (
              <li key={i} className="text-sm text-gray-700 flex gap-2">
                <span className="text-brand-gold flex-shrink-0">•</span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Re-optimize at bottom */}
      <button
        onClick={onReOptimize}
        disabled={isRegenerating}
        className="btn-magic w-full py-4 rounded-2xl text-white font-bold disabled:opacity-40 disabled:pointer-events-none"
      >
        {isRegenerating ? '✨ Re-optimizing…' : '↻ Re-optimize with current waits'}
      </button>
    </div>
  );
}
