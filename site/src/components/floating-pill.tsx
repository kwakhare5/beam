'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { StarLogo } from '@ui/components/brand';
import { Windows11Mark } from '@ui/components/icons';
import { DOWNLOAD_URL } from '../content/site';

/**
 * Scroll-activated dark floating pill matching Beam's resting desktop capsule.
 * Docks smoothly from the hero demo down to bottom-center as you scroll past the hero,
 * and returns cleanly when you scroll back up or reach the bottom Download section.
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
      const nextVisible = heroBottom < -140 && !inBottomSection;
      if (!nextVisible && containerRef.current?.contains(document.activeElement)) {
        (document.activeElement as HTMLElement).blur();
      }
      document.body.classList.toggle('beam-pill-docked', nextVisible);
      setVisible(nextVisible);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      document.body.classList.remove('beam-pill-docked');
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden={!visible}
      className={`fixed bottom-5 left-1/2 z-40 hidden -translate-x-1/2 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:block ${
        visible
          ? 'visible pointer-events-auto translate-y-0 scale-100 opacity-100 delay-100'
          : 'invisible pointer-events-none -translate-y-6 scale-90 opacity-0'
      }`}
    >
      <div className="pill-rest inline-flex h-11 items-center gap-1.5 rounded-full p-1.5 pl-2.5 text-white">
        <span className="inline-flex items-center gap-2 pr-1">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-sm">
            <StarLogo size={16} />
          </span>
          <span className="font-[family-name:var(--font-display)] text-[13.5px] font-semibold tracking-tight text-white">
            beam
          </span>
        </span>
        <span className="mx-1 h-4 w-px bg-white/15" aria-hidden="true" />
        <Link
          href="/app"
          tabIndex={visible ? 0 : -1}
          className="inline-flex h-8 items-center rounded-full px-3.5 text-[13px] font-medium text-white/80 transition-colors hover:bg-white/12 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Try demo
        </Link>
        <a
          href={DOWNLOAD_URL}
          download="Beam-Setup.exe"
          tabIndex={visible ? 0 : -1}
          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-4 text-[13px] font-semibold text-ink shadow-sm transition-colors hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <Windows11Mark size={13} />
          <span>Download</span>
        </a>
      </div>
    </div>
  );
}
