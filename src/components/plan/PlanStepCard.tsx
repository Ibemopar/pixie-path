'use client';
import type { PlanStep } from '@/lib/types';

interface Props {
  step: PlanStep;
  isActive: boolean;
  isDone: boolean;
  onMarkDone: () => void;
}

const STEP_ICONS: Record<PlanStep['type'], string> = {
  ride:          '🎢',
  lightning_lane: '⚡',
  walk:          '🚶',
  break:         '☕',
  food:          '🍔',
  show:          '🎭',
};

const PRIORITY_BADGE: Record<PlanStep['priority'], { label: string; cls: string }> = {
  must_do: { label: 'Must Do', cls: 'bg-brand-purple text-white' },
  high:    { label: 'High', cls: 'bg-brand-blue text-white' },
  medium:  { label: 'Medium', cls: 'bg-gray-200 text-gray-700' },
  low:     { label: 'Low', cls: 'bg-gray-100 text-gray-500' },
};

export function PlanStepCard({ step, isActive, isDone, onMarkDone }: Props) {
  const badge = PRIORITY_BADGE[step.priority];
  const icon = STEP_ICONS[step.type];

  return (
    <div
      className={`rounded-2xl p-4 transition-all duration-300 ${
        isActive
          ? 'shadow-lg shadow-brand-blue/20 scale-[1.01]'
          : isDone
          ? 'opacity-50'
          : 'bg-white border border-gray-100'
      }`}
      style={
        isActive
          ? { background: 'linear-gradient(135deg, #0D2353 0%, #004AAD 100%)', color: 'white' }
          : undefined
      }
    >
      <div className="flex items-start gap-3">
        {/* Icon + done indicator */}
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0 ${
            isDone ? 'bg-green-100' : isActive ? 'bg-white/20' : 'bg-gray-100'
          }`}
        >
          {isDone ? '✓' : icon}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${badge.cls}`}>
              {badge.label}
            </span>
            <span className={`text-xs ${isActive ? 'text-blue-200' : 'text-gray-400'}`}>
              {step.startTime} · {step.durationMinutes}min
            </span>
          </div>

          <p className={`font-semibold mt-1 ${isActive ? 'text-white' : 'text-gray-900'}`}>
            {step.attractionName}
          </p>

          <div className="flex items-center gap-3 mt-1 flex-wrap">
            {step.waitMinutes !== undefined && (
              <span className={`text-sm ${isActive ? 'text-blue-200' : 'text-gray-500'}`}>
                {step.waitMinutes}min wait
              </span>
            )}
            {step.llWindowOpensAt && (
              <span className={`text-sm flex items-center gap-1 ${isActive ? 'text-yellow-300' : 'text-brand-gold'}`}>
                <span className="ll-timer-active">⚡</span>
                LL opens {step.llWindowOpensAt}
              </span>
            )}
          </div>

          {step.notes && (
            <p className={`text-xs mt-1 ${isActive ? 'text-blue-200' : 'text-gray-400'}`}>
              {step.notes}
            </p>
          )}
        </div>
      </div>

      {/* Mark done button on active step */}
      {isActive && !isDone && (
        <button
          onClick={onMarkDone}
          className="mt-3 w-full py-2 bg-white/20 hover:bg-white/30 rounded-xl text-white text-sm font-medium transition-colors"
        >
          Mark done ✓
        </button>
      )}
    </div>
  );
}
