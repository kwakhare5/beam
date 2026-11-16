import Link from 'next/link';
import { PRIVACY_PROOFS } from '../../content/site';

export function PrivacySection() {
  return (
    <section id="privacy" className="bg-paper px-5 py-12 sm:px-8 sm:py-16">
      <div className="card-elevated mx-auto max-w-[1160px] bg-surface px-6 py-9 sm:px-10 sm:py-12">
        <div className="max-w-xl">
          <h2 className="text-[28px] font-semibold leading-[1.12] tracking-[-0.03em] text-ink sm:text-[34px]">
            Private by default. Not by promise.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-primary">
            Beam keeps clipboard history, file shortcuts, and saved events locally. Connected accounts talk straight to Google or Spotify.
          </p>
          <Link href="/privacy" className="btn-hairline mt-5 inline-flex h-10 items-center rounded-[10px] px-4 text-[14px] font-semibold text-ink">
            Privacy details
          </Link>
        </div>
        <dl className="mt-8 grid gap-3 sm:grid-cols-3">
          {PRIVACY_PROOFS.map((proof) => (
            <div key={proof.title} className="rounded-2xl bg-paper p-4.5 ring-1 ring-black/[0.04]">
              <dt className="text-[14.5px] font-semibold text-ink">{proof.title}</dt>
              <dd className="mt-1.5 text-[14px] leading-relaxed text-primary">{proof.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
