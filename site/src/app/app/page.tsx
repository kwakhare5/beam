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
          className="btn-hairline inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-medium text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          Back
        </Link>
      </header>

      <main id="content" className="mx-auto w-full max-w-5xl px-4 pb-6">
        <BeamShell layout="sandbox" />
      </main>
    </div>
  );
}
