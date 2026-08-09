'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { StarLogo } from '@ui/components/brand';
import { Windows11Mark } from '@ui/components/icons';
import { DOWNLOAD_URL } from '../../content/site';
import { HeroStage } from '../hero-stage';

export function HeroSection() {
  const [downloadHover, setDownloadHover] = useState(false);

  return (
    <section className="pb-16 pt-12 sm:pb-24 sm:pt-20">
      <div className="mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center rounded-lg border border-hairline bg-surface px-3 py-1 text-[12px] font-medium text-muted">
          <span>Windows 11</span>
        </div>

        <h1 className="mt-5 flex flex-wrap items-center justify-center gap-x-3 text-[clamp(2.35rem,5vw,3.75rem)] font-extrabold leading-[1.04]">
          <span>meet</span>
          <span className="-mx-[0.06em] inline-flex shrink-0 -translate-y-[0.06em] items-center justify-center whitespace-nowrap">
            <StarLogo
              size={48}
              variant="b"
              interactive
              happyBlink={downloadHover}
              className="block h-[1.16em] w-[1.16em]"
            />
          </span>
          <span>beam.</span>
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-[16px] leading-relaxed text-muted sm:text-[18px]">
          Your day, music, files, and clipboard — one{' '}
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
