import Link from 'next/link';
import { Windows11Mark } from '@ui/components/icons';
import { DOWNLOAD_URL } from '../../content/site';
import { HeroStage } from '../hero-stage';

export function HeroSection() {
  return (
    <section className="overflow-hidden bg-paper px-5 pb-12 pt-16 sm:px-8 sm:pb-16 sm:pt-24">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-[clamp(2.5rem,4.6vw,3.75rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-ink">
          Your desktop,
          <br />
          without the tab chaos.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-[17px] leading-[1.6] text-primary sm:text-[18px]">
          One calm bar above your taskbar for your next call, the right file, the song you&apos;re playing, and whatever you just copied.
        </p>

        <div id="hero-cta" className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={DOWNLOAD_URL}
            download="Beam-Setup.exe"
            className="btn-graphite inline-flex h-11 items-center gap-2.5 rounded-xl px-5 text-[15px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <Windows11Mark size={16} />
            <span>Download for Windows 11</span>
          </a>
          <Link
            href="/app"
            className="btn-hairline inline-flex h-11 items-center rounded-xl px-5 text-[15px] font-semibold text-ink"
          >
            Try the demo
          </Link>
        </div>
      </div>
      <div className="mt-12">
        <HeroStage />
      </div>
    </section>
  );
}
