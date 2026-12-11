'use client';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center px-6 text-white"
      style={{
        background: 'linear-gradient(135deg, #0A1628 0%, #0D2353 50%, #1a1065 100%)',
        backgroundSize: '200% 200%',
        animation: 'hero-gradient 8s ease infinite',
      }}
    >
      <div className="max-w-sm w-full text-center space-y-8">
        {/* Logo mark */}
        <div className="space-y-2">
          <div className="text-6xl">✨</div>
          <h1 className="text-4xl font-bold tracking-tight">PixiePath</h1>
          <p className="text-brand-blue text-lg font-medium">Your Personalized Disneyland Day</p>
        </div>

        {/* Value props */}
        <div className="space-y-3 text-left">
          {[
            { icon: '⚡', text: 'Live wait times from every attraction' },
            { icon: '🎯', text: 'AI plan built around YOUR family' },
            { icon: '📸', text: 'Import your booked Lightning Lanes' },
          ].map(({ icon, text }) => (
            <div key={text} className="flex items-center gap-3 text-gray-300">
              <span className="text-2xl">{icon}</span>
              <span className="text-sm">{text}</span>
            </div>
          ))}
        </div>

        {/* CTA */}
        <button
          onClick={() => router.push('/onboarding')}
          className="btn-magic w-full py-4 rounded-2xl text-white font-bold text-lg shadow-lg"
        >
          Build My Day Plan
        </button>

        <p className="text-xs text-gray-500">
          Free · No sign-up required · Works best on mobile
        </p>
      </div>
    </main>
  );
}
