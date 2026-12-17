import React from 'react';
import Link from 'next/link';
import { StarLogo } from '../../components/brand';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';

export const metadata = {
  title: 'About',
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <SiteHeader />
      <main id="content" className="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8">
        <StarLogo size={40} variant="b" />
        <h1 className="mt-4 text-[32px] font-bold">About Beam</h1>
        <p className="mt-3 text-[16px] leading-relaxed text-muted">
          Beam is built for Windows 11 users who want instant access to their schedule, music,
          files, clipboard, and downloads without alt-tabbing across five heavy apps.
        </p>
        <p className="mt-4 text-[15px] leading-relaxed text-muted">
          Powered by Electron, TypeScript, React, Tailwind CSS, and a lightweight .NET Windows
          bridge for native SMTC media, OLE drag-out, clipboard monitoring, and NTFS source metadata.
        </p>

        <Link href="/" className="mt-8 inline-block text-[14px] font-semibold text-cobalt hover:underline">
          ← Back to Beam
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
