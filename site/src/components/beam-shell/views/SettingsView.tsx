'use client';

import React, { useEffect } from 'react';
import type { BeamSettings } from '@core/index.ts';
import { GoogleCalendarMark, SpotifyMark } from '../../icons';
import { Button, RowItem, SegmentedTabs, SurfaceTray, type SegmentedTabItem } from '../../ui';
import type { ConnectedAccountsState, PillAnchor, ViewKeyboardAdapter } from '../types';

const ANCHOR_OPTIONS: ReadonlyArray<SegmentedTabItem<PillAnchor>> = [
  { id: 'bottom-center', label: 'Bottom' },
  { id: 'bottom-right', label: 'Right' },
  { id: 'top-center', label: 'Top' },
];

type BufferOption = '5' | '10' | '15';

const BUFFER_OPTIONS: ReadonlyArray<SegmentedTabItem<BufferOption>> = [
  { id: '5', label: '+5m' },
  { id: '10', label: '+10m' },
  { id: '15', label: '+15m' },
];

/** Monochrome Hardware Paper Settings view organized into 3 SurfaceTray sections. */
export function SettingsView({
  settings,
  accounts,
  soundEnabled,
  onToggleSound,
  onUpdateSettings,
  onUpdateAccounts,
  onClearClipboard,
  onRegisterKeyboard,
}: {
  settings: BeamSettings;
  accounts: ConnectedAccountsState;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onUpdateSettings: React.Dispatch<React.SetStateAction<BeamSettings>>;
  onUpdateAccounts: React.Dispatch<React.SetStateAction<ConnectedAccountsState>>;
  onClearClipboard: () => void;
  onRegisterKeyboard: (adapter: ViewKeyboardAdapter | null) => void;
}) {
  useEffect(() => {
    onRegisterKeyboard({ rowCount: 0, onExecute: () => {} });
    return () => onRegisterKeyboard(null);
  }, [onRegisterKeyboard]);

  const quietAutoFadeOn = settings.quietFadeSeconds > 0;
  const bufferValue: BufferOption =
    settings.defaultLeadBufferMin === 5 ||
    settings.defaultLeadBufferMin === 10 ||
    settings.defaultLeadBufferMin === 15
      ? (String(settings.defaultLeadBufferMin) as BufferOption)
      : '10';

  return (
    <div className="beam-scroll flex h-full min-h-0 flex-1 flex-col gap-3 overflow-y-auto pr-0.5">
      <section className="space-y-1.5">
        <h3 className="px-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-muted">
          General
        </h3>
        <SurfaceTray className="space-y-1.5">
          <RowItem
            primary="Global Hotkey"
            secondary="Toggle Beam panel anywhere"
            actions={<kbd className="kbd-cap">{settings.hotkey}</kbd>}
          />

          <RowItem
            primary="Rest Anchor"
            actions={
              <SegmentedTabs
                items={ANCHOR_OPTIONS}
                value={settings.restAnchor}
                onChange={(next) =>
                  onUpdateSettings((prev) => ({
                    ...prev,
                    restAnchor: next,
                  }))
                }
                ariaLabel="Rest anchor"
              />
            }
          />

          <RowItem
            primary="Quiet Auto-Fade"
            secondary="Dim resting pill after inactivity"
            actions={
              <Button
                variant={quietAutoFadeOn ? 'primary' : 'secondary'}
                size="sm"
                aria-pressed={quietAutoFadeOn}
                onClick={() =>
                  onUpdateSettings((prev) => ({
                    ...prev,
                    quietFadeSeconds: prev.quietFadeSeconds > 0 ? 0 : 5,
                  }))
                }
              >
                {quietAutoFadeOn ? `On (${settings.quietFadeSeconds}s)` : 'Off'}
              </Button>
            }
          />

          <RowItem
            primary="Alert Chime"
            secondary="Two-note chime for meetings & timer"
            actions={
              <Button
                variant={soundEnabled ? 'primary' : 'secondary'}
                size="sm"
                aria-pressed={soundEnabled}
                onClick={onToggleSound}
              >
                {soundEnabled ? 'On' : 'Muted'}
              </Button>
            }
          />

          <RowItem
            primary="Launch at Startup"
            secondary="Start Beam quietly on sign-in"
            actions={
              <Button
                variant={accounts.launchAtStartup ? 'primary' : 'secondary'}
                size="sm"
                aria-pressed={accounts.launchAtStartup}
                onClick={() =>
                  onUpdateAccounts((prev) => ({
                    ...prev,
                    launchAtStartup: !prev.launchAtStartup,
                  }))
                }
              >
                {accounts.launchAtStartup ? 'On' : 'Off'}
              </Button>
            }
          />
        </SurfaceTray>
      </section>

      <section className="space-y-1.5">
        <h3 className="px-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-muted">
          Accounts
        </h3>
        <SurfaceTray className="space-y-1.5">
          <RowItem
            leading={<GoogleCalendarMark size={16} />}
            primary="Google Calendar"
            secondary={
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    accounts.calendarConnected ? 'bg-emerald' : 'bg-muted/40'
                  }`}
                />
                {accounts.calendarConnected
                  ? 'Connected · work & personal'
                  : 'Not connected'}
              </span>
            }
            actions={
              <Button
                variant={accounts.calendarConnected ? 'secondary' : 'primary'}
                size="sm"
                onClick={() =>
                  onUpdateAccounts((prev) => ({
                    ...prev,
                    calendarConnected: !prev.calendarConnected,
                  }))
                }
              >
                {accounts.calendarConnected ? 'Connected' : 'Connect'}
              </Button>
            }
          />

          <RowItem
            leading={<SpotifyMark size={16} />}
            primary="Spotify"
            secondary={
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    accounts.spotifyConnected ? 'bg-emerald' : 'bg-muted/40'
                  }`}
                />
                {accounts.spotifyConnected
                  ? 'Connected · playlists & search'
                  : 'Not connected · SMTC active'}
              </span>
            }
            actions={
              <Button
                variant={accounts.spotifyConnected ? 'secondary' : 'primary'}
                size="sm"
                onClick={() =>
                  onUpdateAccounts((prev) => ({
                    ...prev,
                    spotifyConnected: !prev.spotifyConnected,
                  }))
                }
              >
                {accounts.spotifyConnected ? 'Connected' : 'Connect'}
              </Button>
            }
          />
        </SurfaceTray>
      </section>

      <section className="space-y-1.5">
        <h3 className="px-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-muted">
          Location &amp; Privacy
        </h3>
        <SurfaceTray className="space-y-1.5">
          <RowItem
            primary="Home Origin"
            actions={
              <input
                type="text"
                value={settings.originAddress}
                onChange={(e) =>
                  onUpdateSettings((prev) => ({
                    ...prev,
                    originAddress: e.target.value,
                  }))
                }
                aria-label="Home origin address"
                className="h-7 w-52 rounded-md border border-hairline bg-surface px-2.5 text-[11.5px] font-medium text-ink focus:border-cobalt/50 focus:outline-none focus:ring-2 focus:ring-cobalt/15"
              />
            }
          />

          <RowItem
            primary="Leave Buffer"
            actions={
              <SegmentedTabs
                items={BUFFER_OPTIONS}
                value={bufferValue}
                onChange={(next) =>
                  onUpdateSettings((prev) => ({
                    ...prev,
                    defaultLeadBufferMin: Number(next),
                  }))
                }
                ariaLabel="Leave buffer"
              />
            }
          />

          <RowItem
            primary="Clipboard Blocklist"
            secondary={`Ignored: ${settings.blockedClipboardApps.join(', ') || 'None'}`}
            actions={
              <Button variant="secondary" size="sm" onClick={onClearClipboard}>
                Clear History
              </Button>
            }
          />
        </SurfaceTray>
      </section>
    </div>
  );
}
