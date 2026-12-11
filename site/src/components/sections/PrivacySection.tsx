import Link from 'next/link';
import { HardDrive, Lock, ShieldCheck, ShieldOff } from 'lucide-react';
import { BLOCKED_APPS_DEFAULT, PRIVACY_PROOFS } from '../../content/site';

const PROOF_ICONS: Record<string, { icon: typeof Lock; style: string }> = {
  'Encrypted tokens': { icon: Lock, style: 'bg-feature-calendar-bg text-[#1D4ED8] border-blue-light' },
  'Local storage': { icon: HardDrive, style: 'bg-feature-music-bg text-[#15803D] border-[#BBF7D0]' },
  'App exclusions': { icon: ShieldOff, style: 'bg-feature-today-bg text-[#B45309] border-[#FDE68A]' },
};

export function PrivacySection() {
  return (
    <section id="privacy" className="border-y border-site-line bg-white px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
        <div className="lg:col-span-5">
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#15803D]">
            Privacy
          </p>
          <h2 className="mt-2 text-[32px] font-semibold leading-[1.08] tracking-[-0.035em] text-site-ink sm:text-[40px]">
            Your data stays on your PC.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-site-body">
            Clipboard history, file references, and cached events stay in a local database. Google and Spotify connect directly from your machine.
          </p>
          <Link
            href="/privacy"
            className="surface-card press-tactile mt-6 inline-flex h-10 items-center rounded-xl px-4 text-[14px] font-semibold text-site-ink hover:bg-site-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-ink"
          >
            Read privacy details
          </Link>

          <dl className="mt-8 space-y-4 border-t border-site-line pt-7">
            {PRIVACY_PROOFS.map((proof) => {
              const meta = PROOF_ICONS[proof.title]!;
              const Icon = meta.icon;
              return (
                <div key={proof.title} className="flex items-start gap-3.5">
                  <span className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${meta.style}`}>
                    <Icon aria-hidden="true" className="h-4 w-4" strokeWidth={1.85} />
                  </span>
                  <div>
                    <dt className="text-[14.5px] font-semibold tracking-[-0.015em] text-site-ink">
                      {proof.title}
                    </dt>
                    <dd className="mt-0.5 text-[13.5px] leading-relaxed text-site-muted">
                      {proof.body}
                    </dd>
                  </div>
                </div>
              );
            })}
          </dl>
        </div>

        {/* Visual local protection proof tray */}
        <div className="surface-tray rounded-[26px] p-2 lg:col-span-7">
          <div className="surface-card rounded-[20px] p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-site-line pb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4.5 w-4.5 text-[#15803D]" strokeWidth={2} />
                <span className="text-[14.5px] font-semibold text-site-ink">
                  Clipboard blocklist
                </span>
              </div>
              <span className="rounded-full bg-feature-music-bg px-2.5 py-0.5 text-[11.5px] font-semibold text-[#15803D]">
                Enabled by default
              </span>
            </div>

            <ul className="divide-y divide-site-line/80 pt-1">
              {BLOCKED_APPS_DEFAULT.map((app) => (
                <li key={app} className="flex items-center justify-between gap-3 py-3.5">
                  <span className="font-mono text-[13.5px] font-medium text-site-ink">{app}</span>
                  <span className="rounded-md border border-[#FDE68A] bg-feature-today-bg px-2 py-0.5 text-[11.5px] font-medium text-[#92400E]">
                    Skipped
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
