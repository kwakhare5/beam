'use client';


export type SegmentedTone = 'ink' | 'cobalt';

export interface SegmentedTabItem<T extends string> {
  id: T;
  label: string;
}

const ACTIVE_CHIP_CLASS: Record<SegmentedTone, string> = {
  ink: 'tab-tactile-active border-bevel text-ink',
  cobalt: 'tab-tactile-active border-bevel text-cobalt',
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
      className={`inline-flex items-center gap-0.5 rounded-[10px] border border-hairline bg-paper p-0.5 ${className}`}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            data-tab={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onKeyDown={(event) => {
              const index = items.findIndex((entry) => entry.id === value);
              let next = index;
              if (event.key === 'ArrowRight') next = (index + 1) % items.length;
              else if (event.key === 'ArrowLeft') next = (index - 1 + items.length) % items.length;
              else if (event.key === 'Home') next = 0;
              else if (event.key === 'End') next = items.length - 1;
              else return;
              event.preventDefault();
              onChange(items[next].id);
              (event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role=tab]')[next])?.focus();
            }}
            onClick={() => onChange(item.id)}
            className={`inline-flex h-[26px] items-center gap-1.5 rounded-lg border border-transparent px-2.5 text-[11.5px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt ${
              active ? `${ACTIVE_CHIP_CLASS[tone]} font-semibold` : 'text-muted hover:text-ink'
            }`}
          >
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
