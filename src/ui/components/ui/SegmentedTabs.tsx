'use client';

import React from 'react';

export type SegmentedTone = 'ink' | 'cobalt' | 'emerald' | 'orange' | 'gold';

export interface SegmentedTabItem<T extends string> {
  id: T;
  label: string;
}

const ACTIVE_CHIP_CLASS: Record<SegmentedTone, string> = {
  ink: 'border border-bevel bg-surface text-ink shadow-xs',
  cobalt: 'border border-cobalt/35 bg-surface text-cobalt shadow-xs',
  emerald: 'border border-emerald/35 bg-surface text-emerald shadow-xs',
  orange: 'border border-orange/35 bg-surface text-orange shadow-xs',
  gold: 'border border-gold/45 bg-surface text-ink shadow-xs',
};

/**
 * Hardware Paper segmented control: #F5F5F3 tray with #FFFFFF active chip and optional semantic tone.
 */
export function SegmentedTabs<T extends string>({
  items,
  value,
  onChange,
  tone = 'ink',
  ariaLabel,
  className = '',
}: {
  items: ReadonlyArray<SegmentedTabItem<T>>;
  value: T;
  onChange: (next: T) => void;
  tone?: SegmentedTone;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-0.5 rounded-lg border border-bevel bg-paper p-0.5 shadow-inner ${className}`}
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
              active ? ACTIVE_CHIP_CLASS[tone] : 'text-muted hover:text-ink'
            }`}
          >
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
