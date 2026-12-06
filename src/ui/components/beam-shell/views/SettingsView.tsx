'use client';

import React, { useEffect, useState } from 'react';
import type {
  BeamSettings,
  CalendarAccountInfo,
  ClipboardItem,
  UpdateSnapshot,
} from '@core/index.ts';
import type { ViewKeyboardAdapter } from '../types';
import { AccountsSection } from './settings/AccountsSection';
import { ClipboardSection } from './settings/ClipboardSection';
import { GeneralSection } from './settings/GeneralSection';
import { UpdatesSection } from './settings/UpdatesSection';

function formatKeyChord(e: KeyboardEvent): string | null {
  const mods: string[] = [];
  if (e.ctrlKey) mods.push('Ctrl');
  if (e.altKey) mods.push('Alt');
  if (e.shiftKey) mods.push('Shift');
  if (mods.length === 0) return null;

  const key = e.key;
  if (key === 'Control' || key === 'Alt' || key === 'Shift' || key === 'Meta') return null;

  let normalizedKey = '';
  if (e.code === 'Space') normalizedKey = 'Space';
  else if (/^F([1-9]|1[0-9]|2[0-4])$/i.test(key)) normalizedKey = key.toUpperCase();
  else if (/^[a-z0-9]$/i.test(key)) normalizedKey = key.toUpperCase();
  else return null;

  return `${mods.join('+')}+${normalizedKey}`;
}

export function SettingsView({
  settings,
  calendarAccounts,
  spotifyConnected,
  simulatedActions,
  launchAtStartup,
  updateState,
  supportsHotkeyRebind,
  supportsStartupToggle,
  supportsResetPosition,
  supportsUpdates,
  supportsOAuthClientConfig,
  onUpdateSettings,
  onRebindHotkey,
  onToggleStartup,
  onResetPosition,
  onCheckForUpdates,
  onInstallUpdate,
  onConnectCalendar,
  onDisconnectCalendar,
  onSetCalendarTag,
  onConnectSpotify,
  onDisconnectSpotify,
  onClearClipboard,
  clipboardItems,
  onClearAllClipboard,
  onRegisterKeyboard,
}: {
  settings: BeamSettings;
  calendarAccounts: CalendarAccountInfo[];
  spotifyConnected: boolean;
  simulatedActions: boolean;
  launchAtStartup: boolean;
  updateState: UpdateSnapshot | null;
  supportsHotkeyRebind: boolean;
  supportsStartupToggle: boolean;
  supportsResetPosition: boolean;
  supportsUpdates: boolean;
  supportsOAuthClientConfig: boolean;
  onUpdateSettings: React.Dispatch<React.SetStateAction<BeamSettings>>;
  onRebindHotkey: (chord: string) => Promise<{ ok: boolean; shortcut: string; error?: string }>;
  onToggleStartup: () => void;
  onResetPosition: () => void;
  onCheckForUpdates: () => void;
  onInstallUpdate: () => void;
  onConnectCalendar: (tag: 'work' | 'personal') => void;
  onDisconnectCalendar: (accountId: string) => void;
  onSetCalendarTag: (accountId: string, tag: 'work' | 'personal') => void;
  onConnectSpotify: () => void;
  onDisconnectSpotify: () => void;
  onClearClipboard: () => void;
  clipboardItems: ClipboardItem[];
  onClearAllClipboard: (expected: string[]) => void;
  onRegisterKeyboard: (adapter: ViewKeyboardAdapter | null) => void;
}) {
  const [activeSection, setActiveSection] = useState<'general' | 'accounts' | 'clipboard' | 'updates'>('general');
  const [capturingShortcut, setCapturingShortcut] = useState(false);

  useEffect(() => {
    onRegisterKeyboard({
      rowCount: 0,
      onExecute: () => {},
    });
    return () => onRegisterKeyboard(null);
  }, [onRegisterKeyboard]);

  useEffect(() => {
    if (!capturingShortcut || !supportsHotkeyRebind) return;
    const onKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Escape') {
        setCapturingShortcut(false);
        return;
      }
      const chord = formatKeyChord(e);
      if (!chord) return;
      void onRebindHotkey(chord).then((res) => {
        if (res.ok) setCapturingShortcut(false);
      });
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [capturingShortcut, onRebindHotkey, supportsHotkeyRebind]);

  const sections: ReadonlyArray<readonly ['general' | 'accounts' | 'clipboard' | 'updates', string]> = [
    ['general', 'General'],
    ['accounts', 'Accounts'],
    ['clipboard', 'Clipboard & Files'],
    ...(supportsUpdates && updateState ? [['updates', 'Updates'] as const] : []),
  ];

  return (
    <div data-settings-panel className="beam-scroll flex h-full min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-0.5 pb-4 [mask-image:linear-gradient(to_bottom,black_90%,transparent)]">
      <nav aria-label="Settings sections" className="inline-flex w-fit shrink-0 flex-wrap items-center gap-0.5 rounded-[10px] bg-hover p-0.5">
        {sections.map(([id, label]) => {
          const isActive = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              aria-current={isActive ? 'true' : undefined}
              onClick={(event) => {
                setActiveSection(id);
                event.currentTarget.closest('[data-settings-panel]')?.querySelector(`[data-settings-section="${id}"]`)?.scrollIntoView({ block: 'start' });
              }}
              className={`inline-flex h-6.5 items-center rounded-lg px-2.5 text-[11.5px] whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt ${
                isActive
                  ? 'tab-tactile-active font-semibold text-ink'
                  : 'font-medium text-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          );
        })}
      </nav>

      <GeneralSection
        settings={settings}
        launchAtStartup={launchAtStartup}
        capturingShortcut={capturingShortcut}
        supportsHotkeyRebind={supportsHotkeyRebind}
        supportsStartupToggle={supportsStartupToggle}
        supportsResetPosition={supportsResetPosition}
        onSetCapturingShortcut={setCapturingShortcut}
        onUpdateSettings={onUpdateSettings}
        onToggleStartup={onToggleStartup}
        onResetPosition={onResetPosition}
      />

      <AccountsSection
        settings={settings}
        calendarAccounts={calendarAccounts}
        spotifyConnected={spotifyConnected}
        simulatedActions={simulatedActions}
        supportsOAuthClientConfig={supportsOAuthClientConfig}
        onUpdateSettings={onUpdateSettings}
        onConnectCalendar={onConnectCalendar}
        onDisconnectCalendar={onDisconnectCalendar}
        onSetCalendarTag={onSetCalendarTag}
        onConnectSpotify={onConnectSpotify}
        onDisconnectSpotify={onDisconnectSpotify}
      />

      <ClipboardSection
        settings={settings}
        clipboardItems={clipboardItems}
        onUpdateSettings={onUpdateSettings}
        onClearClipboard={onClearClipboard}
        onClearAllClipboard={onClearAllClipboard}
      />

      {supportsUpdates && updateState && (
        <UpdatesSection
          updateState={updateState}
          onCheckForUpdates={onCheckForUpdates}
          onInstallUpdate={onInstallUpdate}
        />
      )}
    </div>
  );
}
