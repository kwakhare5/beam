import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { BeamShell } from '../../components/beam-shell/BeamShell';
import { BrandLockup } from '../../components/brand';

export const metadata = {
  title: 'App',
};

export default function AppPage() {
  return (
    <div className="paper-grain flex min-h-screen flex-col bg-paper text-ink">
      <header className="mx-auto flex h-14 w-full max-w-6xl shrink-0 items-center justify-between px-5 sm:px-8">
        <Link href="/" className="transition-opacity hover:opacity-80">
          <BrandLockup size={24} interactive />
        </Link>
        <Link
          href="/"
          className="btn-hairline inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-semibold text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          Back
        </Link>
      </header>

      <main
        id="content"
        className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 pb-6 pt-2"
      >
        <BeamShell layout="sandbox" initialOpen />

        <p className="mt-3 text-center text-[11px] text-muted">
          <kbd className="kbd-cap text-[10px]">/</kbd> Search &amp;{' '}
          <kbd className="kbd-cap text-[10px]">&gt;</kbd> Commands ·{' '}
          <kbd className="kbd-cap text-[10px]">Ctrl + 1–5</kbd> tabs ·{' '}
          <kbd className="kbd-cap text-[10px]">↑ / ↓</kbd> +{' '}
          <kbd className="kbd-cap text-[10px]">Enter</kbd> act ·{' '}
          <kbd className="kbd-cap text-[10px]">Esc</kbd> collapse · Right-click pill
        </p>
      </main>
    </div>
  );
}
