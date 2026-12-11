import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'PixiePath — Your Personalized Disneyland Day',
  description: 'AI-powered Disneyland day planner with live wait times and Lightning Lane optimization',
  manifest: '/manifest.webmanifest',
  themeColor: '#006EE6',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'PixiePath' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
