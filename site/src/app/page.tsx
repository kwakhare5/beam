import React from 'react';
import type { Metadata } from 'next';
import { ScrollFloatingPill } from '../components/floating-pill';
import { DownloadSection } from '../components/sections/DownloadSection';
import { FaqSection } from '../components/sections/FaqSection';
import { FeaturesSection } from '../components/sections/FeaturesSection';
import { HeroSection } from '../components/sections/HeroSection';
import { PrivacySection } from '../components/sections/PrivacySection';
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

function RailCrosshairs() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-[5px] -top-[7px] hidden select-none text-[11px] font-medium leading-none text-bevel xl:block"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-[5px] -top-[7px] hidden select-none text-[11px] font-medium leading-none text-bevel xl:block"
      >
        +
      </span>
    </>
  );
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
      />
      <SiteHeader home />

      <main id="content" className="flex-1">
        <div className="relative mx-auto w-full max-w-6xl border-x border-hairline">
          <HeroSection />
        </div>

        <div className="relative">
          <div className="relative z-10 mx-auto max-w-6xl border-x border-transparent">
            <RailCrosshairs />
          </div>
          <FeaturesSection />
        </div>

        <div className="relative mx-auto w-full max-w-6xl border-x border-hairline">
          <RailCrosshairs />
          <PrivacySection />
          <div className="relative">
            <RailCrosshairs />
            <FaqSection />
          </div>
          <div className="relative">
            <RailCrosshairs />
            <DownloadSection />
          </div>
        </div>
      </main>

      <ScrollFloatingPill />
      <SiteFooter />
    </div>
  );
}
