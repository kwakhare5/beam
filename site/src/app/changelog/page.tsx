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
    title: 'Hardware Paper Panel, Global Search & Full Integrations',
    items: [
      'Fixed pill and panel window bounds, drag-anchor alignment, and dynamic pill resizing across 100%–150% DPI scaling.',
      'Unified Today, Calendar, Files (Shelf + source-grouped Downloads), Clipboard History, and Music inside one compact left-rail panel.',
      'Added Windows SMTC media controls, Spotify PKCE connect & search, multi-account Google Calendar sync, and OSRM Time-to-Leave alerts.',
      'Added persistent main-owned Focus Timer, non-stacking priority Alert Queue, editable ignored clipboard apps, and shortcut rebinding.',
    ],
  },
  {
    version: 'v0.1.2',
    date: 'November 2026',
    title: 'Auto-Updater, Multi-Session SMTC & Native Drag-Out',
    items: [
      'Added GitHub Releases automatic updates via electron-updater and Windows Registry startup toggle.',
      'Ported BeamBridge (.NET 10) for fullscreen auto-hide, CF_HDROP batch copy, and native file drag-out.',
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
          Releases and improvements for the Windows 11 floating quick bar.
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
