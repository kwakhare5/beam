import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { BrandLockup } from '../../components/brand';
import { BeamShell } from '../../components/beam-shell/BeamShell';

export const metadata = {
  title: 'App',
};

export default function AppPage() {
  return (
    <div className="paper-grain min-h-screen bg-paper text-ink">
      <header className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="transition-opacity hover:opacity-80">
          <BrandLockup size={24} />
        </Link>
        <Link
          href="/"
          className="btn-hairline inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[12.5px] font-medium text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          Back
        </Link>
      </header>

      <main id="content" className="mx-auto w-full max-w-5xl px-4 pb-4">
        <BeamShell layout="sandbox" />

        <p className="mt-2.5 text-center text-[11px] text-muted">
          <kbd className="kbd-cap text-[10px]">Alt + Space</kbd> open ·{' '}
          <kbd className="kbd-cap text-[10px]">Ctrl + 1–6</kbd> switch ·{' '}
          <kbd className="kbd-cap text-[10px]">Esc</kbd> collapse · Right-click or drop files on pill
        </p>
      </main>
    </div>
  );
}
