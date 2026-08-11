import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import {
  APP_VERSION,
  DOWNLOAD_URL,
  FEATURE_WALKTHROUGHS,
  REPO_URL,
  SITE_DESCRIPTION,
  SITE_TITLE,
  SITE_URL,
} from '../content/site';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: 'Beam',
  title: { default: SITE_TITLE, template: '%s · beam' },
  description: SITE_DESCRIPTION,
  keywords: [
    'Beam',
    'Beam for Windows 11',
    'Windows 11 utility bar',
    'Alt+Space launcher',
    'Windows 11 clipboard history',
    'Google Calendar Windows bar',
    'Spotify mini player Windows',
    'Windows file shelf',
  ],
  alternates: { canonical: '/' },
  icons: { icon: '/beam-mark-b.svg' },
  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'beam',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Beam for Windows 11' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ['/og-image.png'],
  },
};

const SOFTWARE_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Beam',
  operatingSystem: 'Windows 11',
  applicationCategory: 'UtilitiesApplication',
  softwareVersion: APP_VERSION,
  description: SITE_DESCRIPTION,
  url: SITE_URL,
  downloadUrl: DOWNLOAD_URL,
  codeRepository: REPO_URL,
  featureList: FEATURE_WALKTHROUGHS.map((f) => `${f.title}: ${f.summary}`),
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
};

export const viewport: Viewport = {
  themeColor: '#ffffff',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${inter.variable}`}>
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SOFTWARE_JSON_LD) }}
        />
        <a href="#content" className="skip-link">
          Skip to content
        </a>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
