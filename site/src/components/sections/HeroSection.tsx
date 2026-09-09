'use client';

import { useState } from 'react';
import Link from 'next/link';
import { StarLogo } from '@ui/components/brand';
import { Windows11Mark } from '@ui/components/icons';
import { DOWNLOAD_URL } from '../../content/site';
import { HeroStage } from '../hero-stage';

export function HeroSection() {
  const [downloadHover, setDownloadHover] = useState(false);

  return (
    <section className="overflow-hidden bg-surface px-5 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-20">
      <div className="grid gap-8 lg:grid-cols-[1fr_18rem] lg:items-end lg:gap-16">
      <div className="max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-100 px-3 py-1 text-[12px] font-medium text-ink">
          <StarLogo size={18} interactive happyBlink={downloadHover} />
          <span>Beam for Windows 11</span>
        </div>

        <h1 className="mt-6 text-[clamp(2.6rem,6vw,4.8rem)] font-extrabold leading-[1.03] tracking-[-0.04em] text-ink">
          Less searching. <span className="text-[#b7470e]">More doing.</span>
        </h1>

        <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-ink sm:text-[18.5px]">
          A little space for your calendar, music, files, and clipboard.{' '}
          <span className="text-muted">
            One <kbd className="kbd-cap text-[13px] text-ink">Alt+Space</kbd> away.
          </span>
        </p>

        <div id="hero-cta" className="mt-7 flex flex-wrap items-center gap-3">
          <a
            href={DOWNLOAD_URL}
            download="Beam-Setup.exe"
            onMouseEnter={() => setDownloadHover(true)}
            onMouseLeave={() => setDownloadHover(false)}
            onFocus={() => setDownloadHover(true)}
            onBlur={() => setDownloadHover(false)}
            className="inline-flex bg-[#174bb8] hover:bg-[#103b98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174bb8] h-10 items-center gap-2 rounded-lg px-4 text-[13.5px] font-semibold text-white"
          >
            <Windows11Mark size={16} />
            <span>Download for Windows 11</span>
          </a>
          <Link
            href="/app"
            className="btn-hairline inline-flex h-10 items-center rounded-lg px-4 text-[13.5px] font-semibold text-ink"
          >
            Explore the demo
          </Link>
        </div>
        <p className="mt-4 text-xs text-muted">Windows 11 · Demo uses sample data and simulated actions</p>
      </div>
      <div className="border-l-2 border-orange-200 pl-5 text-sm leading-relaxed text-muted">
        <p className="font-semibold text-ink">A small space for your day</p>
        <p className="mt-2">See what is next, find what you need, and get back to what you were doing.</p>
      </div>
      </div>

      <div className="mt-12 sm:mt-16">
        <HeroStage />
      </div>

    </section>
  );
}
