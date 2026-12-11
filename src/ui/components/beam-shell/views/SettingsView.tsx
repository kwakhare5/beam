'use client';

import React, { useEffect, useRef, useState } from 'react';
import type {
  BeamSettings,
  CalendarAccountInfo,
  ClipboardItem,
  UpdateSnapshot,
} from '@core/index.ts';
import { SegmentedTabs, type SegmentedTabItem } from '@ui/components/ui';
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

  const tabItems: ReadonlyArray<SegmentedTabItem<'general' | 'accounts' | 'clipboard' | 'updates'>> = [
    { id: 'general', label: 'General' },
    { id: 'accounts', label: 'Accounts' },
    { id: 'clipboard', label: 'Clipboard & Files' },
    ...(supportsUpdates && updateState ? [{ id: 'updates' as const, label: 'Updates' }] : []),
  ];

  const panelRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={panelRef} data-settings-panel className="beam-scroll flex h-full min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-0.5 pb-4 [mask-image:linear-gradient(to_bottom,black_90%,transparent)]">
      <div className="shrink-0">
        <SegmentedTabs
          items={tabItems}
          value={activeSection}
          onChange={(id) => {
            setActiveSection(id);
            panelRef.current?.querySelector(`[data-settings-section="${id}"]`)?.scrollIntoView({ block: 'start' });
          }}
          tone="ink"
          ariaLabel="Settings sections"
        />
      </div>

      <div className="flex shrink-0 flex-col gap-3.5">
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
    </div>
  );
}
