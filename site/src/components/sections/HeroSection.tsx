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
    <section className="pb-16 pt-12 sm:pb-24 sm:pt-20">
      <div className="mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center rounded-lg border border-hairline bg-paper px-3 py-1 text-[12px] font-medium text-muted shadow-[inset_0_1px_0_#ffffff,0_1px_2px_rgba(29,29,31,0.04)]">
          <span>Windows 11</span>
        </div>

        <h1 className="mt-5 flex flex-nowrap items-center justify-center gap-x-2.5 text-[clamp(2rem,6vw,4rem)] font-extrabold leading-[1.04] text-ink sm:gap-x-3.5">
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

        <p className="mx-auto mt-4 max-w-2xl text-[16px] leading-relaxed text-muted sm:text-[18px]">
          Your calendar, music, files, and clipboard. One{' '}
          <kbd className="kbd-cap text-[13px]">Alt+Space</kbd> away.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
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
    </section>
  );
}
