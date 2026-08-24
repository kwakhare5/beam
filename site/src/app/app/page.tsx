import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { BrandLockup } from '@ui/components/brand';
import { SandboxStage } from '../../components/sandbox-stage';

export const metadata = {
  title: 'Explore the Beam Demo',
  description:
    'Explore Today, Calendar, Files, Clipboard, and Music in a browser demo with sample data and simulated actions.',
  alternates: { canonical: '/app' },
};

export default function AppPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink">
      <header className="sticky top-0 z-40 shrink-0 border-b border-hairline bg-surface/95 backdrop-blur-md">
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
        className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 pb-8 pt-4"
      >
        <p className="mb-4 w-full rounded-lg border border-hairline bg-surface px-4 py-3 text-sm text-ink">
          <strong>Demo:</strong> This experience uses sample data and simulated actions.
        </p>
        <SandboxStage />
      </main>
    </div>
  );
}
