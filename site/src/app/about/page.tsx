import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { StarLogo } from '@ui/components/brand';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';
import { REPO_URL, TRUST_POINTS } from '../../content/site';

export const metadata = {
  title: 'About',
  description:
    'Learn how Beam keeps your calendar, music, files, and clipboard fast and private on Windows 11.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#fff2c6] text-ink">
      <SiteHeader />
      <main id="content" className="mx-auto w-full max-w-7xl flex-1 px-5 py-16 sm:px-10 sm:py-24 lg:px-16">
        <div className="max-w-5xl">
          <div className="mb-8 inline-flex items-center rounded-full border border-hairline bg-feature-today-bg px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-ink">Beam / About</div>
          <StarLogo size={48} />
          <h1 className="mt-5 max-w-4xl text-[42px] font-bold leading-[1.04] tracking-[-0.04em] sm:text-[64px] lg:text-[72px]">About Beam</h1>
          <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-ink sm:text-[20px]">
            Your calendar, music, files, and clipboard in one Windows 11 bar. Explore the code on GitHub.
          </p>

          <div className="mt-12 border-t border-hairline pt-8">
            <p className="text-xs font-bold uppercase tracking-wider text-cobalt">Built for your day</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight">Close by when you need it.</h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink">Open Beam with Alt+Space, switch between your tools, and return to what you were doing.</p>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {TRUST_POINTS.map((point) => (
              <div key={point.title} className={`rounded-3xl border border-hairline bg-white p-7 sm:p-9`}>
                <h3 className="text-[20px] font-bold tracking-[-0.02em] text-ink">{point.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ink">{point.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="btn-hairline inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-semibold text-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              Back to Beam
            </Link>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-hairline inline-flex min-h-11 items-center rounded-lg px-3.5 text-[13px] font-semibold text-ink"
            >
              Source on GitHub
            </a>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
