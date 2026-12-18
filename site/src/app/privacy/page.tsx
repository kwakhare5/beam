import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';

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
          Beam has no servers, no usage tracking, and no cloud sync. Everything you copy, save,
          or download stays on your Windows PC.
        </p>

        <div className="card-paper mt-8 space-y-5 rounded-2xl p-6 text-[14.5px] leading-relaxed text-muted">
          <div>
            <h2 className="text-[16px] font-bold text-ink">Direct Account Sign-In</h2>
            <p className="mt-1">
              Google Calendar and Spotify connect straight from your PC to your account — never
              through a Beam server. Your login is encrypted on disk using your Windows account.
            </p>
          </div>
          <div>
            <h2 className="text-[16px] font-bold text-ink">Password App Protection</h2>
            <p className="mt-1">
              Beam checks Windows privacy flags and skips password managers before saving anything
              to your clipboard history.
            </p>
          </div>
          <div>
            <h2 className="text-[16px] font-bold text-ink">No Extra File Copies</h2>
            <p className="mt-1">
              Shelf only remembers where your files live without copying them, and Downloads groups
              files using the website tag Windows already saves on your PC.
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
