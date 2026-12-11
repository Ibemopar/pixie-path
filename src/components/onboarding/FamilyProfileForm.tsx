'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { FamilyProfile, FamilyMember } from '@/lib/types';
import { FamilyMemberCard } from './FamilyMemberCard';

const LS_KEY = 'pixiepath_family_v1';

function newMember(): FamilyMember {
  return {
    id: Math.random().toString(36).slice(2),
    name: '',
    age: 10,
    heightInches: 48,
    thrillLevel: 3,
    hasLightningLane: false,
    mustDos: [],
  };
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function FamilyProfileForm() {
  const router = useRouter();
  const [members, setMembers] = useState<FamilyMember[]>([newMember()]);
  const [visitDate, setVisitDate] = useState(todayISO());
  const [arrivalTime, setArrivalTime] = useState('09:00');
  const [departureTime, setDepartureTime] = useState('21:00');

  // Load saved profile
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LS_KEY);
      if (saved) {
        const p: FamilyProfile = JSON.parse(saved);
        setMembers(p.members);
        setVisitDate(p.visitDate);
        setArrivalTime(p.arrivalTime);
        setDepartureTime(p.departureTime);
      }
    } catch {}
  }, []);

  function saveAndContinue() {
    const profile: FamilyProfile = {
      members,
      visitDate,
      arrivalTime,
      departureTime,
      parkId: 'DL', // chosen on plan page
    };
    try { localStorage.setItem(LS_KEY, JSON.stringify(profile)); } catch {}
    router.push('/plan');
  }

  function addMember() { setMembers((m) => [...m, newMember()]); }

  function updateMember(id: string, updated: FamilyMember) {
    setMembers((m) => m.map((mem) => (mem.id === id ? updated : mem)));
  }

  function removeMember(id: string) {
    setMembers((m) => m.filter((mem) => mem.id !== id));
  }

  const canContinue = members.length > 0 && members.every((m) => m.name.trim());

  return (
    <div className="space-y-6 pb-24">
      {/* Date and time */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3">
        <h2 className="font-semibold text-gray-900">Visit Details</h2>
        <div>
          <label className="text-xs text-gray-500 block mb-1">Visit Date</label>
          <input
            type="date"
            value={visitDate}
            min={todayISO()}
            onChange={(e) => setVisitDate(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-blue"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-500 block mb-1">Arrival</label>
            <input
              type="time"
              value={arrivalTime}
              onChange={(e) => setArrivalTime(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-blue"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Departure</label>
            <input
              type="time"
              value={departureTime}
              onChange={(e) => setDepartureTime(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-blue"
            />
          </div>
        </div>
      </div>

      {/* Members */}
      <div className="space-y-4">
        <h2 className="font-semibold text-gray-900">Who&apos;s Coming?</h2>
        {members.map((m) => (
          <FamilyMemberCard
            key={m.id}
            member={m}
            onChange={(u) => updateMember(m.id, u)}
            onRemove={() => removeMember(m.id)}
          />
        ))}
        <button
          onClick={addMember}
          className="w-full py-3 border-2 border-dashed border-gray-300 rounded-2xl text-gray-500 hover:border-brand-blue hover:text-brand-blue transition-colors text-sm font-medium"
        >
          + Add family member
        </button>
      </div>

      {/* CTA */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/90 backdrop-blur-sm border-t border-gray-100">
        <button
          onClick={saveAndContinue}
          disabled={!canContinue}
          className="btn-magic w-full py-4 rounded-2xl text-white font-bold text-lg disabled:opacity-40 disabled:pointer-events-none"
        >
          Continue to Park →
        </button>
        {!canContinue && (
          <p className="text-xs text-gray-400 text-center mt-2">Give everyone a name to continue</p>
        )}
      </div>
    </div>
  );
}
