'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Ban,
  Database,
  KeyRound,
  Monitor,
  Plus,
} from 'lucide-react';
import { BeamShell } from '../components/beam-shell/BeamShell';
import type { BeamView } from '../components/beam-shell/types';
import { StarLogo } from '../components/brand';
import { HeroStage } from '../components/hero-stage';
import { Windows11Mark } from '../components/icons';
import { SiteFooter, SiteHeader } from '../components/site-chrome';
import {
  DOWNLOAD_SPECS,
  DOWNLOAD_URL,
  FAQ_ITEMS,
  FEATURE_WALKTHROUGHS,
  PRIVACY_PROOFS,
  RELEASE_URL,
  type FeatureAccent,
} from '../content/site';

const FEATURE_ACCENT_TEXT: Record<FeatureAccent, string> = {
  orange: 'text-orange',
  cobalt: 'text-cobalt',
  gold: 'text-gold',
  ink: 'text-ink',
  emerald: 'text-emerald',
};

export default function HomePage() {
  const [downloadHover, setDownloadHover] = useState(false);
  const [bottomDownloadHover, setBottomDownloadHover] = useState(false);
  const [activeFeatureView, setActiveFeatureView] = useState<BeamView>('today');
  const [trigger, setTrigger] = useState(0);

  const handleSelectFeature = (view: BeamView) => {
    setActiveFeatureView(view);
    setTrigger((prev) => prev + 1);
  };

  const activeFeature =
    FEATURE_WALKTHROUGHS.find((item) => item.id === activeFeatureView) ?? FEATURE_WALKTHROUGHS[0];

  return (
    <div className="paper-grain flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader home />

      <main id="content" className="mx-auto w-full max-w-6xl flex-1 px-5 sm:px-8">
        {/* Section 1: Minimal Hero + Real Interactive Beam Pill */}
        <section className="pb-12 pt-6 sm:pb-16 sm:pt-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface px-3.5 py-1 text-[12px] font-medium text-muted">
              <span>Windows 11 · Floating quick bar</span>
            </div>

            <h1 className="mt-4 flex flex-wrap items-center justify-center gap-x-3 text-[clamp(2.35rem,5vw,3.75rem)] font-extrabold leading-[1.04]">
              <span>meet</span>
              <StarLogo
                size={48}
                variant="b"
                interactive
                happyBlink={downloadHover}
                className="inline-block h-[0.82em] w-[0.82em]"
              />
              <span>beam.</span>
            </h1>

            <p className="mx-auto mt-3.5 max-w-2xl text-[16px] leading-relaxed text-muted sm:text-[18px]">
              Calendar, Spotify, Files, and Clipboard — one{' '}
              <kbd className="kbd-cap text-[13px]">Alt + Space</kbd> away.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <a
                href={DOWNLOAD_URL}
                onMouseEnter={() => setDownloadHover(true)}
                onMouseLeave={() => setDownloadHover(false)}
                onFocus={() => setDownloadHover(true)}
                onBlur={() => setDownloadHover(false)}
                className="btn-graphite group inline-flex h-10 items-center gap-2 rounded-lg px-4 text-[13.5px] font-semibold text-white"
              >
                <Windows11Mark size={16} />
                <span>Download for Windows 11</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={2}
                />
              </a>
              <Link
                href="/app"
                className="btn-hairline inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-[13.5px] font-semibold text-ink"
              >
                Try It Live
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
              </Link>
            </div>
          </div>

          <div className="mt-7 sm:mt-8">
            <HeroStage />
          </div>
        </section>

        {/* Section 2: Interactive Feature Walkthrough */}
        <section id="features" className="border-t border-hairline py-16 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-muted">
              Features
            </span>
            <h2 className="mt-2 text-[28px] font-bold tracking-[-0.028em] text-ink sm:text-[36px]">
              Five everyday tools. One clean place.
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-muted">
              Click a tab below — or type{' '}
              <kbd className="kbd-cap text-[11px]">&gt;</kbd> inside Beam for quick actions.
            </p>
          </div>

          <div className="mt-8 flex flex-col items-center">
            <div
              role="tablist"
              aria-label="Beam features"
              className="inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-xl border border-hairline bg-surface p-1 shadow-[0_1px_2px_rgba(28,29,34,0.03)]"
            >
              {FEATURE_WALKTHROUGHS.map((feature) => {
                const isActive = activeFeatureView === feature.id;
                return (
                  <button
                    key={feature.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectFeature(feature.id)}
                    className={`inline-flex items-center rounded-lg border px-3 py-1.5 text-[13px] font-semibold transition-all duration-150 ${
                      isActive
                        ? `border-hairline bg-paper shadow-[0_1px_2px_rgba(28,29,34,0.04)] ${FEATURE_ACCENT_TEXT[feature.accent]}`
                        : 'border-transparent text-muted hover:bg-hover/70 hover:text-ink'
                    }`}
                  >
                    <span>{feature.tabLabel}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-3.5 flex max-w-2xl flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-center">
              <p className="text-[13.5px] leading-relaxed text-muted">{activeFeature.summary}</p>
              <kbd className="kbd-cap text-[11px] text-muted">{activeFeature.shortcut}</kbd>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto py-6 sm:py-8">
            <div className="mx-auto flex min-w-[540px] justify-center">
              <BeamShell
                layout="hero"
                initialOpen
                frameless
                bindGlobalHotkeys={false}
                externalView={activeFeatureView}
                externalTrigger={trigger}
              />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 divide-y divide-hairline border-t border-hairline sm:grid-cols-2 sm:gap-x-6 sm:divide-y-0 lg:grid-cols-5 lg:gap-x-0 lg:divide-x">
            {FEATURE_WALKTHROUGHS.map((feature) => (
              <div
                key={feature.id}
                className="py-5 lg:px-5 lg:first:pl-0 lg:last:pr-0"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[13.5px] font-bold text-ink">{feature.tabLabel}</h3>
                  <kbd className="kbd-cap text-[10px] text-muted">{feature.shortcut}</kbd>
                </div>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                  {feature.compactSummary}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 3: Asymmetric Local-First Privacy Architecture */}
        <section id="privacy" className="border-t border-hairline py-16 sm:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-5">
              <span className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-muted">
                Privacy
              </span>
              <h2 className="mt-2 text-[28px] font-bold leading-[1.12] tracking-[-0.028em] text-ink sm:text-[34px]">
                Your data never touches a Beam server.
              </h2>
              <p className="mt-3 text-[14.5px] leading-relaxed text-muted">
                Beam runs right on your Windows 11 PC with no Beam servers, no tracking of your
                files or clipboard, and direct sign-in to your accounts.
              </p>

              <dl className="mt-6 divide-y divide-hairline border-y border-hairline">
                {PRIVACY_PROOFS.map((proof) => (
                  <div key={proof.title} className="py-3.5">
                    <dt className="text-[13.5px] font-bold text-ink">{proof.title}</dt>
                    <dd className="mt-0.5 text-[13px] leading-relaxed text-muted">{proof.body}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6">
                <Link
                  href="/privacy"
                  className="btn-hairline inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-semibold text-ink"
                >
                  <span>How privacy works</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-hairline bg-surface p-5 shadow-[inset_0_1px_0_#ffffff,0_1px_2px_rgba(28,29,34,0.03)] sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3.5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
                    Where your data lives
                  </span>
                  <span className="rounded-md border border-hairline bg-paper px-2 py-0.5 text-[11px] font-semibold text-ink">
                    Direct connection · No middlemen
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1.2fr)_auto_minmax(0,0.85fr)] md:items-stretch">
                  <div className="flex flex-col justify-between rounded-xl border border-hairline bg-paper p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="text-[12px] font-bold text-ink">On your Windows PC</span>
                      <span className="rounded border border-emerald/25 bg-emerald/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald">
                        Local &amp; locked
                      </span>
                    </div>

                    <div className="mt-3 space-y-2">
                      <div className="flex items-center gap-2.5 rounded-lg border border-hairline bg-surface px-3 py-2">
                        <Monitor className="h-3.5 w-3.5 shrink-0 text-ink" strokeWidth={1.8} />
                        <div className="min-w-0">
                          <div className="text-[12.5px] font-semibold text-ink">Beam App</div>
                          <div className="text-[11px] text-muted">Runs on Windows 11</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 rounded-lg border border-hairline bg-surface px-3 py-2">
                        <Database className="h-3.5 w-3.5 shrink-0 text-cobalt" strokeWidth={1.8} />
                        <div className="min-w-0">
                          <div className="text-[12.5px] font-semibold text-ink">
                            Private PC Folder
                          </div>
                          <div className="truncate font-sans text-[10.5px] text-muted">
                            Files, copied items &amp; schedule
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 rounded-lg border border-hairline bg-surface px-3 py-2">
                        <KeyRound className="h-3.5 w-3.5 shrink-0 text-emerald" strokeWidth={1.8} />
                        <div className="min-w-0">
                          <div className="text-[12.5px] font-semibold text-ink">
                            Windows Sign-In Lock
                          </div>
                          <div className="text-[11px] text-muted">Encrypted by your PC</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="relative flex items-center justify-center py-2 md:px-1.5 md:py-0">
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 top-1/2 h-px border-t border-dashed border-bevel md:inset-x-auto md:inset-y-0 md:left-1/2 md:h-auto md:w-px md:border-l md:border-t-0"
                    />
                    <div className="relative z-10 flex max-w-[116px] flex-col items-center gap-1 rounded-lg border border-hairline bg-surface px-2.5 py-1.5 text-center shadow-[0_1px_2px_rgba(28,29,34,0.04)]">
                      <span className="text-[10px] font-semibold leading-tight text-cobalt">
                        Direct sign-in
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-ink">
                        <span>PC only</span>
                        <ArrowRight className="hidden h-3 w-3 text-cobalt md:inline" strokeWidth={2} />
                        <ArrowDown className="inline h-3 w-3 text-cobalt md:hidden" strokeWidth={2} />
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between rounded-xl border border-hairline bg-surface p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-bold text-ink">Your Services</span>
                      <span className="text-[10.5px] font-medium text-muted">Straight link</span>
                    </div>

                    <div className="mt-3 space-y-2">
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-hairline bg-paper/60 px-2.5 py-2">
                        <span className="text-[12px] font-semibold text-ink">Google Calendar</span>
                        <span className="kbd-cap text-[10px] text-muted">Events</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-hairline bg-paper/60 px-2.5 py-2">
                        <span className="text-[12px] font-semibold text-ink">Spotify</span>
                        <span className="kbd-cap text-[10px] text-muted">Music</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-hairline bg-paper/60 px-2.5 py-2">
                        <span className="text-[12px] font-semibold text-ink">Maps</span>
                        <span className="kbd-cap text-[10px] text-muted">Travel time</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-bevel bg-paper px-3.5 py-2.5">
                  <div className="flex items-center gap-2">
                    <Ban className="h-3.5 w-3.5 shrink-0 text-muted" strokeWidth={1.85} />
                    <span className="text-[12px] font-bold text-ink">
                      Beam Servers: None (nothing sent to us)
                    </span>
                  </div>
                  <span className="font-sans text-[10.5px] font-medium tabular-nums text-muted">
                    Stays on your PC · No cloud sync
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: FAQ */}
        <section id="faq" className="border-t border-hairline py-16 sm:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4 lg:sticky lg:top-24 lg:self-start">
              <span className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-muted">
                FAQ
              </span>
              <h2 className="mt-2 text-[28px] font-bold leading-[1.12] tracking-[-0.028em] text-ink sm:text-[34px]">
                How Beam works
              </h2>
              <p className="mt-3 text-[14.5px] leading-relaxed text-muted">
                Quick answers about how the pill works, quick actions, and keeping your data on your PC.
              </p>
            </div>

            <div className="lg:col-span-8">
              <div className="divide-y divide-hairline border-t border-hairline">
                {FAQ_ITEMS.map((item) => (
                  <details key={item.q} className="group">
                    <summary className="group/summary flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15px] font-semibold text-ink transition-colors duration-150 hover:text-cobalt focus-visible:text-cobalt focus-visible:outline-none group-open:text-cobalt sm:text-[15.5px] [&::-webkit-details-marker]:hidden">
                      <span>{item.q}</span>
                      <Plus
                        className="h-4 w-4 shrink-0 text-muted transition-all duration-200 group-hover/summary:scale-110 group-hover/summary:text-cobalt group-open:rotate-45 group-open:text-cobalt"
                        strokeWidth={1.75}
                      />
                    </summary>
                    <p className="pb-5 pr-8 text-[14px] leading-relaxed text-muted sm:text-[14.5px]">
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Download */}
        <section id="download" className="border-t border-hairline py-20 sm:py-24">
          <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
            <StarLogo size={48} variant="b" interactive happyBlink={bottomDownloadHover} />

            <h2 className="mt-5 text-[32px] font-bold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[40px]">
              Ready for Windows 11.
            </h2>

            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted sm:text-[16px]">
              Saved on your PC, locked by Windows, and zero Beam servers.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <a
                href={DOWNLOAD_URL}
                onMouseEnter={() => setBottomDownloadHover(true)}
                onMouseLeave={() => setBottomDownloadHover(false)}
                onFocus={() => setBottomDownloadHover(true)}
                onBlur={() => setBottomDownloadHover(false)}
                className="btn-graphite group inline-flex h-10 items-center gap-2 rounded-lg px-4 text-[13.5px] font-semibold text-white"
              >
                <Windows11Mark size={16} />
                <span>Download for Windows 11</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={2}
                />
              </a>
              <a
                href={RELEASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-hairline inline-flex h-10 items-center rounded-lg px-4 text-[13.5px] font-semibold text-ink"
              >
                Release notes
              </a>
            </div>

            <div className="mt-12 w-full border-t border-hairline pt-6">
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-[12.5px] sm:grid-cols-3 lg:flex lg:items-center lg:justify-center lg:gap-0 lg:divide-x lg:divide-hairline">
                {DOWNLOAD_SPECS.map((spec) => (
                  <div key={spec.label} className="lg:px-4 lg:first:pl-0 lg:last:pr-0">
                    <dt className="sr-only">{spec.label}</dt>
                    <dd className="whitespace-nowrap font-medium text-muted">{spec.value}</dd>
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
