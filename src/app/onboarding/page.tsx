import { FamilyProfileForm } from '@/components/onboarding/FamilyProfileForm';

export default function OnboardingPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div
        className="px-6 pt-12 pb-8 text-white"
        style={{ background: 'linear-gradient(135deg, #0A1628 0%, #0D2353 100%)' }}
      >
        <div className="max-w-sm mx-auto">
          <div className="text-3xl mb-2">✨</div>
          <h1 className="text-2xl font-bold">Tell us about your family</h1>
          <p className="text-brand-blue mt-1 text-sm">We&apos;ll build a plan that works for everyone</p>
        </div>
      </div>

      {/* Form */}
      <div className="px-4 py-6 max-w-sm mx-auto">
        <FamilyProfileForm />
      </div>
    </div>
  );
}
