import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { siteGraph } from '../components/structured-data';
import { SITE_URL } from '../content/site';
import { OG_ALT } from '../lib/page-meta';
import './globals.css';

const title = 'beam. a free Windows 11 bar for music, files, and time.';
const description =
  'A tiny Windows 11 bar above your taskbar: live music controls, a file shelf, a countdown, and the month. Offline, one click away, never in the way.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: '%s · beam.' },
  description,
  icons: { icon: '/mascot.svg' },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'beam.',
    title,
    description,
    images: [{ url: '/og.png', width: 1200, height: 630, alt: OG_ALT }],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/og.png'],
  },
};

export const viewport: Viewport = {
  themeColor: '#f7f7f5',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <a href="#content" className="skip-link">
          Skip to content
        </a>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteGraph).replace(/</g, '\\u003c') }}
        />
        <Analytics />
      </body>
    </html>
  );
}
