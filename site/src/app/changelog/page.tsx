import React from 'react';
import Link from 'next/link';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';

export const metadata = {
  title: 'Changelog',
};

export default function ChangelogPage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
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
          <div className="rounded-2xl border border-hairline bg-surface p-6">
            <div className="flex items-center justify-between">
              <span className="font-[family-name:var(--font-mono)] text-[12px] font-semibold text-cobalt">
                In Active Development
              </span>
              <span className="text-[12px] text-muted">Revamp</span>
            </div>
            <h2 className="mt-2 text-[18px] font-bold">Website, Brand System &amp; Core Spec</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[14px] text-muted">
              <li>Locked refined Beam Star logo marks (`beam-mark-b.svg`, `beam-mark-c.svg`).</li>
              <li>Adopted Pixel-Pop accent palette (`#286EF9`, `#FB7C01`, `#894EF0`, `#F12B93`, `#10A760`, `#E5A915`).</li>
              <li>Designed bottom-center adaptive shell + 6 core productivity surfaces.</li>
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
