import type { Metadata } from 'next';
import { ArrowUpRight, Plus } from 'lucide-react';
import {
  CHECKSUM_SHA256,
  DOWNLOAD_SPECS,
  DOWNLOAD_URL,
  FAQ,
  FAQ_GROUPS,
  FEATURES,
  PROOF_STATS,
  RELEASE_URL,
  VERSION
} from '../content/site';
import { StarLogo } from '../components/brand';
import { FeaturePreview, QuietExtraPreview, SearchShowcase } from '../components/feature-previews';
import { HeroStage } from '../components/hero-stage';
import { SiteFooter, SiteHeader } from '../components/site-chrome';
import { faqGraph } from '../components/structured-data';

export const metadata: Metadata = {
  alternates: { canonical: '/' }
};

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <SiteHeader home />

      <main id="content" className="mx-auto w-full max-w-5xl px-5 sm:px-8">
        <section className="pb-16 pt-12 sm:pb-20 sm:pt-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="mx-auto flex max-w-lg flex-col items-center text-center lg:col-span-6 lg:mx-0 lg:items-start lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-hairline bg-surface px-3.5 py-1 text-[12px] font-medium text-muted">
                <span className="h-2 w-2 rounded-full bg-[#ffaa00]" aria-hidden="true" />
                <span>5 tools · ~100 MB RAM · 0 network calls</span>
              </div>

              <h1 className="relative mt-5 inline-block text-[clamp(2.45rem,5.4vw,3.9rem)] font-semibold leading-[1]">
                meet
                <StarLogo size={44} className="mx-1 inline-block h-[0.72em] w-[0.72em] align-[-0.06em]" />
                beam.
              </h1>

              <p className="mt-4 text-[18px] font-medium leading-relaxed text-ink sm:text-[20px]">
                Search, music, files, timer, and calendar — one{' '}
                <span className="inline-flex items-center gap-1 align-baseline">
                  <kbd className="rounded-md border border-hairline bg-surface px-1.5 py-0.5 font-sans text-[14px] font-medium text-ink">
                    Alt
                  </kbd>
                  <span className="text-[15px] text-muted">+</span>
                  <kbd className="rounded-md border border-hairline bg-surface px-1.5 py-0.5 font-sans text-[14px] font-medium text-ink">
                    Space
                  </kbd>
                </span>{' '}
                away.
              </p>

              <div className="mt-7 flex flex-col items-center gap-3 lg:items-start">
                <a
                  href={DOWNLOAD_URL}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-ink px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-black"
                >
                  Download for Windows 11
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </a>
                <span className="text-[13px] text-muted">{VERSION} · per-user installer · free &amp; MIT</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroStage />
            </div>
          </div>
        </section>

        <section id="features" className="border-t border-hairline py-16 sm:py-20">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="text-2xl font-semibold sm:text-[28px]">what&apos;s inside.</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">
              Press Alt + Space to search from anywhere, or click the bar for your tools.
            </p>
          </div>

          {/* Primary Alt + Space search showcase */}
          <div className="mt-12 grid grid-cols-1 items-center gap-8 border-b border-hairline pb-12 lg:grid-cols-12 lg:gap-10">
            <div className="mx-auto max-w-md text-center lg:col-span-5 lg:mx-0 lg:text-left">
              <div className="inline-flex items-center gap-1 text-[12px] text-muted">
                <kbd className="rounded-md border border-hairline bg-surface px-2 py-0.5 font-sans font-medium text-ink">
                  Alt
                </kbd>
                <span>+</span>
                <kbd className="rounded-md border border-hairline bg-surface px-2 py-0.5 font-sans font-medium text-ink">
                  Space
                </kbd>
              </div>
              <h3 className="mt-3 text-xl font-semibold text-ink sm:text-[22px]">Alt + Space search</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">
                Open a focused search bar from any window. Launch installed apps and find local files by name or folder
                path, without reading file contents.
              </p>
            </div>
            <div className="lg:col-span-7">
              <SearchShowcase />
            </div>
          </div>

          {/* 4 core modules: symmetrically centered 420px panels + aligned text */}
          <div className="mt-12 grid grid-cols-1 gap-x-10 gap-y-12 md:grid-cols-2">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <article key={feature.id} className="mx-auto flex w-full max-w-[420px] flex-col">
                  <FeaturePreview id={feature.id} />
                  <div className="mt-4 flex items-start gap-3.5">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${feature.chip}`}
                      aria-hidden="true"
                    >
                      <Icon className={`h-4 w-4 ${feature.ink}`} strokeWidth={1.9} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[16px] font-semibold">{feature.title}</h3>
                      <p className="mt-1 text-[15px] leading-relaxed text-muted">{feature.body}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Quiet mode row (borderless on paper) */}
          <div className="mt-12 flex flex-col items-center gap-5 border-t border-hairline pt-10 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
            <div className="max-w-md">
              <h3 className="text-[16px] font-semibold">Quiet mode</h3>
              <p className="mt-1 text-[15px] leading-relaxed text-muted">
                Fades out to invisible and click-through after 5 seconds when idle (or after a short music peek), wakes
                when you hover over its spot, and hides automatically in fullscreen.
              </p>
            </div>
            <QuietExtraPreview />
          </div>

          {/* Borderless proof stats */}
          <div className="mt-10 grid grid-cols-1 gap-8 border-t border-hairline pt-10 text-center md:grid-cols-3">
            {PROOF_STATS.map((stat) => (
              <div key={stat.label}>
                <div className="text-2xl font-semibold tracking-tight text-ink tabular-nums sm:text-[26px]">
                  {stat.value}
                </div>
                <div className="mt-1 text-[14px] font-medium text-ink">{stat.label}</div>
                <p className="mx-auto mt-1 max-w-xs text-[13px] leading-relaxed text-muted">{stat.note}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="faq" className="border-t border-hairline py-16 sm:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
              <h2 className="text-2xl font-semibold sm:text-[28px]">questions.</h2>
              <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-muted">
                Offline Windows 11 utility. No accounts, no cloud, MIT licensed.
              </p>
            </div>

            <div className="lg:col-span-8">
              <div className="divide-y divide-hairline rounded-2xl border border-hairline bg-surface">
                {FAQ_GROUPS.map((groupName) => {
                  const items = FAQ.filter((item) => item.group === groupName);
                  return (
                    <div key={groupName} className="px-5 py-2 sm:px-6">
                      <h3 className="pb-1 pt-4 text-[12px] font-medium uppercase tracking-wider text-muted">
                        {groupName}
                      </h3>
                      <div className="divide-y divide-hairline">
                        {items.map((item) => (
                          <details key={item.question} className="group">
                            <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-6 py-4 text-[15px] font-medium sm:text-[16px]">
                              {item.question}
                              <Plus
                                className="h-4 w-4 shrink-0 text-muted transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                                strokeWidth={1.8}
                                aria-hidden="true"
                              />
                            </summary>
                            <p className="max-w-xl pb-4 text-[14px] leading-relaxed text-muted sm:text-[15px]">
                              {item.answer}
                            </p>
                          </details>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section id="download" className="border-t border-hairline py-16 sm:py-20">
          <div className="grid grid-cols-1 gap-10 rounded-2xl border border-hairline bg-surface p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <StarLogo size={40} />
              <h2 className="mt-5 text-2xl font-semibold sm:text-[28px]">get beam.</h2>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted">
                Per-user Windows 11 installer with no admin prompt. Unsigned preview: if SmartScreen prompts, choose More
                info, then Run anyway.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={DOWNLOAD_URL}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-black"
                >
                  Download {VERSION}
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </a>
                <a
                  href={RELEASE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center rounded-lg border border-hairline bg-surface px-4 py-2.5 text-sm font-medium transition-colors hover:bg-hover"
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
                    <dd className="mt-1 font-medium text-ink">{spec.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6 rounded-xl border border-hairline bg-paper p-4 text-[12px] text-muted">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium text-ink">Installer SHA-256</span>
                  <a
                    href={RELEASE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-hairline underline-offset-2 hover:text-ink"
                  >
                    SHA256SUMS.txt
                  </a>
                </div>
                <p className="mt-1.5 break-all text-[11px] leading-relaxed text-muted">{CHECKSUM_SHA256}</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqGraph).replace(/</g, '\\u003c') }}
      />
    </div>
  );
}
