'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { BrandLockup, StarLogo } from '@ui/components/brand';
import { Windows11Mark } from '@ui/components/icons';
import { DOWNLOAD_URL, RELEASE_URL, REPO_URL, SUPPORT_URL } from '../content/site';

export function SiteHeader({ home = false }: { home?: boolean }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefix = home ? '' : '/';

  return (
    <header className="sticky top-0 z-40 border-b border-site-line bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-15 w-full max-w-[1160px] items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" className="shrink-0 transition-opacity hover:opacity-80">
          <BrandLockup size={24} />
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-7 text-[14px] font-medium text-site-body md:flex">
          <Link href={`${prefix}#features`} className="transition-colors hover:text-site-ink">
            Features
          </Link>
          <Link href="/app" className="transition-colors hover:text-site-ink">
            Live Demo
          </Link>
          <Link href="/privacy" className="transition-colors hover:text-site-ink">
            Privacy
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={DOWNLOAD_URL}
            download="Beam-Setup.exe"
            className="btn-graphite hidden h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-[10px] px-3.5 text-[13.5px] font-semibold md:inline-flex"
          >
            <Windows11Mark size={14} />
            <span>Download</span>
          </a>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
            className="btn-hairline inline-flex h-9 w-9 items-center justify-center rounded-[10px] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-site-line bg-surface px-5 py-3 md:hidden">
          <nav className="flex flex-col gap-2 text-[14px] font-medium text-site-ink">
            <Link href={`${prefix}#features`} onClick={() => setMobileOpen(false)} className="py-1">
              Features
            </Link>
            <Link href="/app" onClick={() => setMobileOpen(false)} className="py-1">
              Live Demo
            </Link>
            <Link href="/privacy" onClick={() => setMobileOpen(false)} className="py-1">
              Privacy
            </Link>
            <a
              href={DOWNLOAD_URL}
              download="Beam-Setup.exe"
              className="btn-graphite mt-1 inline-flex h-10 items-center justify-center gap-2 rounded-[10px] px-4 text-[13.5px] font-semibold"
            >
              <Windows11Mark size={14} />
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
    <footer className="border-t border-site-line bg-surface">
      <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-5 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <div className="flex items-center gap-2.5">
            <StarLogo size={22} />
            <span className="font-[family-name:var(--font-display)] text-[14px] font-semibold tracking-tight text-site-ink">
              beam
            </span>
          </div>
          <span className="text-[12.5px] text-site-muted">
            Built by{' '}
            <a
              href="https://github.com/kwakhare5"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-site-ink underline decoration-site-line underline-offset-4 transition-colors hover:decoration-site-ink"
            >
              Karan Wakhare
            </a>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-[13px] font-medium text-site-muted">
          <Link href="/app" className="transition-colors hover:text-site-ink">
            Demo
          </Link>
          <Link href="/privacy" className="transition-colors hover:text-site-ink">
            Privacy
          </Link>
          <a href={RELEASE_URL} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-site-ink">
            Releases
          </a>
          <a href={SUPPORT_URL} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-site-ink">
            Support
          </a>
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-site-ink">
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
