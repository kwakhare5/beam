import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';
import { RELEASE_URL } from '../../content/site';

export const metadata = {
  title: 'Changelog',
};

const RELEASES = [
  {
    version: 'v0.2.0',
    date: 'December 2026',
    title: 'Unified quick panel, global search, and live integrations',
    items: [
      'Refined pill and panel sizing, drag-to-dock snapping, and crisp layout across Windows display scaling.',
      'Brought Today, Calendar, Files, Clipboard History, and Music together behind a compact side rail.',
      'Added universal Windows media controls, Spotify sign-in and song search, multi-account Google Calendar sync, and Time-to-Leave alerts.',
      'Added a persistent Focus Timer, a non-stacking alert queue, editable ignored clipboard apps, and custom global shortcuts.',
    ],
  },
  {
    version: 'v0.1.2',
    date: 'November 2026',
    title: 'Automatic updates, media switching, and native drag-out',
    items: [
      'Added automatic app updates from GitHub Releases and an optional launch-at-startup setting.',
      'Added fullscreen auto-hide, multi-file clipboard copying, and dragging shelf files straight into other Windows apps.',
    ],
  },
];

export default function ChangelogPage() {
  return (
    <div className="paper-grain flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader />
      <main id="content" className="mx-auto w-full max-w-3xl flex-1 px-5 py-14 sm:px-8">
        <span className="text-[12px] font-semibold uppercase tracking-wider text-muted">
          Roadmap &amp; Releases
        </span>
        <h1 className="mt-2 text-[32px] font-bold">What&apos;s New in Beam</h1>
        <p className="mt-3 text-[16px] leading-relaxed text-muted">
          Releases and updates for Beam on Windows 11.
        </p>

        <div className="mt-8 space-y-4">
          {RELEASES.map((release) => (
            <div key={release.version} className="card-paper rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <span className="rounded-md border border-hairline bg-paper px-2 py-0.5 text-[12px] font-semibold text-ink">
                  {release.version}
                </span>
                <span className="text-[12px] text-muted">{release.date}</span>
              </div>
              <h2 className="mt-2.5 text-[18px] font-bold">{release.title}</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[14px] text-muted">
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
            className="btn-hairline inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-semibold text-ink"
          >
            GitHub Releases
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </a>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
