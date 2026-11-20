'use client';

import React from 'react';
import { RotateCcw } from 'lucide-react';
import type { BeamSettings } from '@core/index.ts';
import { Button, RowItem, SegmentedTabs, SurfaceList, type SegmentedTabItem } from '@ui/components/ui';
import type { PillAnchor } from '../../types';

const ANCHOR_OPTIONS: ReadonlyArray<SegmentedTabItem<PillAnchor>> = [
  { id: 'bottom-center', label: 'Bottom' },
  { id: 'bottom-right', label: 'Right' },
  { id: 'top-center', label: 'Top' },
];

function SettingToggle({ label, enabled, onClick }: { label: string; enabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={enabled}
      aria-pressed={enabled}
      onClick={onClick}
      className={`relative inline-flex h-[22px] w-[38px] shrink-0 cursor-pointer items-center rounded-full border border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 ${
        enabled ? 'bg-ink' : 'bg-bevel'
      }`}
    >
      <span
        aria-hidden="true"
        className={`inline-block h-[18px] w-[18px] rounded-full bg-surface shadow-[0_1px_2px_rgb(0_0_0_/_18%)] transition-transform ${
          enabled ? 'translate-x-[18px]' : 'translate-x-[2px]'
        }`}
      />
    </button>
  );
}

export function GeneralSection({
  settings,
  launchAtStartup,
  capturingShortcut,
  supportsHotkeyRebind,
  supportsStartupToggle,
  supportsResetPosition,
  onSetCapturingShortcut,
  onUpdateSettings,
  onToggleStartup,
  onResetPosition,
}: {
  settings: BeamSettings;
  launchAtStartup: boolean;
  capturingShortcut: boolean;
  supportsHotkeyRebind: boolean;
  supportsStartupToggle: boolean;
  supportsResetPosition: boolean;
  onSetCapturingShortcut: React.Dispatch<React.SetStateAction<boolean>>;
  onUpdateSettings: React.Dispatch<React.SetStateAction<BeamSettings>>;
  onToggleStartup: () => void;
  onResetPosition: () => void;
}) {
  const quietAutoFadeOn = settings.quietFadeSeconds > 0;

  return (
    <section data-settings-section="general" className="space-y-2">
      <h3 className="px-1 py-1 text-[12px] font-semibold text-ink">General</h3>
      <SurfaceList>
        <RowItem
          primary="Global shortcut"
          secondary="Open Beam from anywhere"
          actions={
            supportsHotkeyRebind ? (
              <Button
                variant={capturingShortcut ? 'primary' : 'secondary'}
                tone={capturingShortcut ? 'cobalt' : 'ink'}
                size="sm"
                data-setting="shortcut"
                onClick={() => onSetCapturingShortcut((s) => !s)}
              >
                {capturingShortcut ? 'Press keys...' : settings.hotkey}
              </Button>
            ) : (
              <kbd className="kbd-cap">{settings.hotkey}</kbd>
            )
          }
        />

        <RowItem
          primary="Pill position"
          actions={
            <div className="flex items-center gap-1.5">
              <SegmentedTabs
                items={ANCHOR_OPTIONS}
                value={settings.restAnchor}
                tone="ink"
                onChange={(next) =>
                  onUpdateSettings((prev) => ({ ...prev, restAnchor: next }))
                }
                ariaLabel="Pill position"
              />
              {supportsResetPosition && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onResetPosition}
                  aria-label="Reset pill position"
                  title="Reset position"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                </Button>
              )}
            </div>
          }
        />

        <RowItem
          primary="Dim when idle"
          secondary="Fade the pill after 5s when idle"
          actions={
            <SettingToggle
              label="Dim when idle"
              enabled={quietAutoFadeOn}
              onClick={() =>
                onUpdateSettings((prev) => ({
                  ...prev,
                  quietFadeSeconds: prev.quietFadeSeconds > 0 ? 0 : 5,
                }))
              }
            />
          }
        />

        <RowItem
          primary="Sound alerts"
          secondary="Play a chime for timers and meetings"
          actions={
            <SettingToggle
              label="Sound alerts"
              enabled={settings.soundEnabled}
              onClick={() =>
                onUpdateSettings((prev) => ({
                  ...prev,
                  soundEnabled: !prev.soundEnabled,
                }))
              }
            />
          }
        />

        <RowItem
          primary="Hide during fullscreen apps"
          secondary="Hide the pill during games or fullscreen video"
          actions={
            <SettingToggle
              label="Hide during fullscreen apps"
              enabled={settings.autoHideFullscreen}
              onClick={() =>
                onUpdateSettings((prev) => ({
                  ...prev,
                  autoHideFullscreen: !prev.autoHideFullscreen,
                }))
              }
            />
          }
        />

        {supportsStartupToggle && (
          <RowItem
            primary="Open on startup"
            secondary="Launch automatically when you sign in"
            actions={
              <SettingToggle
                label="Open on startup"
                enabled={launchAtStartup}
                onClick={onToggleStartup}
              />
            }
          />
        )}
      </SurfaceList>
    </section>
  );
}
