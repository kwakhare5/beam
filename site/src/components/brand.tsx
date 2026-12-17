import React from 'react';

interface StarProps {
  size?: number;
  variant?: 'b' | 'c';
  className?: string;
}

const STAR_PATH =
  'M 60.00 18.00 C 66.17 18.00, 68.18 39.21, 74.99 43.37 C 81.80 47.53, 97.57 35.80, 103.75 49.79 C 109.92 63.77, 89.24 67.32, 84.25 71.88 C 79.27 76.44, 96.60 90.02, 87.04 101.21 C 77.47 112.41, 66.65 92.60, 60.00 89.50 C 53.35 92.60, 42.53 112.41, 32.96 101.21 C 23.40 90.02, 40.73 76.44, 35.75 71.88 C 30.76 67.32, 10.08 63.77, 16.25 49.79 C 22.43 35.80, 38.20 47.53, 45.01 43.37 C 51.82 39.21, 53.83 18.00, 60.00 18.00 Z';

export function StarLogo({ size = 28, variant = 'b', className = '' }: StarProps) {
  const gradId = React.useId();
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 120"
      width={size}
      height={size}
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="25" y1="16" x2="95" y2="104" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E5A915" />
          <stop offset="100%" stopColor="#FB7C01" />
        </linearGradient>
      </defs>
      <path d={STAR_PATH} fill={`url(#${gradId})`} />
      {variant === 'b' ? (
        <>
          <rect x="43.5" y="51" width="12.5" height="20" rx="6.25" fill="#FFFFFF" />
          <rect x="64" y="51" width="12.5" height="20" rx="6.25" fill="#FFFFFF" />
          <rect x="48.5" y="55" width="6" height="11" rx="3" fill="#111318" />
          <rect x="69" y="55" width="6" height="11" rx="3" fill="#111318" />
          <circle cx="50.5" cy="58" r="1.4" fill="#FFFFFF" />
          <circle cx="71" cy="58" r="1.4" fill="#FFFFFF" />
        </>
      ) : (
        <>
          <ellipse cx="49.5" cy="61" rx="7" ry="10.5" fill="#FFFFFF" />
          <ellipse cx="70.5" cy="61" rx="7" ry="10.5" fill="#FFFFFF" />
          <ellipse cx="50.5" cy="61.5" rx="3.8" ry="6" fill="#111318" />
          <ellipse cx="71.5" cy="61.5" rx="3.8" ry="6" fill="#111318" />
          <circle cx="49.2" cy="58.5" r="1.5" fill="#FFFFFF" />
          <circle cx="70.2" cy="58.5" r="1.5" fill="#FFFFFF" />
        </>
      )}
    </svg>
  );
}

export function BrandLockup({ size = 26 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2 font-[family-name:var(--font-display)] text-[19px] font-bold tracking-[-0.03em] text-ink">
      <StarLogo size={size} variant="b" />
      <span>beam</span>
    </span>
  );
}
