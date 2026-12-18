import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { BrandLockup } from '@ui/components/brand';
import { SandboxStage } from '../../components/sandbox-stage';

export const metadata = {
  title: 'Try Beam Live',
  description:
    'Try Beam in an interactive browser sandbox: explore Today, Calendar, Files, Clipboard, and Music.',
  alternates: { canonical: '/app' },
};

export default function AppPage() {
  return (
    <div className="paper-grain flex min-h-screen flex-col bg-surface text-ink">
      <header className="sticky top-0 z-40 shrink-0 border-b border-hairline bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="transition-opacity hover:opacity-80">
            <BrandLockup size={26} />
          </Link>
          <Link
            href="/"
            className="btn-hairline inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-semibold text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            Back
          </Link>
        </div>
      </header>

      <main
        id="content"
        className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 pb-6 pt-2"
      >
        <SandboxStage />

        <p className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-[11.5px] text-muted">
          <span>
            <kbd className="kbd-cap text-[10px]">/</kbd> Search
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <kbd className="kbd-cap text-[10px]">&gt;</kbd> Actions
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <kbd className="kbd-cap text-[10px]">Ctrl+1–5</kbd> Views
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <kbd className="kbd-cap text-[10px]">Esc</kbd> Close
          </span>
          <span aria-hidden="true">·</span>
          <span>Right-click pill</span>
        </p>
      </main>
    </div>
  );
}
