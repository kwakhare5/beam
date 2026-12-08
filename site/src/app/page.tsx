import type { Metadata } from 'next';
import { ArrowUpRight, Plus } from 'lucide-react';
import {
  CHECKSUM_SHA256,
  DOWNLOAD_SPECS,
  DOWNLOAD_URL,
  FAQ,
  FAQ_GROUPS,
  FEATURES,
  QUIET_EXTRAS,
  RELEASE_URL,
  VERSION
} from '../content/site';
import { StarLogo } from '../components/brand';
import { FeaturePreview, QuietExtraPreview, SearchExtraPreview } from '../components/feature-previews';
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

      <main id="content" className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <section className="pb-14 pt-12 sm:pb-16 sm:pt-16">
          <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
            <h1 className="relative inline-block text-[clamp(2.35rem,5.6vw,3.9rem)] font-semibold leading-[1]">
              meet
              <StarLogo size={44} className="mx-1 inline-block h-[0.72em] w-[0.72em] align-[-0.06em]" />
              beam.
            </h1>

            <p className="mt-4 text-[18px] font-medium text-ink sm:text-[21px]">
              Music, files, timer, and calendar in one Windows 11 bar.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a
                href={DOWNLOAD_URL}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-black"
              >
                Download
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </a>
              <a
                href="#demo"
                className="hidden min-h-[44px] items-center gap-2 rounded-lg border border-hairline bg-surface px-4 py-2.5 text-sm font-medium transition-colors hover:bg-hover sm:inline-flex"
              >
                See it live
              </a>
              <span className="w-full text-[13px] text-muted sm:w-auto">{VERSION} · Windows 11</span>
            </div>
          </div>

          <div className="mt-10 sm:mt-12">
            <HeroStage />
          </div>
        </section>

        <section id="features" className="border-t border-hairline py-16 sm:py-20">
          <div className="max-w-xl">
            <h2 className="text-2xl font-semibold sm:text-[28px]">what&apos;s inside.</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">
              Four core tools and instant Alt + Space search.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.id}
                  className="overflow-hidden rounded-2xl border border-hairline bg-surface"
                >
                  <FeaturePreview id={feature.id} />
                  <div className="flex items-start gap-3.5 p-5 sm:p-6">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${feature.chip}`}
                      aria-hidden="true"
                    >
                      <Icon className={`h-4 w-4 ${feature.ink}`} strokeWidth={1.9} />
                    </span>
                    <div>
                      <h3 className="text-[16px] font-semibold">{feature.title}</h3>
                      <p className="mt-1 text-[15px] leading-relaxed text-muted">{feature.body}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            {QUIET_EXTRAS.map((extra) => (
              <article
                key={extra.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-hairline bg-surface p-5 sm:p-6 lg:flex-row lg:items-center"
              >
                <div className="lg:max-w-[230px]">
                  <h3 className="text-[16px] font-semibold">{extra.title}</h3>
                  <p className="mt-1 text-[14px] leading-relaxed text-muted">{extra.body}</p>
                </div>
                <div className="w-full lg:w-[230px] lg:shrink-0">
                  {extra.id === 'search' ? <SearchExtraPreview /> : <QuietExtraPreview />}
                </div>
              </article>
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
