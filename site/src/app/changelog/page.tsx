import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';
import { RELEASE_URL } from '../../content/site';

export const metadata = {
  title: 'Changelog',
  description: 'Release notes and version history for Beam on Windows 11.',
  alternates: { canonical: '/changelog' },
};

const RELEASES = [
  {
    version: 'v0.1.0',
    date: 'December 18, 2026',
    title: 'Initial Windows release',
    items: [
      'The Windows installer and release notes are available on GitHub.',
      'The website preview may include features that differ from the released version.',
    ],
  },
];

export default function ChangelogPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink">
      <SiteHeader />
      <main id="content" className="mx-auto w-full max-w-7xl flex-1 px-5 py-16 sm:px-10 sm:py-24 lg:px-16">
        <div className="max-w-5xl">
          <div className="mb-8 inline-flex items-center rounded-full border border-hairline bg-feature-music-bg px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-ink">Beam / Changelog</div>
          <h1 className="max-w-4xl text-[42px] font-bold leading-[1.04] tracking-[-0.04em] sm:text-[64px] lg:text-[72px]">Changelog</h1>
          <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-ink sm:text-[20px]">
            What's new in Beam for Windows 11.
          </p>

          <div className="mt-16 max-w-4xl space-y-4">
            {RELEASES.map((release) => (
              <div key={release.version} className="rounded-3xl border border-hairline bg-paper p-7 sm:p-10">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="rounded-md border border-bevel bg-surface px-2 py-0.5 text-[12px] font-semibold text-ink shadow-[inset_0_1px_0_#ffffff,0_1px_1px_rgba(29,29,31,0.04)]">
                    {release.version}
                  </span>
                  <span className="text-[12px] text-muted">{release.date}</span>
                </div>
                <h2 className="mt-8 text-[26px] font-bold tracking-[-0.03em]">{release.title}</h2>
                <ul className="mt-5 list-disc space-y-3 pl-5 text-[16px] leading-relaxed text-ink">
                  {release.items.map((entry) => (
                    <li key={entry}>{entry}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="btn-hairline inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-semibold text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              Back to Beam
            </Link>
            <a
              href={RELEASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-hairline inline-flex min-h-11 items-center rounded-lg px-3.5 text-[13px] font-semibold text-ink"
            >
              GitHub Releases
            </a>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
