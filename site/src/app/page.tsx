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

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_JSON_LD) }}
      />
      <SiteHeader home />

      <main id="content" className="flex-1">
        <HeroSection />
        <FeaturesSection />
        <section className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold text-[#CF3100]">A little space for your day</p>
            <h2 className="mt-5 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">What you need,
              <span className="block text-[#46474D]">right when you need it.</span>
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-base leading-6 text-[#46474D]">Beam brings the small things you reach for throughout the day into one place, without taking over your desktop.</p>
          </div>
          <div className="mt-16 grid gap-5 md:grid-cols-3">
            {[
              ['Stay on track', 'See your day and start a focus timer without losing your place.'],
              ['Find it again', 'Keep recent files and clipboard history close at hand.'],
              ['Keep listening', 'Control your music alongside the rest of your day.'],
            ].map(([title, body], index) => (
              <article key={title} className="rounded-[18px] border border-[#EBEDEF] bg-white p-7 sm:p-9">
                <span className="text-sm font-medium text-[#848483]">0{index + 1}</span>
                <h3 className="mt-12 text-xl font-semibold tracking-tight">{title}</h3>
                <p className="mt-3 text-base leading-6 text-[#46474D]">{body}</p>
              </article>
            ))}
          </div>
        </section>
        <PrivacySection />
        <FaqSection />
        <DownloadSection />
      </main>

      <ScrollFloatingPill />
      <SiteFooter />
    </div>
  );
}
