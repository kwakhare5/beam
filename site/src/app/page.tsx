import type { Metadata } from 'next';
import { ScrollFloatingPill } from '../components/floating-pill';
import { DownloadSection } from '../components/sections/DownloadSection';
import { FaqSection } from '../components/sections/FaqSection';
import { FeaturesSection } from '../components/sections/FeaturesSection';
import { HeroSection } from '../components/sections/HeroSection';
import { HowItWorksStrip } from '../components/sections/HowItWorksStrip';
import { PrivacySection } from '../components/sections/PrivacySection';
import { WorksWithStrip } from '../components/sections/WorksWithStrip';
import { SiteFooter, SiteHeader } from '../components/site-chrome';
import { FAQ_ITEMS, SITE_DESCRIPTION, SITE_TITLE } from '../content/site';

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: { canonical: '/' },
};

const FAQ_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ_ITEMS.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.a,
    },
  })),
};

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-site-canvas text-site-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
      />
      <SiteHeader home />

      <main id="content" className="flex-1">
        <HeroSection />
        <WorksWithStrip />
        <HowItWorksStrip />
        <FeaturesSection />
        <PrivacySection />
        <FaqSection />
        <DownloadSection />
      </main>

      <ScrollFloatingPill />
      <SiteFooter />
    </div>
  );
}
