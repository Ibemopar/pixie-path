'use client';
import { useRef, useState, useCallback } from 'react';
import type { ParsedScreenshot } from '@/lib/types';

interface Props {
  onParsed: (result: ParsedScreenshot) => void;
  hasExternalData: boolean;
  parsing: boolean;
  parseError: string | null;
  onGenerate: () => void;
  isGenerating: boolean;
  canGenerate: boolean;
  parsedResult: ParsedScreenshot | null;
}

export function ScreenshotUpload({
  onParsed,
  hasExternalData,
  parsing,
  parseError,
  onGenerate,
  isGenerating,
  canGenerate,
  parsedResult,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (!files?.length) return;
      const arr = Array.from(files).filter((f) => f.type.startsWith('image/'));
      if (!arr.length) return;

      const form = new FormData();
      arr.forEach((f) => form.append('screenshots', f));
      const res = await fetch('/api/parse-screenshot', { method: 'POST', body: form });
      const json = await res.json();
      if (res.ok) onParsed(json as ParsedScreenshot);
    },
    [onParsed]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const uploadType = hasExternalData ? 'attractions' : 'wait times & LL';

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-colors ${
          dragging
            ? 'border-brand-blue bg-blue-50'
            : 'border-gray-300 hover:border-brand-blue hover:bg-gray-50'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />

        {parsing ? (
          <div className="space-y-2">
            <div className="text-3xl animate-spin inline-block">✨</div>
            <p className="text-sm text-brand-blue font-medium">Parsing your screenshots…</p>
          </div>
        ) : parsedResult ? (
          <div className="space-y-1">
            <div className="text-3xl">✅</div>
            <p className="text-sm font-semibold text-gray-900">Screenshots parsed!</p>
            <p className="text-xs text-gray-500">
              {parsedResult.rides.length} rides · {parsedResult.llBookings.length} LL bookings
            </p>
            <p className="text-xs text-brand-blue mt-2">Tap to add more screenshots</p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="text-4xl">📸</div>
            <p className="text-sm font-medium text-gray-700">
              Upload your {uploadType} screenshots
            </p>
            <p className="text-xs text-gray-400">Tap to choose · drag & drop · or share from Disneyland app</p>
          </div>
        )}
      </div>

      {parseError && (
        <p className="text-sm text-red-500 text-center">{parseError}</p>
      )}

      {/* Generate button */}
      <button
        onClick={onGenerate}
        disabled={!canGenerate || isGenerating}
        className="btn-magic w-full py-4 rounded-2xl text-white font-bold text-lg disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center gap-2"
      >
        {isGenerating ? (
          <>
            <span className="animate-spin">✨</span>
            Building your day plan…
          </>
        ) : (
          '✨ Generate My Day Plan'
        )}
      </button>
    </div>
  );
}
