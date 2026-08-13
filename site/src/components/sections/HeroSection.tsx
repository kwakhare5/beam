'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { StarLogo } from '@ui/components/brand';
import { Windows11Mark } from '@ui/components/icons';
import { DOWNLOAD_URL } from '../../content/site';
import { HeroStage } from '../hero-stage';

export function HeroSection() {
  const [downloadHover, setDownloadHover] = useState(false);

  return (
    <section className="px-5 pb-14 pt-12 sm:px-8 sm:pb-20 sm:pt-18">
      <div className="mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-paper px-3 py-1 text-[12px] font-medium text-ink shadow-[inset_0_1px_0_#ffffff,0_1px_2px_rgba(29,29,31,0.04)]">
          <span className="h-1.5 w-1.5 rounded-full bg-cobalt" aria-hidden="true" />
          <span>Windows 11 utility bar</span>
        </div>

        <h1 className="mt-5 flex flex-nowrap items-center justify-center gap-x-2.5 text-[clamp(2.2rem,6vw,4.15rem)] font-extrabold leading-[1.03] text-ink sm:gap-x-3.5">
          <span>meet</span>
          <span className="inline-flex shrink-0 -translate-y-[0.04em] items-center justify-center whitespace-nowrap">
            <StarLogo
              size={64}
              interactive
              happyBlink={downloadHover}
              className="block h-[1.28em] w-[1.28em]"
            />
          </span>
          <span>beam</span>
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-[16px] leading-relaxed text-ink sm:text-[18.5px]">
          Your calendar, music, files, and clipboard.{' '}
          <span className="text-muted">
            One <kbd className="kbd-cap text-[13px] text-ink">Alt+Space</kbd> away.
          </span>
        </p>

        <div id="hero-cta" className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <a
            href={DOWNLOAD_URL}
            download="Beam-Setup.exe"
            onMouseEnter={() => setDownloadHover(true)}
            onMouseLeave={() => setDownloadHover(false)}
            onFocus={() => setDownloadHover(true)}
            onBlur={() => setDownloadHover(false)}
            className="btn-graphite inline-flex h-10 items-center gap-2 rounded-lg px-4 text-[13.5px] font-semibold text-white"
          >
            <Windows11Mark size={16} />
            <span>Download for Windows 11</span>
          </a>
          <Link
            href="/app"
            className="btn-hairline inline-flex h-10 items-center rounded-lg px-4 text-[13.5px] font-semibold text-ink"
          >
            Try it live
          </Link>
        </div>
      </div>

      <div className="mt-10 sm:mt-12">
        <HeroStage />
      </div>

      {/* Compact 5-windows vs 1-pill comparison strip */}
      <div className="mx-auto mt-6 grid max-w-3xl grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-hairline bg-paper px-4 py-3">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              Without Beam
            </div>
            <div className="mt-0.5 text-[13px] font-semibold text-ink">
              5 open tabs &amp; tray clutter
            </div>
          </div>
          <div className="flex items-center -space-x-1.5" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="h-5 w-6 rounded border border-bevel bg-surface/80 shadow-2xs"
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-bevel bg-surface px-4 py-3 shadow-[0_2px_10px_-6px_rgba(29,29,31,0.08)]">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-cobalt">
              With Beam
            </div>
            <div className="mt-0.5 text-[13px] font-semibold text-ink">
              One 34px bar above your taskbar
            </div>
          </div>
          <kbd className="kbd-cap shrink-0 text-[11px] text-ink">Alt+Space</kbd>
        </div>
      </div>
    </section>
  );
}
