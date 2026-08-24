'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { StarLogo } from '@ui/components/brand';
import { Windows11Mark } from '@ui/components/icons';
import { DOWNLOAD_URL } from '../content/site';

/**
 * Scroll-activated 38px floating pill modeled after Beam's desktop capsule.
 * Appears once the hero CTA scrolls out of view and hides near the bottom Download section.
 */
export function ScrollFloatingPill() {
  const [visible, setVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      const heroEl = document.getElementById('hero-cta');
      const downloadEl = document.getElementById('download');
      const heroBottom = heroEl ? heroEl.getBoundingClientRect().bottom : 420;
      const downloadTop = downloadEl ? downloadEl.getBoundingClientRect().top : Infinity;
      const inBottomSection = downloadTop < window.innerHeight - 120;
      const nextVisible = heroBottom < 64 && !inBottomSection;
      if (!nextVisible && containerRef.current?.contains(document.activeElement)) {
        (document.activeElement as HTMLElement).blur();
      }
      setVisible(nextVisible);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden={!visible}
      className={`fixed bottom-5 left-1/2 z-40 hidden -translate-x-1/2 transition-all duration-200 sm:block ${
        visible
          ? 'visible pointer-events-auto translate-y-0 opacity-100'
          : 'invisible pointer-events-none translate-y-3 opacity-0'
      }`}
    >
      <div className="pill-paper-shell inline-flex h-[38px] items-center gap-2.5 rounded-full px-2.5">
        <StarLogo size={18} />
        <span className="font-[family-name:var(--font-display)] text-[12.5px] font-bold tracking-tight text-ink">
          beam
        </span>
        <span className="h-3.5 w-px bg-hairline" aria-hidden="true" />
        <Link
          href="/app"
          tabIndex={visible ? 0 : -1}
          className="btn-hairline inline-flex h-6 items-center rounded-full px-2.5 text-[11.5px] font-semibold text-ink"
        >
          Explore demo
        </Link>
        <a
          href={DOWNLOAD_URL}
          download="Beam-Setup.exe"
          tabIndex={visible ? 0 : -1}
          className="btn-graphite inline-flex h-6 items-center gap-1.5 rounded-full px-3 text-[11.5px] font-semibold text-white"
        >
          <Windows11Mark size={12} />
          <span>Download</span>
        </a>
      </div>
    </div>
  );
}
