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
      <main id="content" className="mx-auto w-full max-w-6xl flex-1 border-x border-hairline px-5 py-16 sm:px-8 sm:py-24">
        <div className="max-w-3xl">
          <div className="mb-6 text-[11px] font-semibold uppercase tracking-[0.12em] text-cobalt">Beam / Changelog</div>
          <h1 className="text-[36px] font-bold leading-[1.1] tracking-[-0.028em] sm:text-[48px]">Changelog</h1>
          <p className="mt-5 max-w-2xl text-[16px] leading-relaxed text-muted sm:text-[18px]">
            Releases and updates for Beam on Windows 11.
          </p>

          <div className="mt-12 space-y-4">
            {RELEASES.map((release) => (
              <div key={release.version} className="rounded-2xl border border-hairline bg-paper p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="rounded-md border border-bevel bg-surface px-2 py-0.5 text-[12px] font-semibold text-ink shadow-[inset_0_1px_0_#ffffff,0_1px_1px_rgba(29,29,31,0.04)]">
                    {release.version}
                  </span>
                  <span className="text-[12px] text-muted">{release.date}</span>
                </div>
                <h2 className="mt-2.5 text-[18px] font-bold">{release.title}</h2>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[14px] leading-relaxed text-muted">
                  {release.items.map((entry) => (
                    <li key={entry}>{entry}</li>
                  ))}
                </ul>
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
              href={RELEASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-hairline inline-flex h-9 items-center rounded-lg px-3.5 text-[13px] font-semibold text-ink"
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
