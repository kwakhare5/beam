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

export const DOWNLOAD_DRAG_MIME = 'application/x-beam-download-id';

export type PrimaryBeamView = Exclude<BeamView, 'settings'>;

const ACTIVE_ICON_CLASS: Record<BeamView, string> = {
  today: 'text-orange',
  calendar: 'text-cobalt',
  files: 'text-gold',
  clipboard: 'text-ink',
  music: 'text-emerald',
  settings: 'text-ink',
};

interface RailViewMeta {
  id: PrimaryBeamView;
  label: string;
  shortcut: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const RAIL_PRIMARY_VIEWS: RailViewMeta[] = [
  { id: 'today', label: 'Today', shortcut: 'Ctrl+1', icon: LayoutGrid },
  { id: 'calendar', label: 'Calendar', shortcut: 'Ctrl+2', icon: Calendar },
  { id: 'files', label: 'Files', shortcut: 'Ctrl+3', icon: Layers },
  { id: 'clipboard', label: 'Clipboard', shortcut: 'Ctrl+4', icon: Clipboard },
  { id: 'music', label: 'Music', shortcut: 'Ctrl+5', icon: Music2 },
];

/** 40px left vertical navigation rail inside the Hardware Paper panel. */
export function BeamRail({
  activeView,
  onNavigate,
  onCollapse,
  onDropDownloadOnFiles,
}: {
  activeView: BeamView;
  onNavigate: (view: BeamView) => void;
  onCollapse: () => void;
  onDropDownloadOnFiles?: (dlId: string) => void;
}) {
  const [filesDragOver, setFilesDragOver] = useState(false);
  const [starBlink, setStarBlink] = useState(false);

  return (
    <aside
      aria-label="Beam navigation"
      className="flex w-10 shrink-0 flex-col items-center justify-between border-r border-hairline bg-paper/70 py-2"
    >
      <div className="flex flex-1 flex-col items-center gap-1.5">
        <button
          type="button"
          onMouseEnter={() => setStarBlink((b) => !b)}
          onClick={() => {
            setStarBlink((b) => !b);
            if (activeView !== 'today') {
              onNavigate('today');
            } else {
              onCollapse();
            }
          }}
          title={activeView === 'today' ? 'Collapse (Esc)' : 'Today (Ctrl+1)'}
          aria-label={activeView === 'today' ? 'Collapse Beam' : 'Return to Today'}
          className="flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-hover"
        >
          <StarLogo
            size={18}
            variant="b"
            interactive
            happyBlink={starBlink !== filesDragOver}
          />
        </button>

        <div className="h-px w-5 bg-hairline" />

        <nav
          role="tablist"
          aria-orientation="vertical"
          aria-label="Beam views"
          className="flex flex-1 flex-col items-center gap-1.5"
        >
          {RAIL_PRIMARY_VIEWS.map((view) => {
            const Icon = view.icon;
            const isActive = activeView === view.id;
            const isFilesTarget = view.id === 'files';

            return (
              <button
                key={view.id}
                id={`tab-${view.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={view.label}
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
                className={`relative flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${
                  isFilesTarget && filesDragOver
                    ? 'border-gold bg-gold/15 text-ink'
                    : isActive
                      ? 'border-hairline bg-surface text-ink shadow-xs'
                      : 'border-transparent text-muted hover:bg-hover hover:text-ink'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    isActive && !(isFilesTarget && filesDragOver)
                      ? ACTIVE_ICON_CLASS[view.id]
                      : ''
                  }`}
                  strokeWidth={1.75}
                />
              </button>
            );
          })}

          <button
            id="tab-settings"
            type="button"
            role="tab"
            aria-selected={activeView === 'settings'}
            aria-label="Settings"
            title="Settings (Ctrl+,)"
            onClick={() => onNavigate('settings')}
            className={`mt-auto flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${
              activeView === 'settings'
                ? 'border-hairline bg-surface text-ink shadow-xs'
                : 'border-transparent text-muted hover:bg-hover hover:text-ink'
            }`}
          >
            <Settings
              className={`h-4 w-4 ${
                activeView === 'settings' ? ACTIVE_ICON_CLASS.settings : ''
              }`}
              strokeWidth={1.75}
            />
          </button>
        </nav>
      </div>
    </aside>
  );
}
