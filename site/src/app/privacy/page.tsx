import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';

export const metadata = {
  title: 'Privacy Architecture',
};

export default function PrivacyPage() {
  return (
    <div className="paper-grain flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader />
      <main id="content" className="mx-auto w-full max-w-3xl flex-1 px-5 py-14 sm:px-8">
        <span className="text-[12px] font-semibold uppercase tracking-wider text-muted">
          Local-First Security
        </span>
        <h1 className="mt-2 text-[32px] font-bold">Privacy Architecture</h1>
        <p className="mt-3 text-[16px] leading-relaxed text-muted">
          Beam has no backend server, no telemetry account, and no cloud sync database. Everything you
          copy, stash, or download stays on your Windows PC.
        </p>

        <div className="card-paper mt-8 space-y-5 rounded-2xl p-6 text-[14.5px] leading-relaxed text-muted">
          <div>
            <h2 className="text-[16px] font-bold text-ink">Direct Desktop Sign-In (PKCE)</h2>
            <p className="mt-1">
              Google Calendar and Spotify connect directly between your PC and your account—never
              through a Beam server. Refresh tokens are encrypted on disk with Windows DPAPI via
              Electron <strong className="font-semibold text-ink">safeStorage</strong>.
            </p>
          </div>
          <div>
            <h2 className="text-[16px] font-bold text-ink">Clipboard Privacy Guards</h2>
            <p className="mt-1">
              Beam checks Windows clipboard exclusion flags and respects your password-manager
              blocklist before saving any entry to local SQLite.
            </p>
          </div>
          <div>
            <h2 className="text-[16px] font-bold text-ink">Zero File Duplication</h2>
            <p className="mt-1">
              Shelf stores file paths only—never extra copies—and Downloads groups files locally
              using the source site tag Windows browsers already write on download.
            </p>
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
