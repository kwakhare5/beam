import React from 'react';

interface StarProps {
  size?: number;
  variant?: 'b' | 'c';
  className?: string;
}

export function StarLogo({ size = 28, variant = 'b', className = '' }: StarProps) {
  return (
    <img
      src={variant === 'c' ? '/beam-mark-c.svg' : '/beam-mark-b.svg'}
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
      className={className}
    />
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
