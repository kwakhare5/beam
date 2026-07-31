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
          Beam is made for Windows 11 so you can check your schedule, control music, grab files,
          and search your clipboard without jumping between five different apps.
        </p>

        <div className="card-paper mt-8 space-y-4 rounded-2xl p-6 text-[14.5px] leading-relaxed text-muted">
          <p>
            Press <kbd className="kbd-cap text-[11px]">Alt + Space</kbd> to open a small panel right
            above your taskbar — with search, <kbd className="kbd-cap text-[11px]">&gt;</kbd> quick
            actions, and five simple tabs for Today, Calendar, Files, Clipboard, and Music.
          </p>
          <p>
            There are no Beam servers: Google Calendar and Spotify connect straight from your PC and
            stay encrypted by Windows, while your files and copied items stay on your computer.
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
