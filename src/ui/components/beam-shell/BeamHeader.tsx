'use client';

import React, { useEffect } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { Button, SearchInput } from '@ui/components/ui';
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

const VIEW_HEADER_SUBTITLES: Record<BeamView, string> = {
  today: 'Your day, at a glance',
  calendar: 'Your schedule, made simple',
  files: 'Keep the things you need close',
  clipboard: 'Find what you copied',
  music: 'Your music, within reach',
  settings: 'Make Beam yours',
};

/** Contextual top bar beside the navigation rail. */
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
    <header className="flex h-[44px] shrink-0 items-center justify-between gap-2 border-b border-hairline pb-2">
      {commandOpen ? (
        <>
          <SearchInput
            inputRef={searchInputRef}
            value={searchQuery}
            onChange={onSearchChange}
            size="md"
            placeholder="Search or type > for actions"
            ariaLabel="Search or type > for actions"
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
            <h2 className="truncate font-[family-name:var(--font-display)] text-[17px] font-extrabold leading-tight tracking-tight text-ink">
              {title}
            </h2>
            <p className="truncate text-[10px] font-medium leading-tight text-muted">{VIEW_HEADER_SUBTITLES[activeView]}</p>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={onOpenCommand}
            aria-label="Search or actions"
            title="Search or actions (/)"
            className="ml-auto px-2 font-semibold text-cobalt"
          >
            <Search className="h-3 w-3 shrink-0" strokeWidth={1.75} />
            <span>Search</span>
            <kbd className="rounded border border-bevel bg-surface px-1 py-0.5 text-[10px] font-semibold leading-none text-ink shadow-[inset_0_1px_0_#ffffff]">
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
