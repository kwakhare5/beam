import React from 'react';
import { StarLogo } from '@ui/components/brand';
import { Windows11Mark } from '@ui/components/icons';
import { DOWNLOAD_SPECS, DOWNLOAD_URL, RELEASE_URL } from '../../content/site';

export function DownloadSection() {
  return (
    <section id="download" className="border-t border-hairline bg-paper px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <StarLogo size={48} />

        <h2 className="mt-7 text-[36px] font-bold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[52px]">
          Bring Beam to <span className="text-[#174bb8]">your desktop.</span>
        </h2>

        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted sm:text-[16px]">
          For Windows 11. Your local history stays on your PC.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <a
            href={DOWNLOAD_URL}
            download="Beam-Setup.exe"
            className="inline-flex bg-[#174bb8] hover:bg-[#103b98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#174bb8] h-10 items-center gap-2 rounded-lg px-4 text-[13.5px] font-semibold text-white"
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
