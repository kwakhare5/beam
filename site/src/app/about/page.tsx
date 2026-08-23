import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { StarLogo } from '@ui/components/brand';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';
import { REPO_URL, TRUST_POINTS } from '../../content/site';

export const metadata = {
  title: 'About',
  description:
    'Learn how Beam keeps your calendar, music, files, and clipboard fast and private on Windows 11.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink">
      <SiteHeader />
      <main id="content" className="mx-auto w-full max-w-6xl flex-1 border-x border-hairline px-5 py-16 sm:px-8 sm:py-24">
        <div className="max-w-3xl">
          <div className="mb-6 text-[11px] font-semibold uppercase tracking-[0.12em] text-cobalt">Beam / About</div>
          <StarLogo size={48} />
          <h1 className="mt-5 text-[36px] font-bold leading-[1.1] tracking-[-0.028em] sm:text-[48px]">About Beam</h1>
          <p className="mt-5 max-w-2xl text-[16px] leading-relaxed text-muted sm:text-[18px]">
            A Windows 11 bar for your calendar, music, files, and clipboard, with source on GitHub.
          </p>

          <div className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {TRUST_POINTS.map((point) => (
              <div key={point.title} className="rounded-2xl border border-hairline bg-paper p-6">
                <h2 className="text-[16px] font-bold text-ink">{point.title}</h2>
                <p className="mt-2 text-[14px] leading-relaxed text-muted">{point.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="btn-hairline inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-semibold text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              Back to Beam
            </Link>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-hairline inline-flex h-9 items-center rounded-lg px-3.5 text-[13px] font-semibold text-ink"
            >
              Source on GitHub
            </a>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
