'use client';

import React, { useEffect, useState } from 'react';
import { Plus, RotateCcw, X } from 'lucide-react';
import type {
  BeamSettings,
  CalendarAccountInfo,
  UpdateSnapshot,
  ClipboardItem,
} from '@core/index.ts';
import { clipboardSnapshot, clipboardSnapshotMatches } from '@core/index.ts';
import { GoogleCalendarMark, SpotifyMark } from '@ui/components/icons';
import { Button, RowItem, SegmentedTabs, SurfaceList, type SegmentedTabItem } from '@ui/components/ui';
import type { PillAnchor, ViewKeyboardAdapter } from '../types';

const ANCHOR_OPTIONS: ReadonlyArray<SegmentedTabItem<PillAnchor>> = [
  { id: 'bottom-center', label: 'Bottom' },
  { id: 'bottom-right', label: 'Right' },
  { id: 'top-center', label: 'Top' },
];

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
  const [googleIdDraft, setGoogleIdDraft] = useState(settings.googleClientId ?? '');
  const [googleSecretDraft, setGoogleSecretDraft] = useState(settings.googleClientSecret ?? '');
  const [spotifyIdDraft, setSpotifyIdDraft] = useState(settings.spotifyClientId ?? '');
  const [newBlockedApp, setNewBlockedApp] = useState('');
  const [showAppCredentials, setShowAppCredentials] = useState(false);
  const [clearArmed, setClearArmed] = useState(false);
  const [clearAllSnapshot, setClearAllSnapshot] = useState<{ keys: string[] } | null>(null);

  useEffect(() => {
    if (!clearAllSnapshot) return;
    if (!clipboardSnapshotMatches(clipboardItems, clearAllSnapshot.keys)) setClearAllSnapshot(null);
  }, [clipboardItems, clearAllSnapshot]);

  useEffect(() => {
    setGoogleIdDraft(settings.googleClientId ?? '');
  }, [settings.googleClientId]);

  useEffect(() => {
    setGoogleSecretDraft(settings.googleClientSecret ?? '');
  }, [settings.googleClientSecret]);

  useEffect(() => {
    setSpotifyIdDraft(settings.spotifyClientId ?? '');
  }, [settings.spotifyClientId]);

  useEffect(() => {
    if (!clearArmed) return;
    const t = window.setTimeout(() => setClearArmed(false), 4000);
    return () => window.clearTimeout(t);
  }, [clearArmed]);

  useEffect(() => {
    onRegisterKeyboard({ rowCount: 0, onExecute: () => {} });
    return () => onRegisterKeyboard(null);
  }, [onRegisterKeyboard]);

  useEffect(() => {
    if (!capturingShortcut) return;
    const onKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === 'Escape') {
        setCapturingShortcut(false);
        return;
      }
      const chord = formatKeyChord(e);
      if (!chord) return;
      setCapturingShortcut(false);
      void onRebindHotkey(chord);
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [capturingShortcut, onRebindHotkey]);

  const quietAutoFadeOn = settings.quietFadeSeconds > 0;

  const commitGoogleId = () => {
    const next = googleIdDraft.trim();
    if (next !== (settings.googleClientId ?? '')) {
      onUpdateSettings((prev) => ({ ...prev, googleClientId: next }));
    }
  };

  const commitGoogleSecret = () => {
    const next = googleSecretDraft.trim();
    if (next !== (settings.googleClientSecret ?? '')) {
      onUpdateSettings((prev) => ({ ...prev, googleClientSecret: next }));
    }
  };

  const commitSpotifyId = () => {
    const next = spotifyIdDraft.trim();
    if (next !== (settings.spotifyClientId ?? '')) {
      onUpdateSettings((prev) => ({ ...prev, spotifyClientId: next }));
    }
  };

  const addBlockedApp = (e: React.FormEvent) => {
    e.preventDefault();
    const token = newBlockedApp.trim();
    if (!token) return;
    if (!settings.blockedClipboardApps.some((a) => a.toLowerCase() === token.toLowerCase())) {
      onUpdateSettings((prev) => ({
        ...prev,
        blockedClipboardApps: [...prev.blockedClipboardApps, token],
      }));
    }
    setNewBlockedApp('');
  };

  return (
    <div data-settings-panel className="beam-scroll flex h-full min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-0.5 pb-3">
      <nav aria-label="Settings sections" className="inline-flex w-fit shrink-0 flex-wrap items-center gap-0.5 rounded-[10px] bg-hover p-0.5">
        {([
          ['general', 'General'],
          ['accounts', 'Accounts'],
          ['clipboard', 'Clipboard & Files'],
          ...(supportsUpdates && updateState ? [['updates', 'Updates'] as const] : []),
        ] as ReadonlyArray<readonly ['general' | 'accounts' | 'clipboard' | 'updates', string]>).map(([id, label]) => {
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
      <section data-settings-section="general" className="space-y-2">
        <h3 className="px-1 py-1 text-[12px] font-semibold text-ink">
          General
        </h3>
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
                    onClick={() => setCapturingShortcut((s) => !s)}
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
                <SettingToggle label="Dim when idle" enabled={quietAutoFadeOn} onClick={() =>
                    onUpdateSettings((prev) => ({
                      ...prev,
                      quietFadeSeconds: prev.quietFadeSeconds > 0 ? 0 : 5,
                    }))
                  } />
              }
            />

            <RowItem
              primary="Sound alerts"
              secondary="Play a chime for timers and meetings"
              actions={
                <SettingToggle label="Sound alerts" enabled={settings.soundEnabled} onClick={() =>
                    onUpdateSettings((prev) => ({
                      ...prev,
                      soundEnabled: !prev.soundEnabled,
                    }))
                  } />
              }
            />

            <RowItem
              primary="Hide during fullscreen apps"
              secondary="Hide the pill during games or fullscreen video"
              actions={
                <SettingToggle label="Hide during fullscreen apps" enabled={settings.autoHideFullscreen} onClick={() =>
                    onUpdateSettings((prev) => ({
                      ...prev,
                      autoHideFullscreen: !prev.autoHideFullscreen,
                    }))
                  } />
              }
            />

            {supportsStartupToggle && (
              <RowItem
                primary="Open on startup"
                secondary="Launch automatically when you sign in"
                actions={
                  <SettingToggle label="Open on startup" enabled={launchAtStartup} onClick={onToggleStartup} />
                }
              />
            )}
          </SurfaceList>
      </section>

      <section data-settings-section="accounts" className="space-y-1">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="text-[12px] font-semibold text-ink">
            Accounts
          </h3>
          {supportsOAuthClientConfig && (
            <button
              type="button"
              aria-expanded={showAppCredentials}
              onClick={() => setShowAppCredentials((s) => !s)}
              className="text-[11px] font-medium text-muted hover:text-ink"
            >
              {showAppCredentials ? 'Hide advanced' : 'Advanced'}
            </button>
          )}
        </div>

        <SurfaceList>
            {calendarAccounts.length === 0 ? (
              <RowItem
                leading={<GoogleCalendarMark size={16} />}
                primary="Google Calendar"
                secondary="Not connected"
                actions={
                  <Button
                    variant="primary"
                    tone="cobalt"
                    size="sm"
                    onClick={() => onConnectCalendar('work')}
                  >
                    Connect
                  </Button>
                }
              />
            ) : (
              <>
                {calendarAccounts.map((acc) => (
                  <RowItem
                    key={acc.id}
                    leading={<GoogleCalendarMark size={16} />}
                    primary={acc.email}
                    secondary={acc.displayName || 'Google Calendar'}
                    actions={
                      <div className="flex items-center gap-1">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            onSetCalendarTag(acc.id, acc.tag === 'work' ? 'personal' : 'work')
                          }
                        >
                          {acc.tag === 'work' ? 'Work' : 'Personal'}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Disconnect ${acc.email}`}
                          onClick={() => onDisconnectCalendar(acc.id)}
                        >
                          <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                        </Button>
                      </div>
                    }
                  />
                ))}
                <RowItem
                  primary="Add another Google account"
                  actions={
                    <div className="flex items-center gap-1">
                      <Button variant="secondary" size="sm" onClick={() => onConnectCalendar('work')}>
                        + Work
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => onConnectCalendar('personal')}
                      >
                        + Personal
                      </Button>
                    </div>
                  }
                />
              </>
            )}

            <RowItem
              leading={<SpotifyMark size={16} />}
              primary="Spotify"
              secondary={
                spotifyConnected ? (
                  <span className="inline-flex rounded-full bg-feature-music-bg px-2 py-0.5 text-[11px] font-semibold text-feature-music">
                    {simulatedActions ? 'Connected · sample' : 'Connected'}
                  </span>
                ) : (
                  <span>{simulatedActions ? 'Not connected · sample demo' : 'Not connected · system media controls still work'}</span>
                )
              }
              actions={
                spotifyConnected ? (
                  <Button variant="secondary" size="sm" onClick={onDisconnectSpotify}>
                    {simulatedActions ? 'Disconnect sample' : 'Disconnect'}
                  </Button>
                ) : (
                  <Button variant="primary" tone="cobalt" size="sm" onClick={onConnectSpotify}>
                    {simulatedActions ? 'Connect sample' : 'Connect'}
                  </Button>
                )
              }
            />

            {supportsOAuthClientConfig && showAppCredentials && (
              <div className="space-y-1.5 bg-surface px-2.5 py-2 text-[11px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-muted">Google client ID</span>
                  <input
                    type="text"
                    value={googleIdDraft}
                    onChange={(e) => setGoogleIdDraft(e.target.value)}
                    onBlur={commitGoogleId}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitGoogleId();
                    }}
                    placeholder="Client ID"
                    className="h-7 w-52 rounded-lg bg-black/[0.04] px-2.5 text-[11.5px] text-ink focus:bg-surface focus:outline-none focus:ring-1 focus:ring-ink/25"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-muted">Google client secret</span>
                  <input
                    type="password"
                    value={googleSecretDraft}
                    onChange={(e) => setGoogleSecretDraft(e.target.value)}
                    onBlur={commitGoogleSecret}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitGoogleSecret();
                    }}
                    placeholder="Client secret"
                    className="h-7 w-52 rounded-lg bg-black/[0.04] px-2.5 text-[11.5px] text-ink focus:bg-surface focus:outline-none focus:ring-1 focus:ring-ink/25"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-muted">Spotify client ID</span>
                  <input
                    type="text"
                    value={spotifyIdDraft}
                    onChange={(e) => setSpotifyIdDraft(e.target.value)}
                    onBlur={commitSpotifyId}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitSpotifyId();
                    }}
                    placeholder="Spotify client ID"
                    className="h-7 w-52 rounded-lg bg-black/[0.04] px-2.5 text-[11.5px] text-ink focus:bg-surface focus:outline-none focus:ring-1 focus:ring-ink/25"
                  />
                </div>
                <p className="text-[11px] text-muted">
                  Redirect URI: <span className="font-medium text-ink">http://127.0.0.1:43821/callback</span>
                </p>
              </div>
            )}
          </SurfaceList>
      </section>

      <section data-settings-section="clipboard" className="space-y-1.5">
        <h3 className="px-1 py-1 text-[12px] font-semibold text-ink">
          Clipboard & Files
        </h3>
        <p className="rounded-2xl bg-surface px-3 py-2 text-[11px] leading-snug text-muted ring-1 ring-black/[0.04]">Beam automatically watches your clipboard and Downloads folder while running. Everything stays locally on your PC.</p>
        <SurfaceList>
            <div className="space-y-1.5 bg-surface px-2.5 py-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-ink">Ignored clipboard apps</span>
                <form onSubmit={addBlockedApp} className="flex items-center gap-1">
                  <input
                    type="text"
                    value={newBlockedApp}
                    onChange={(e) => setNewBlockedApp(e.target.value)}
                    placeholder="Add app name..."
                    aria-label="Add ignored app"
                    className="h-7 w-32 rounded-lg bg-black/[0.04] px-2.5 text-[11.5px] text-ink focus:bg-surface focus:outline-none focus:ring-1 focus:ring-ink/25"
                  />
                  <Button
                    type="submit"
                    variant="secondary"
                    size="xs-icon"
                    disabled={!newBlockedApp.trim()}
                    aria-label="Add ignored app"
                  >
                    <Plus className="h-3 w-3" strokeWidth={2} />
                  </Button>
                </form>
              </div>
              <p className="text-[11px] leading-snug text-muted">Clipboard captures from these apps are ignored.</p>
              <div className="flex flex-wrap gap-1">
                {settings.blockedClipboardApps.map((appName) => (
                  <span
                    key={appName}
                    className="inline-flex items-center gap-1 rounded-full bg-paper px-2 py-0.5 text-[11px] font-medium text-ink"
                  >
                    <span>{appName}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${appName}`}
                      onClick={() =>
                        onUpdateSettings((prev) => ({
                          ...prev,
                          blockedClipboardApps: prev.blockedClipboardApps.filter(
                            (a) => a !== appName,
                          ),
                        }))
                      }
                      className="text-muted hover:text-ink"
                    >
                      <X className="h-2.5 w-2.5" strokeWidth={2} />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <RowItem
              primary="Clipboard history"
              secondary="Clears history while keeping pinned clips"
              actions={
                <Button
                  variant={clearArmed ? 'primary' : 'secondary'}
                  tone="ink"
                  size="sm"
                  onClick={() => {
                    if (!clearArmed) {
                      setClearArmed(true);
                      return;
                    }
                    setClearArmed(false);
                    onClearClipboard();
                  }}
                >
                  {clearArmed ? 'Confirm clear?' : 'Clear history'}
                </Button>
              }
            />
            <RowItem
              primary="Clear all clipboard items"
              secondary={`Including ${clipboardItems.filter(item => item.pinned).length} pinned clips`}
              actions={<Button variant={clearAllSnapshot ? 'primary' : 'secondary'} tone="ink" size="sm" onClick={() => {
                if (!clearAllSnapshot) {
                  setClearAllSnapshot({ keys: clipboardSnapshot(clipboardItems) });
                  return;
                }
                onClearAllClipboard(clearAllSnapshot.keys);
                setClearAllSnapshot(null);
              }}>{clearAllSnapshot ? 'Confirm clear all?' : 'Clear all'}</Button>}
            />
          </SurfaceList>
      </section>

      {supportsUpdates && updateState && (
        <section data-settings-section="updates" className="space-y-1">
          <h3 className="px-1 py-1 text-[12px] font-semibold text-ink">
            Updates
          </h3>
          <SurfaceList>
              <RowItem
                primary={`Beam v${updateState.version}`}
                secondary={
                  updateState.phase === 'ready'
                    ? `v${updateState.availableVersion} ready to install`
                    : updateState.phase === 'downloading'
                      ? `Downloading ${updateState.percent ?? 0}%`
                      : updateState.phase === 'checking'
                        ? 'Checking for updates...'
                        : updateState.phase === 'error'
                          ? updateState.error || 'Could not check for updates'
                          : updateState.packaged
                            ? 'Up to date'
                            : 'Automatic updates run in the installed app'
                }
                actions={
                  updateState.phase === 'ready' ? (
                    <Button variant="primary" tone="cobalt" size="sm" onClick={onInstallUpdate}>
                      Restart to update
                    </Button>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={!updateState.packaged || updateState.phase === 'checking'}
                      onClick={onCheckForUpdates}
                    >
                      Check
                    </Button>
                  )
                }
              />
            </SurfaceList>
        </section>
      )}
    </div>
  );
}
