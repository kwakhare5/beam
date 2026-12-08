import Link from 'next/link';
import { Windows11Mark } from '@ui/components/icons';
import { DOWNLOAD_URL } from '../../content/site';
import { HeroLogo } from '../hero-logo';
import { HeroStage } from '../hero-stage';

export function HeroSection() {
  return (
    <section className="overflow-hidden bg-surface px-5 pb-14 pt-16 sm:px-8 sm:pb-20 sm:pt-24">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-[clamp(2.5rem,4.6vw,3.75rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-site-ink">
          One beam <HeroLogo />
          <br />
          for everything.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-[17px] leading-[1.6] text-site-body sm:text-[18px]">
          Meetings, music, files, clipboard, and timers on Windows 11. Press Alt+Space from any app.
        </p>

        <div id="hero-cta" className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={DOWNLOAD_URL}
            download="Beam-Setup.exe"
            className="btn-graphite inline-flex h-11 items-center gap-2.5 rounded-xl px-5 text-[15px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-ink"
          >
            <Windows11Mark size={16} />
            <span>Download for Windows 11</span>
          </a>
          <Link
            href="/app"
            className="inline-flex h-11 items-center rounded-xl border border-site-line bg-white px-5 text-[15px] font-semibold text-site-ink shadow-[0_1px_2px_rgb(11_18_32_/_4%)] transition-colors hover:border-[#C5D3E4] hover:bg-site-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-ink"
          >
            Try in browser
          </Link>
        </div>
      </div>
      <div className="mt-12">
        <HeroStage />
      </div>
    </section>
  );
}
