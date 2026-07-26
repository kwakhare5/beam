import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';

export const metadata = {
  title: 'Changelog',
};

export default function ChangelogPage() {
  return (
    <div className="paper-grain flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader />
      <main id="content" className="mx-auto w-full max-w-3xl flex-1 px-5 py-14 sm:px-8">
        <span className="text-[12px] font-semibold uppercase tracking-wider text-muted">
          Roadmap &amp; Releases
        </span>
        <h1 className="mt-2 text-[32px] font-bold">Beam Revamp Changelog</h1>
        <p className="mt-3 text-[16px] leading-relaxed text-muted">
          Tracking milestones as Beam evolves into a unified Hardware Paper command pill for Windows
          11.
        </p>

        <div className="mt-8 space-y-4">
          <div className="card-paper rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold text-ink">In Active Development</span>
              <span className="text-[12px] text-muted">Hardware Paper Redesign</span>
            </div>
            <h2 className="mt-2 text-[18px] font-bold">
              Unified Hardware Paper Panel &amp; Global Alt + Space Commands
            </h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[14px] text-muted">
              <li>
                Unified every view inside a bounded 600px adaptive Hardware Paper shell with strict
                monochrome surfaces and 3-variant button grammar.
              </li>
              <li>
                Added a top global Search &amp; <kbd className="kbd-cap text-[11px]">&gt;</kbd>{' '}
                Command bar so <kbd className="kbd-cap text-[11px]">Alt + Space</kbd> lets you jump
                straight to events, clipboard items, files, or quick timers.
              </li>
              <li>
                Replaced nested sub-menus and icon rails with a single-level horizontal tab strip
                (Today, Calendar, Files, Clipboard, Music).
              </li>
              <li>
                Connected the homepage hero and live feature walkthrough directly to the shared
                BeamShell component with zero duplicate mock cards.
              </li>
            </ul>
          </div>
        </div>

        <Link
          href="/"
          className="btn-hairline mt-8 inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-semibold text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          Back to Beam
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
