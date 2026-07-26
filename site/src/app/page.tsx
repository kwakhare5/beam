'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Plus } from 'lucide-react';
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
  RELEASE_URL,
  TRUST_POINTS,
} from '../content/site';

export default function HomePage() {
  const [downloadHover, setDownloadHover] = useState(false);
  const [bottomDownloadHover, setBottomDownloadHover] = useState(false);
  const [activeFeatureView, setActiveFeatureView] = useState<BeamView>('today');
  const [trigger, setTrigger] = useState(0);

  const handleSelectFeature = (view: BeamView) => {
    setActiveFeatureView(view);
    setTrigger((prev) => prev + 1);
  };

  return (
    <div className="paper-grain flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader home />

      <main id="content" className="mx-auto w-full max-w-6xl flex-1 px-5 sm:px-8">
        {/* Section 1: Minimal Hero + Real Interactive Beam Pill */}
        <section className="pb-12 pt-6 sm:pb-16 sm:pt-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface px-3.5 py-1 text-[12px] font-medium text-muted">
              <span>Windows 11 · Floating command pill</span>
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
                Open Full Sandbox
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
          <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-[12px] font-semibold uppercase tracking-wider text-muted">
                Features
              </span>
              <h2 className="mt-1.5 text-[28px] font-bold sm:text-[34px]">
                Five tools, one calm panel.
              </h2>
            </div>
            <p className="max-w-md text-[14.5px] leading-relaxed text-muted">
              Pick any tool on the left to switch the live panel on the right—or search and run{' '}
              <kbd className="kbd-cap text-[11px]">&gt;</kbd> commands right inside Beam.
            </p>
          </div>

          <div className="card-paper grid grid-cols-1 gap-5 rounded-2xl p-4 sm:p-6 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-5">
              <div className="flex h-full flex-col gap-1.5 rounded-xl border border-hairline bg-paper p-2">
                {FEATURE_WALKTHROUGHS.map((feature) => {
                  const isActive = activeFeatureView === feature.id;
                  return (
                    <button
                      key={feature.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleSelectFeature(feature.id)}
                      className={`group relative flex w-full flex-col rounded-lg border px-4 py-3 text-left transition-all duration-150 ${
                        isActive
                          ? 'border-hairline bg-surface shadow-[0_1px_2px_rgba(28,29,34,0.04)]'
                          : 'border-transparent bg-transparent hover:bg-hover'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-[14.5px] font-bold text-ink">
                          <span
                            className={`h-1.5 w-1.5 rounded-full transition-colors ${
                              isActive ? 'bg-ink' : 'bg-bevel group-hover:bg-muted'
                            }`}
                          />
                          {feature.title}
                        </span>
                        <span className="kbd-cap text-[10.5px] text-muted">
                          {feature.shortcut}
                        </span>
                      </div>
                      <p className="mt-1.5 pl-3.5 text-[13px] leading-relaxed text-muted">
                        {feature.summary}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="dot-grid-bg flex h-full min-h-[420px] items-center justify-center overflow-x-auto rounded-xl border border-hairline bg-paper/80 p-3 sm:p-4">
                <div className="mx-auto flex min-w-[600px] justify-center">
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
            </div>
          </div>
        </section>

        {/* Section 3: Local-First Trust Strip */}
        <section id="privacy" className="border-t border-hairline py-16 sm:py-20">
          <div className="card-paper rounded-2xl p-6 sm:p-10">
            <div className="flex flex-col gap-4 border-b border-hairline pb-7 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="text-[12px] font-semibold uppercase tracking-wider text-muted">
                  Privacy
                </span>
                <h2 className="mt-1.5 text-[26px] font-bold sm:text-[30px]">
                  Local-first. No Beam servers.
                </h2>
              </div>
              <Link
                href="/privacy"
                className="btn-hairline inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-semibold text-ink"
              >
                Privacy architecture
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Link>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {TRUST_POINTS.map((point) => (
                <div key={point.title}>
                  <h3 className="text-[15px] font-bold text-ink">{point.title}</h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{point.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 4: FAQ */}
        <section id="faq" className="border-t border-hairline py-16 sm:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="text-[12px] font-semibold uppercase tracking-wider text-muted">
                FAQ
              </span>
              <h2 className="mt-1.5 text-[28px] font-bold">How Beam works</h2>
              <p className="mt-2.5 text-[14.5px] leading-relaxed text-muted">
                Quick answers on the command bar, alerts, file references, and privacy.
              </p>
            </div>

            <div className="lg:col-span-8">
              <div className="card-paper divide-y divide-hairline rounded-2xl px-5 sm:px-6">
                {FAQ_ITEMS.map((item) => (
                  <details key={item.q} className="group">
                    <summary className="flex min-h-[54px] cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15px] font-semibold text-ink sm:text-[16px]">
                      {item.q}
                      <Plus
                        className="h-4 w-4 shrink-0 text-muted transition-transform duration-200 group-open:rotate-45"
                        strokeWidth={1.75}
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

        {/* Section 5: Download */}
        <section id="download" className="border-t border-hairline py-16 sm:py-20">
          <div className="card-paper grid grid-cols-1 gap-8 rounded-2xl p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <StarLogo size={42} variant="b" interactive happyBlink={bottomDownloadHover} />
              <h2 className="mt-4 text-[28px] font-bold sm:text-[32px]">get beam.</h2>
              <p className="mt-2.5 max-w-md text-[14.5px] leading-relaxed text-muted">
                Lightweight Windows 11 desktop app with automatic updates, encrypted local storage,
                and zero background accounts.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={DOWNLOAD_URL}
                  onMouseEnter={() => setBottomDownloadHover(true)}
                  onMouseLeave={() => setBottomDownloadHover(false)}
                  onFocus={() => setBottomDownloadHover(true)}
                  onBlur={() => setBottomDownloadHover(false)}
                  className="btn-graphite group inline-flex h-10 items-center gap-2 rounded-lg px-4 text-[13.5px] font-semibold text-white"
                >
                  <Windows11Mark size={16} />
                  <span>Download Windows 11</span>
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
