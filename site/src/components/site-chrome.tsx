import Link from 'next/link';
import { AUTHOR_GITHUB, DOWNLOAD_URL, REPO } from '../content/site';
import { StarLogo } from './brand';

type SiteHeaderProps = {
  home?: boolean;
};

export function SiteHeader({ home = false }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-hairline bg-paper">
      <nav
        aria-label="Primary"
        className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-5 sm:px-8"
      >
        {home ? (
          <a href="#" className="flex items-center gap-2 text-[15px] font-semibold tracking-tight">
            <StarLogo size={20} />
            beam.
          </a>
        ) : (
          <Link href="/" prefetch={false} className="flex items-center gap-2 text-[15px] font-semibold tracking-tight">
            <StarLogo size={20} />
            beam.
          </Link>
        )}

        <div className="flex items-center gap-3 text-[13px] text-muted sm:gap-6 sm:text-sm">
          {home ? (
            <>
              <a href="#features" className="hidden py-1 transition-colors hover:text-ink min-[360px]:block">
                features
              </a>
              <a href="#faq" className="py-1 transition-colors hover:text-ink">
                faq
              </a>
            </>
          ) : (
            <>
              <Link href="/#features" prefetch={false} className="hidden py-1 transition-colors hover:text-ink min-[360px]:block">
                features
              </Link>
              <Link href="/#faq" prefetch={false} className="py-1 transition-colors hover:text-ink">
                faq
              </Link>
            </>
          )}
          <Link href="/changelog" prefetch={false} className="hidden py-1 transition-colors hover:text-ink sm:block">
            changelog
          </Link>
          <a
            href={DOWNLOAD_URL}
            className="rounded-lg bg-ink px-3 py-1.5 font-medium text-white transition-colors hover:bg-black sm:px-3.5"
          >
            Download
          </a>
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-hairline">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-5 py-8 text-[13px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex items-center gap-2">
          <StarLogo size={14} />
          <span className="font-semibold text-ink">beam.</span>
          <span>
            © 2026 · Built by{' '}
            <a
              href={AUTHOR_GITHUB}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-hairline underline-offset-2 transition-colors hover:text-ink"
            >
              Karan Wakhare
            </a>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link href="/about" prefetch={false} className="py-1 transition-colors hover:text-ink">
            about
          </Link>
          <Link href="/privacy" prefetch={false} className="py-1 transition-colors hover:text-ink">
            privacy
          </Link>
          <Link href="/changelog" prefetch={false} className="py-1 transition-colors hover:text-ink">
            changelog
          </Link>
          <a href={REPO} target="_blank" rel="noopener noreferrer" className="py-1 transition-colors hover:text-ink">
            github
          </a>
        </div>
      </div>
    </footer>
  );
}
