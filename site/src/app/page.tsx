import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Plus, ShieldCheck } from 'lucide-react';
import { StarLogo } from '../components/brand';
import { BentoGrid } from '../components/bento-grid';
import { HeroStage } from '../components/hero-stage';
import { SiteFooter, SiteHeader } from '../components/site-chrome';
import {
  DOWNLOAD_SPECS,
  DOWNLOAD_URL,
  FAQ_ITEMS,
  RELEASE_URL,
  TRUST_POINTS,
} from '../content/site';

export default function HomePage() {
  return (
    <div className="paper-grain min-h-screen bg-paper text-ink">
      <SiteHeader home />

      <main id="content" className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        {/* Section 1: Editorial Hero + Interactive Desktop Stage */}
        <section className="pb-16 pt-10 sm:pb-22 sm:pt-14">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-hairline bg-surface px-3.5 py-1 text-[12px] font-medium text-muted shadow-xs">
              <span className="flex items-center gap-1" aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-cobalt" />
                <span className="h-2 w-2 rounded-full bg-orange" />
                <span className="h-2 w-2 rounded-full bg-violet" />
                <span className="h-2 w-2 rounded-full bg-pink" />
                <span className="h-2 w-2 rounded-full bg-emerald" />
                <span className="h-2 w-2 rounded-full bg-gold" />
              </span>
              <span>Windows 11 · 12px above taskbar</span>
            </div>

            <h1 className="mt-6 flex flex-wrap items-center justify-center gap-x-3 text-[clamp(2.5rem,5.5vw,4.15rem)] font-extrabold leading-[1.04]">
              <span>meet</span>
              <StarLogo size={52} variant="b" className="inline-block h-[0.82em] w-[0.82em]" />
              <span>beam.</span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-relaxed text-muted sm:text-[19px]">
              Calendar, Spotify, Shelf, Clipboard, Downloads — one{' '}
              <kbd className="kbd-cap text-[14px]">
                Alt + Space
              </kbd>{' '}
              away.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <a
                href={DOWNLOAD_URL}
                className="btn-tactile-dark inline-flex min-h-[46px] items-center gap-2 rounded-xl px-5 py-2.5 text-[14px] font-semibold text-white"
              >
                Download for Windows 11
                <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
              </a>
              <Link
                href="/app"
                className="btn-tactile-paper inline-flex min-h-[46px] items-center gap-2 rounded-xl px-5 py-2.5 text-[14px] font-semibold text-ink"
              >
                Try Interactive App UI
                <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
              </Link>
              <a
                href="#features"
                className="inline-flex min-h-[46px] items-center rounded-xl px-3 py-2.5 text-[14px] font-semibold text-muted transition-colors hover:text-ink"
              >
                Explore features
              </a>
            </div>
          </div>

          <div className="mt-10 sm:mt-12">
            <HeroStage />
          </div>
        </section>

        {/* Section 2: 6-Color Pixel-Pop Bento Showcase */}
        <section id="features" className="border-t border-hairline py-16 sm:py-20">
          <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-[12px] font-semibold uppercase tracking-wider text-cobalt">
                Six tools
              </span>
              <h2 className="mt-1.5 text-[28px] font-bold sm:text-[34px]">
                Six tools, zero tab-hopping.
              </h2>
            </div>
            <p className="max-w-md text-[14.5px] leading-relaxed text-muted">
              Beam adapts its width to the tool you open—380px, 440px, or 540px.
            </p>
          </div>

          <BentoGrid />
        </section>

        {/* Section 3: Local-First & Direct OAuth Trust Strip */}
        <section id="privacy" className="border-t border-hairline py-16 sm:py-20">
          <div className="card-tactile rounded-3xl border border-hairline bg-surface p-6 sm:p-10">
            <div className="flex flex-col gap-4 border-b border-hairline pb-7 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wider text-emerald">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Local-First</span>
                </div>
                <h2 className="mt-1.5 text-[26px] font-bold sm:text-[30px]">
                  Local-first. No Beam servers.
                </h2>
              </div>
              <Link
                href="/privacy"
                className="inline-flex shrink-0 items-center gap-1 text-[13.5px] font-semibold text-cobalt hover:underline"
              >
                Privacy architecture
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {TRUST_POINTS.map((point) => (
                <div key={point.title}>
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: point.accent }}
                    />
                    <h3 className="text-[15px] font-bold text-ink">{point.title}</h3>
                  </div>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{point.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 4: FAQ Accordion */}
        <section id="faq" className="border-t border-hairline py-16 sm:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="text-[12px] font-semibold uppercase tracking-wider text-violet">
                Answers
              </span>
              <h2 className="mt-1.5 text-[28px] font-bold">FAQ</h2>
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-muted">
                Placement, queuing, storage, and OAuth.
              </p>
            </div>

            <div className="lg:col-span-8">
              <div className="card-tactile divide-y divide-hairline rounded-2xl border border-hairline bg-surface px-5 sm:px-6">
                {FAQ_ITEMS.map((item) => (
                  <details key={item.q} className="group">
                    <summary className="flex min-h-[54px] cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15px] font-semibold text-ink sm:text-[16px]">
                      {item.q}
                      <Plus
                        className="h-4 w-4 shrink-0 text-muted transition-transform duration-200 group-open:rotate-45"
                        strokeWidth={2}
                      />
                    </summary>
                    <p className="pb-4 text-[14px] leading-relaxed text-muted sm:text-[14.5px]">
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Download Card */}
        <section id="download" className="border-t border-hairline py-16 sm:py-20">
          <div className="card-tactile grid grid-cols-1 gap-8 rounded-3xl border border-hairline bg-surface p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <StarLogo size={42} variant="b" />
              <h2 className="mt-4 text-[28px] font-bold sm:text-[32px]">Get Beam</h2>
              <p className="mt-2.5 max-w-md text-[14.5px] leading-relaxed text-muted">
                Windows 11 x64 installer with GitHub auto-updates and local SQLite + DPAPI.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={DOWNLOAD_URL}
                  className="btn-tactile-dark inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-5 py-2.5 text-[14px] font-semibold text-white"
                >
                  Download Windows Installer
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <a
                  href={RELEASE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-tactile-paper inline-flex min-h-[44px] items-center rounded-xl px-4 py-2.5 text-[14px] font-semibold text-ink"
                >
                  View Releases
                </a>
              </div>
            </div>

            <div className="border-t border-hairline pt-6 lg:col-span-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
              <dl className="grid grid-cols-2 gap-x-6 gap-y-5 text-[13px] sm:grid-cols-3">
                {DOWNLOAD_SPECS.map((spec) => (
                  <div key={spec.label}>
                    <dt className="text-muted">{spec.label}</dt>
                    <dd className="mt-1 font-semibold text-ink">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
