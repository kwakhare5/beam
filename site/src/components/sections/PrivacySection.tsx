import React from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowRight, Ban, Database, KeyRound, Monitor } from 'lucide-react';
import { PRIVACY_PROOFS } from '../../content/site';

export function PrivacySection() {
  return (
    <section id="privacy" className="relative px-5 py-16 sm:px-8 sm:py-20">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
        <div className="lg:col-span-5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-cobalt">
            02 / Privacy
          </div>
          <h2 className="mt-2.5 text-[28px] font-bold leading-[1.12] tracking-[-0.028em] text-ink sm:text-[34px]">
            Your history stays on your PC.{' '}
            <span className="text-muted">Connected services work directly.</span>
          </h2>
          <p className="mt-3 text-[14.5px] leading-relaxed text-muted">
            Beam stores its history locally. Connected services receive the information needed to work; this website uses analytics.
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
              className="btn-hairline inline-flex h-9 items-center rounded-lg px-3.5 text-[13px] font-semibold text-ink"
            >
              How privacy works
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-hairline bg-surface p-5 shadow-[0_4px_16px_-8px_rgba(29,29,31,0.06)] sm:p-6">
            <div className="flex items-center justify-between gap-2 border-b border-hairline pb-3.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
                Where your data lives
              </span>
              <span className="text-[11px] font-medium text-muted">Windows 11</span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1.2fr)_5.5rem_minmax(0,0.85fr)] md:items-stretch">
              <div className="flex flex-col justify-between rounded-xl border border-hairline bg-paper p-3.5">
                <span className="text-[12px] font-bold text-ink">On your PC</span>

                <div className="mt-3 space-y-2">
                  <div className="flex items-center gap-2.5 rounded-lg border border-hairline bg-surface px-3 py-2 shadow-[0_1px_2px_rgba(29,29,31,0.03)]">
                    <Monitor className="h-3.5 w-3.5 shrink-0 text-ink" strokeWidth={1.8} />
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-semibold text-ink">Beam App</div>
                      <div className="text-[11px] text-muted">Desktop app</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 rounded-lg border border-hairline bg-surface px-3 py-2 shadow-[0_1px_2px_rgba(29,29,31,0.03)]">
                    <Database className="h-3.5 w-3.5 shrink-0 text-cobalt" strokeWidth={1.8} />
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-semibold text-ink">Local Folder</div>
                      <div className="truncate font-sans text-[10.5px] text-muted">
                        Shelf, clipboard, schedule
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 rounded-lg border border-hairline bg-surface px-3 py-2 shadow-[0_1px_2px_rgba(29,29,31,0.03)]">
                    <KeyRound className="h-3.5 w-3.5 shrink-0 text-ink" strokeWidth={1.8} />
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-semibold text-ink">Windows Lock</div>
                      <div className="text-[11px] text-muted">Saved sign-ins</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative flex items-center justify-center py-2 md:px-1.5 md:py-0">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-1/2 h-px overflow-hidden bg-hairline md:inset-x-auto md:inset-y-0 md:left-1/2 md:h-auto md:w-px"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-1/2 hidden h-0.5 -translate-y-1/2 overflow-hidden md:block"
                >
                  <span className="beam-pulse-x block h-0.5 w-4 rounded-full bg-cobalt" />
                </div>
                <div className="relative z-10 inline-flex items-center gap-1 rounded-lg border border-bevel bg-surface px-2.5 py-1.5 text-[10.5px] font-semibold text-ink shadow-[inset_0_1px_0_#ffffff,0_1px_2px_rgba(29,29,31,0.04)]">
                  <span>Direct</span>
                  <ArrowRight className="hidden h-3 w-3 text-cobalt md:inline" strokeWidth={2} />
                  <ArrowDown className="inline h-3 w-3 text-cobalt md:hidden" strokeWidth={2} />
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-hairline bg-paper p-3.5">
                <span className="text-[12px] font-bold text-ink">Your Services</span>

                <div className="mt-3 space-y-2">
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-hairline bg-surface px-2.5 py-2 shadow-[0_1px_2px_rgba(29,29,31,0.03)]">
                    <span className="text-[12px] font-semibold text-ink">Google Calendar</span>
                    <span className="kbd-cap text-[10px]">Events</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-hairline bg-surface px-2.5 py-2 shadow-[0_1px_2px_rgba(29,29,31,0.03)]">
                    <span className="text-[12px] font-semibold text-ink">Spotify</span>
                    <span className="kbd-cap text-[10px]">Music</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-hairline bg-surface px-2.5 py-2 shadow-[0_1px_2px_rgba(29,29,31,0.03)]">
                    <span className="text-[12px] font-semibold text-ink">Maps</span>
                    <span className="kbd-cap text-[10px]">Travel time</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-bevel bg-paper px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <Ban className="h-3.5 w-3.5 shrink-0 text-muted" strokeWidth={1.85} />
                <span className="text-[12px] font-bold text-ink">Direct connection only</span>
              </div>
              <span className="font-sans text-[10.5px] font-medium tabular-nums text-muted">
                Stored on your PC
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
