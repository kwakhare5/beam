import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Windows11Mark } from '@ui/components/icons';
import { DOWNLOAD_URL } from '../../content/site';
import { HeroLogo } from '../hero-logo';
import { HeroStage } from '../hero-stage';

export function HeroSection() {
  return (
    <section className="overflow-hidden bg-site-canvas px-5 pb-12 pt-16 sm:px-8 sm:pb-16 sm:pt-24">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-[clamp(2.75rem,5vw,4.5rem)] font-semibold leading-[1.03] tracking-[-0.045em] text-site-ink">
          One beam <HeroLogo />
          <br />
          for everything.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-[17.5px] leading-[1.58] tracking-[-0.01em] text-site-muted sm:text-[19px]">
          Calendar, music, files, clipboard, and timers. Press{' '}
          <kbd className="rounded-md border border-site-line bg-white px-1.5 py-0.5 font-mono text-[0.84em] font-medium text-site-ink shadow-[0_1px_0_#E2E7EE]">
            Alt+Space
          </kbd>{' '}
          from any app.
        </p>

        <div id="hero-cta" className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={DOWNLOAD_URL}
            download="Beam-Setup.exe"
            className="btn-gloss group inline-flex h-[50px] items-center gap-2.5 rounded-[13px] px-5 text-[15px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-ink"
          >
            <Windows11Mark size={16} />
            <span>Download for Windows 11</span>
            <ArrowRight className="h-4 w-4 text-white/75 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2} />
          </a>

          <Link
            href="/app"
            className="surface-card press-tactile inline-flex h-[50px] items-center rounded-[13px] px-5 text-[15px] font-semibold text-site-ink hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-ink"
          >
            Try in browser
          </Link>
        </div>

        <p className="mt-4 text-[13px] font-medium text-site-muted">
          Free · Windows 11 · Local-only · No account
        </p>
      </div>

      <div className="mt-12 sm:mt-14">
        <HeroStage />
      </div>
    </section>
  );
}
