'use client';

import { useId } from 'react';

export interface BeamLogoProps {
  size?: number;
}

const BEAM_LOGO_PATH =
  'M 60.00 18.00 C 70.50 18.00, 68.52 38.67, 74.99 43.37 C 81.46 48.07, 100.50 39.80, 103.75 49.79 C 106.99 59.77, 86.72 64.27, 84.25 71.88 C 81.78 79.49, 95.53 95.04, 87.04 101.21 C 78.54 107.39, 68.00 89.50, 60.00 89.50 C 52.00 89.50, 41.46 107.39, 32.96 101.21 C 24.47 95.04, 38.22 79.49, 35.75 71.88 C 33.28 64.27, 13.01 59.77, 16.25 49.79 C 19.50 39.80, 38.54 48.07, 45.01 43.37 C 51.48 38.67, 49.50 18.00, 60.00 18.00 Z';

/**
 * Beam logo mark. Always renders inline SVG so it works identically in both
 * Electron (`file://`) and Next.js static export without root-relative image paths.
 */
export function BeamLogo({ size = 28 }: BeamLogoProps) {
  const uid = useId().replace(/:/g, '');
  const gradId = `beam-logo-grad-${uid}`;
  const leftClipId = `beam-logo-left-sclera-${uid}`;
  const rightClipId = `beam-logo-right-sclera-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 120"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className="select-none"
    >
      <defs>
        <linearGradient id={gradId} x1="25" y1="16" x2="95" y2="104" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E5A915" />
          <stop offset="100%" stopColor="#FB7C01" />
        </linearGradient>
        <clipPath id={leftClipId}>
          <rect x="43.5" y="51" width="12.5" height="20" rx="6.25" />
        </clipPath>
        <clipPath id={rightClipId}>
          <rect x="64" y="51" width="12.5" height="20" rx="6.25" />
        </clipPath>
      </defs>

      <path d={BEAM_LOGO_PATH} fill={`url(#${gradId})`} />

      <g>
        <rect x="43.5" y="51" width="12.5" height="20" rx="6.25" fill="#FFFFFF" />
        <rect x="64" y="51" width="12.5" height="20" rx="6.25" fill="#FFFFFF" />

        <g clipPath={`url(#${leftClipId})`}>
          <rect x="48.5" y="55" width="6" height="11" rx="3" fill="#111318" />
          <circle cx="50.5" cy="58" r="1.4" fill="#FFFFFF" />
        </g>

        <g clipPath={`url(#${rightClipId})`}>
          <rect x="69" y="55" width="6" height="11" rx="3" fill="#111318" />
          <circle cx="71" cy="58" r="1.4" fill="#FFFFFF" />
        </g>
      </g>
    </svg>
  );
}

/** Horizontal brand lockup combining the Beam logo mark with the display wordmark. */
export function BrandLockup({ size = 26 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2 font-[family-name:var(--font-display)] text-[19px] font-bold tracking-[-0.03em] text-ink">
      <BeamLogo size={size} />
      <span>beam</span>
    </span>
  );
}
