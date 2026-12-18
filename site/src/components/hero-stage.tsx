'use client';

import React from 'react';
import { Search, Volume2, Wifi } from 'lucide-react';
import { BeamShell } from './beam-shell/BeamShell';
import { Windows11Mark } from './icons';

export function HeroStage() {
  return (
    <div className="mx-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-hairline bg-surface shadow-[0_20px_50px_-24px_rgba(28,29,34,0.12)]">
      {/* Subtle Windows 11-inspired desktop canvas */}
      <div className="dot-grid-bg overflow-x-auto bg-paper/75 px-3 pb-4 pt-6 sm:px-6 sm:pt-8">
        <div className="mx-auto flex min-w-[600px] justify-center">
          <BeamShell layout="hero" initialOpen frameless />
        </div>
      </div>

      {/* Minimal Windows 11-inspired taskbar frame */}
      <div
        aria-hidden="true"
        className="flex h-11 items-center justify-between border-t border-hairline bg-surface px-4 text-muted"
      >
        <div className="hidden items-center gap-2 text-[11.5px] font-medium sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-hairline" />
          <span>Desktop 1</span>
        </div>

        <div className="mx-auto flex items-center gap-1.5 sm:mx-0">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-hairline bg-paper text-ink">
            <Windows11Mark size={13} />
          </span>
          <span className="inline-flex h-7 items-center gap-1.5 rounded-md border border-hairline bg-paper px-2.5 text-[11px] font-medium text-muted">
            <Search className="h-3 w-3" strokeWidth={1.75} />
            <span className="hidden sm:inline">Search</span>
          </span>
          <span className="h-7 w-7 rounded-md border border-hairline/70 bg-paper/60" />
          <span className="h-7 w-7 rounded-md border border-hairline/70 bg-paper/60" />
          <span className="relative inline-flex h-7 w-7 items-center justify-center rounded-md border border-bevel bg-hover/60">
            <span className="h-2 w-2 rounded-full bg-ink" />
            <span className="absolute bottom-0.5 h-0.5 w-2.5 rounded-sm bg-ink" />
          </span>
        </div>

        <div className="hidden items-center gap-2.5 text-[11px] font-medium text-muted sm:flex">
          <Wifi className="h-3.5 w-3.5" strokeWidth={1.75} />
          <Volume2 className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span className="tabular-nums text-ink">10:42 AM</span>
        </div>
      </div>
    </div>
  );
}
