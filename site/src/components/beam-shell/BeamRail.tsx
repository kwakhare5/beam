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
import { StarLogo } from '../brand';
import type { BeamView } from './types';

const DOWNLOAD_DRAG_MIME = 'application/x-beam-download-id';

interface RailViewMeta {
  id: BeamView;
  label: string;
  shortcut: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  activeColorClass: string;
}

const RAIL_PRIMARY_VIEWS: RailViewMeta[] = [
  { id: 'home', label: 'Overview', shortcut: 'Ctrl+1', icon: LayoutGrid, activeColorClass: 'text-ink' },
  { id: 'calendar', label: 'Calendar', shortcut: 'Ctrl+2', icon: Calendar, activeColorClass: 'text-cobalt' },
  { id: 'files', label: 'Shelf & Downloads', shortcut: 'Ctrl+3', icon: Layers, activeColorClass: 'text-gold' },
  { id: 'clipboard', label: 'Clipboard', shortcut: 'Ctrl+4', icon: Clipboard, activeColorClass: 'text-pink' },
  { id: 'music', label: 'Music', shortcut: 'Ctrl+5', icon: Music2, activeColorClass: 'text-emerald' },
];

/** 44px left navigation rail inside the fixed 620px × 360px panel with live 4px dots. */
export function BeamRail({
  activeView,
  statusDots,
  onNavigate,
  onCollapse,
  onDropDownloadOnFiles,
}: {
  activeView: BeamView;
  statusDots?: Partial<Record<BeamView, string>>;
  onNavigate: (view: BeamView) => void;
  onCollapse: () => void;
  onDropDownloadOnFiles?: (dlId: string) => void;
}) {
  const [filesDragOver, setFilesDragOver] = useState(false);

  return (
    <aside
      aria-label="Beam navigation"
      className="flex h-full w-11 shrink-0 flex-col items-center justify-between border-r border-hairline bg-paper/70 py-2.5"
    >
      <div className="flex flex-1 flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (activeView !== 'home') {
              onNavigate('home');
            } else {
              onCollapse();
            }
          }}
          title={activeView === 'home' ? 'Collapse Beam (Esc)' : 'Return to Overview (Ctrl+1)'}
          aria-label={activeView === 'home' ? 'Collapse Beam' : 'Return to Overview'}
          className="flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-hover/70"
        >
          <StarLogo size={18} variant="b" interactive />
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
            const dotColor = statusDots?.[view.id];
            const isFilesTarget = view.id === 'files';

            return (
              <button
                key={view.id}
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
                    ? 'border-gold bg-gold/20 text-gold'
                    : isActive
                      ? `border-hairline bg-surface shadow-xs ${view.activeColorClass}`
                      : 'border-transparent text-muted hover:bg-hover/70 hover:text-ink'
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.75} />
                {dotColor && !isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-1 top-1 h-1 w-1 rounded-full"
                    style={{ backgroundColor: dotColor }}
                  />
                )}
              </button>
            );
          })}

          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'settings'}
            aria-label="Settings"
            title="Settings (Ctrl+6)"
            onClick={() => onNavigate('settings')}
            className={`mt-auto flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${
              activeView === 'settings'
                ? 'border-hairline bg-surface text-ink shadow-xs'
                : 'border-transparent text-muted hover:bg-hover/70 hover:text-ink'
            }`}
          >
            <Settings className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </nav>
      </div>
    </aside>
  );
}
