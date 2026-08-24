import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';
import { REPO_URL } from '../../content/site';

export const metadata = {
  title: 'Privacy',
  description:
    'Beam stores clipboard history, file shortcuts, and encrypted OAuth logins locally on your Windows 11 PC.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink">
      <SiteHeader />
      <main id="content" className="mx-auto w-full max-w-7xl flex-1 px-5 py-16 sm:px-10 sm:py-24 lg:px-16">
        <div className="max-w-5xl">
          <div className="mb-8 inline-flex items-center rounded-full border border-hairline bg-feature-calendar-bg px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-ink">Beam / Privacy</div>
          <h1 className="max-w-4xl text-[42px] font-bold leading-[1.04] tracking-[-0.04em] sm:text-[64px] lg:text-[72px]">How Beam protects your data</h1>
          <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-ink sm:text-[20px]">
            Beam keeps history and account tokens on your computer. Connected services and optional travel
            estimates send information to their providers.
          </p>

          <div className="mt-16 max-w-4xl divide-y divide-hairline rounded-3xl border border-hairline bg-paper px-6 text-[16px] leading-relaxed text-ink sm:px-9">
            <div className="py-8 sm:grid sm:grid-cols-[13rem_1fr] sm:gap-8">
              <h2 className="text-[18px] font-bold tracking-[-0.02em] text-ink">App updates</h2>
              <p className="mt-3 sm:mt-0">The installed app checks for updates and downloads available updates automatically.</p>
            </div>
            <div className="py-8 sm:grid sm:grid-cols-[13rem_1fr] sm:gap-8">
              <h2 className="text-[18px] font-bold tracking-[-0.02em] text-ink">Website and demo</h2>
              <p className="mt-3 sm:mt-0">
                This website uses Vercel Analytics. The browser demo uses sample data and simulates its actions.
              </p>
            </div>
            <div className="py-8 sm:grid sm:grid-cols-[13rem_1fr] sm:gap-8">
              <h2 className="text-[18px] font-bold tracking-[-0.02em] text-ink">Clipboard and Downloads</h2>
              <p className="mt-3 sm:mt-0">
                Beam automatically captures clipboard history and watches your Downloads folder while it runs.
                Clipboard exclusions are available in Settings; clearing history keeps pinned items.
              </p>
            </div>
            <div className="py-8 sm:grid sm:grid-cols-[13rem_1fr] sm:gap-8">
              <h2 className="text-[18px] font-bold tracking-[-0.02em] text-ink">Direct account sign-in</h2>
              <p className="mt-3 sm:mt-0">
                Google Calendar and Spotify connect straight from your computer in your browser.
                Account tokens are encrypted using Windows protection before they are stored locally.
              </p>
            </div>
            <div className="py-8 sm:grid sm:grid-cols-[13rem_1fr] sm:gap-8">
              <h2 className="text-[18px] font-bold tracking-[-0.02em] text-ink">Password manager protection</h2>
              <p className="mt-3 sm:mt-0">
                Beam filters copies marked as sensitive by Windows and includes a blocklist for
                password managers. You can add apps to the blocklist; no filter can guarantee every
                sensitive copy will be detected.
              </p>
            </div>
            <div className="py-8 sm:grid sm:grid-cols-[13rem_1fr] sm:gap-8">
              <h2 className="text-[18px] font-bold tracking-[-0.02em] text-ink">
                File shortcuts and optional travel alerts
              </h2>
              <p className="mt-3 sm:mt-0">
                Shelf saves only file paths without duplicating files. Downloads groups files by
                source website using the download info Windows saves on disk. Drive times query public
                routing only when you enter a starting address and an event has a location. Addresses
                are sent to Nominatim for geocoding, and coordinates are sent to OSRM for routing.
              </p>
            </div>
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
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-hairline inline-flex min-h-11 items-center rounded-lg px-3.5 text-[13px] font-semibold text-ink"
            >
              Inspect code on GitHub
            </a>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
