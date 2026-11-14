'use client';

import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonTone = 'ink' | 'cobalt' | 'blue' | 'green' | 'amber' | 'rose' | 'red';
export type ButtonSize = 'xs' | 'xs-icon' | 'sm' | 'md' | 'lg' | 'icon';

const PRIMARY_TONE_CLASSES: Record<ButtonTone, string> = {
  ink: 'btn-graphite text-white',
  cobalt: 'btn-blue text-white',
  blue: 'btn-blue text-white',
  green: 'btn-green text-white',
  amber: 'btn-amber text-white',
  rose: 'btn-rose text-white',
  red: 'btn-red text-white',
};

const SECONDARY_TONE_CLASSES: Record<ButtonTone, string> = {
  ink: 'btn-hairline text-ink',
  cobalt: 'btn-hairline text-feature-calendar',
  blue: 'btn-hairline text-feature-calendar',
  green: 'btn-hairline text-feature-music',
  amber: 'btn-hairline text-feature-today',
  rose: 'btn-hairline text-feature-files',
  red: 'btn-hairline text-red',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: 'h-6 rounded-lg px-2 text-[11px] font-medium gap-1',
  'xs-icon': 'h-6 w-6 rounded-lg p-0 justify-center',
  sm: 'h-7 rounded-lg px-2.5 text-[11.5px] font-medium gap-1.5',
  md: 'h-9 rounded-[10px] px-3.5 text-[13px] font-semibold gap-1.5',
  lg: 'h-10 rounded-xl px-4.5 text-[13.5px] font-semibold gap-2',
  icon: 'h-7 w-7 rounded-lg p-0 justify-center',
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
