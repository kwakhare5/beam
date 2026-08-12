'use client';

import React from 'react';

export type SegmentedTone = 'ink' | 'cobalt' | 'emerald' | 'orange' | 'gold';

export interface SegmentedTabItem<T extends string> {
  id: T;
  label: string;
}

const ACTIVE_CHIP_CLASS: Record<SegmentedTone, string> = {
  ink: 'tab-tactile-active border-bevel text-ink',
  cobalt: 'tab-tactile-active border-cobalt/35 text-cobalt',
  emerald: 'tab-tactile-active border-emerald/35 text-emerald',
  orange: 'tab-tactile-active border-orange/35 text-orange',
  gold: 'tab-tactile-active border-gold/45 text-ink',
};

/**
 * Apple layered-white segmented control: #F5F5F7 well with tactile #FFFFFF active chip.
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
      className={`inline-flex items-center gap-0.5 rounded-lg border border-hairline bg-hover p-0.5 ${className}`}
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
