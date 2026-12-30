import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';
import { REPO_URL } from '../../content/site';

export const metadata = {
  title: 'Privacy',
  description:
    'Beam stores clipboard history, file shortcuts, and encrypted OAuth logins locally on your Windows 11 PC.',
  alternates: { canonical: '/privacy' },
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-surface text-site-ink">
      <SiteHeader />
      <main id="content" className="mx-auto w-full max-w-[1200px] flex-1 px-5 py-12 sm:px-8 sm:py-16">
        <div className="max-w-4xl">
          <div className="mb-5 text-sm font-medium text-site-muted">Beam / Privacy</div>
          <h1 className="max-w-3xl text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-site-ink">How Beam protects your data</h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-site-body">
            Beam keeps clipboard history, file shortcuts, and encrypted account logins on your computer. Connected accounts talk straight to Google or Spotify.
          </p>

          <div className="surface-tray mt-12 rounded-[24px] p-1.5">
            <div className="surface-card divide-y divide-site-line/80 rounded-[18px] px-6 text-[15px] leading-relaxed text-site-body sm:px-9">
            <div className="py-8 sm:grid sm:grid-cols-[13rem_1fr] sm:gap-8">
              <h2 className="text-[18px] font-bold tracking-[-0.02em] text-site-ink">App updates</h2>
              <p className="mt-3 sm:mt-0">The installed app checks for updates and downloads available updates automatically.</p>
            </div>
            <div className="py-8 sm:grid sm:grid-cols-[13rem_1fr] sm:gap-8">
              <h2 className="text-[18px] font-bold tracking-[-0.02em] text-site-ink">Website and demo</h2>
              <p className="mt-3 sm:mt-0">
                This website uses Vercel Analytics. The browser demo uses sample data and simulates its actions.
              </p>
            </div>
            <div className="py-8 sm:grid sm:grid-cols-[13rem_1fr] sm:gap-8">
              <h2 className="text-[18px] font-bold tracking-[-0.02em] text-site-ink">Clipboard and Downloads</h2>
              <p className="mt-3 sm:mt-0">
                Beam automatically captures clipboard history and watches your Downloads folder while it runs.
                Clipboard exclusions are available in Settings; clearing history keeps pinned items.
              </p>
            </div>
            <div className="py-8 sm:grid sm:grid-cols-[13rem_1fr] sm:gap-8">
              <h2 className="text-[18px] font-bold tracking-[-0.02em] text-site-ink">Direct account sign-in</h2>
              <p className="mt-3 sm:mt-0">
                Google Calendar and Spotify connect straight from your computer in your browser.
                Account tokens are encrypted using Windows protection before they are stored locally.
              </p>
            </div>
            <div className="py-8 sm:grid sm:grid-cols-[13rem_1fr] sm:gap-8">
              <h2 className="text-[18px] font-bold tracking-[-0.02em] text-site-ink">Password manager protection</h2>
              <p className="mt-3 sm:mt-0">
                Beam filters copies marked as sensitive by Windows and includes a blocklist for
                password managers. You can add apps to the blocklist; no filter can guarantee every
                sensitive copy will be detected.
              </p>
            </div>
            <div className="py-8 sm:grid sm:grid-cols-[13rem_1fr] sm:gap-8">
              <h2 className="text-[18px] font-bold tracking-[-0.02em] text-site-ink">
                File shortcuts
              </h2>
              <p className="mt-3 sm:mt-0">
                Shelf saves only file paths without duplicating files. Downloads groups files by
                source website using the download info Windows saves on disk.
              </p>
            </div>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="btn-hairline inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-semibold text-site-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              Back to Beam
            </Link>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-hairline inline-flex min-h-11 items-center rounded-lg px-3.5 text-[13px] font-semibold text-site-ink"
            >
              Inspect code on GitHub
            </a>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
