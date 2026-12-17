import React from 'react';
import Link from 'next/link';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';

export const metadata = {
  title: 'Privacy Architecture',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <SiteHeader />
      <main id="content" className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8">
        <span className="text-[12px] font-semibold uppercase tracking-wider text-emerald">
          Local-First Security
        </span>
        <h1 className="mt-2 text-[32px] font-bold">Privacy Architecture</h1>
        <p className="mt-3 text-[16px] leading-relaxed text-muted">
          Beam has no backend server, no telemetry account, and no cloud sync database. Everything you
          copy, drop, or capture stays on your Windows PC.
        </p>

        <div className="mt-8 space-y-5 rounded-2xl border border-hairline bg-surface p-6 text-[14.5px] leading-relaxed text-muted">
          <div>
            <h2 className="text-[16px] font-bold text-ink">Direct Desktop OAuth (PKCE)</h2>
            <p className="mt-1">
              Google Calendar and Spotify sign-in use desktop PKCE loopback flows directly between your
              PC and Google or Spotify. Refresh tokens are encrypted on disk with Windows DPAPI via
              Electron <code className="font-[family-name:var(--font-mono)] text-ink">safeStorage</code>.
            </p>
          </div>
          <div>
            <h2 className="text-[16px] font-bold text-ink">Clipboard Privacy Guards</h2>
            <p className="mt-1">
              Beam checks Windows clipboard exclusion hints (<code className="font-[family-name:var(--font-mono)] text-ink">ExcludeClipboardContentFromMonitorProcessing</code>) and
              respects your password-manager blocklist before saving any entry to SQLite.
            </p>
          </div>
          <div>
            <h2 className="text-[16px] font-bold text-ink">Zero File Duplication</h2>
            <p className="mt-1">
              Shelf stores file paths only and Downloads reads existing NTFS{' '}
              <code className="font-[family-name:var(--font-mono)] text-ink">Zone.Identifier</code> metadata locally.
            </p>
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
