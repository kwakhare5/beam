'use client';

import React, { useState } from 'react';
import {
  Calendar,
  Clipboard,
  Layers,
  LayoutGrid,
  Music2,
  Settings,
  Search,
} from 'lucide-react';
import { StarLogo } from '@ui/components/brand';
import type { BeamView } from './types';

import { DOWNLOAD_DRAG_MIME } from './types';

export type PrimaryBeamView = Exclude<BeamView, 'settings'>;

interface RailViewMeta {
  id: PrimaryBeamView;
  label: string;
  shortcut: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  accent: string;
  active: string;
}

const RAIL_PRIMARY_VIEWS: RailViewMeta[] = [
  { id: 'today', label: 'Today', shortcut: 'Ctrl+1', icon: LayoutGrid, accent: 'text-feature-today', active: 'bg-feature-today-bg text-feature-today' },
  { id: 'calendar', label: 'Calendar', shortcut: 'Ctrl+2', icon: Calendar, accent: 'text-feature-calendar', active: 'bg-feature-calendar-bg text-feature-calendar' },
  { id: 'files', label: 'Files', shortcut: 'Ctrl+3', icon: Layers, accent: 'text-feature-files', active: 'bg-feature-files-bg text-feature-files' },
  { id: 'clipboard', label: 'Clipboard', shortcut: 'Ctrl+4', icon: Clipboard, accent: 'text-feature-clipboard', active: 'bg-feature-clipboard-bg text-feature-clipboard' },
  { id: 'music', label: 'Music', shortcut: 'Ctrl+5', icon: Music2, accent: 'text-feature-music', active: 'bg-feature-music-bg text-feature-music' },
];

export function BeamRail({
  activeView,
  searchOpen = false,
  onNavigate,
  onCollapse,
  onSearch,
  onDropDownloadOnFiles,
  panelId,
}: {
  activeView: BeamView;
  searchOpen?: boolean;
  onNavigate: (view: BeamView) => void;
  onCollapse: () => void;
  onSearch: () => void;
  onDropDownloadOnFiles?: (dlId: string) => void;
  panelId: string;
}) {
  const [filesDragOver, setFilesDragOver] = useState(false);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const views: BeamView[] = [...RAIL_PRIMARY_VIEWS.map((view) => view.id), 'settings'];
    const current = views.indexOf(activeView);
    let next: number;
    if (event.key === 'ArrowDown') next = (current + 1) % views.length;
    else if (event.key === 'ArrowUp') next = (current - 1 + views.length) % views.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = views.length - 1;
    else return;
    event.preventDefault();
    const view = views[next]!;
    onNavigate(view);
    event.currentTarget.querySelector<HTMLButtonElement>(`[data-view="${view}"]`)?.focus();
  };

  return (
    <aside
      aria-label="Beam navigation"
      className="flex w-[124px] shrink-0 flex-col border-r border-hairline bg-surface px-2.5 py-2.5"
    >
      <div className="flex min-h-0 flex-1 flex-col gap-2">
        <button
          type="button"
          onClick={() => {
            if (activeView !== 'today') {
              onNavigate('today');
            } else {
              onCollapse();
            }
          }}
          title={activeView === 'today' ? 'Collapse (Esc)' : 'Today (Ctrl+1)'}
          aria-label={activeView === 'today' ? 'Collapse Beam' : 'Return to Today'}
          className="flex h-9 items-center gap-2 rounded-lg px-2 font-[family-name:var(--font-display)] text-[14px] font-semibold tracking-tight text-ink transition-colors hover:bg-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-cobalt/50"
        >
          <StarLogo size={18} />
          <span>beam</span>
        </button>



        <button
          type="button"
          data-search-trigger
          aria-pressed={searchOpen}
          onClick={onSearch}
          className={`flex h-8 items-center gap-2 rounded-lg px-2 text-[11.5px] transition-colors ${
            searchOpen
              ? 'bg-black/[0.06] font-semibold text-ink'
              : 'font-medium text-muted hover:bg-black/[0.04] hover:text-ink'
          }`}
        >
          <Search className={`h-3.5 w-3.5 ${searchOpen ? 'text-ink' : 'text-muted'}`} strokeWidth={1.75} />
          Search
        </button>
        <nav
          role="tablist"
          aria-orientation="vertical"
          aria-label="Beam views"
          onKeyDown={handleKeyDown}
          className="flex min-h-0 flex-1 flex-col items-stretch gap-0.5"
        >
          {RAIL_PRIMARY_VIEWS.map((view) => {
            const Icon = view.icon;
            const isActive = !searchOpen && activeView === view.id;
            const isFilesTarget = view.id === 'files';

            return (
              <button
                key={view.id}
                id={`${panelId}-tab-${view.id}`}
                data-view={view.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={panelId}
                aria-label={view.label}
                tabIndex={isActive ? 0 : -1}
                title={`${view.label} (${view.shortcut})`}
                onClick={() => onNavigate(view.id)}
                onDragOver={
                  isFilesTarget
                    ? (e) => {
                        e.preventDefault();
                        setFilesDragOver(true);
                      }
                    : undefined
                }
                onDragLeave={isFilesTarget ? () => setFilesDragOver(false) : undefined}
                onDrop={
                  isFilesTarget
                    ? (e) => {
                        e.preventDefault();
                        setFilesDragOver(false);
                        const dlId = e.dataTransfer.getData(DOWNLOAD_DRAG_MIME);
                        if (dlId) onDropDownloadOnFiles?.(dlId);
                      }
                    : undefined
                }
                className={`relative flex h-8 items-center gap-2 rounded-lg px-2 text-[11.5px] transition-colors motion-reduce:transition-none ${
                  isFilesTarget && filesDragOver
                    ? 'bg-feature-files-bg font-semibold text-feature-files ring-1 ring-feature-files/30'
                    : isActive
                      ? `${view.active} font-semibold`
                      : 'font-medium text-muted hover:bg-black/[0.04] hover:text-ink'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 ${isActive ? view.accent : 'text-muted'}`}
                  strokeWidth={1.75}
                />
                <span>{view.label}</span>
              </button>
            );
          })}

          <button
            id={`${panelId}-tab-settings`}
            data-view="settings"
            type="button"
            role="tab"
            aria-selected={activeView === 'settings'}
            aria-controls={panelId}
            aria-label="Settings"
            tabIndex={activeView === 'settings' ? 0 : -1}
            title="Settings (Ctrl+,)"
            onClick={() => onNavigate('settings')}
            className={`mt-auto flex h-8 items-center gap-2 rounded-lg px-2 text-[11.5px] transition-colors motion-reduce:transition-none ${
              !searchOpen && activeView === 'settings'
                ? 'bg-black/[0.06] font-semibold text-ink'
                : 'font-medium text-muted hover:bg-black/[0.04] hover:text-ink'
            }`}
          >
            <Settings
              className={`h-3.5 w-3.5 ${
                !searchOpen && activeView === 'settings' ? 'text-ink' : 'text-muted'
              }`}
              strokeWidth={1.75}
            />
            <span>Settings</span>
          </button>
        </nav>
      </div>
    </aside>
  );
}
