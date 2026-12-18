import React from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight, Ban, Database, KeyRound, Monitor } from 'lucide-react';
import { PRIVACY_PROOFS } from '../../content/site';

export function PrivacySection() {
  return (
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
            Beam runs right on your Windows 11 PC with no Beam servers, no tracking of your files or
            clipboard, and direct sign-in to your accounts.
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
                      <div className="text-[12.5px] font-semibold text-ink">Private PC Folder</div>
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
  );
}
