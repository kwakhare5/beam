'use client';

import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonTone = 'ink' | 'cobalt' | 'emerald' | 'orange' | 'gold';
export type ButtonSize = 'xs' | 'xs-icon' | 'sm' | 'md' | 'lg' | 'icon';

const PRIMARY_TONE_CLASSES: Record<ButtonTone, string> = {
  ink: 'btn-graphite text-white',
  cobalt: 'btn-cobalt text-white',
  emerald: 'btn-emerald text-white',
  orange: 'btn-orange text-white',
  gold: 'btn-gold text-white',
};

const SECONDARY_TONE_CLASSES: Record<ButtonTone, string> = {
  ink: 'btn-hairline text-ink',
  cobalt: 'btn-hairline border-cobalt/30 text-cobalt hover:bg-cobalt/10 hover:border-cobalt/40',
  emerald: 'btn-hairline border-emerald/30 text-emerald hover:bg-emerald/10 hover:border-emerald/40',
  orange: 'btn-hairline border-orange/30 text-orange hover:bg-orange/10 hover:border-orange/40',
  gold: 'btn-hairline border-gold/35 text-ink hover:bg-gold/10 hover:border-gold/50',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: 'h-6 rounded-md px-2 text-[11px] font-semibold gap-1',
  'xs-icon': 'h-6 w-6 rounded-md p-0 justify-center',
  sm: 'h-7 rounded-md px-2.5 text-[11.5px] font-semibold gap-1.5',
  md: 'h-9 rounded-lg px-3.5 text-[13px] font-semibold gap-1.5',
  lg: 'h-10 rounded-lg px-4 text-[13.5px] font-semibold gap-2',
  icon: 'h-7 w-7 rounded-md p-0 justify-center',
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  tone?: ButtonTone;
  size?: ButtonSize;
}

export function Button({
  variant = 'secondary',
  tone = 'ink',
  size = 'sm',
  type = 'button',
  className = '',
  children,
  ...rest
}: ButtonProps) {
  const variantClass =
    variant === 'primary'
      ? PRIMARY_TONE_CLASSES[tone]
      : variant === 'secondary'
        ? SECONDARY_TONE_CLASSES[tone]
        : 'btn-ghost';

  return (
    <button
      type={type}
      className={`inline-flex shrink-0 items-center whitespace-nowrap transition-all disabled:pointer-events-none disabled:opacity-40 ${variantClass} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
