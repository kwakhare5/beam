'use client';

import React, { useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { Button, SearchInput } from '../ui';

export interface BeamHeaderProps {
  searchQuery: string;
  onSearchChange: (next: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  focusSearchTrigger: number;
  onCollapse: () => void;
}

/**
 * Top search & quick-command bar beside the 44px left navigation rail.
 */
export function BeamHeader({
  searchQuery,
  onSearchChange,
  searchInputRef,
  focusSearchTrigger,
  onCollapse,
}: BeamHeaderProps) {
  useEffect(() => {
    if (focusSearchTrigger <= 0) return;
    const rafId = window.requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [focusSearchTrigger, searchInputRef]);

  return (
    <header className="flex shrink-0 items-center gap-1.5 border-b border-hairline pb-2.5">
      <SearchInput
        inputRef={searchInputRef}
        value={searchQuery}
        onChange={onSearchChange}
        size="md"
        placeholder="Search calendar, files, clips, music — or type > for commands"
        ariaLabel="Search Beam or type > for quick commands"
        className="min-w-0 flex-1"
      />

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
