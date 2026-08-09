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
        <h1 className="mt-2 text-[32px] font-bold">How Beam keeps your data private</h1>
        <p className="mt-3 text-[16px] leading-relaxed text-muted">
          Beam runs locally on Windows 11 with no Beam servers, no analytics inside the desktop app,
          and no cloud sync. Everything you copy, save, or sync stays on your PC.
        </p>

        <div className="card-paper mt-8 space-y-5 rounded-2xl p-6 text-[14.5px] leading-relaxed text-muted">
          <div>
            <h2 className="text-[16px] font-bold text-ink">Direct account sign-in</h2>
            <p className="mt-1">
              Google Calendar and Spotify sign in directly from your computer through your browser
              without passing through a Beam server. Your sign-in tokens are saved in a local
              database in your Windows user app-data folder and locked using Windows user
              encryption.
            </p>
          </div>
          <div>
            <h2 className="text-[16px] font-bold text-ink">Password manager protection</h2>
            <p className="mt-1">
              Before saving anything to your clipboard history, Beam respects Windows privacy flags
              for sensitive copies and skips password managers (1Password, Bitwarden, KeePassXC,
              plus any extra apps you choose to ignore).
            </p>
          </div>
          <div>
            <h2 className="text-[16px] font-bold text-ink">
              No duplicate files and optional travel times
            </h2>
            <p className="mt-1">
              Shelf saves only file paths without copying files, and Downloads groups files by
              website using the built-in source info Windows already stores on downloads. Driving
              time alerts look up routes through public OpenStreetMap services only when you set a
              starting address and an event has a physical location.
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
