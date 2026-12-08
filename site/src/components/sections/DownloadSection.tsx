import { StarLogo } from '@ui/components/brand';
import { Windows11Mark } from '@ui/components/icons';
import { DOWNLOAD_SPECS, DOWNLOAD_URL, RELEASE_URL } from '../../content/site';

export function DownloadSection() {
  return (
    <section id="download" className="border-t border-site-line bg-surface px-5 py-16 sm:px-8 sm:py-20">
      <div className="beam-stage mx-auto flex max-w-[1160px] flex-col items-center rounded-[28px] px-6 py-12 text-center sm:px-10 sm:py-16">
        <StarLogo size={40} />

        <h2 className="mt-5 text-[28px] font-semibold leading-[1.12] tracking-[-0.03em] text-site-ink sm:text-[36px]">
          Try Beam on Windows 11.
        </h2>

        <p className="mt-2.5 max-w-md rounded-full border border-white/70 bg-white/80 px-4 py-1 text-[14.5px] font-medium leading-relaxed text-site-ink backdrop-blur-sm">
          Free. No Beam account. Everything stays local.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <a
            href={DOWNLOAD_URL}
            download="Beam-Setup.exe"
            className="btn-graphite inline-flex h-11 items-center gap-2.5 rounded-xl px-5 text-[14px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-ink"
          >
            <Windows11Mark size={16} />
            <span>Download</span>
          </a>
          <a
            href={RELEASE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center rounded-xl border border-white/80 bg-white/90 px-5 text-[14px] font-semibold text-site-ink shadow-sm backdrop-blur-sm transition-colors hover:bg-white"
          >
            Releases
          </a>
        </div>

        <dl className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-2xl border border-white/70 bg-white/85 px-5 py-2 text-[13px] font-medium text-site-ink shadow-sm backdrop-blur-sm sm:rounded-full">
          {DOWNLOAD_SPECS.map((spec) => (
            <div key={spec.label}>
              <dt className="sr-only">{spec.label}</dt>
              <dd>{spec.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
