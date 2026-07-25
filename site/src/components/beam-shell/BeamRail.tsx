'use client';

import React from 'react';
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

interface RailViewMeta {
  id: BeamView;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  activeColorClass: string;
}

const RAIL_PRIMARY_VIEWS: RailViewMeta[] = [
  { id: 'home', label: 'Overview', icon: LayoutGrid, activeColorClass: 'text-ink' },
  { id: 'calendar', label: 'Calendar', icon: Calendar, activeColorClass: 'text-cobalt' },
  { id: 'files', label: 'Shelf & Downloads', icon: Layers, activeColorClass: 'text-gold' },
  { id: 'clipboard', label: 'Clipboard', icon: Clipboard, activeColorClass: 'text-pink' },
  { id: 'music', label: 'Music', icon: Music2, activeColorClass: 'text-emerald' },
];

/** 44px left navigation rail inside the fixed 620px × 360px panel. */
export function BeamRail({
  activeView,
  onNavigate,
  onCollapse,
}: {
  activeView: BeamView;
  onNavigate: (view: BeamView) => void;
  onCollapse: () => void;
}) {
  return (
    <aside
      aria-label="Beam navigation"
      className="flex h-full w-11 shrink-0 flex-col items-center justify-between border-r border-hairline bg-paper/75 py-2.5"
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
          title={activeView === 'home' ? 'Collapse Beam' : 'Return to Overview'}
          aria-label={activeView === 'home' ? 'Collapse Beam' : 'Return to Overview'}
          className="btn-hairline flex h-7 w-7 items-center justify-center rounded-md"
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
            return (
              <button
                key={view.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={view.label}
                title={view.label}
                onClick={() => onNavigate(view.id)}
                className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                  isActive
                    ? `btn-hairline ${view.activeColorClass}`
                    : 'border border-transparent text-muted hover:bg-hover/70 hover:text-ink'
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.75} />
              </button>
            );
          })}

          <button
            type="button"
            role="tab"
            aria-selected={activeView === 'settings'}
            aria-label="Settings"
            title="Settings"
            onClick={() => onNavigate('settings')}
            className={`mt-auto flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
              activeView === 'settings'
                ? 'btn-hairline text-ink'
                : 'border border-transparent text-muted hover:bg-hover/70 hover:text-ink'
            }`}
          >
            <Settings className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </nav>
      </div>
    </aside>
  );
}
