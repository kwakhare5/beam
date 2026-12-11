'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { FEATURE_WALKTHROUGHS } from '../../content/site';
import { BENTO_CONFIG, type FeatureViewId } from './features/bento-config';
import { FeaturePreview } from './features/FeaturePreview';

export function FeaturesSection() {
  return (
    <section id="features" className="bg-site-canvas px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-feature-calendar">
              Features
            </p>
            <h2 className="mt-2 text-[32px] font-semibold leading-[1.08] tracking-[-0.035em] text-site-ink sm:text-[42px]">
              Five tools in one panel.
            </h2>
          </div>
          <Link
            href="/app"
            className="group inline-flex items-center gap-1 text-[14px] font-semibold text-site-ink transition-colors hover:text-feature-calendar"
          >
            <span>Open live demo</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={1.85} />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-12">
          {FEATURE_WALKTHROUGHS.map((feature) => {
            const id = feature.id as FeatureViewId;
            const meta = BENTO_CONFIG[id];
            const Icon = meta.icon;
            const isTopRow = Boolean(meta.large);
            return (
              <Link
                key={feature.id}
                href={`/app?view=${feature.id}`}
                className={`surface-card press-tactile group flex flex-col justify-between rounded-[22px] transition-shadow duration-200 hover:shadow-[inset_0_0_0_1px_rgb(15_20_30_/_16%),0_8px_20px_-14px_rgb(15_20_30_/_14%)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-ink ${
                  isTopRow ? 'p-6 sm:p-7' : 'p-5 sm:p-6'
                } ${meta.span}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center justify-center rounded-xl border ${
                        isTopRow ? 'h-9 w-9' : 'h-8 w-8 rounded-lg'
                      } ${meta.badge}`}
                    >
                      <Icon
                        aria-hidden="true"
                        className={isTopRow ? 'h-4.5 w-4.5' : 'h-4 w-4'}
                        strokeWidth={1.85}
                      />
                    </span>
                    <kbd className="rounded-md border border-site-line bg-site-canvas px-2 py-0.5 font-mono text-[11px] font-medium text-site-muted">
                      {feature.shortcut}
                    </kbd>
                  </div>
                  <h3
                    className={`mt-4 font-semibold tracking-[-0.02em] text-site-ink ${
                      isTopRow ? 'text-[21px] sm:text-[23px]' : 'text-[17.5px]'
                    }`}
                  >
                    {feature.title}
                  </h3>
                  <p className={`mt-1.5 leading-relaxed text-site-body ${isTopRow ? 'text-[14.5px]' : 'text-[13.5px]'}`}>
                    {feature.summary}
                  </p>
                </div>

                <div className="mt-5 flex flex-col gap-3.5">
                  <div
                    className={`pointer-events-none rounded-2xl ${
                      isTopRow ? 'p-4 sm:p-5' : 'p-3.5'
                    } ${meta.well}`}
                    aria-hidden="true"
                  >
                    <FeaturePreview id={id} />
                  </div>
                  <span className="inline-flex w-fit items-center gap-1 text-[13px] font-semibold text-site-ink transition-colors group-hover:text-feature-calendar">
                    Try {feature.tabLabel}
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={2} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
