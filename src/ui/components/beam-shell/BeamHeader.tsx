'use client';

import React, { useEffect } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { Button, SearchInput } from '@ui/components/ui';
import type { BeamView } from './types';

export interface BeamHeaderProps {
  activeView: BeamView;
  commandOpen: boolean;
  onCloseCommand: () => void;
  searchQuery: string;
  onSearchChange: (next: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  focusSearchTrigger: number;
  searchOpen: boolean;
  onSearch: () => void;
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

/** Contextual top bar beside the navigation rail. */
export function BeamHeader({
  activeView,
  commandOpen,
  onCloseCommand,
  searchQuery,
  onSearchChange,
  searchInputRef,
  focusSearchTrigger,
  searchOpen,
  onSearch,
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
    <header className="flex h-[40px] shrink-0 items-center justify-between gap-2 pb-1.5">
      {commandOpen ? (
        <>
          <SearchInput
            inputRef={searchInputRef}
            value={searchQuery}
            onChange={onSearchChange}
            placeholder="Search Beam"
            ariaLabel="Search Beam"
            className="min-w-0 flex-1"
          />

          <Button
            variant="ghost"
            size="sm"
            onClick={onCloseCommand}
            aria-label="Close search"
            title="Close (Esc)"
            className="gap-1 px-2 text-[11px] font-medium"
          >
            <X className="h-3 w-3" strokeWidth={1.75} />
            <span>Esc</span>
          </Button>
        </>
      ) : (
        <>
          <div className="min-w-0 pl-0.5">
            <h2 className="truncate font-display text-[17px] font-semibold leading-tight tracking-[-0.025em] text-ink">
              {title}
            </h2>
          </div>
        </>
      )}

      <div className="flex shrink-0 items-center gap-1">
        {!commandOpen && (
          <Button
            variant="ghost"
            size="icon"
            data-search-trigger
            aria-label="Search"
            aria-pressed={searchOpen}
            title="Search (/)"
            onClick={onSearch}
          >
            <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Button>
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
      </div>
    </header>
  );
}
