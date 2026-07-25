'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronDown,
  Clipboard,
  Clock,
  Copy,
  FileText,
  Layers,
  MapPin,
  Music2,
  Pause,
  Pin,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  Video,
} from 'lucide-react';
import {
  addShelfItems,
  buildMonthGrid,
  computeLeaveTime,
  dismissActiveAlert,
  extractJoinLink,
  formatCopyAllPayload,
  formatRelativeAge,
  getActiveAlert,
  getPendingCount,
  groupDownloadsBySource,
  markMissingPaths,
  parsePlainEnglishCapture,
  parseZoneIdentifier,
  snoozeActiveAlert,
  togglePinClipboardItem,
  type CalendarEvent,
  type ClipboardItem,
  type DownloadItem,
  type QueuedAlert,
  type ShelfItem,
} from '@core/index.ts';
import { BENTO_FEATURES, type BentoFeature } from '../content/site';
import {
  SEED_ANCHOR_MS,
  SEED_MUSIC_TRACKS,
  SEED_SHELF_ITEMS,
  buildSeedAlerts,
  buildSeedClipboardItems,
  buildSeedDownloads,
} from './beam-shell/seed-data';
import {
  DomainMark,
  GoogleCalendarMark,
  ProviderMark,
  SourceAppMark,
  SpotifyMark,
} from './service-icons';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  calendar: Calendar,
  ttl: Clock,
  capture: Sparkles,
  clipboard: Clipboard,
  spotify: Music2,
  'shelf-downloads': Layers,
};

const APP_VIEW_MAP: Record<string, string> = {
  calendar: 'calendar',
  ttl: 'home',
  capture: 'home',
  clipboard: 'clipboard',
  spotify: 'music',
  'shelf-downloads': 'files',
};

const COL_SPAN_MAP: Record<string, string> = {
  calendar: 'lg:col-span-2',
  ttl: 'lg:col-span-1',
  capture: 'lg:col-span-1',
  clipboard: 'lg:col-span-1',
  spotify: 'lg:col-span-1',
  'shelf-downloads': 'lg:col-span-2',
};

interface BentoAccent {
  badgeClass: string;
  eyebrowClass: string;
  dotClass: string;
}

const FEATURE_ACCENTS: Record<string, BentoAccent> = {
  calendar: {
    badgeClass: 'bg-[#286EF9]/12 text-[#286EF9]',
    eyebrowClass: 'text-[#286EF9]',
    dotClass: 'bg-[#286EF9]',
  },
  ttl: {
    badgeClass: 'bg-[#FB7C01]/12 text-[#FB7C01]',
    eyebrowClass: 'text-[#FB7C01]',
    dotClass: 'bg-[#FB7C01]',
  },
  capture: {
    badgeClass: 'bg-[#894EF0]/12 text-[#894EF0]',
    eyebrowClass: 'text-[#894EF0]',
    dotClass: 'bg-[#894EF0]',
  },
  clipboard: {
    badgeClass: 'bg-[#F12B93]/12 text-[#F12B93]',
    eyebrowClass: 'text-[#F12B93]',
    dotClass: 'bg-[#F12B93]',
  },
  spotify: {
    badgeClass: 'bg-[#10A760]/12 text-[#10A760]',
    eyebrowClass: 'text-[#10A760]',
    dotClass: 'bg-[#10A760]',
  },
  'shelf-downloads': {
    badgeClass: 'bg-[#E5A915]/12 text-[#E5A915]',
    eyebrowClass: 'text-[#E5A915]',
    dotClass: 'bg-[#E5A915]',
  },
};

const CALENDAR_SEED_EVENTS: CalendarEvent[] = [
  {
    id: 'bento-evt-sync',
    accountEmail: 'karan@beamapp.dev',
    calendarName: 'work',
    title: 'Product Revamp Sync',
    startIso: '2026-12-17T11:45:00.000Z',
    endIso: '2026-12-17T12:15:00.000Z',
    hangoutLink: 'https://meet.google.com/kwa-beam-sync',
    colorHex: '#286EF9',
  },
  {
    id: 'bento-evt-coffee',
    accountEmail: 'karan.personal@gmail.com',
    calendarName: 'personal',
    title: 'Coffee with Dev',
    startIso: '2026-12-17T14:00:00.000Z',
    endIso: '2026-12-17T14:45:00.000Z',
    location: 'Blue Bottle Coffee, Indiranagar',
    colorHex: '#FB7C01',
  },
  {
    id: 'bento-evt-zoom',
    accountEmail: 'karan@beamapp.dev',
    calendarName: 'work',
    title: 'Windows Shell Architecture',
    startIso: '2026-12-17T16:30:00.000Z',
    endIso: '2026-12-17T17:15:00.000Z',
    description: 'Join Zoom Meeting: https://zoom.us/j/9421882104',
    colorHex: '#286EF9',
  },
  {
    id: 'bento-evt-teams',
    accountEmail: 'karan@beamapp.dev',
    calendarName: 'work',
    title: 'Design Critique',
    startIso: '2026-12-18T10:30:00.000Z',
    endIso: '2026-12-18T11:15:00.000Z',
    location: 'https://teams.microsoft.com/l/meetup-join/beam-critique',
    colorHex: '#286EF9',
  },
  {
    id: 'bento-evt-release',
    accountEmail: 'karan.personal@gmail.com',
    calendarName: 'personal',
    title: 'Weekend Flight Check-in',
    startIso: '2026-12-21T15:00:00.000Z',
    endIso: '2026-12-21T15:30:00.000Z',
    colorHex: '#FB7C01',
  },
];

const CALENDAR_TRAVEL_MIN: Record<string, number | null> = {
  'bento-evt-coffee': 18,
};

const TODAY_ISO = '2026-12-17';

function formatUtcTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-US', {
    timeZone: 'UTC',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatTrackClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function formatBytes(bytes: number): string {
  if (bytes <= 0) return 'Folder';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatCaptureDayLabel(startIso: string, anchorDate: Date): string {
  const parsed = new Date(startIso);
  const startDay = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate()).getTime();
  const baseDay = new Date(
    anchorDate.getFullYear(),
    anchorDate.getMonth(),
    anchorDate.getDate()
  ).getTime();
  const diffDays = Math.round((startDay - baseDay) / 86_400_000);
  const timeStr = parsed.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  if (diffDays === 0) return `Today · ${timeStr}`;
  if (diffDays === 1) return `Tomorrow · ${timeStr}`;
  const dayStr = parsed.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
  return `${dayStr} · ${timeStr}`;
}

function copyTextSafe(text: string): void {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
  }
}

/* -------------------------------------------------------------------------- */
/* Card 1: Interactive Calendar (lg:col-span-2)                               */
/* -------------------------------------------------------------------------- */

function CalendarCardScreen() {
  const [accountFilter, setAccountFilter] = useState<'all' | 'work' | 'personal'>('all');
  const [selectedDateIso, setSelectedDateIso] = useState<string>(TODAY_ISO);
  const [joinedId, setJoinedId] = useState<string | null>(null);

  useEffect(() => {
    if (!joinedId) return;
    const t = window.setTimeout(() => setJoinedId(null), 1600);
    return () => window.clearTimeout(t);
  }, [joinedId]);

  const filteredEvents = useMemo(
    () =>
      CALENDAR_SEED_EVENTS.filter(
        (evt) => accountFilter === 'all' || evt.calendarName === accountFilter
      ),
    [accountFilter]
  );

  const eventDays = useMemo(() => {
    const counts = new Map<string, number>();
    for (const evt of filteredEvents) {
      const key = evt.startIso.slice(0, 10);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  }, [filteredEvents]);

  const dayEvents = useMemo(
    () => filteredEvents.filter((evt) => evt.startIso.slice(0, 10) === selectedDateIso),
    [filteredEvents, selectedDateIso]
  );

  const decemberGrid = useMemo(() => buildMonthGrid(2026, 11, 0), []);

  return (
    <div className="recessed-tray rounded-lg p-3 text-ink">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-ink">
          <GoogleCalendarMark size={13} />
          <span>Google Calendar</span>
        </span>

        <div
          role="group"
          aria-label="Filter calendar account"
          className="inline-flex gap-1"
        >
          {(['all', 'work', 'personal'] as const).map((acct) => (
            <button
              key={acct}
              type="button"
              onClick={() => setAccountFilter(acct)}
              className={`h-7 rounded-md px-2.5 text-[11px] font-semibold capitalize ${
                accountFilter === acct
                  ? 'btn-chip border-[#286EF9]/45 text-[#286EF9]'
                  : 'btn-hairline text-muted hover:text-ink'
              }`}
            >
              {acct}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
        {/* Left: Today Agenda */}
        <div className="flex flex-col rounded-md border border-hairline bg-surface p-2 sm:col-span-7">
          <div className="mb-1.5 flex items-center justify-between px-0.5 text-[10.5px] font-medium text-muted">
            <span>{selectedDateIso === TODAY_ISO ? 'Today · Dec 17' : selectedDateIso}</span>
            {selectedDateIso !== TODAY_ISO && (
              <button
                type="button"
                onClick={() => setSelectedDateIso(TODAY_ISO)}
                className="btn-chip h-7 rounded-md px-2.5 text-[11px] font-semibold text-[#286EF9]"
              >
                Today
              </button>
            )}
          </div>

          <div className="space-y-1.5">
            {dayEvents.length === 0 ? (
              <div className="flex min-h-[118px] flex-col items-center justify-center gap-2 rounded-md border border-dashed border-hairline bg-paper/60 p-3 text-center text-[11px] text-muted">
                <span>No events on {selectedDateIso}</span>
                <button
                  type="button"
                  onClick={() => setSelectedDateIso(TODAY_ISO)}
                  className="btn-chip h-7 rounded-md px-2.5 text-[11px] font-semibold text-ink"
                >
                  Back to Dec 17
                </button>
              </div>
            ) : (
              dayEvents.map((evt) => {
                const join = extractJoinLink(evt);
                const travelMin = CALENDAR_TRAVEL_MIN[evt.id] ?? null;
                const leave = computeLeaveTime(evt.startIso, travelMin, 10);
                const justJoined = joinedId === evt.id;

                return (
                  <div
                    key={evt.id}
                    className="flex items-center justify-between gap-2 rounded-md border border-hairline bg-paper/55 px-2.5 py-1.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-ink">
                        {join ? (
                          <ProviderMark provider={join.provider} size={12} />
                        ) : leave.mode === 'route' ? (
                          <MapPin className="h-3 w-3 shrink-0 text-orange" strokeWidth={1.75} />
                        ) : (
                          <GoogleCalendarMark size={12} />
                        )}
                        <span className="truncate">{evt.title}</span>
                      </div>
                      <div className="mt-0.5 truncate text-[10.5px] tabular-nums text-muted">
                        {formatUtcTime(evt.startIso)} – {formatUtcTime(evt.endIso)}
                        {leave.mode === 'route' && (
                          <span className="ml-1.5 font-semibold text-orange">
                            · Leave {formatUtcTime(leave.leaveAtIso)}
                          </span>
                        )}
                      </div>
                    </div>

                    {join && (
                      <button
                        type="button"
                        onClick={() => setJoinedId(evt.id)}
                        className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold ${
                          justJoined
                            ? 'btn-chip text-emerald'
                            : 'btn-accent bg-cobalt text-white'
                        }`}
                      >
                        {justJoined ? (
                          <>
                            <Check className="h-3 w-3 text-emerald" strokeWidth={2} />
                            <span>Joined</span>
                          </>
                        ) : (
                          <>
                            <Video className="h-3 w-3" strokeWidth={1.75} />
                            <span>Join</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Clickable December Mini-Grid */}
        <div className="flex flex-col justify-between rounded-md border border-hairline bg-surface p-2 sm:col-span-5">
          <div>
            <div className="mb-1.5 flex items-center justify-between px-0.5">
              <span className="text-[11px] font-semibold text-ink">December 2026</span>
              <span className="text-[10px] tabular-nums text-muted">
                {dayEvents.length} {dayEvents.length === 1 ? 'event' : 'events'}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-0.5 text-center text-[9.5px] font-medium text-muted">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, idx) => (
                <span key={idx} className="py-0.5">
                  {d}
                </span>
              ))}
              {decemberGrid.map((cell) => {
                const count = eventDays.get(cell.dateIso) ?? 0;
                const isToday = cell.dateIso === TODAY_ISO;
                const isSelected = cell.dateIso === selectedDateIso;

                return (
                  <button
                    key={cell.dateIso}
                    type="button"
                    onClick={() => setSelectedDateIso(cell.dateIso)}
                    aria-label={`Select ${cell.dateIso}`}
                    className={`relative flex h-5 items-center justify-center rounded-md text-[10px] tabular-nums transition-colors ${
                      isToday
                        ? isSelected
                          ? 'bg-[#286EF9] font-semibold text-white'
                          : 'bg-[#286EF9]/12 font-semibold text-[#286EF9] ring-1 ring-[#286EF9]/45'
                        : isSelected
                          ? 'bg-ink font-semibold text-white'
                          : cell.inMonth
                            ? 'text-ink hover:bg-paper'
                            : 'text-muted/45 hover:bg-paper/60'
                    }`}
                  >
                    <span>{cell.day}</span>
                    {count > 0 && (
                      <span
                        className={`absolute bottom-0.5 right-0.5 h-1 w-1 rounded-full ${
                          isSelected ? 'bg-white' : 'bg-[#286EF9]'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-2 truncate border-t border-hairline pt-1.5 text-[10px] text-muted">
            Origin: Indiranagar · 10m lead buffer
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Card 2: Time-to-Leave & Timer (lg:col-span-1)                              */
/* -------------------------------------------------------------------------- */

function TtlTimerCardScreen() {
  const [remainingSec, setRemainingSec] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [alerts, setAlerts] = useState<QueuedAlert[]>(() => buildSeedAlerts(SEED_ANCHOR_MS));
  const [statusNote, setStatusNote] = useState<string | null>(null);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const activeAlert = getActiveAlert(alerts, SEED_ANCHOR_MS);
  const pendingCount = getPendingCount(alerts, SEED_ANCHOR_MS);
  const totalAlerts = (activeAlert ? 1 : 0) + pendingCount;

  const handleSnooze = () => {
    setAlerts((prev) => snoozeActiveAlert(prev, 5, SEED_ANCHOR_MS));
    setStatusNote('Snoozed 5m · next alert promoted');
  };

  const handleDismiss = () => {
    setAlerts((prev) => dismissActiveAlert(prev, SEED_ANCHOR_MS));
    setStatusNote('Dismissed');
  };

  const handleRestore = () => {
    setAlerts(buildSeedAlerts(SEED_ANCHOR_MS));
    setStatusNote(null);
  };

  return (
    <div className="recessed-tray space-y-2.5 rounded-lg p-3 text-ink">
      {/* Live 25:00 Timer */}
      <div className="flex items-center justify-between gap-2 rounded-md border border-hairline bg-surface px-2.5 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
              timerRunning ? 'bg-[#FB7C01]' : 'bg-hairline'
            }`}
          />
          <span className="timer-digits text-[15px] font-bold text-ink">
            {formatClock(remainingSec)}
          </span>
          <span className="truncate text-[11px] text-muted">Focus</span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {remainingSec !== 25 * 60 && (
            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setRemainingSec(25 * 60);
              }}
              aria-label="Reset countdown"
              className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (remainingSec === 0) setRemainingSec(25 * 60);
              setTimerRunning((r) => !r);
            }}
            className={`inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold ${
              timerRunning ? 'btn-chip text-ink' : 'btn-accent bg-orange text-white'
            }`}
          >
            {timerRunning ? 'Pause' : 'Start'}
          </button>
        </div>
      </div>

      {/* Leave in 12m Alert Preview */}
      <div className="rounded-md border border-hairline bg-surface p-2.5">
        {activeAlert ? (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex min-w-0 items-center gap-1.5 text-[12px] font-semibold text-ink">
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    activeAlert.kind === 'time_to_leave' ? 'bg-[#FB7C01]' : 'bg-[#286EF9]'
                  }`}
                />
                <span
                  className={`truncate ${
                    activeAlert.kind === 'time_to_leave' ? 'text-[#FB7C01]' : 'text-ink'
                  }`}
                >
                  {activeAlert.id === 'alert-ttl-coffee' ? 'Leave in 12m' : activeAlert.title}
                </span>
              </span>
              <span className="shrink-0 text-[10.5px] tabular-nums text-muted">
                1 of {totalAlerts}
              </span>
            </div>

            <div className="mt-1 truncate text-[11px] text-muted">
              {activeAlert.id === 'alert-ttl-coffee'
                ? 'Coffee with Dev · 18m drive + 10m buffer'
                : activeAlert.subtitle}
            </div>

            <div className="mt-2 flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleSnooze}
                  className="btn-chip h-7 rounded-md px-2.5 text-[11px] font-semibold text-ink"
                >
                  Snooze 5m
                </button>
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="btn-chip h-7 rounded-md px-2.5 text-[11px] font-semibold text-muted hover:text-ink"
                >
                  Dismiss
                </button>
              </div>
              {statusNote && (
                <span className="truncate text-[10px] text-muted">{statusNote}</span>
              )}
            </div>
          </>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-muted">Alert queue clear</span>
            <button
              type="button"
              onClick={handleRestore}
              className="btn-chip h-7 rounded-md px-2.5 text-[11px] font-semibold text-ink"
            >
              Reset alert
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Card 3: Plain-English Capture (lg:col-span-1)                              */
/* -------------------------------------------------------------------------- */

const CAPTURE_SAMPLES = ['call mom tomorrow 5pm', 'timer 15m'] as const;

function CaptureCardScreen() {
  const [rawInput, setRawInput] = useState<string>(CAPTURE_SAMPLES[0]);
  const [committedLabel, setCommittedLabel] = useState<string | null>(null);

  const anchorDate = useMemo(() => new Date(SEED_ANCHOR_MS), []);
  const parsed = useMemo(
    () => parsePlainEnglishCapture(rawInput.trim() || CAPTURE_SAMPLES[0], anchorDate),
    [rawInput, anchorDate]
  );

  useEffect(() => {
    if (!committedLabel) return;
    const t = window.setTimeout(() => setCommittedLabel(null), 1600);
    return () => window.clearTimeout(t);
  }, [committedLabel]);

  return (
    <div className="recessed-tray space-y-2.5 rounded-lg p-3 text-ink">
      <div className="flex items-center gap-2 rounded-md border border-hairline bg-surface px-2.5 py-1.5">
        <kbd className="kbd-cap shrink-0 text-[10px]">Alt + Space</kbd>
        <input
          type="text"
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          placeholder="call mom tomorrow 5pm"
          aria-label="Plain-English capture input"
          className="min-w-0 flex-1 bg-transparent text-[12px] text-ink placeholder:text-muted/65 focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {CAPTURE_SAMPLES.map((sample) => (
          <button
            key={sample}
            type="button"
            onClick={() => setRawInput(sample)}
            className={`btn-chip h-7 rounded-md px-2.5 text-[11px] font-semibold ${
              rawInput === sample
                ? 'border-[#894EF0]/45 bg-[#894EF0]/8 text-[#894EF0]'
                : 'text-muted hover:text-ink'
            }`}
          >
            {sample}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between gap-2 rounded-md border border-hairline bg-surface px-2.5 py-2">
        <div className="min-w-0">
          <div className="truncate text-[12px] font-semibold text-ink">{parsed.title}</div>
          <div className="mt-1 inline-flex max-w-full items-center truncate rounded-md bg-[#894EF0]/12 px-2 py-0.5 text-[10.5px] font-semibold text-[#894EF0]">
            {parsed.kind === 'timer'
              ? `${Math.max(1, Math.round((parsed.timerSeconds ?? 900) / 60))}m timer`
              : `${formatCaptureDayLabel(parsed.startIso, anchorDate)} · ${parsed.durationMin}m`}
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            setCommittedLabel(parsed.kind === 'timer' ? 'Timer started' : 'Saved to Calendar')
          }
          className="btn-accent inline-flex h-7 shrink-0 items-center gap-1 rounded-md bg-violet px-2.5 text-[11px] font-semibold text-white"
        >
          {committedLabel ? (
            <>
              <Check className="h-3 w-3 text-white" strokeWidth={2} />
              <span>{parsed.kind === 'timer' ? 'Started' : 'Saved'}</span>
            </>
          ) : (
            <span>{parsed.kind === 'timer' ? 'Start' : 'Add'}</span>
          )}
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Card 4: Clipboard History (lg:col-span-1)                                  */
/* -------------------------------------------------------------------------- */

function ClipboardCardScreen() {
  const [filter, setFilter] = useState<'all' | 'link' | 'text'>('all');
  const [items, setItems] = useState<ClipboardItem[]>(() =>
    buildSeedClipboardItems(SEED_ANCHOR_MS).slice(0, 3)
  );
  const [pastedId, setPastedId] = useState<string | null>(null);

  useEffect(() => {
    if (!pastedId) return;
    const t = window.setTimeout(() => setPastedId(null), 1400);
    return () => window.clearTimeout(t);
  }, [pastedId]);

  const visibleItems = useMemo(() => {
    if (filter === 'all') return items;
    return items.filter((item) => item.kind === filter);
  }, [items, filter]);

  return (
    <div className="recessed-tray space-y-2 rounded-lg p-3 text-ink">
      <div className="flex items-center justify-between gap-2">
        <div role="group" aria-label="Filter clipboard type" className="inline-flex gap-1">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'link', label: 'Links' },
              { id: 'text', label: 'Text' },
            ] as const
          ).map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setFilter(chip.id)}
              className={`h-7 rounded-md px-2.5 text-[11px] font-semibold ${
                filter === chip.id
                  ? 'btn-chip border-[#F12B93]/45 text-[#F12B93]'
                  : 'btn-hairline text-muted hover:text-ink'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        <span className="text-[10.5px] tabular-nums text-muted">
          {visibleItems.length} saved
        </span>
      </div>

      <div className="space-y-1.5">
        {visibleItems.map((item) => {
          const isPasted = pastedId === item.id;
          return (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-md border border-hairline bg-surface px-2.5 py-1.5"
            >
              <div className="min-w-0 flex-1">
                <div className="truncate text-[11.5px] font-medium text-ink">{item.content}</div>
                <div className="mt-0.5 flex items-center gap-1.5 text-[10px] tabular-nums text-muted">
                  <span className="inline-flex items-center gap-1 text-ink">
                    <SourceAppMark app={item.sourceApp} size={11} />
                    {item.sourceApp}
                  </span>
                  <span>·</span>
                  <span>{formatRelativeAge(item.createdAtMs, SEED_ANCHOR_MS)}</span>
                  {item.pinned && (
                    <>
                      <span>·</span>
                      <span className="font-semibold text-[#F12B93]">Pinned</span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setItems((prev) => togglePinClipboardItem(prev, item.id))}
                  aria-label={item.pinned ? 'Unpin item' : 'Pin item'}
                  aria-pressed={item.pinned}
                  className={`btn-chip inline-flex h-7 w-7 items-center justify-center rounded-md ${
                    item.pinned
                      ? 'border-[#F12B93]/45 bg-[#F12B93]/12 text-[#F12B93]'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  <Pin className="h-3 w-3" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    copyTextSafe(item.content);
                    setPastedId(item.id);
                  }}
                  className={`h-7 rounded-md px-2.5 text-[11px] font-semibold ${
                    item.pinned || isPasted
                      ? 'btn-accent bg-pink text-white'
                      : 'btn-chip text-[#F12B93]'
                  }`}
                >
                  {isPasted ? 'Pasted' : 'Paste'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Card 5: Spotify & Now Playing (lg:col-span-1)                              */
/* -------------------------------------------------------------------------- */

function SpotifyCardScreen() {
  const tracks = SEED_MUSIC_TRACKS.slice(0, 3);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [waking, setWaking] = useState(false);
  const [seekSec, setSeekSec] = useState(134);

  const currentTrack = tracks[trackIndex] ?? tracks[0];

  useEffect(() => {
    if (!isPlaying || waking) return;
    const id = window.setInterval(() => {
      setSeekSec((prev) => (prev + 1 >= currentTrack.durationSec ? 0 : prev + 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, waking, currentTrack.durationSec]);

  useEffect(() => {
    if (!waking) return;
    const t = window.setTimeout(() => {
      setWaking(false);
      setIsPlaying(true);
    }, 750);
    return () => window.clearTimeout(t);
  }, [waking]);

  const progressPct = Math.min(100, Math.round((seekSec / currentTrack.durationSec) * 100));

  const triggerWakePlay = (nextIdx: number) => {
    setTrackIndex(nextIdx);
    setSeekSec(0);
    setIsPlaying(false);
    setWaking(true);
  };

  return (
    <div className="recessed-tray space-y-2.5 rounded-lg p-3 text-ink">
      <div className="rounded-md border border-hairline bg-surface p-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <SpotifyMark size={16} />
            <div className="min-w-0">
              <div className="truncate text-[12px] font-semibold text-ink">
                {currentTrack.title}
              </div>
              <div className="truncate text-[10.5px] text-muted">
                {waking ? 'Waking Spotify...' : `${currentTrack.artist} · Spotify`}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              aria-label="Previous track"
              onClick={() => {
                setTrackIndex((i) => (i - 1 + tracks.length) % tracks.length);
                setSeekSec(0);
              }}
              className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
            >
              <SkipBack className="h-3 w-3" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              aria-label={isPlaying ? 'Pause' : 'Play'}
              onClick={() => {
                setWaking(false);
                setIsPlaying((p) => !p);
              }}
              className="btn-accent inline-flex h-7 w-7 items-center justify-center rounded-md bg-emerald text-white"
            >
              {isPlaying ? (
                <Pause className="h-3 w-3" strokeWidth={1.75} />
              ) : (
                <Play className="h-3 w-3" strokeWidth={1.75} />
              )}
            </button>
            <button
              type="button"
              aria-label="Next track"
              onClick={() => {
                setTrackIndex((i) => (i + 1) % tracks.length);
                setSeekSec(0);
              }}
              className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
            >
              <SkipForward className="h-3 w-3" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* 2px progress scrubber */}
        <div className="mt-2.5 flex items-center gap-2">
          <span className="text-[10px] tabular-nums text-muted">
            {formatTrackClock(seekSec)}
          </span>
          <input
            type="range"
            min={0}
            max={currentTrack.durationSec}
            value={seekSec}
            onChange={(e) => setSeekSec(Number(e.target.value))}
            aria-label="Scrub track progress"
            className="h-[2px] flex-1 cursor-pointer appearance-none rounded-sm bg-hairline accent-emerald"
            style={{
              background: `linear-gradient(to right, #10A760 ${progressPct}%, #E2E2DA ${progressPct}%)`,
            }}
          />
          <span className="text-[10px] tabular-nums text-muted">
            {formatTrackClock(currentTrack.durationSec)}
          </span>
        </div>
      </div>

      {/* Track switcher / quick-play */}
      <div className="flex flex-wrap items-center gap-1.5">
        {tracks.map((trk, idx) => {
          const active = idx === trackIndex;
          return (
            <button
              key={trk.id}
              type="button"
              onClick={() => triggerWakePlay(idx)}
              className={`btn-chip inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold ${
                active
                  ? 'border-[#10A760]/45 bg-[#10A760]/8 text-[#10A760]'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <Play className="h-2.5 w-2.5 text-[#10A760]" strokeWidth={1.75} />
              <span>{trk.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Card 6: Paired Shelf + Source-Grouped Downloads (lg:col-span-2)            */
/* -------------------------------------------------------------------------- */

function ShelfDownloadsCardScreen() {
  const [shelfItems, setShelfItems] = useState<ShelfItem[]>(SEED_SHELF_ITEMS);
  const [copiedAll, setCopiedAll] = useState(false);
  const [expandedDomains, setExpandedDomains] = useState<string[]>(['github.com']);

  const downloads = useMemo(
    () => buildSeedDownloads(SEED_ANCHOR_MS).filter((d) => d.sourceDomain !== 'discord.com'),
    []
  );
  const groups = useMemo(() => groupDownloadsBySource(downloads), [downloads]);
  const copyPayload = useMemo(() => formatCopyAllPayload(shelfItems), [shelfItems]);

  useEffect(() => {
    if (!copiedAll) return;
    const t = window.setTimeout(() => setCopiedAll(false), 1600);
    return () => window.clearTimeout(t);
  }, [copiedAll]);

  const handleToggleMissingCheck = () => {
    setShelfItems((prev) => {
      const hasMissing = prev.some((item) => item.missing);
      const presentPaths = new Set(prev.map((item) => item.path));
      if (!hasMissing) {
        presentPaths.delete('C:\\Users\\karan\\Downloads\\old-export.zip');
      }
      return markMissingPaths(prev, presentPaths);
    });
  };

  const handleAddDownloadToShelf = (dl: DownloadItem) => {
    const item: ShelfItem = {
      id: `bento-dl-${dl.id}`,
      path: dl.path,
      name: dl.fileName,
      sizeBytes: dl.sizeBytes,
      isDir: false,
      missing: false,
      addedAtMs: SEED_ANCHOR_MS,
    };
    setShelfItems((prev) => addShelfItems(prev, [item]));
  };

  const toggleDomain = (domain: string) => {
    setExpandedDomains((prev) =>
      prev.includes(domain) ? prev.filter((d) => d !== domain) : [...prev, domain]
    );
  };

  const hasMissing = shelfItems.some((item) => item.missing);

  return (
    <div className="recessed-tray grid grid-cols-1 gap-2.5 rounded-lg p-3 text-ink sm:grid-cols-2">
      {/* Left: Persistent Shelf */}
      <div className="flex flex-col justify-between rounded-md border border-hairline bg-surface p-2.5">
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-[11.5px] font-semibold text-ink">
              Shelf ({shelfItems.length})
            </span>
            <button
              type="button"
              onClick={handleToggleMissingCheck}
              className={`btn-chip h-7 rounded-md px-2.5 text-[11px] font-semibold ${
                hasMissing ? 'border-[#FB7C01]/45 text-[#FB7C01]' : 'text-ink'
              }`}
            >
              Missing
            </button>
          </div>

          <div className="space-y-1">
            {shelfItems.map((item) => (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-2 rounded-md border border-hairline bg-paper/55 px-2 py-1 ${
                  item.missing ? 'opacity-75' : ''
                }`}
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <FileText className="h-3 w-3 shrink-0 text-muted" strokeWidth={1.75} />
                  <span className="truncate text-[11px] font-medium text-ink">{item.name}</span>
                </span>
                {item.missing ? (
                  <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold text-[#FB7C01]">
                    <AlertTriangle className="h-2.5 w-2.5" strokeWidth={1.75} />
                    Missing
                  </span>
                ) : (
                  <span className="shrink-0 text-[10px] tabular-nums text-muted">
                    {formatBytes(item.sizeBytes)}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-hairline pt-2">
          <span className="text-[10.5px] text-muted">0 MB duplicated</span>
          <button
            type="button"
            onClick={() => {
              if (copyPayload.count === 0) return;
              copyTextSafe(copyPayload.paths);
              setCopiedAll(true);
            }}
            disabled={copyPayload.count === 0}
            className="btn-accent inline-flex h-7 items-center gap-1 rounded-md bg-gold px-2.5 text-[11px] font-semibold text-ink disabled:opacity-40"
          >
            {copiedAll ? (
              <>
                <Check className="h-3 w-3 text-ink" strokeWidth={2} />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" strokeWidth={1.75} />
                <span>Copy all ({copyPayload.count})</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Right: Source-Grouped Downloads */}
      <div className="flex flex-col rounded-md border border-hairline bg-surface p-2.5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-[11.5px] font-semibold text-ink">Downloads</span>
          <span className="text-[10.5px] text-muted">Zone.Identifier</span>
        </div>

        <div className="space-y-1.5">
          {groups.map((group) => {
            const isOpen = expandedDomains.includes(group.domain);
            return (
              <div
                key={group.domain}
                className="rounded-md border border-hairline bg-paper/45"
              >
                <button
                  type="button"
                  onClick={() => toggleDomain(group.domain)}
                  className="flex h-7 w-full items-center justify-between px-2 text-left"
                >
                  <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px] font-semibold text-ink">
                    <DomainMark domain={group.domain} size={12} />
                    <span className="truncate">{group.domain}</span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[10.5px] tabular-nums text-muted">
                    <span>{group.items.length}</span>
                    <ChevronDown
                      className={`h-3 w-3 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      strokeWidth={1.75}
                    />
                  </span>
                </button>

                {isOpen && (
                  <div className="space-y-1 border-t border-hairline p-1.5">
                    {group.items.map((dl) => {
                      const zone = parseZoneIdentifier(dl.zoneIdentifierRaw ?? '');
                      const onShelf = shelfItems.some((s) => s.path === dl.path);
                      return (
                        <div
                          key={dl.id}
                          className="flex items-center justify-between gap-2 rounded-md bg-surface px-2 py-1"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-[11px] font-medium text-ink">
                              {dl.fileName}
                            </div>
                            <div className="truncate text-[10px] tabular-nums text-muted">
                              {formatBytes(dl.sizeBytes)}
                              {zone.zoneId !== null ? ` · ZoneId=${zone.zoneId}` : ''}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleAddDownloadToShelf(dl)}
                            disabled={onShelf}
                            className="btn-chip h-7 shrink-0 rounded-md px-2.5 text-[11px] font-semibold text-ink disabled:opacity-50"
                          >
                            {onShelf ? 'Added' : '+ Shelf'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Asymmetric Editorial Bento Grid                                            */
/* -------------------------------------------------------------------------- */

function renderCardScreen(featureId: string) {
  switch (featureId) {
    case 'calendar':
      return <CalendarCardScreen />;
    case 'ttl':
      return <TtlTimerCardScreen />;
    case 'capture':
      return <CaptureCardScreen />;
    case 'clipboard':
      return <ClipboardCardScreen />;
    case 'spotify':
      return <SpotifyCardScreen />;
    default:
      return <ShelfDownloadsCardScreen />;
  }
}

function BentoCard({ feature }: { feature: BentoFeature }) {
  const Icon = ICON_MAP[feature.id] ?? Sparkles;
  const view = APP_VIEW_MAP[feature.id] ?? 'home';
  const spanClass = COL_SPAN_MAP[feature.id] ?? 'lg:col-span-1';
  const accent = FEATURE_ACCENTS[feature.id] ?? FEATURE_ACCENTS.calendar;

  return (
    <article
      className={`card-paper flex flex-col justify-between rounded-2xl p-5 sm:p-6 ${spanClass}`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${accent.badgeClass}`}
            >
              <Icon className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <span
              className={`text-[11.5px] font-semibold uppercase tracking-wider ${accent.eyebrowClass}`}
            >
              {feature.eyebrow}
            </span>
          </div>

          <Link
            href={`/app?view=${view}`}
            className="btn-hairline inline-flex h-7 shrink-0 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold text-ink"
          >
            <span>Open in /app</span>
            <ArrowUpRight className="h-3 w-3" strokeWidth={1.75} />
          </Link>
        </div>

        <h3 className="mt-3.5 text-[18px] font-bold leading-snug text-ink">{feature.title}</h3>
        <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{feature.summary}</p>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center gap-1.5">
          <span className={`h-1.5 w-1.5 rounded-full ${accent.dotClass}`} />
          <span className={`text-[11px] font-semibold ${accent.eyebrowClass}`}>Try it</span>
        </div>
        {renderCardScreen(feature.id)}
      </div>
    </article>
  );
}

/**
 * Asymmetric editorial Bento grid displaying live interactive Hardware Paper screens
 * for each core Beam capability wired directly to `@core/index.ts`.
 */
export function BentoGrid() {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {BENTO_FEATURES.map((feature) => (
        <BentoCard key={feature.id} feature={feature} />
      ))}
    </div>
  );
}
