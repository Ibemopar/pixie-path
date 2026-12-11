'use client';
import type { FamilyMember } from '@/lib/types';

interface Props {
  member: FamilyMember;
  onChange: (updated: FamilyMember) => void;
  onRemove: () => void;
}

const THRILL_LABELS: Record<number, string> = {
  1: '😌 Easy only',
  2: '😊 Mild adventures',
  3: '😄 Some thrills',
  4: '😤 Bring it on',
  5: '🤘 Max thrills',
};

const POPULAR_RIDES = [
  'Space Mountain', 'Matterhorn', 'Indiana Jones', 'Pirates of the Caribbean',
  'Haunted Mansion', 'Big Thunder Mountain', 'Star Wars: Rise of the Resistance',
  'Radiator Springs Racers', 'Guardians of the Galaxy',
];

export function FamilyMemberCard({ member, onChange, onRemove }: Props) {
  const heightFt = Math.floor(member.heightInches / 12);
  const heightIn = member.heightInches % 12;

  function field<K extends keyof FamilyMember>(key: K, value: FamilyMember[K]) {
    onChange({ ...member, [key]: value });
  }

  function toggleMustDo(ride: string) {
    const current = member.mustDos;
    field('mustDos', current.includes(ride) ? current.filter((r) => r !== ride) : [...current, ride]);
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{member.age < 13 ? '👦' : member.age < 18 ? '🧑' : '👤'}</span>
          <input
            value={member.name}
            onChange={(e) => field('name', e.target.value)}
            placeholder="Name"
            className="font-semibold text-gray-900 bg-transparent border-b border-gray-300 focus:outline-none focus:border-brand-blue px-1"
          />
        </div>
        <button onClick={onRemove} className="text-gray-400 hover:text-red-500 text-sm">Remove</button>
      </div>

      {/* Age + Height */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-gray-500 block mb-1">Age</label>
          <input
            type="number" min={1} max={99}
            value={member.age}
            onChange={(e) => field('age', parseInt(e.target.value) || 0)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-blue"
          />
        </div>
        <div>
          <label className="text-xs text-gray-500 block mb-1">Height ({heightFt}′ {heightIn}″)</label>
          <input
            type="range" min={36} max={80} step={1}
            value={member.heightInches}
            onChange={(e) => field('heightInches', parseInt(e.target.value))}
            className="w-full accent-brand-blue"
          />
        </div>
      </div>

      {/* Thrill level */}
      <div>
        <label className="text-xs text-gray-500 block mb-2">Thrill Level</label>
        <div className="flex gap-1">
          {([1, 2, 3, 4, 5] as const).map((level) => (
            <button
              key={level}
              onClick={() => field('thrillLevel', level)}
              className={`flex-1 py-2 rounded-lg text-xs font-medium transition-colors ${
                member.thrillLevel === level
                  ? 'bg-brand-blue text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-1 text-center">{THRILL_LABELS[member.thrillLevel]}</p>
      </div>

      {/* Lightning Lane */}
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={member.hasLightningLane}
          onChange={(e) => field('hasLightningLane', e.target.checked)}
          className="accent-brand-purple w-4 h-4"
        />
        <span className="text-sm text-gray-700">⚡ Has Lightning Lane Multi Pass</span>
      </label>

      {/* Must-dos */}
      <div>
        <label className="text-xs text-gray-500 block mb-2">Must-Do Rides (tap to select)</label>
        <div className="flex flex-wrap gap-1">
          {POPULAR_RIDES.map((ride) => (
            <button
              key={ride}
              onClick={() => toggleMustDo(ride)}
              className={`px-2 py-1 rounded-full text-xs transition-colors ${
                member.mustDos.includes(ride)
                  ? 'bg-brand-purple text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {ride}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
