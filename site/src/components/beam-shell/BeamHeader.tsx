'use client';

import React, { useEffect } from 'react';
import { ChevronDown, Settings } from 'lucide-react';
import { Button, SearchInput, SegmentedTabs, type SegmentedTabItem } from '../ui';
import type { BeamView } from './types';

export type PrimaryBeamView = Exclude<BeamView, 'settings'>;

export interface BeamHeaderProps {
  activeView: BeamView;
  searchQuery: string;
  onSearchChange: (next: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  focusSearchTrigger: number;
  statusDots?: Partial<
    Record<PrimaryBeamView, 'cobalt' | 'orange' | 'emerald' | 'gold'>
  >;
  onNavigate: (view: BeamView) => void;
  onCollapse: () => void;
}

const TAB_LABELS: ReadonlyArray<{ id: PrimaryBeamView; label: string }> = [
  { id: 'today', label: 'Today' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'files', label: 'Files' },
  { id: 'clipboard', label: 'Clipboard' },
  { id: 'music', label: 'Music' },
];

/**
 * Top chrome inside the 600px Hardware Paper panel:
 * Row 1: Global Search & `>` Command bar + Settings gear + Collapse button.
 * Row 2: Single-level SegmentedTabs (`Today`, `Calendar`, `Files`, `Clipboard`, `Music`) + subtle hotkey hint.
 */
export function BeamHeader({
  activeView,
  searchQuery,
  onSearchChange,
  searchInputRef,
  focusSearchTrigger,
  statusDots,
  onNavigate,
  onCollapse,
}: BeamHeaderProps) {
  useEffect(() => {
    if (focusSearchTrigger <= 0) return;
    const rafId = window.requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [focusSearchTrigger, searchInputRef]);

  const tabItems: SegmentedTabItem<BeamView>[] = TAB_LABELS.map((tab) => ({
    id: tab.id,
    label: tab.label,
    dotColor: statusDots?.[tab.id],
  }));

  const isSettingsActive = activeView === 'settings';

  return (
    <header className="flex shrink-0 flex-col gap-2 border-b border-hairline pb-2.5">
      <div className="flex items-center gap-1.5">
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
          onClick={() =>
            onNavigate(isSettingsActive ? 'today' : 'settings')
          }
          aria-label="Settings"
          aria-pressed={isSettingsActive}
          title="Settings (Ctrl+,)"
          className={
            isSettingsActive
              ? 'border-hairline bg-hover text-ink'
              : ''
          }
        >
          <Settings className="h-3.5 w-3.5" strokeWidth={1.75} />
        </Button>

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

      <div className="flex items-center justify-between gap-2">
        <SegmentedTabs
          items={tabItems}
          value={activeView}
          onChange={onNavigate}
          ariaLabel="Beam views"
        />

        <div className="flex shrink-0 items-center gap-1.5 text-[10.5px] text-muted">
          <kbd className="kbd-cap text-[10px]">Alt+Space</kbd>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <kbd className="kbd-cap text-[10px]">&gt;</kbd>
            <span>cmd</span>
          </span>
        </div>
      </div>
    </header>
  );
}
