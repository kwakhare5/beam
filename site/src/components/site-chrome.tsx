import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { DOWNLOAD_URL, REPO_URL } from '../content/site';
import { BrandLockup, StarLogo } from './brand';
import { Windows11Mark } from './service-icons';

export function SiteHeader({ home = false }: { home?: boolean }) {
  const prefix = home ? '' : '/';
  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="transition-opacity hover:opacity-85">
          <BrandLockup size={26} interactive />
        </Link>

        <nav className="hidden items-center gap-7 text-[14px] font-medium text-muted sm:flex">
          <Link href={`${prefix}#features`} className="transition-colors hover:text-ink">
            Features
          </Link>
          <Link href={`${prefix}#privacy`} className="transition-colors hover:text-ink">
            Privacy
          </Link>
          <Link href={`${prefix}#faq`} className="transition-colors hover:text-ink">
            FAQ
          </Link>
          <Link href="/changelog" className="transition-colors hover:text-ink">
            Changelog
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/app"
            className="btn-hairline inline-flex h-8 items-center rounded-lg px-3 text-[12.5px] font-semibold text-ink"
          >
            Open App
          </Link>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-hairline hidden h-8 items-center rounded-lg px-3 text-[12.5px] font-semibold text-ink sm:inline-flex"
          >
            GitHub
          </a>
          <a
            href={DOWNLOAD_URL}
            className="btn-graphite group inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[12.5px] font-semibold text-white"
          >
            <Windows11Mark size={13} />
            <span>Download</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={2}
            />
          </a>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-hairline bg-paper">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex items-center gap-3">
          <StarLogo size={26} variant="c" />
          <div>
            <div className="font-[family-name:var(--font-display)] text-[15px] font-bold text-ink">
              beam
            </div>
            <p className="text-[12.5px] text-muted">
              Floating Windows 11 command pill. Local-first, zero Beam servers.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-[13px] font-medium text-muted">
          <Link href="/app" className="transition-colors hover:text-ink">
            Open App
          </Link>
          <Link href="/about" className="transition-colors hover:text-ink">
            About
          </Link>
          <Link href="/privacy" className="transition-colors hover:text-ink">
            Privacy
          </Link>
          <Link href="/changelog" className="transition-colors hover:text-ink">
            Changelog
          </Link>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-ink"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
