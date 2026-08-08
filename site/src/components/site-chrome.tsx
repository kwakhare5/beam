'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { BrandLockup, StarLogo } from '@ui/components/brand';
import { Windows11Mark } from '@ui/components/icons';
import { DOWNLOAD_URL, REPO_URL } from '../content/site';

export function SiteHeader({ home = false }: { home?: boolean }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefix = home ? '' : '/';

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" className="shrink-0 transition-opacity hover:opacity-85">
          <BrandLockup size={26} interactive />
        </Link>

        <nav className="hidden items-center gap-6 text-[14px] font-medium text-muted md:flex">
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
            className="btn-hairline inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-lg px-3.5 text-[13px] font-semibold text-ink"
          >
            Open App
          </Link>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-hairline hidden h-9 shrink-0 items-center rounded-lg px-3.5 text-[13px] font-semibold text-ink lg:inline-flex"
          >
            GitHub
          </a>
          <a
            href={DOWNLOAD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-graphite group hidden h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3.5 text-[13px] font-semibold text-white md:inline-flex"
          >
            <Windows11Mark size={15} />
            <span>Download</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={2}
            />
          </a>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
            className="btn-hairline inline-flex h-9 w-9 items-center justify-center rounded-lg md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-hairline bg-paper px-5 py-3 md:hidden">
          <nav className="flex flex-col gap-2 text-[14px] font-medium text-ink">
            <Link href={`${prefix}#features`} onClick={() => setMobileOpen(false)} className="py-1">
              Features
            </Link>
            <Link href={`${prefix}#privacy`} onClick={() => setMobileOpen(false)} className="py-1">
              Privacy
            </Link>
            <Link href={`${prefix}#faq`} onClick={() => setMobileOpen(false)} className="py-1">
              FAQ
            </Link>
            <Link href="/changelog" onClick={() => setMobileOpen(false)} className="py-1">
              Changelog
            </Link>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="py-1 text-muted"
            >
              GitHub
            </a>
            <a
              href={DOWNLOAD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-graphite mt-1 inline-flex h-9 items-center justify-center gap-2 rounded-lg px-3.5 text-[13px] font-semibold text-white"
            >
              <Windows11Mark size={15} />
              <span>Download for Windows 11</span>
            </a>
          </nav>
        </div>
      )}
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
              Floating quick bar for Windows 11. Stays on your PC, no servers.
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
