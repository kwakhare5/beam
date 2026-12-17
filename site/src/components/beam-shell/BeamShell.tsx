'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarPlus,
  Search,
  Settings,
  Timer,
} from 'lucide-react';
import {
  addShelfItems,
  dismissActiveAlert,
  enqueueAlert,
  getActiveAlert,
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
import { BeamPill, type ActiveTimerState } from './BeamPill';
import { BeamTabs } from './BeamTabs';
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
}

const PRIMARY_TABS: TabMeta[] = [
  { id: 'calendar', label: 'Calendar', widthPx: 540 },
  { id: 'music', label: 'Music', widthPx: 440 },
  { id: 'shelf', label: 'Shelf', widthPx: 380 },
  { id: 'clipboard', label: 'Clipboard', widthPx: 440 },
  { id: 'downloads', label: 'Downloads', widthPx: 540 },
];

const SETTINGS_TAB: TabMeta = {
  id: 'settings',
  label: 'Settings',
  widthPx: 380,
};

const ALL_TABS: TabMeta[] = [...PRIMARY_TABS, SETTINGS_TAB];

function isExplicitCaptureIntent(raw: string): boolean {
  const s = raw.trim().toLowerCase();
  if (!s) return false;
  if (/^(?:timer\s+)?\d+\s*(?:m|min|mins|h|hr|hrs|s|sec)$/i.test(s)) return true;
  if (
    /\b(today|tomorrow|tonight|mon|monday|tue|tuesday|wed|wednesday|thu|thursday|fri|friday|sat|saturday|sun|sunday|remind|reminder|at\s+\d|am|pm)\b/.test(
      s
    )
  ) {
    return true;
  }
  return false;
}

function formatPreviewTime(iso: string): string {
  return new Date(iso).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export interface BeamShellProps {
  /** Compact inline stage for the Home hero vs full-height viewport sandbox for /app */
  layout?: 'hero' | 'sandbox';
}

/**
 * Single deep self-contained Beam UI module shared identically between the Hero and /app.
 * Starts collapsed as the resting pill; expands into a fixed-height (340px), dynamic-width panel.
 */
export function BeamShell({ layout = 'hero' }: BeamShellProps) {
  const [hydrated, setHydrated] = useState(false);
  const [nowMs, setNowMs] = useState<number>(SEED_ANCHOR_MS);
  const [panelOpen, setPanelOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<PanelTab>('calendar');
  const [selectedRowIndex, setSelectedRowIndex] = useState(0);
  const [logoVariant, setLogoVariant] = useState<'b' | 'c'>('b');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [settings, setSettings] = useState<BeamSettings>(DEFAULT_BEAM_SETTINGS);

  const [barInput, setBarInput] = useState('');
  const [flashMessage, setFlashMessage] = useState<string | null>(null);

  const [events, setEvents] = useState<CalendarEvent[]>(() =>
    buildSeedCalendarEvents(new Date(SEED_ANCHOR_MS))
  );
  const [alerts, setAlerts] = useState<QueuedAlert[]>(() =>
    buildSeedAlerts(SEED_ANCHOR_MS)
  );
  const [alertsTriggered, setAlertsTriggered] = useState(false);
  const [shelfItems, setShelfItems] = useState<ShelfItem[]>(SEED_SHELF_ITEMS);
  const [clipboardItems, setClipboardItems] = useState<ClipboardItem[]>(() =>
    buildSeedClipboardItems(SEED_ANCHOR_MS)
  );
  const [downloads, setDownloads] = useState<DownloadItem[]>(() =>
    buildSeedDownloads(SEED_ANCHOR_MS)
  );

  // Media & Timer state
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [hasActiveMedia, setHasActiveMedia] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [seekSec, setSeekSec] = useState(84);
  const [timer, setTimer] = useState<ActiveTimerState>({
    label: 'Focus',
    remainingSec: 25 * 60,
    totalSec: 25 * 60,
    running: false,
  });

  const shellRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const flashPill = useCallback((message: string) => {
    setFlashMessage(message);
  }, []);

  useEffect(() => {
    if (!flashMessage) return;
    const t = window.setTimeout(() => setFlashMessage(null), 1300);
    return () => window.clearTimeout(t);
  }, [flashMessage]);

  // Hydrate real clock + persisted shelf on mount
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
        if (Array.isArray(parsed)) setShelfItems(parsed);
      }
    } catch {
      // Ignore invalid local storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(WORKBENCH_SHELF_STORAGE_KEY, JSON.stringify(shelfItems));
    } catch {
      // Ignore quota errors
    }
  }, [hydrated, shelfItems]);

  // Live 1s timer & track scrubber heartbeat
  useEffect(() => {
    const id = window.setInterval(() => {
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
              title: `${prev.label} complete`,
              subtitle: 'Timer done',
              triggerAtMs: currentNow,
            })
          );
          setAlertsTriggered(true);
          return { ...prev, remainingSec: 0, running: false };
        }
        return { ...prev, remainingSec: nextSec };
      });

      setSeekSec((prev) => {
        if (!hasActiveMedia || !isPlaying) return prev;
        const dur =
          SEED_MUSIC_TRACKS[currentTrackIndex % SEED_MUSIC_TRACKS.length]?.durationSec ?? 240;
        return prev + 1 >= dur ? 0 : prev + 1;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [hasActiveMedia, isPlaying, currentTrackIndex]);

  // Derive natural pill mode from live state (never noisy by default)
  const activeAlert = alertsTriggered ? getActiveAlert(alerts, nowMs) : null;
  const pillMode: PillMode = activeAlert
    ? 'alert'
    : timer.running
      ? 'timer'
      : hasActiveMedia && isPlaying
        ? 'now_playing'
        : 'idle';

  const currentTabMeta = ALL_TABS.find((t) => t.id === activeTab) ?? PRIMARY_TABS[0];
  const captureIntent = isExplicitCaptureIntent(barInput);
  const parsedCapture = useMemo(() => {
    if (!captureIntent) return null;
    return parsePlainEnglishCapture(barInput, new Date(nowMs));
  }, [captureIntent, barInput, nowMs]);

  const filterQuery = captureIntent ? '' : barInput;

  const commitCapture = useCallback(() => {
    if (!parsedCapture) return;
    if (parsedCapture.kind === 'timer') {
      const secs = parsedCapture.timerSeconds ?? 25 * 60;
      setTimer({
        label: parsedCapture.title,
        remainingSec: secs,
        totalSec: secs,
        running: true,
      });
      setBarInput('');
      setPanelOpen(false);
      flashPill(`${Math.round(secs / 60)}m timer`);
      return;
    }

    const newEvent: CalendarEvent = {
      id: `cap-${Date.now()}`,
      accountEmail: 'karan@beamapp.dev',
      calendarName: 'work',
      title: parsedCapture.title,
      startIso: parsedCapture.startIso,
      endIso: parsedCapture.endIso,
      colorHex: '#286EF9',
    };
    setEvents((prev) => [newEvent, ...prev]);
    setBarInput('');
    setActiveTab('calendar');
    flashPill(`Saved: ${parsedCapture.title}`);
  }, [parsedCapture, flashPill]);

  // Keyboard shortcuts: Alt+Space, Esc, Ctrl+1..5, Up/Down
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.code === 'Space') {
        e.preventDefault();
        setPanelOpen(true);
        window.setTimeout(() => inputRef.current?.focus(), 30);
        return;
      }
      if (!panelOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        setPanelOpen(false);
        return;
      }
      if (e.ctrlKey && e.key >= '1' && e.key <= '5') {
        e.preventDefault();
        const idx = Number(e.key) - 1;
        if (PRIMARY_TABS[idx]) {
          setActiveTab(PRIMARY_TABS[idx].id);
          setSelectedRowIndex(0);
        }
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedRowIndex((i) => Math.min(i + 1, 5));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedRowIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [panelOpen]);

  // Outside click closes panel back into resting pill
  useEffect(() => {
    if (!panelOpen) return;
    const onDocPointerDown = (e: MouseEvent) => {
      if (shellRef.current && !shellRef.current.contains(e.target as Node)) {
        setPanelOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocPointerDown);
    return () => document.removeEventListener('mousedown', onDocPointerDown);
  }, [panelOpen]);

  const handleTogglePill = useCallback(() => {
    setPanelOpen((prev) => {
      if (prev) return false;
      if (pillMode === 'alert') setActiveTab('calendar');
      else if (pillMode === 'now_playing') setActiveTab('music');
      return true;
    });
  }, [pillMode]);

  const handleDropFilesOnPill = useCallback(
    (files: FileList) => {
      const incoming: ShelfItem[] = Array.from(files).map((file, idx) => ({
        id: `drop-pill-${Date.now()}-${idx}`,
        path: `C:\\Users\\karan\\Desktop\\${file.name}`,
        name: file.name,
        sizeBytes: file.size || 1024,
        isDir: false,
        missing: false,
        addedAtMs: Date.now(),
      }));
      if (incoming.length === 0) return;
      setShelfItems((prev) => addShelfItems(prev, incoming));
      flashPill(`${incoming.length} ${incoming.length === 1 ? 'file' : 'files'}`);
    },
    [flashPill]
  );

  const triggerTestAlerts = useCallback(
    (kind?: AlertKind) => {
      const now = Date.now();
      setAlerts(buildSeedAlerts(now));
      if (kind === 'timer_done') {
        setAlerts((prev) =>
          enqueueAlert(prev, {
            id: `test-timer-${now}`,
            kind: 'timer_done',
            title: '25m Focus Complete',
            subtitle: 'Timer done',
            triggerAtMs: now - 500,
          })
        );
      }
      setAlertsTriggered(true);
      setPanelOpen(false);
    },
    []
  );

  const currentTrack =
    SEED_MUSIC_TRACKS[currentTrackIndex % SEED_MUSIC_TRACKS.length];

  const isSandbox = layout === 'sandbox';

  return (
    <div
      className={`dot-grid-bg relative flex w-full flex-col items-center justify-end transition-all duration-200 ${
        isSandbox
          ? 'min-h-[calc(100vh-5.5rem)] px-4 pb-10 pt-8'
          : panelOpen
            ? 'mx-auto min-h-[460px] max-w-3xl rounded-3xl border border-hairline px-4 pb-7 pt-8 sm:px-8'
            : 'mx-auto min-h-[150px] max-w-2xl rounded-3xl border border-hairline px-4 pb-7 pt-8 sm:px-8'
      }`}
    >
      <div ref={shellRef} className="flex w-full flex-col items-center gap-3">
        {/* Single Self-Contained Panel: Fixed Height (340px body) + Dynamic Width */}
        {panelOpen ? (
          <div
            style={{ maxWidth: `${currentTabMeta.widthPx}px` }}
            className="panel-paper-shell w-full overflow-hidden rounded-[20px] text-ink transition-[max-width] duration-150 ease-out"
          >
            {/* Unified Auto-Intent Capture & Search Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (parsedCapture) commitCapture();
              }}
              className="border-b border-hairline px-3.5 py-2.5"
            >
              <div className="recessed-tray flex items-center gap-2 rounded-[10px] px-2.5 py-1.5">
                <Search className="h-3.5 w-3.5 shrink-0 text-muted" strokeWidth={1.75} />
                <input
                  ref={inputRef}
                  type="text"
                  value={barInput}
                  onChange={(e) => setBarInput(e.target.value)}
                  placeholder='Capture "call mom tomorrow 5pm" or filter...'
                  aria-label="Capture or filter"
                  className="w-full bg-transparent text-[12px] text-ink placeholder:text-muted/65 focus:outline-none"
                />
                {barInput ? (
                  <button
                    type="button"
                    onClick={() => setBarInput('')}
                    className="text-[11px] text-muted hover:text-ink"
                  >
                    Clear
                  </button>
                ) : (
                  <kbd className="kbd-cap shrink-0 text-[10px]">Alt + Space</kbd>
                )}
              </div>

              {parsedCapture && (
                <div className="mt-2 flex items-center justify-between gap-2 rounded-[10px] border border-hairline bg-paper px-2.5 py-1.5 text-[11.5px]">
                  <div className="min-w-0 truncate">
                    <span className="font-semibold text-ink">{parsedCapture.title}</span>
                    <span className="ml-1.5 text-muted">
                      ·{' '}
                      {parsedCapture.kind === 'timer'
                        ? `${Math.round((parsedCapture.timerSeconds ?? 0) / 60)}m timer`
                        : `${formatPreviewTime(parsedCapture.startIso)} · ${parsedCapture.durationMin}m`}
                    </span>
                  </div>
                  <button
                    type="submit"
                    className="btn-graphite inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold text-white"
                  >
                    {parsedCapture.kind === 'timer' ? (
                      <>
                        <Timer className="h-3 w-3" strokeWidth={1.75} />
                        Start
                      </>
                    ) : (
                      <>
                        <CalendarPlus className="h-3 w-3" strokeWidth={1.75} />
                        Add
                      </>
                    )}
                  </button>
                </div>
              )}
            </form>

            {/* Sliding Segmented Tab Strip (Zero colored tab dots) */}
            <div className="flex items-center justify-between gap-2 border-b border-hairline px-3 py-2">
              <div
                role="tablist"
                aria-label="Beam views"
                className="recessed-tray flex flex-1 items-center gap-0.5 overflow-x-auto rounded-full p-0.5"
              >
                {PRIMARY_TABS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setSelectedRowIndex(0);
                      }}
                      className={`flex-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-all duration-150 ${
                        isActive
                          ? 'bg-surface font-semibold text-ink shadow-xs'
                          : 'text-muted hover:text-ink'
                      }`}
                    >
                      {tab.label}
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
                className={`shrink-0 rounded-full border p-1.5 transition-colors ${
                  activeTab === 'settings'
                    ? 'border-hairline bg-paper text-ink'
                    : 'border-transparent text-muted hover:bg-paper hover:text-ink'
                }`}
              >
                <Settings className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>

            {/* Fixed-Height (340px) Content Well */}
            <div className="h-[340px] p-3">
              <BeamTabs
                activeTab={activeTab}
                filterQuery={filterQuery}
                selectedRowIndex={selectedRowIndex}
                nowMs={nowMs}
                logoVariant={logoVariant}
                soundEnabled={soundEnabled}
                onToggleSound={() => setSoundEnabled((s) => !s)}
                onChangeLogoVariant={setLogoVariant}
                onFlashPill={flashPill}
                onCollapse={() => setPanelOpen(false)}
                events={events}
                onTriggerTestAlerts={triggerTestAlerts}
                tracks={SEED_MUSIC_TRACKS}
                currentTrackIndex={currentTrackIndex}
                isPlaying={isPlaying}
                hasActiveMedia={hasActiveMedia}
                seekSec={seekSec}
                onSelectTrack={(trackId) => {
                  const idx = SEED_MUSIC_TRACKS.findIndex((t) => t.id === trackId);
                  if (idx !== -1) {
                    setCurrentTrackIndex(idx);
                    setSeekSec(0);
                    setHasActiveMedia(true);
                    setIsPlaying(true);
                    flashPill(SEED_MUSIC_TRACKS[idx].title);
                  }
                }}
                onTogglePlay={() => {
                  setHasActiveMedia(true);
                  setIsPlaying((p) => !p);
                }}
                onPrevTrack={() => {
                  setCurrentTrackIndex(
                    (i) => (i - 1 + SEED_MUSIC_TRACKS.length) % SEED_MUSIC_TRACKS.length
                  );
                  setSeekSec(0);
                  setHasActiveMedia(true);
                  setIsPlaying(true);
                }}
                onNextTrack={() => {
                  setCurrentTrackIndex((i) => (i + 1) % SEED_MUSIC_TRACKS.length);
                  setSeekSec(0);
                  setHasActiveMedia(true);
                  setIsPlaying(true);
                }}
                onSeek={(sec) => setSeekSec(sec)}
                onStopMedia={() => {
                  setIsPlaying(false);
                  setHasActiveMedia(false);
                }}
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
          <p className="pb-1 text-center text-[12px] text-muted">
            Click the pill or press <kbd className="kbd-cap text-[10.5px]">Alt + Space</kbd>
          </p>
        )}

        {/* Collapsed Resting Pill */}
        <BeamPill
          mode={pillMode}
          logoVariant={logoVariant}
          panelOpen={panelOpen}
          flashMessage={flashMessage}
          onTogglePanel={handleTogglePill}
          alerts={alerts}
          nowMs={nowMs}
          onJoinAlert={(alert) => {
            flashPill(`Joined: ${alert.title}`);
            setAlerts((prev) => dismissActiveAlert(prev, Date.now()));
            setPanelOpen(false);
          }}
          onSnoozeAlert={() => {
            setAlerts((prev) => snoozeActiveAlert(prev, 5, Date.now()));
            flashPill('Snoozed 5m');
          }}
          onDismissAlert={() => {
            setAlerts((prev) => dismissActiveAlert(prev, Date.now()));
          }}
          track={currentTrack}
          isPlaying={isPlaying}
          seekSec={seekSec}
          onTogglePlay={() => {
            setHasActiveMedia(true);
            setIsPlaying((p) => !p);
          }}
          onNextTrack={() => {
            setCurrentTrackIndex((i) => (i + 1) % SEED_MUSIC_TRACKS.length);
            setSeekSec(0);
            setHasActiveMedia(true);
            setIsPlaying(true);
          }}
          timer={timer}
          shelfItems={shelfItems}
          onDropFilesOnPill={handleDropFilesOnPill}
        />
      </div>
    </div>
  );
}
