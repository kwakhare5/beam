import Link from 'next/link';
import { HardDrive, Lock, ShieldOff } from 'lucide-react';
import { PRIVACY_PROOFS } from '../../content/site';

const PROOF_ICONS = [
  { icon: Lock, style: 'bg-feature-calendar-bg text-[#1D4ED8] border-blue-light' },
  { icon: HardDrive, style: 'bg-feature-music-bg text-[#15803D] border-[#BBF7D0]' },
  { icon: ShieldOff, style: 'bg-feature-today-bg text-[#B45309] border-[#FDE68A]' },
];

export function PrivacySection() {
  return (
    <section id="privacy" className="border-y border-site-line bg-surface px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto grid max-w-[1160px] gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
        <div className="lg:col-span-5">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#15803D]">
            Local-first privacy
          </p>
          <h2 className="mt-2 text-[28px] font-semibold leading-[1.12] tracking-[-0.03em] text-site-ink sm:text-[36px]">
            Private by default. Not by promise.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-site-body">
            Beam keeps clipboard history, file shortcuts, and saved events locally. Connected accounts talk straight to Google or Spotify.
          </p>
          <Link
            href="/privacy"
            className="mt-6 inline-flex h-10 items-center rounded-xl border border-site-line bg-site-canvas px-4 text-[14px] font-semibold text-site-ink transition-colors hover:border-[#C5D3E4] hover:bg-site-track focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-ink"
          >
            Read privacy details
          </Link>
        </div>

        <dl className="divide-y divide-site-line border-y border-site-line lg:col-span-7">
          {PRIVACY_PROOFS.map((proof, index) => {
            const meta = PROOF_ICONS[index]!;
            const Icon = meta.icon;
            return (
              <div key={proof.title} className="flex items-start gap-4 py-6">
                <span className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${meta.style}`}>
                  <Icon aria-hidden="true" className="h-4.5 w-4.5" strokeWidth={1.85} />
                </span>
                <div>
                  <dt className="text-[16px] font-semibold tracking-[-0.015em] text-site-ink">
                    {proof.title}
                  </dt>
                  <dd className="mt-1 text-[14.5px] leading-relaxed text-site-body">
                    {proof.body}
                  </dd>
                </div>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
