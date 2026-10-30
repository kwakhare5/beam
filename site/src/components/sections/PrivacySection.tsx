import Link from 'next/link';
import { PRIVACY_PROOFS } from '../../content/site';

export function PrivacySection() {
  return (
    <section id="privacy" className="px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-6xl rounded-[18px] border border-[#EBEDEF] bg-white px-6 py-10 sm:px-10 sm:py-14">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[#46474D]">Your privacy</p>
          <h2 className="mt-3 text-[32px] font-semibold leading-[1.06] tracking-tight text-ink sm:text-[49px]">
            Your history stays on your PC.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink">
            Beam monitors your clipboard and Downloads to provide history and recent files. Connected services receive what they need to work. This website uses analytics.
          </p>
          <Link href="/privacy" className="btn-hairline mt-6 inline-flex min-h-10 items-center rounded-lg bg-surface px-4 text-sm font-semibold text-ink">
            Read about privacy
          </Link>
        </div>
        <dl className="mt-8 grid gap-3 sm:grid-cols-3">
          {PRIVACY_PROOFS.map((proof) => (
            <div key={proof.title} className="rounded-[18px] bg-[#FBFBFC] p-5">
              <dt className="text-sm font-bold text-ink">{proof.title}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-ink">{proof.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
