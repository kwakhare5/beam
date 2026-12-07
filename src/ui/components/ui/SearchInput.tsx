'use client';

import React from 'react';
import { Search, X } from 'lucide-react';

/** Recessed #F5F5F7 search/filter input with consistent 28px or 32px sizing. */
export function SearchInput({
  inputRef,
  value,
  onChange,
  placeholder,
  ariaLabel,
  size = 'sm',
  rightSlot,
  onKeyDown,
  className = '',
}: {
  inputRef?: React.RefObject<HTMLInputElement | null>;
  value: string;
  onChange: (next: string) => void;
  placeholder: string;
  ariaLabel: string;
  size?: 'sm' | 'md';
  rightSlot?: React.ReactNode;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  className?: string;
}) {
  return (
    <div
      className={`flex items-center gap-2 rounded-[10px] border border-hairline bg-paper px-2.5 transition-colors focus-within:border-bevel focus-within:bg-surface focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-cobalt ${
        size === 'md' ? 'h-8.5' : 'h-7.5'
      } ${className}`}
    >
      <Search className="h-3.5 w-3.5 shrink-0 text-muted" strokeWidth={1.75} />
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="min-w-0 flex-1 bg-transparent text-[12px] text-ink placeholder:text-muted/70 focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-hover hover:text-ink"
        >
          <X className="h-3 w-3" strokeWidth={1.75} />
        </button>
      )}
      {rightSlot}
    </div>
  );
}
