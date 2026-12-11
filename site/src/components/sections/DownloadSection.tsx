import { StarLogo } from '@ui/components/brand';
import { Windows11Mark } from '@ui/components/icons';
import { DOWNLOAD_SPECS, DOWNLOAD_URL, RELEASE_URL, REPO_URL } from '../../content/site';

export function DownloadSection() {
  return (
    <section id="download" className="border-t border-site-line bg-white px-5 py-16 sm:px-8 sm:py-22">
      <div className="beam-stage mx-auto flex max-w-[1200px] flex-col items-center rounded-[28px] px-6 py-14 text-center sm:px-10 sm:py-18">
        <StarLogo size={42} />

        <h2 className="mt-5 text-[32px] font-semibold leading-[1.08] tracking-[-0.035em] text-site-ink sm:text-[42px]">
          Try Beam on Windows 11.
        </h2>

        <p className="mt-2.5 max-w-md text-[15.5px] font-medium leading-relaxed text-site-ink/80">
          Free. No Beam account. Your clipboard and Shelf stay local.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={DOWNLOAD_URL}
            download="Beam-Setup.exe"
            className="btn-gloss inline-flex h-12 items-center gap-2.5 rounded-[12px] px-6 text-[14.5px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-ink"
          >
            <Windows11Mark size={15} />
            <span>Download for Windows 11</span>
          </a>
          <a
            href={RELEASE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="press-tactile inline-flex h-12 items-center rounded-[12px] border border-white/85 bg-white/90 px-5 text-[14.5px] font-semibold text-site-ink shadow-sm backdrop-blur-sm hover:bg-white"
          >
            View releases
          </a>
        </div>

        <dl className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {DOWNLOAD_SPECS.map((spec) => (
            <div
              key={spec.label}
              className="rounded-lg border border-white/75 bg-white/70 px-3 py-1 backdrop-blur-sm"
            >
              <dt className="sr-only">{spec.label}</dt>
              <dd className="font-mono text-[11.5px] font-medium text-site-ink/85">{spec.value}</dd>
            </div>
          ))}
        </dl>

        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 text-[12.5px] font-medium text-site-ink/70 underline decoration-site-ink/25 underline-offset-4 transition-colors hover:text-site-ink hover:decoration-site-ink"
        >
          Inspect source code on GitHub
        </a>
      </div>
    </section>
  );
}
