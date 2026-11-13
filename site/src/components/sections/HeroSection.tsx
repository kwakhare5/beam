import Link from 'next/link';
import { Windows11Mark } from '@ui/components/icons';
import { DOWNLOAD_URL } from '../../content/site';
import { HeroStage } from '../hero-stage';

export function HeroSection() {
  return (
    <section className="overflow-hidden bg-paper px-5 pb-14 pt-20 sm:px-8 sm:pt-28">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-[clamp(2.85rem,5.4vw,4.5rem)] font-semibold leading-[1.03] tracking-[-0.045em] text-ink">
          Your day, within reach.
          <br />
          Right from your desktop.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-[17px] leading-[1.55] text-primary sm:text-[18px]">
          Calendar, music, files, clipboard, and focus timer in one calm Windows 11 pill. Just press Alt+Space.
        </p>
        <div id="hero-cta" className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={DOWNLOAD_URL}
            download="Beam-Setup.exe"
            className="btn-graphite inline-flex min-h-[52px] items-center gap-3 rounded-2xl px-2.5 pr-5 text-[15px] font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface text-ink shadow-sm">
              <Windows11Mark size={18} />
            </span>
            <span>Download for Windows 11</span>
            <span aria-hidden="true" className="text-white/75">→</span>
          </a>
        </div>
        <p className="mt-4 text-[13px] text-muted">
          Free &amp; local-first ·{' '}
          <Link href="/app" className="font-medium text-primary underline decoration-hairline underline-offset-4 transition-colors hover:text-ink hover:decoration-ink/40">
            Explore the demo
          </Link>
        </p>
      </div>
      <div className="mt-14">
        <HeroStage />
      </div>
    </section>
  );
}
