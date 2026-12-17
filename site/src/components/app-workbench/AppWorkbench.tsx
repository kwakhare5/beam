'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BellPlus,
  Calendar,
  CalendarPlus,
  Clipboard,
  Clock,
  FolderDown,
  Layers,
  Music2,
  PanelTopClose,
  PanelTopOpen,
  Search,
  Settings,
  Timer,
} from 'lucide-react';
import {
  dismissActiveAlert,
  enqueueAlert,
  formatCopyAllPayload,
  parsePlainEnglishCapture,
  snoozeActiveAlert,
  type AlertKind,
  type BeamSettings,
  type CalendarEvent,
  type ClipboardItem,
  type DownloadItem,
  type PanelTab,
  type PillMode,
  type QueuedAlert,
  type ShelfItem,
} from '@core/index.ts';
import { StarLogo } from '../brand';
import { AppTabs } from './AppTabs';
import { BeamPill, type ActiveTimerState } from './BeamPill';
import {
  buildSeedAlerts,
  buildSeedCalendarEvents,
  buildSeedClipboardItems,
  buildSeedDownloads,
  DEFAULT_BEAM_SETTINGS,
  SEED_ANCHOR_MS,
  SEED_MUSIC_TRACKS,
  SEED_SHELF_ITEMS,
  WORKBENCH_SHELF_STORAGE_KEY,
} from './seed-data';

interface TabMeta {
  id: PanelTab;
  label: string;
  widthPx: 380 | 440 | 540;
  accent: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PRIMARY_TABS: TabMeta[] = [
  { id: 'calendar', label: 'Calendar', widthPx: 540, accent: '#286EF9', icon: Calendar },
  { id: 'music', label: 'Music', widthPx: 440, accent: '#10A760', icon: Music2 },
  { id: 'shelf', label: 'Shelf', widthPx: 380, accent: '#E5A915', icon: Layers },
  { id: 'clipboard', label: 'Clipboard', widthPx: 440, accent: '#F12B93', icon: Clipboard },
  { id: 'downloads', label: 'Downloads', widthPx: 540, accent: '#FB7C01', icon: FolderDown },
];

const SETTINGS_TAB: TabMeta = {
  id: 'settings',
  label: 'Settings',
  widthPx: 380,
  accent: '#894EF0',
  icon: Settings,
};

const ALL_TABS: TabMeta[] = [...PRIMARY_TABS, SETTINGS_TAB];

const PILL_MODES: Array<{ id: PillMode; label: string }> = [
  { id: 'idle', label: 'Idle' },
  { id: 'now_playing', label: 'Now Playing' },
  { id: 'timer', label: 'Timer' },
  { id: 'alert', label: 'Alert' },
  { id: 'shelf_badge', label: 'Shelf' },
  { id: 'quiet', label: 'Quiet' },
];

const ANCHOR_OPTIONS: BeamSettings['restAnchor'][] = [
  'bottom-center',
  'top-center',
  'bottom-right',
];

const SAMPLE_ALERT_CYCLE: Array<{
  kind: AlertKind;
  title: string;
  subtitle: string;
  joinUrl?: string;
}> = [
  {
    kind: 'timer_done',
    title: '25m Focus Block Complete',
    subtitle: 'Priority 1 · Interrupts reminders',
  },
  {
    kind: 'meeting_now',
    title: 'Product Revamp Sync',
    subtitle: 'Google Meet · karan@beamapp.dev',
    joinUrl: 'https://meet.google.com/kwa-beam-sync',
  },
  {
    kind: 'time_to_leave',
    title: 'Leave in 12m · Coffee with Dev',
    subtitle: '18m drive + 10m buffer',
  },
  {
    kind: 'upcoming_reminder',
    title: 'Call Mom · Tomorrow 5:00 PM',
    subtitle: 'Priority 3 · Queued reminder',
  },
];

function formatCapturePreviewTime(iso: string): string {
  return new Date(iso).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Interactive App UI Workbench pairing Beam's stacked dark obsidian panel with the adaptive floating pill.
 */
export function AppWorkbench() {
  const [hydrated, setHydrated] = useState(false);
  const [nowMs, setNowMs] = useState<number>(SEED_ANCHOR_MS);
  const [panelOpen, setPanelOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<PanelTab>('calendar');
  const [pillMode, setPillMode] = useState<PillMode>('alert');
  const [logoVariant, setLogoVariant] = useState<'b' | 'c'>('b');
  const [settings, setSettings] = useState<BeamSettings>(DEFAULT_BEAM_SETTINGS);

  // Stacked capture bar state
  const [captureInput, setCaptureInput] = useState('call mom tomorrow 5pm');
  const captureInputRef = useRef<HTMLInputElement>(null);

  // Feature domain states
  const [events, setEvents] = useState<CalendarEvent[]>(() =>
    buildSeedCalendarEvents(new Date(SEED_ANCHOR_MS))
  );
  const [alerts, setAlerts] = useState<QueuedAlert[]>(() =>
    buildSeedAlerts(SEED_ANCHOR_MS)
  );
  const [shelfItems, setShelfItems] = useState<ShelfItem[]>(SEED_SHELF_ITEMS);
  const [clipboardItems, setClipboardItems] = useState<ClipboardItem[]>(() =>
    buildSeedClipboardItems(SEED_ANCHOR_MS)
  );
  const [downloads, setDownloads] = useState<DownloadItem[]>(() =>
    buildSeedDownloads(SEED_ANCHOR_MS)
  );

  // Media & Timer state
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [seekSec, setSeekSec] = useState(84);
  const [volume, setVolume] = useState(72);
  const [muted, setMuted] = useState(false);
  const [timer, setTimer] = useState<ActiveTimerState>({
    label: 'Focus sprint',
    remainingSec: 25 * 60,
    totalSec: 25 * 60,
    running: true,
  });

  // Ephemeral workbench toast
  const [toast, setToast] = useState<string | null>(null);
  const alertSeqRef = useRef(0);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Sync real clock & hydrate localStorage shelf on client mount
  useEffect(() => {
    const realNow = Date.now();
    setNowMs(realNow);
    setEvents(buildSeedCalendarEvents(new Date(realNow)));
    setAlerts(buildSeedAlerts(realNow));
    setClipboardItems(buildSeedClipboardItems(realNow));
    setDownloads(buildSeedDownloads(realNow));

    try {
      const saved = window.localStorage.getItem(WORKBENCH_SHELF_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ShelfItem[];
        if (Array.isArray(parsed)) {
          setShelfItems(parsed);
        }
      }
    } catch {
      // Ignore malformed storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        WORKBENCH_SHELF_STORAGE_KEY,
        JSON.stringify(shelfItems)
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [hydrated, shelfItems]);

  // Live 1s heartbeat for clock, active countdown timer, and SMTC track progress
  useEffect(() => {
    const interval = window.setInterval(() => {
      const currentNow = Date.now();
      setNowMs(currentNow);

      setTimer((prev) => {
        if (!prev.running || prev.remainingSec <= 0) return prev;
        const nextSec = prev.remainingSec - 1;
        if (nextSec === 0) {
          setAlerts((q) =>
            enqueueAlert(q, {
              id: `timer-done-${currentNow}`,
              kind: 'timer_done',
              title: `${prev.label} Complete`,
              subtitle: 'Timer finished · Priority 1',
              triggerAtMs: currentNow,
            })
          );
          setPillMode('alert');
          return { ...prev, remainingSec: 0, running: false };
        }
        return { ...prev, remainingSec: nextSec };
      });

      setSeekSec((prev) => {
        if (!isPlaying) return prev;
        const dur =
          SEED_MUSIC_TRACKS[currentTrackIndex % SEED_MUSIC_TRACKS.length]?.durationSec ?? 240;
        return prev + 1 >= dur ? 0 : prev + 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isPlaying, currentTrackIndex]);

  const currentTabMeta =
    ALL_TABS.find((t) => t.id === activeTab) ?? PRIMARY_TABS[0];

  const parsedCapture = useMemo(() => {
    if (!captureInput.trim()) return null;
    return parsePlainEnglishCapture(captureInput, new Date(nowMs));
  }, [captureInput, nowMs]);

  const handleSaveToCalendar = () => {
    if (!parsedCapture) return;
    const newEvent: CalendarEvent = {
      id: `cap-${Date.now()}`,
      accountEmail: 'karan@beamapp.dev',
      calendarName: 'work',
      title: parsedCapture.title,
      startIso: parsedCapture.startIso,
      endIso: parsedCapture.endIso,
      colorHex: parsedCapture.kind === 'reminder' ? '#894EF0' : '#286EF9',
    };
    setEvents((prev) => [newEvent, ...prev]);
    setActiveTab('calendar');
    setPanelOpen(true);
    notify(`Saved "${parsedCapture.title}" to Calendar`);
  };

  const handleStartTimerFromCapture = () => {
    const seconds =
      parsedCapture?.kind === 'timer' && parsedCapture.timerSeconds
        ? parsedCapture.timerSeconds
        : (parsedCapture?.durationMin ?? 25) * 60;
    const label =
      parsedCapture?.kind === 'timer'
        ? parsedCapture.title
        : parsedCapture?.title || 'Focus timer';

    setTimer({
      label,
      remainingSec: seconds,
      totalSec: seconds,
      running: true,
    });
    setPillMode('timer');
    notify(`Started timer: ${label}`);
  };

  const handleQueueAlert = (kind?: AlertKind) => {
    const spec = kind
      ? SAMPLE_ALERT_CYCLE.find((a) => a.kind === kind) ?? SAMPLE_ALERT_CYCLE[0]
      : SAMPLE_ALERT_CYCLE[alertSeqRef.current % SAMPLE_ALERT_CYCLE.length];
    alertSeqRef.current += 1;
    const now = Date.now();
    setAlerts((prev) =>
      enqueueAlert(prev, {
        id: `q-${spec.kind}-${now}`,
        kind: spec.kind,
        title: spec.title,
        subtitle: spec.subtitle,
        joinUrl: spec.joinUrl,
        triggerAtMs: now - 1000,
      })
    );
    setPillMode('alert');
    notify(`Queued ${spec.kind.replace('_', ' ')}`);
  };

  const handleCopyAllShelf = () => {
    const payload = formatCopyAllPayload(shelfItems);
    if (payload.count === 0) {
      notify('Shelf has no valid files');
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(payload.paths).catch(() => {});
    }
    notify(`Copied ${payload.count} path${payload.count > 1 ? 's' : ''} (CF_HDROP)`);
  };

  const currentTrack =
    SEED_MUSIC_TRACKS[currentTrackIndex % SEED_MUSIC_TRACKS.length];

  const pillContainerAlignment =
    settings.restAnchor === 'bottom-right'
      ? 'justify-end'
      : 'justify-center';

  const pillElement = (
    <div className={`flex w-full ${pillContainerAlignment}`}>
      <BeamPill
        mode={pillMode}
        logoVariant={logoVariant}
        hotkey={settings.hotkey}
        panelOpen={panelOpen}
        onTogglePanel={() => setPanelOpen((o) => !o)}
        alerts={alerts}
        nowMs={nowMs}
        onJoinAlert={(alert) => notify(`Joining: ${alert.title}`)}
        onSnoozeAlert={() => {
          setAlerts((prev) => snoozeActiveAlert(prev, 5, Date.now()));
          notify('Snoozed 5m · Promoted next alert');
        }}
        onDismissAlert={() => {
          setAlerts((prev) => dismissActiveAlert(prev, Date.now()));
        }}
        onTriggerSampleAlert={() => handleQueueAlert()}
        track={currentTrack}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onNextTrack={() => {
          setCurrentTrackIndex((i) => (i + 1) % SEED_MUSIC_TRACKS.length);
          setSeekSec(0);
          setIsPlaying(true);
        }}
        timer={timer}
        onToggleTimer={() =>
          setTimer((prev) => ({ ...prev, running: !prev.running }))
        }
        onResetTimer={() =>
          setTimer((prev) => ({
            ...prev,
            remainingSec: prev.totalSec,
            running: false,
          }))
        }
        shelfItems={shelfItems}
        onCopyAllShelf={handleCopyAllShelf}
        onOpenShelfTab={() => {
          setActiveTab('shelf');
          setPanelOpen(true);
        }}
      />
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Top Tactile Control Bar */}
      <div className="card-tactile rounded-2xl border border-hairline bg-surface p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Panel Open/Closed + Width Readout */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPanelOpen((o) => !o)}
              className="btn-tactile-dark inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-semibold text-white"
            >
              {panelOpen ? (
                <>
                  <PanelTopClose className="h-3.5 w-3.5" />
                  Panel Open
                </>
              ) : (
                <>
                  <PanelTopOpen className="h-3.5 w-3.5" />
                  Panel Closed
                </>
              )}
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-paper px-2.5 py-1.5 font-[family-name:var(--font-mono)] text-[11.5px] text-muted">
              Width: <strong className="text-ink">{currentTabMeta.widthPx}px</strong>
            </span>

            <button
              type="button"
              onClick={() => handleQueueAlert()}
              className="btn-tactile-paper inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-semibold text-ink"
            >
              <BellPlus className="h-3.5 w-3.5 text-cobalt" />
              + Queue Alert
            </button>
          </div>

          {/* Anchor + Logo B/C Toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Anchor position"
              className="inline-flex rounded-lg border border-hairline bg-paper p-0.5 text-[11px]"
            >
              {ANCHOR_OPTIONS.map((anchor) => (
                <button
                  key={anchor}
                  type="button"
                  onClick={() =>
                    setSettings((prev) => ({ ...prev, restAnchor: anchor }))
                  }
                  className={`rounded-md px-2 py-1 font-medium transition-colors ${
                    settings.restAnchor === anchor
                      ? 'bg-ink text-white'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {anchor}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setLogoVariant((v) => (v === 'b' ? 'c' : 'b'))}
              className="btn-tactile-paper inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11.5px] font-semibold text-ink"
              title="Toggle between beam-mark-b.svg and beam-mark-c.svg"
            >
              <StarLogo size={15} variant={logoVariant} />
              <span>Logo {logoVariant.toUpperCase()}</span>
            </button>
          </div>
        </div>

        {/* Pill Mode Quick Tester */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-hairline pt-3">
          <span className="mr-1 font-[family-name:var(--font-mono)] text-[10.5px] font-semibold uppercase tracking-wider text-muted">
            Pill Mode
          </span>
          {PILL_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setPillMode(m.id)}
              className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition-all ${
                pillMode === m.id
                  ? 'btn-tactile-dark text-white'
                  : 'btn-tactile-paper text-muted hover:text-ink'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Dark-App Preview Stage */}
      <div className="dot-grid-bg relative flex min-h-[540px] flex-col items-center justify-between gap-4 rounded-3xl border border-hairline p-4 sm:p-8">
        {/* Top-center anchor renders Pill above Panel */}
        {settings.restAnchor === 'top-center' && pillElement}

        {/* Stacked Header Obsidian Panel */}
        <div className="flex w-full flex-1 flex-col items-center justify-center">
          {panelOpen ? (
            <div
              style={{ maxWidth: `${currentTabMeta.widthPx}px` }}
              className="obsidian-rim w-full overflow-hidden rounded-2xl border border-app-border bg-app-panel text-[#F5F5F3] transition-all duration-300"
            >
              {/* Row 1: Unified Alt+Space Live Capture Bar */}
              <div className="border-b border-app-border px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <Search className="h-3.5 w-3.5 shrink-0 text-violet" />
                  <input
                    ref={captureInputRef}
                    type="text"
                    value={captureInput}
                    onChange={(e) => setCaptureInput(e.target.value)}
                    placeholder='Try "call mom tomorrow 5pm", "reminder pay rent fri", or "25m"...'
                    aria-label="Beam live plain-English capture bar"
                    className="w-full bg-transparent font-[family-name:var(--font-mono)] text-[12px] text-[#F5F5F3] placeholder-[#F5F5F3]/35 focus:outline-none"
                  />
                  <span className="shrink-0 rounded border border-app-border bg-app-card px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[#F5F5F3]/65">
                    {settings.hotkey}
                  </span>
                </div>

                {/* Live Parsed Capture Preview Chip */}
                {parsedCapture && (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-violet/35 bg-violet/15 px-2.5 py-1.5">
                    <div className="flex min-w-0 items-center gap-2 text-[11px]">
                      <span className="shrink-0 rounded bg-violet px-1.5 py-0.5 text-[9.5px] font-bold uppercase text-white">
                        {parsedCapture.kind}
                      </span>
                      <span className="truncate font-semibold text-white">
                        {parsedCapture.title}
                      </span>
                      <span className="hidden items-center gap-1 text-[#F5F5F3]/70 sm:inline-flex">
                        <Clock className="h-3 w-3 text-violet" />
                        {parsedCapture.kind === 'timer'
                          ? `${parsedCapture.timerSeconds}s`
                          : `${formatCapturePreviewTime(parsedCapture.startIso)} · ${parsedCapture.durationMin}m`}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={handleSaveToCalendar}
                        className="inline-flex items-center gap-1 rounded-md border border-app-border bg-app-panel px-2 py-0.5 text-[10.5px] font-semibold text-[#F5F5F3] hover:border-cobalt"
                      >
                        <CalendarPlus className="h-3 w-3 text-cobalt" />
                        Save to Calendar
                      </button>
                      <button
                        type="button"
                        onClick={handleStartTimerFromCapture}
                        className="inline-flex items-center gap-1 rounded-md bg-violet px-2 py-0.5 text-[10.5px] font-semibold text-white hover:brightness-110"
                      >
                        <Timer className="h-3 w-3" />
                        Start Timer
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Row 2: 5 Horizontal Pixel-Pop Tabs + Settings Gear */}
              <div className="flex items-center justify-between gap-1 border-b border-app-border bg-app-bg px-2 py-1.5">
                <div
                  role="tablist"
                  aria-label="Beam workbench tabs"
                  className="flex flex-1 items-center gap-1 overflow-x-auto"
                >
                  {PRIMARY_TABS.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveTab(tab.id)}
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11.5px] font-semibold transition-colors ${
                          isActive
                            ? 'bg-app-card text-white'
                            : 'text-[#F5F5F3]/55 hover:bg-app-panel hover:text-[#F5F5F3]/90'
                        }`}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: tab.accent }}
                        />
                        <Icon className="h-3.5 w-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'settings'}
                  aria-label="Settings"
                  onClick={() => setActiveTab('settings')}
                  className={`shrink-0 rounded-lg p-1.5 transition-colors ${
                    activeTab === 'settings'
                      ? 'bg-violet/15 text-violet'
                      : 'text-[#F5F5F3]/55 hover:bg-app-card hover:text-white'
                  }`}
                >
                  <Settings className="h-4 w-4" />
                </button>
              </div>

              {/* Active Tab Body */}
              <div className="p-3.5">
                <AppTabs
                  activeTab={activeTab}
                  nowMs={nowMs}
                  logoVariant={logoVariant}
                  onChangeLogoVariant={setLogoVariant}
                  onNotify={notify}
                  events={events}
                  onQueueAlertKind={(kind) => handleQueueAlert(kind)}
                  tracks={SEED_MUSIC_TRACKS}
                  currentTrackIndex={currentTrackIndex}
                  isPlaying={isPlaying}
                  seekSec={seekSec}
                  volume={volume}
                  muted={muted}
                  onSelectTrack={(trackId) => {
                    const idx = SEED_MUSIC_TRACKS.findIndex((t) => t.id === trackId);
                    if (idx !== -1) {
                      setCurrentTrackIndex(idx);
                      setSeekSec(0);
                      setIsPlaying(true);
                      setPillMode('now_playing');
                      notify(`Playing ${SEED_MUSIC_TRACKS[idx].title}`);
                    }
                  }}
                  onTogglePlay={() => setIsPlaying((p) => !p)}
                  onPrevTrack={() => {
                    setCurrentTrackIndex(
                      (i) =>
                        (i - 1 + SEED_MUSIC_TRACKS.length) %
                        SEED_MUSIC_TRACKS.length
                    );
                    setSeekSec(0);
                    setIsPlaying(true);
                  }}
                  onNextTrack={() => {
                    setCurrentTrackIndex((i) => (i + 1) % SEED_MUSIC_TRACKS.length);
                    setSeekSec(0);
                    setIsPlaying(true);
                  }}
                  onSeek={(sec) => setSeekSec(sec)}
                  onVolumeChange={(v) => {
                    setVolume(v);
                    if (v > 0 && muted) setMuted(false);
                  }}
                  onToggleMute={() => setMuted((m) => !m)}
                  shelfItems={shelfItems}
                  onUpdateShelf={setShelfItems}
                  clipboardItems={clipboardItems}
                  onUpdateClipboard={setClipboardItems}
                  downloads={downloads}
                  settings={settings}
                  onUpdateSettings={setSettings}
                />
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-hairline bg-surface/90 px-4 py-2 text-[12px] text-muted">
              Panel collapsed — click the pill logo or{' '}
              <button
                type="button"
                onClick={() => setPanelOpen(true)}
                className="font-semibold text-cobalt hover:underline"
              >
                reopen panel
              </button>
              .
            </div>
          )}
        </div>

        {/* Bottom anchors render Pill below Panel */}
        {settings.restAnchor !== 'top-center' && pillElement}

        {/* Subtle live feedback toast */}
        {toast && (
          <div
            role="status"
            className="pointer-events-none absolute right-4 top-4 rounded-lg border border-app-border bg-app-panel px-3 py-1.5 text-[11.5px] font-medium text-[#F5F5F3] shadow-lg"
          >
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}
