'use client';

import React, { useEffect } from 'react';
import { Clock, EyeOff, MapPin, PanelBottom, Volume2, VolumeX } from 'lucide-react';
import type { BeamSettings } from '@core/index.ts';
import type { PillAnchor, ViewKeyboardAdapter } from '../types';

const ANCHOR_OPTIONS: PillAnchor[] = ['bottom-center', 'bottom-right', 'top-center'];
const BUFFER_OPTIONS = [5, 10, 15] as const;

/** Clean user-facing Settings view without developer debug toggles. */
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
  const nextAnchor =
    ANCHOR_OPTIONS[(ANCHOR_OPTIONS.indexOf(settings.restAnchor) + 1) % ANCHOR_OPTIONS.length];
  const nextBuffer =
    BUFFER_OPTIONS[
      (BUFFER_OPTIONS.indexOf(settings.defaultLeadBufferMin as 5 | 10 | 15) + 1) %
        BUFFER_OPTIONS.length
    ] ?? 10;

  return (
    <div className="beam-scroll recessed-tray h-full space-y-2 overflow-y-auto rounded-lg p-2.5 text-[12px]">
      <div className="flex items-center justify-between gap-3 rounded-lg border border-hairline bg-surface px-3 py-2">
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
          className="h-7 min-w-0 flex-1 rounded-md border border-hairline bg-paper px-2.5 text-[11px] font-medium text-ink focus:border-ink focus:outline-none"
        />
      </div>

      <div className="flex items-center justify-between rounded-lg border border-hairline bg-surface px-3 py-2">
        <span className="inline-flex items-center gap-2 font-medium text-ink">
          <Clock className="h-4 w-4 text-cobalt" strokeWidth={1.75} />
          Leave alert buffer
        </span>
        <button
          type="button"
          onClick={() =>
            onUpdateSettings((prev) => ({
              ...prev,
              defaultLeadBufferMin: nextBuffer,
            }))
          }
          className="btn-chip inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold tabular-nums text-ink"
        >
          +{settings.defaultLeadBufferMin}m
        </button>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-hairline bg-surface px-3 py-2">
        <span className="inline-flex items-center gap-2 font-medium text-ink">
          <EyeOff className="h-4 w-4 text-muted" strokeWidth={1.75} />
          Quiet Auto-Fade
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

      <div className="flex items-center justify-between rounded-lg border border-hairline bg-surface px-3 py-2">
        <span className="inline-flex items-center gap-2 font-medium text-ink">
          {soundEnabled ? (
            <Volume2 className="h-4 w-4 text-ink" strokeWidth={1.75} />
          ) : (
            <VolumeX className="h-4 w-4 text-muted" strokeWidth={1.75} />
          )}
          Alert Chime
        </span>
        <button
          type="button"
          onClick={onToggleSound}
          className="btn-chip inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
        >
          {soundEnabled ? 'On' : 'Muted'}
        </button>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-hairline bg-surface px-3 py-2">
        <span className="inline-flex items-center gap-2 font-medium text-ink">
          <PanelBottom className="h-4 w-4 text-muted" strokeWidth={1.75} />
          Rest Anchor
        </span>
        <button
          type="button"
          onClick={() =>
            onUpdateSettings((prev) => ({
              ...prev,
              restAnchor: nextAnchor,
            }))
          }
          className="btn-chip inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
        >
          {settings.restAnchor}
        </button>
      </div>
    </div>
  );
}
