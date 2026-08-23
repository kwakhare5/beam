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
      <main id="content" className="mx-auto w-full max-w-6xl flex-1 border-x border-hairline px-5 py-16 sm:px-8 sm:py-24">
        <div className="max-w-3xl">
          <div className="mb-6 text-[11px] font-semibold uppercase tracking-[0.12em] text-cobalt">Beam / Privacy</div>
          <h1 className="text-[36px] font-bold leading-[1.1] tracking-[-0.028em] sm:text-[48px]">How Beam protects your data</h1>
          <p className="mt-5 max-w-2xl text-[16px] leading-relaxed text-muted sm:text-[18px]">
            Beam stores its history and account tokens locally. Connected services and optional travel
            estimates send information to their respective providers.
          </p>

          <div className="mt-12 divide-y divide-hairline border-y border-hairline text-[15px] leading-relaxed text-muted">
            <div className="py-6">
              <h2 className="text-[16px] font-bold text-ink">Website and demo</h2>
              <p className="mt-1">
                This website uses Vercel Analytics. The browser demo uses sample data and simulates its actions.
              </p>
            </div>
            <div className="py-6">
              <h2 className="text-[16px] font-bold text-ink">Clipboard and Downloads</h2>
              <p className="mt-1">
                Beam automatically captures clipboard history and watches your Downloads folder while it runs.
                Clipboard exclusions are available in Settings; clearing clipboard history currently removes pinned items too.
              </p>
            </div>
            <div className="py-6">
              <h2 className="text-[16px] font-bold text-ink">Direct account sign-in</h2>
              <p className="mt-1">
                Google Calendar and Spotify connect straight from your computer in your browser.
                Account tokens are encrypted using Windows protection before they are stored locally.
              </p>
            </div>
            <div className="py-6">
              <h2 className="text-[16px] font-bold text-ink">Password manager protection</h2>
              <p className="mt-1">
                Beam filters copies marked as sensitive by Windows and includes a blocklist for
                password managers. You can add apps to the blocklist; no filter can guarantee every
                sensitive copy will be detected.
              </p>
            </div>
            <div className="py-6">
              <h2 className="text-[16px] font-bold text-ink">
                File shortcuts and optional travel alerts
              </h2>
              <p className="mt-1">
                Shelf saves only file paths without duplicating files. Downloads groups files by
                source website using the download info Windows saves on disk. Drive times query public
                routing only when you enter a starting address and an event has a location. Addresses
                are sent to Nominatim for geocoding, and coordinates are sent to OSRM for routing.
              </p>
            </div>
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
              Inspect code on GitHub
            </a>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
