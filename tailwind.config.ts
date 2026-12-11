import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'brand-blue':        '#006EE6',
        'brand-blue-dark':   '#004AAD',
        'brand-purple':      '#7C3AED',
        'brand-purple-light':'#F3F0FF',
        'brand-gold':        '#F5A623',
        'brand-navy':        '#0A1628',
        'brand-navy-mid':    '#0D2353',
      },
    },
  },
  plugins: [],
};

export default config;
