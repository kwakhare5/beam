import Link from 'next/link';
import { Windows11Mark } from '@ui/components/icons';
import { DOWNLOAD_URL } from '../../content/site';
import { HeroStage } from '../hero-stage';

export function HeroSection() {
  return (
    <section className="overflow-hidden bg-[#FBFBFC] px-5 pb-16 pt-16 sm:px-8 sm:pb-24 sm:pt-24">
      <div className="mx-auto max-w-4xl text-center">
        <p className="inline-flex rounded-full border border-[#EBEDEF] bg-white px-4 py-2 text-xs font-medium text-[#46474D]">A little space for your day — Windows 11</p>
        <h1 className="mt-7 text-[clamp(2.75rem,6vw,4.5rem)] font-semibold leading-[1.03] tracking-[-0.045em] text-[#060A12]">Less searching.<br />More doing.</h1>
        <p className="mx-auto mt-6 max-w-xl text-base leading-6 text-[#46474D]">Your calendar, music, files, and clipboard, together in one small space. Just press Alt+Space.</p>
        <div id="hero-cta" className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a href={DOWNLOAD_URL} download="Beam-Setup.exe" className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#060A12] px-5 text-sm font-semibold text-white hover:bg-[#46474D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#060A12]"><Windows11Mark size={16} />Download for Windows 11</a>
          <Link href="/app" className="inline-flex h-11 items-center rounded-lg border border-[#EBEDEF] bg-white px-5 text-sm font-semibold text-[#060A12] hover:bg-[#FBFBFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#060A12]">Explore the demo</Link>
        </div>
        <p className="mt-4 text-xs text-[#46474D]">Sample data and simulated actions in the demo</p>
      </div>
      <div className="mt-14 sm:mt-20"><HeroStage /></div>
    </section>
  );
}
