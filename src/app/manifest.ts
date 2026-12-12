import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'PixiePath',
    short_name: 'PixiePath',
    description: 'AI-powered Disneyland day planner',
    start_url: '/',
    display: 'standalone',
    background_color: '#0A1628',
    theme_color: '#006EE6',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    share_target: {
      action: '/api/share-target',
      method: 'POST',
      enctype: 'multipart/form-data',
      params: { files: [{ name: 'screenshots', accept: ['image/*'] }] },
    },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any;
}
