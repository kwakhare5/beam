import React from 'react';
import { StarLogo } from '@ui/components/brand';
import { Windows11Mark } from '@ui/components/icons';
import { DOWNLOAD_SPECS, DOWNLOAD_URL, RELEASE_URL } from '../../content/site';

export function DownloadSection() {
  return (
    <section id="download" className="studio-halo border-t border-hairline px-5 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <StarLogo size={48} />

        <h2 className="mt-5 text-[32px] font-bold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[40px]">
          Ready for Windows 11. <span className="text-muted">Within reach.</span>
        </h2>

        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted sm:text-[16px]">
          Available for Windows 11. Beam stores its local history on your PC.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <a
            href={DOWNLOAD_URL}
            download="Beam-Setup.exe"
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

        <div className="mt-12 w-full border-t border-hairline pt-6">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-[12.5px] sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-0 sm:divide-x sm:divide-hairline">
            {DOWNLOAD_SPECS.map((spec) => (
              <div key={spec.label} className="sm:px-4 sm:first:pl-0 sm:last:pr-0">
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
