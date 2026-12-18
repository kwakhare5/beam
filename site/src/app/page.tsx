import React from 'react';
import { DownloadSection } from '../components/sections/DownloadSection';
import { FaqSection } from '../components/sections/FaqSection';
import { FeaturesSection } from '../components/sections/FeaturesSection';
import { HeroSection } from '../components/sections/HeroSection';
import { PrivacySection } from '../components/sections/PrivacySection';
import { SiteFooter, SiteHeader } from '../components/site-chrome';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink">
      <SiteHeader home />

      <main id="content" className="w-full flex-1">
        <HeroSection />
        <FeaturesSection />
        <PrivacySection />
        <FaqSection />
        <DownloadSection />
      </main>

      <SiteFooter />
    </div>
  );
}
