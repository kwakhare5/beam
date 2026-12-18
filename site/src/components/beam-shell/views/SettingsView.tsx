'use client';

import React, { useEffect } from 'react';
import { Clock, EyeOff, MapPin, PanelBottom, Volume2, VolumeX } from 'lucide-react';
import type { BeamSettings } from '@core/index.ts';
import type { PillAnchor, ViewKeyboardAdapter } from '../types';

const ANCHOR_OPTIONS: Array<{ id: PillAnchor; label: string }> = [
  { id: 'bottom-center', label: 'Bottom' },
  { id: 'bottom-right', label: 'Right' },
  { id: 'top-center', label: 'Top' },
];
const BUFFER_OPTIONS = [5, 10, 15] as const;

/** Borderless soft-fill Settings list inside 620px × 360px. */
export function SettingsView({
  settings,
  soundEnabled,
  onToggleSound,
  onUpdateSettings,
  onRegisterKeyboard,
}: {
  settings: BeamSettings;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onUpdateSettings: React.Dispatch<React.SetStateAction<BeamSettings>>;
  onRegisterKeyboard: (adapter: ViewKeyboardAdapter | null) => void;
}) {
  useEffect(() => {
    onRegisterKeyboard({ rowCount: 0, onExecute: () => {} });
    return () => onRegisterKeyboard(null);
  }, [onRegisterKeyboard]);

  const quietAutoFadeOn = settings.quietFadeSeconds > 0;

  return (
    <div className="flex h-full min-h-0 flex-col gap-2.5">
      <div className="flex shrink-0 items-center justify-between px-0.5">
        <span className="text-[12.5px] font-semibold text-ink">Settings</span>
        <span className="text-[11px] text-muted">Alt + Space to toggle</span>
      </div>

      <div className="beam-scroll min-h-0 flex-1 space-y-2 overflow-y-auto pr-0.5 text-[12px]">
        <div className="flex items-center justify-between gap-3 rounded-lg border border-hairline bg-paper px-2.5 py-2">
          <span className="inline-flex shrink-0 items-center gap-2 font-medium text-ink">
            <MapPin className="h-4 w-4 text-orange" strokeWidth={1.75} />
            Home origin
          </span>
          <input
            type="text"
            value={settings.originAddress}
            onChange={(e) =>
              onUpdateSettings((prev) => ({ ...prev, originAddress: e.target.value }))
            }
            aria-label="Home origin address"
            className="h-7 min-w-0 max-w-[260px] flex-1 rounded-md border border-hairline bg-surface px-2.5 text-[11.5px] font-medium text-ink focus:border-cobalt/50 focus:outline-none focus:ring-2 focus:ring-cobalt/15"
          />
        </div>

        <div className="flex items-center justify-between rounded-lg border border-hairline bg-paper px-2.5 py-2">
          <span className="inline-flex items-center gap-2 font-medium text-ink">
            <Clock className="h-4 w-4 text-cobalt" strokeWidth={1.75} />
            Leave buffer
          </span>
          <div className="inline-flex items-center gap-0.5 rounded-lg border border-hairline bg-surface p-0.5">
            {BUFFER_OPTIONS.map((mins) => {
              const active = settings.defaultLeadBufferMin === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() =>
                    onUpdateSettings((prev) => ({
                      ...prev,
                      defaultLeadBufferMin: mins,
                    }))
                  }
                  className={`inline-flex h-6 items-center rounded-md px-2.5 text-[11px] font-semibold tabular-nums transition-colors ${
                    active ? 'bg-paper text-cobalt' : 'text-muted hover:text-ink'
                  }`}
                >
                  +{mins}m
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-hairline bg-paper px-2.5 py-2">
          <span className="inline-flex items-center gap-2 font-medium text-ink">
            <EyeOff className="h-4 w-4 text-muted" strokeWidth={1.75} />
            Quiet auto-fade
          </span>
          <button
            type="button"
            onClick={() =>
              onUpdateSettings((prev) => ({
                ...prev,
                quietFadeSeconds: prev.quietFadeSeconds > 0 ? 0 : 5,
              }))
            }
            className="btn-chip inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
          >
            {quietAutoFadeOn ? `On (${settings.quietFadeSeconds}s)` : 'Off'}
          </button>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-hairline bg-paper px-2.5 py-2">
          <span className="inline-flex items-center gap-2 font-medium text-ink">
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-ink" strokeWidth={1.75} />
            ) : (
              <VolumeX className="h-4 w-4 text-muted" strokeWidth={1.75} />
            )}
            Alert chime
          </span>
          <button
            type="button"
            onClick={onToggleSound}
            className="btn-chip inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
          >
            {soundEnabled ? 'On' : 'Muted'}
          </button>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-hairline bg-paper px-2.5 py-2">
          <span className="inline-flex items-center gap-2 font-medium text-ink">
            <PanelBottom className="h-4 w-4 text-muted" strokeWidth={1.75} />
            Rest anchor
          </span>
          <div className="inline-flex items-center gap-0.5 rounded-lg border border-hairline bg-surface p-0.5">
            {ANCHOR_OPTIONS.map((opt) => {
              const active = settings.restAnchor === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onUpdateSettings((prev) => ({
                      ...prev,
                      restAnchor: opt.id,
                    }))
                  }
                  className={`inline-flex h-6 items-center rounded-md px-2.5 text-[11px] font-semibold transition-colors ${
                    active ? 'bg-paper text-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
