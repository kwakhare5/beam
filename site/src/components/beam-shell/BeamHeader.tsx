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

const VIEW_HEADER_TITLES: Record<BeamView, string> = {
  today: 'Today',
  calendar: 'Calendar',
  files: 'Files',
  clipboard: 'Clipboard',
  music: 'Music',
  settings: 'Settings',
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

  const title = VIEW_HEADER_TITLES[activeView];

  return (
    <header className="flex h-[34px] shrink-0 items-center justify-between gap-2 border-b border-hairline pb-2">
      {commandOpen ? (
        <>
          <SearchInput
            inputRef={searchInputRef}
            value={searchQuery}
            onChange={onSearchChange}
            size="md"
            placeholder="Search or type > for actions..."
            ariaLabel="Search or type > for actions"
            className="min-w-0 flex-1"
          />

          <Button
            variant="ghost"
            size="sm"
            onClick={onCloseCommand}
            aria-label="Close search"
            title="Close (Esc)"
            className="!h-7 !gap-1 !px-2 !text-[11px] font-medium text-muted hover:text-ink"
          >
            <X className="h-3 w-3" strokeWidth={1.75} />
            <span>Esc</span>
          </Button>
        </>
      ) : (
        <>
          <h2 className="min-w-0 truncate pl-0.5 font-[family-name:var(--font-display)] text-[13.5px] font-bold tracking-tight text-ink">
            {title}
          </h2>

          <Button
            variant="secondary"
            size="sm"
            onClick={onOpenCommand}
            aria-label="Search or run quick action"
            title="Search or run quick action (/ or Alt+Space)"
            className="ml-auto !h-7 !gap-1.5 !px-2 !text-[11.5px] !font-medium text-muted hover:text-ink"
          >
            <Search className="h-3 w-3 shrink-0" strokeWidth={1.75} />
            <span>Search</span>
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
