'use client';

import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'btn-graphite text-white',
  secondary: 'btn-hairline text-ink',
  ghost: 'btn-ghost',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-7 rounded-md px-2.5 text-[11.5px] font-semibold gap-1.5',
  md: 'h-9 rounded-lg px-3.5 text-[13px] font-semibold gap-1.5',
  lg: 'h-10 rounded-lg px-4 text-[13.5px] font-semibold gap-2',
  icon: 'h-7 w-7 rounded-md p-0 justify-center',
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = 'secondary',
  size = 'sm',
  type = 'button',
  className = '',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex shrink-0 items-center whitespace-nowrap transition-all disabled:pointer-events-none disabled:opacity-40 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
