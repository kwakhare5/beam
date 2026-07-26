'use client';

import React from 'react';

export interface SegmentedTabItem<T extends string> {
  id: T;
  label: string;
  dotColor?: 'cobalt' | 'orange' | 'emerald' | 'gold';
}

const DOT_COLOR_CLASS: Record<NonNullable<SegmentedTabItem<string>['dotColor']>, string> = {
  cobalt: 'bg-cobalt',
  orange: 'bg-orange',
  emerald: 'bg-emerald',
  gold: 'bg-gold',
};

/**
 * Strict 3-tier segmented control: #F5F5F3 tray with #FFFFFF active chip.
 * Never inverted.
 */
export function SegmentedTabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  className = '',
}: {
  items: ReadonlyArray<SegmentedTabItem<T>>;
  value: T;
  onChange: (next: T) => void;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-0.5 rounded-lg border border-hairline bg-paper p-0.5 ${className}`}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`inline-flex h-6 items-center gap-1.5 rounded-md px-2.5 text-[11.5px] font-semibold whitespace-nowrap transition-colors ${
              active
                ? 'bg-surface text-ink shadow-xs'
                : 'text-muted hover:text-ink'
            }`}
          >
            {item.dotColor && (
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${DOT_COLOR_CLASS[item.dotColor]}`}
              />
            )}
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
