'use client';
import { useState } from 'react';

const STEPS = [
  { icon: '📱', text: 'Open the official Disneyland app on your phone' },
  { icon: '🎢', text: 'Go to "Attraction Wait Times" or your park map' },
  { icon: '📸', text: 'Screenshot the wait times screen' },
  { icon: '⚡', text: 'Go to "My Plans" → "Lightning Lane" to see your bookings' },
  { icon: '📸', text: 'Screenshot your booked Lightning Lanes' },
];

export function ScreenshotGuide() {
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full px-4 py-3 flex items-center justify-between text-left"
      >
        <span className="text-sm font-medium text-brand-blue">📸 How to get screenshots from the Disneyland app</span>
        <span className="text-brand-blue">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-3">
          {STEPS.map((step, i) => (
            <div key={i} className="flex items-start gap-3">
              <span className="text-xl flex-shrink-0">{step.icon}</span>
              <div>
                <span className="text-xs font-semibold text-gray-500">Step {i + 1} </span>
                <span className="text-sm text-gray-700">{step.text}</span>
              </div>
            </div>
          ))}
          <p className="text-xs text-gray-500 border-t border-blue-200 pt-3">
            Tip: You can also share screenshots directly from your camera roll using the
            iOS/Android share sheet → PixiePath.
          </p>
        </div>
      )}
    </div>
  );
}
