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
    <div className="flex min-h-screen flex-col bg-surface text-site-ink">
      <header className="sticky top-0 z-40 shrink-0 border-b border-site-line bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="transition-opacity hover:opacity-80">
            <BrandLockup size={26} />
          </Link>
          <Link
            href="/"
            className="btn-hairline inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-semibold text-site-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            Back
          </Link>
        </div>
      </header>

      <main
        id="content"
        className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center px-4 pb-12 pt-8 sm:pt-12"
      >
        <div className="mb-6 hidden w-full items-end justify-between gap-6 md:flex">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-cobalt">Interactive preview</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">Get to know Beam</h1>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-site-body">Choose a view in the bar to explore your day, files, clipboard, and music.</p>
        </div>
        <p className="mb-6 w-full rounded-2xl border border-site-line bg-site-canvas px-5 py-3.5 text-sm text-site-body">
          <strong className="text-site-ink">Demo:</strong> This experience uses sample data and simulated actions.
        </p>
        <SandboxStage />
      </main>
    </div>
  );
}
