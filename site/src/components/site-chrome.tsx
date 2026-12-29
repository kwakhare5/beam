'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { BrandLockup, BeamLogo } from '@ui/components/brand';
import { Windows11Mark } from '@ui/components/icons';
import { APP_VERSION, DOWNLOAD_URL, RELEASE_URL, REPO_URL, SUPPORT_URL } from '../content/site';

export function SiteHeader({ home = false }: { home?: boolean }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefix = home ? '' : '/';

  return (
    <header className="sticky top-0 z-40 border-b border-site-line/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto grid h-16 w-full max-w-[1200px] grid-cols-[1fr_auto] items-center gap-4 px-5 sm:px-8 md:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="w-fit shrink-0 transition-opacity hover:opacity-80">
          <BrandLockup size={24} />
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-7 text-[14.5px] font-medium tracking-[-0.006em] text-site-body md:flex">
          <Link href={`${prefix}#features`} className="transition-colors hover:text-site-ink">
            Features
          </Link>
          <Link href="/app" className="transition-colors hover:text-site-ink">
            Live demo
          </Link>
          <Link href="/privacy" className="transition-colors hover:text-site-ink">
            Privacy
          </Link>
        </nav>

        <div className="flex items-center justify-end gap-2">
          <a
            href={DOWNLOAD_URL}
            download="Beam-Setup.exe"
            className="btn-gloss hidden h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-[9px] px-3.5 text-[13.5px] font-semibold md:inline-flex"
          >
            <Windows11Mark size={13} />
            <span>Download</span>
          </a>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
            className="btn-hairline press-tactile inline-flex h-9 w-9 items-center justify-center rounded-[9px] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-site-line bg-surface px-5 py-3 md:hidden">
          <nav className="flex flex-col gap-2 text-[14px] font-medium text-site-ink">
            <Link href={`${prefix}#features`} onClick={() => setMobileOpen(false)} className="py-1.5">
              Features
            </Link>
            <Link href="/app" onClick={() => setMobileOpen(false)} className="py-1.5">
              Live demo
            </Link>
            <Link href="/privacy" onClick={() => setMobileOpen(false)} className="py-1.5">
              Privacy
            </Link>
            <a
              href={DOWNLOAD_URL}
              download="Beam-Setup.exe"
              className="btn-gloss mt-1 inline-flex h-10 items-center justify-center gap-2 rounded-[10px] px-4 text-[13.5px] font-semibold"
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
    <footer className="border-t border-site-line bg-site-canvas">
      <div className="mx-auto w-full max-w-[1200px] px-5 pb-10 pt-14 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <div className="flex items-center gap-2.5">
              <BeamLogo size={24} />
              <span className="font-display text-[15px] font-semibold tracking-tight text-site-ink">
                beam
              </span>
              <span className="rounded-md bg-site-tray px-1.5 py-0.5 font-mono text-[11px] font-medium text-site-muted">
                v{APP_VERSION}
              </span>
            </div>
            <p className="mt-3 max-w-xs text-[14px] leading-relaxed text-site-muted">
              A quiet Windows 11 utility pill for meetings, music, files, clipboard, and focus timers.
            </p>
            <p className="mt-4 text-[12.5px] text-site-muted">
              Built by{' '}
              <a
                href="https://github.com/kwakhare5"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-site-ink underline decoration-site-line underline-offset-4 transition-colors hover:decoration-site-ink"
              >
                Karan Wakhare
              </a>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 md:col-span-6 md:justify-items-end">
            <div>
              <h3 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-site-muted">
                Product
              </h3>
              <ul className="mt-3 space-y-2.5 text-[14px] font-medium text-site-body">
                <li>
                  <Link href="/#features" className="transition-colors hover:text-site-ink hover:underline hover:underline-offset-4">
                    Features
                  </Link>
                </li>
                <li>
                  <Link href="/app" className="transition-colors hover:text-site-ink hover:underline hover:underline-offset-4">
                    Live demo
                  </Link>
                </li>
                <li>
                  <a href={DOWNLOAD_URL} download="Beam-Setup.exe" className="transition-colors hover:text-site-ink hover:underline hover:underline-offset-4">
                    Download
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-site-muted">
                Links
              </h3>
              <ul className="mt-3 space-y-2.5 text-[14px] font-medium text-site-body">
                <li>
                  <Link href="/privacy" className="transition-colors hover:text-site-ink hover:underline hover:underline-offset-4">
                    Privacy
                  </Link>
                </li>
                <li>
                  <a href={RELEASE_URL} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-site-ink hover:underline hover:underline-offset-4">
                    Releases
                  </a>
                </li>
                <li>
                  <a href={SUPPORT_URL} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-site-ink hover:underline hover:underline-offset-4">
                    Support
                  </a>
                </li>
                <li>
                  <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-site-ink hover:underline hover:underline-offset-4">
                    GitHub
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-site-line pt-6 text-[12.5px] text-site-muted">
          <span>© 2026 Beam · Open source on GitHub</span>
        </div>
      </div>
    </footer>
  );
}
