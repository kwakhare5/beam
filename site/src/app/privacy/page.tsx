import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';
import { REPO_URL } from '../../content/site';

export const metadata = {
  title: 'Privacy',
};

export default function PrivacyPage() {
  return (
    <div className="paper-grain flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader />
      <main id="content" className="mx-auto w-full max-w-3xl flex-1 px-5 py-14 sm:px-8">
        <span className="text-[12px] font-semibold uppercase tracking-wider text-muted">
          Privacy
        </span>
        <h1 className="mt-2 text-[32px] font-bold">How Beam Keeps Your Data Private</h1>
        <p className="mt-3 text-[16px] leading-relaxed text-muted">
          Beam has no backend servers, no telemetry inside the desktop app, and no cloud sync.
          Everything you copy, save, or sync stays on your Windows PC under your account.
        </p>

        <div className="card-paper mt-8 space-y-5 rounded-2xl p-6 text-[14.5px] leading-relaxed text-muted">
          <div>
            <h2 className="text-[16px] font-bold text-ink">Direct Account Sign-In (PKCE + DPAPI)</h2>
            <p className="mt-1">
              Google Calendar and Spotify sign in directly from your PC via local loopback PKCE
              OAuth. Tokens are encrypted on disk in <code>%APPDATA%\Beam\beam.db</code> using
              Windows DPAPI (<code>safeStorage</code>).
            </p>
          </div>
          <div>
            <h2 className="text-[16px] font-bold text-ink">Password App Protection</h2>
            <p className="mt-1">
              Beam checks Windows <code>ExcludeClipboardContentFromMonitorProcessing</code> hints
              and skips password managers (1Password, Bitwarden, KeePassXC, plus your own ignored
              apps list) before saving anything to clipboard history.
            </p>
          </div>
          <div>
            <h2 className="text-[16px] font-bold text-ink">No Extra File Copies &amp; Optional Routing</h2>
            <p className="mt-1">
              Shelf stores file paths without copying files, Downloads reads local Windows{' '}
              <code>Zone.Identifier</code> metadata, and Time-to-Leave checks Nominatim + OSRM only
              when you configure a start address and an event has a physical location.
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
      </main>
      <SiteFooter />
    </div>
  );
}
