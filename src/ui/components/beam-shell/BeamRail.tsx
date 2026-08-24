'use client';

import React, { useState } from 'react';
import {
  Calendar,
  Clipboard,
  Layers,
  LayoutGrid,
  Music2,
  Settings,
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
  onNavigate,
  onCollapse,
  onDropDownloadOnFiles,
  panelId,
}: {
  activeView: BeamView;
  onNavigate: (view: BeamView) => void;
  onCollapse: () => void;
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
      className="flex w-28 shrink-0 flex-col border-r border-hairline bg-paper px-2 py-2.5"
    >
      <div className="flex min-h-0 flex-1 flex-col gap-1.5">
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
          className="flex h-9 items-center gap-2 rounded-lg px-2 font-[family-name:var(--font-display)] text-[14px] font-extrabold tracking-tight text-ink transition-colors hover:bg-hover"
        >
          <StarLogo size={18} />
          <span>beam</span>
        </button>

        <div className="h-px w-full bg-hairline" />

        <nav
          role="tablist"
          aria-orientation="vertical"
          aria-label="Beam views"
          onKeyDown={handleKeyDown}
          className="flex flex-1 flex-col gap-1"
        >
          {RAIL_PRIMARY_VIEWS.map((view) => {
            const Icon = view.icon;
            const isActive = activeView === view.id;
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
                className={`relative flex h-8 items-center gap-2 rounded-lg border px-2 text-xs font-medium transition-colors motion-reduce:transition-none ${
                  isFilesTarget && filesDragOver
                    ? 'border-gold bg-gold/15 text-ink'
                    : isActive
                      ? `border-transparent font-semibold ${view.active}`
                      : 'border-transparent text-muted hover:bg-hover hover:text-ink'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${isActive ? view.accent : 'text-muted'}`}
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
            className={`mt-auto flex h-8 items-center gap-2 rounded-lg border px-2 text-xs font-medium transition-colors motion-reduce:transition-none ${
              activeView === 'settings'
                ? 'border-cobalt/15 bg-surface font-semibold text-ink shadow-sm'
                : 'border-transparent text-muted hover:bg-hover hover:text-ink'
            }`}
          >
            <Settings
              className={`h-4 w-4 ${
                activeView === 'settings' ? 'text-cobalt' : ''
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
