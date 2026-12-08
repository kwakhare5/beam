import type { Metadata } from 'next';
import { SITE_URL } from '../content/site';

export const SITE = SITE_URL;
export const OG_ALT = 'beam. music, files, time, all using Alt + Space.';

export function pageMetadata(title: string, description: string, path: string): Metadata {
  const full = `${title} · beam.`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      url: `${SITE}${path}`,
      siteName: 'beam.',
      title: full,
      description,
      images: [{ url: '/og.png', width: 1200, height: 630, alt: OG_ALT }]
    },
    twitter: {
      card: 'summary_large_image',
      title: full,
      description,
      images: ['/og.png']
    }
  };
}
