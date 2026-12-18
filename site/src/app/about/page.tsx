import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { StarLogo } from '../../components/brand';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';

export const metadata = {
  title: 'About',
};

export default function AboutPage() {
  return (
    <div className="paper-grain flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader />
      <main id="content" className="mx-auto w-full max-w-3xl flex-1 px-5 py-14 sm:px-8">
        <StarLogo size={40} variant="b" />
        <span className="mt-5 block text-[12px] font-semibold uppercase tracking-wider text-muted">
          About
        </span>
        <h1 className="mt-2 text-[32px] font-bold">About Beam</h1>
        <p className="mt-3 text-[16px] leading-relaxed text-muted">
          Beam is built for Windows 11 users who want instant access to their schedule, music,
          files, clipboard, and downloads without alt-tabbing across five heavy apps.
        </p>

        <div className="card-paper mt-8 space-y-4 rounded-2xl p-6 text-[14.5px] leading-relaxed text-muted">
          <p>
            One <kbd className="kbd-cap text-[11px]">Alt + Space</kbd> shortcut opens a calm
            Hardware Paper panel right above your taskbar—with global search,{' '}
            <kbd className="kbd-cap text-[11px]">&gt;</kbd> quick commands, and five single-level
            tabs for Today, Calendar, Files, Clipboard, and Music.
          </p>
          <p>
            Zero Beam backend servers exist: Google Calendar and Spotify connect straight from your
            PC using desktop PKCE sign-in with Windows DPAPI encryption, while your shelf and
            clipboard stay local.
          </p>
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
