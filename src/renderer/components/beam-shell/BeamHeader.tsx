'use client';

import React, { useEffect } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { Button, SearchInput } from '../ui';
import type { BeamView } from './types';

export interface BeamHeaderProps {
  activeView: BeamView;
  commandOpen: boolean;
  onOpenCommand: () => void;
  onCloseCommand: () => void;
  searchQuery: string;
  onSearchChange: (next: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  focusSearchTrigger: number;
  onCollapse: () => void;
}

const VIEW_HEADER_META: Record<BeamView, { title: string; subtitle: string }> = {
  today: { title: 'Overview', subtitle: 'Active & quick actions' },
  calendar: { title: 'Calendar', subtitle: 'Week & agenda' },
  files: { title: 'Files', subtitle: 'Shelf & downloads' },
  clipboard: { title: 'Clipboard', subtitle: 'History & pins' },
  music: { title: 'Music', subtitle: 'SMTC & Spotify' },
  settings: { title: 'Settings', subtitle: 'Preferences' },
};

/**
 * Contextual top bar beside the 44px left navigation rail.
 * Displays the active view title by default; swaps to the Search & `>` Quick-Command bar on demand.
 */
export function BeamHeader({
  activeView,
  commandOpen,
  onOpenCommand,
  onCloseCommand,
  searchQuery,
  onSearchChange,
  searchInputRef,
  focusSearchTrigger,
  onCollapse,
}: BeamHeaderProps) {
  useEffect(() => {
    if (!commandOpen || focusSearchTrigger <= 0) return;
    const rafId = window.requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [commandOpen, focusSearchTrigger, searchInputRef]);

  const meta = VIEW_HEADER_META[activeView];

  return (
    <header className="flex h-[43px] shrink-0 items-center justify-between gap-2 border-b border-hairline pb-2.5">
      {commandOpen ? (
        <>
          <SearchInput
            inputRef={searchInputRef}
            value={searchQuery}
            onChange={onSearchChange}
            size="md"
            placeholder="Type > timer 25m, > quiet, or jump to anything..."
            ariaLabel="Search Beam or type > for quick commands"
            className="min-w-0 flex-1"
          />

          <Button
            variant="ghost"
            size="sm"
            onClick={onCloseCommand}
            aria-label="Close search and commands"
            title="Close (Esc)"
            className="!h-7 !gap-1 !px-2 !text-[11px] font-medium text-muted hover:text-ink"
          >
            <X className="h-3 w-3" strokeWidth={1.75} />
            <span>Esc</span>
          </Button>
        </>
      ) : (
        <>
          <div className="flex min-w-0 items-baseline gap-2 pl-0.5">
            <h2 className="truncate font-[family-name:var(--font-display)] text-[13.5px] font-bold tracking-tight text-ink">
              {meta.title}
            </h2>
            <span className="truncate text-[11.5px] text-muted">
              {meta.subtitle}
            </span>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={onOpenCommand}
            aria-label="Open quick search and commands"
            title="Search or run quick command (/ or Alt+Space)"
            className="ml-auto !h-7 !gap-1.5 !px-2 !text-[11.5px] !font-medium text-muted hover:text-ink"
          >
            <Search className="h-3 w-3 shrink-0" strokeWidth={1.75} />
            <span>Quick</span>
            <kbd className="rounded border border-hairline bg-paper px-1 py-0.5 text-[10px] font-semibold leading-none text-muted">
              &gt;
            </kbd>
          </Button>
        </>
      )}

      <Button
        variant="ghost"
        size="icon"
        onClick={onCollapse}
        aria-label="Collapse Beam"
        title="Collapse (Esc)"
      >
        <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} />
      </Button>
    </header>
  );
}
