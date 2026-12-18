import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { StarLogo } from '@ui/components/brand';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';
import { REPO_URL, TRUST_POINTS } from '../../content/site';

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
          Beam is an open-source Windows 11 floating quick bar so you can check your schedule,
          control music, grab files, and search your clipboard without jumping between five apps.
        </p>

        <div className="card-paper mt-8 grid grid-cols-1 gap-5 rounded-2xl p-6 sm:grid-cols-2">
          {TRUST_POINTS.map((point) => (
            <div key={point.title}>
              <h2 className="text-[14.5px] font-bold text-ink">{point.title}</h2>
              <p className="mt-1 text-[13.5px] leading-relaxed text-muted">{point.body}</p>
            </div>
          ))}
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
            Source on GitHub
          </a>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
