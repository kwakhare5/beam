import React from 'react';
import { StarLogo } from '@ui/components/brand';
import { Windows11Mark } from '@ui/components/icons';
import { DOWNLOAD_SPECS, DOWNLOAD_URL, RELEASE_URL } from '../../content/site';

export function DownloadSection() {
  return (
    <section id="download" className="beam-ground-field py-24 sm:py-32">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center px-5 text-center sm:px-8">
        <StarLogo size={48} />

        <h2 className="mt-5 text-[32px] font-bold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[40px]">
          Ready for Windows 11.
        </h2>

        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted sm:text-[16px]">
          Free, open source, and stored on your PC.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <a
            href={DOWNLOAD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-graphite inline-flex h-10 items-center gap-2 rounded-lg px-4 text-[13.5px] font-semibold text-white"
          >
            <Windows11Mark size={16} />
            <span>Download for Windows 11</span>
          </a>
          <a
            href={RELEASE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-hairline inline-flex h-10 items-center rounded-lg px-4 text-[13.5px] font-semibold text-ink"
          >
            Release notes
          </a>
        </div>

        <div className="mt-12 w-full max-w-4xl border-t border-bevel/70 pt-6">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-[12.5px] sm:grid-cols-4 lg:flex lg:items-center lg:justify-center lg:gap-0 lg:divide-x lg:divide-bevel/70">
            {DOWNLOAD_SPECS.map((spec) => (
              <div key={spec.label} className="lg:px-4 lg:first:pl-0 lg:last:pr-0">
                <dt className="sr-only">{spec.label}</dt>
                <dd className="whitespace-nowrap font-medium text-muted">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
