'use client';

import { useState } from 'react';
import { Check, Copy, Monitor } from 'lucide-react';
import { REPO, SITE_URL } from '../content/site';
import { LiveDemo } from './live-demo';
import { ShowcaseFrame } from './showcase-frame';

export function HeroStage() {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    try {
      const url = typeof window !== 'undefined' ? window.location.href : SITE_URL;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div id="demo" className="w-full">
      {/* Desktop: pill only */}
      <div className="hidden justify-center py-2 sm:flex">
        <LiveDemo />
      </div>

      {/* Mobile (< 640px): real UI preview + Windows desktop notice */}
      <div className="overflow-hidden rounded-2xl border border-hairline bg-surface sm:hidden">
        <ShowcaseFrame
          mode="music"
          title="Beam panel preview"
          initialScale={0.68}
          className="relative flex w-full justify-center overflow-hidden border-b border-hairline bg-hover/65 py-3"
        />

        <div className="p-5">
          <div className="flex items-center gap-2 text-[14px] font-semibold text-ink">
            <Monitor className="h-4 w-4 text-muted" strokeWidth={1.8} />
            <span>Switch to Windows desktop for the live bar</span>
          </div>
          <p className="mt-1.5 text-[14px] leading-relaxed text-muted">
            Beam is a Windows 11 app. Open this page on a Windows PC to try the interactive bar.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-ink px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-black"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Link copied' : 'Copy page link'}
            </button>
            <a
              href={REPO}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-hairline bg-surface px-4 py-2 text-[13px] font-medium text-ink transition-colors hover:bg-hover"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
