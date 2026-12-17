import React from 'react';
import Link from 'next/link';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';

export const metadata = {
  title: 'Changelog',
};

export default function ChangelogPage() {
  return (
    <div className="paper-grain min-h-screen bg-paper text-ink">
      <SiteHeader />
      <main id="content" className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8">
        <span className="text-[12px] font-semibold uppercase tracking-wider text-cobalt">
          Roadmap &amp; Releases
        </span>
        <h1 className="mt-2 text-[32px] font-bold">Beam Revamp Changelog</h1>
        <p className="mt-3 text-[16px] leading-relaxed text-muted">
          Tracking milestones as Beam evolves into a complete bottom-center Windows 11 command pill.
        </p>

        <div className="mt-8 space-y-4">
          <div className="card-paper rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold text-ink">
                In Active Development
              </span>
              <span className="text-[12px] text-muted">Revamp</span>
            </div>
            <h2 className="mt-2 text-[18px] font-bold">Website, Design System &amp; BeamShell</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[14px] text-muted">
              <li>Locked refined Beam Star logo marks (beam-mark-b.svg and beam-mark-c.svg).</li>
              <li>Adopted calm monochrome Hardware Paper surfaces and lightweight hairline craft.</li>
              <li>Built one shared BeamShell module wired to core engines across Hero and /app.</li>
            </ul>
          </div>
        </div>

        <Link href="/" className="mt-8 inline-block text-[14px] font-semibold text-cobalt hover:underline">
          ← Back to Beam
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
