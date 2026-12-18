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
    <section className="beam-ground-halo flex min-h-[calc(100svh-4rem)] flex-col justify-center py-12 sm:py-16">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center rounded-lg border border-hairline bg-paper px-3 py-1 text-[12px] font-medium text-muted">
            <span>Windows 11</span>
          </div>

          <h1 className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[clamp(2.5rem,5.2vw,4rem)] font-extrabold leading-[1.04]">
            <span>meet</span>
            <span className="-mx-[0.06em] inline-flex shrink-0 -translate-y-[0.06em] items-center justify-center whitespace-nowrap">
              <StarLogo
                size={48}
                interactive
                happyBlink={downloadHover}
                className="block h-[1.16em] w-[1.16em]"
              />
            </span>
            <span>beam.</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-[16px] leading-relaxed text-muted sm:text-[18px]">
            Your calendar, music, files, and clipboard. One{' '}
            <kbd className="kbd-cap text-[13px]">Alt+Space</kbd> away.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href={DOWNLOAD_URL}
              target="_blank"
              rel="noopener noreferrer"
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
      </div>
    </section>
  );
}
