'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Clipboard,
  Clock,
  Layers,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Video,
} from 'lucide-react';
import {
  computeLeaveTime,
  extractJoinLink,
  formatClock,
  formatCopyAllPayload,
  formatRelativeAge,
  formatShortTime,
  formatTrackDuration,
  type BeamSettings,
  type CalendarEvent,
  type ClipboardItem,
  type QueuedAlert,
  type ShelfItem,
} from '@core/index.ts';
import { copyToClipboard } from '../../../lib/clipboard-browser';
import { GoogleCalendarMark, ProviderMark, SourceAppMark } from '../../icons';
import { Button, SurfaceTray } from '../../ui';
import { SEED_EVENT_TRAVEL_MIN, SEED_MUSIC_TRACKS, type MusicTrack } from '../seed-data';
import type { ActiveTimerState, BeamView, ViewKeyboardAdapter } from '../types';

const TIMER_PRESETS = [5, 15, 25] as const;

type HeroKind = 'alert' | 'timer' | 'music' | 'fallback';

interface MiniTile {
  id: 'meeting' | 'timer' | 'music' | 'shelf' | 'clipboard';
  icon: React.ReactNode;
  label: string;
  status: string;
  title?: string;
  onExecute: (shiftKey: boolean) => void;
}

export interface TodayViewProps {
  events: CalendarEvent[];
  selectedRowIndex: number;
  nowMs: number;
  settings: BeamSettings;
  calendarConnected: boolean;
  activeAlert: QueuedAlert | null;
  onJoinAlert: (alert: QueuedAlert) => void;
  onSnoozeAlert: () => void;
  onDismissAlert: () => void;
  timer: ActiveTimerState;
  onStartTimer: (minutes: number, label?: string) => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  tracks: MusicTrack[];
  currentTrackIndex: number;
  isPlaying: boolean;
  hasActiveMedia: boolean;
  seekSec: number;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  shelfItems: ShelfItem[];
  clipboardItems: ClipboardItem[];
  onCopyAllShelf?: () => void;
  onPasteClipboard?: (item: ClipboardItem) => void;
  onCopyClipboard?: (item: ClipboardItem) => void;
  onNavigate: (view: BeamView) => void;
  onFlashPill: (msg: string) => void;
  onCollapse: () => void;
  onRegisterKeyboard: (adapter: ViewKeyboardAdapter | null) => void;
}

/** 2-zone Today overview: single Active Focus hero block + compact Other strip. */
export function TodayView({
  events,
  selectedRowIndex,
  nowMs,
  settings,
  calendarConnected,
  activeAlert,
  onJoinAlert,
  onSnoozeAlert,
  onDismissAlert,
  timer,
  onStartTimer,
  onToggleTimer,
  onResetTimer,
  tracks,
  currentTrackIndex,
  isPlaying,
  hasActiveMedia,
  seekSec,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  shelfItems,
  clipboardItems,
  onCopyAllShelf,
  onPasteClipboard,
  onCopyClipboard,
  onNavigate,
  onFlashPill,
  onCollapse,
  onRegisterKeyboard,
}: TodayViewProps) {
  const [customMinutes, setCustomMinutes] = useState('');

  const nextEvent = useMemo(() => {
    if (!calendarConnected) return null;
    const sorted = [...events].sort(
      (a, b) => new Date(a.startIso).getTime() - new Date(b.startIso).getTime()
    );
    return sorted.find((e) => new Date(e.endIso).getTime() >= nowMs) ?? sorted[0] ?? null;
  }, [calendarConnected, events, nowMs]);

  const nextJoin = nextEvent ? extractJoinLink(nextEvent) : null;
  const nextTravelMin = nextEvent ? SEED_EVENT_TRAVEL_MIN[nextEvent.id] ?? null : null;
  const nextLeave = nextEvent
    ? computeLeaveTime(nextEvent.startIso, nextTravelMin, settings.defaultLeadBufferMin)
    : null;

  const currentTrack =
    tracks.length > 0
      ? tracks[currentTrackIndex % tracks.length]
      : SEED_MUSIC_TRACKS[0];

  const shelfPayload = useMemo(() => formatCopyAllPayload(shelfItems), [shelfItems]);
  const firstValidShelf = shelfItems.find((s) => !s.missing) ?? null;
  const latestClip = clipboardItems[0] ?? null;

  const isTimerActive = timer.running || timer.remainingSec < timer.totalSec;
  const heroKind: HeroKind = activeAlert
    ? 'alert'
    : isTimerActive
      ? 'timer'
      : hasActiveMedia && isPlaying
        ? 'music'
        : 'fallback';

  const isMeetingAlert = activeAlert?.kind === 'meeting_now';

  const timerProgressPct =
    timer.totalSec > 0
      ? Math.min(
          100,
          Math.max(0, Math.round(((timer.totalSec - timer.remainingSec) / timer.totalSec) * 100))
        )
      : 0;

  const musicProgressPct =
    currentTrack.durationSec > 0
      ? Math.min(100, Math.max(0, Math.round((seekSec / currentTrack.durationSec) * 100)))
      : 0;

  const parsedCustomMinutes = Number(customMinutes);
  const canStartCustom =
    customMinutes.trim().length > 0 &&
    Number.isFinite(parsedCustomMinutes) &&
    parsedCustomMinutes >= 1;

  const handleStartCustomTimer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canStartCustom) return;
    const clamped = Math.min(180, Math.max(1, Math.round(parsedCustomMinutes)));
    onStartTimer(clamped, `${clamped}m Focus`);
    setCustomMinutes('');
  };

  const miniTiles = useMemo<MiniTile[]>(() => {
    const meetingTile: MiniTile = {
      id: 'meeting',
      icon: nextJoin ? (
        <ProviderMark provider={nextJoin.provider} size={14} />
      ) : (
        <GoogleCalendarMark size={14} />
      ),
      label: nextEvent ? nextEvent.title : 'Calendar',
      status: nextEvent
        ? `Meet · ${formatShortTime(nextEvent.startIso)}`
        : calendarConnected
          ? 'Meet · Clear'
          : 'Meet · Connect',
      title: nextEvent
        ? `${nextEvent.title} (${formatShortTime(nextEvent.startIso)})`
        : 'Open Calendar',
      onExecute: (shiftKey) => {
        if (!calendarConnected) {
          onNavigate('calendar');
        } else if (shiftKey && nextJoin) {
          copyToClipboard(nextJoin.url);
          onFlashPill('Copied meeting link');
        } else if (shiftKey && nextEvent) {
          copyToClipboard(nextEvent.title);
          onFlashPill('Copied');
        } else if (nextJoin) {
          onFlashPill(`Joined ${nextJoin.provider}`);
          onCollapse();
        } else {
          onNavigate('calendar');
        }
      },
    };

    const timerTile: MiniTile = {
      id: 'timer',
      icon: <Clock className="h-3.5 w-3.5 text-orange" strokeWidth={1.75} />,
      label: isTimerActive ? formatClock(timer.remainingSec) : 'Quick Focus',
      status: timer.running
        ? 'Timer · Running'
        : isTimerActive
          ? 'Timer · Paused'
          : 'Timer · 25m',
      title: isTimerActive ? 'Toggle focus timer' : 'Start 25m Focus timer',
      onExecute: () => {
        if (isTimerActive) {
          onToggleTimer();
        } else {
          onStartTimer(25, '25m Focus');
        }
      },
    };

    const musicTile: MiniTile = {
      id: 'music',
      icon: <SourceAppMark app={currentTrack.sourceApp} size={14} />,
      label: hasActiveMedia ? currentTrack.title : 'Music',
      status: hasActiveMedia
        ? isPlaying
          ? 'Music · Playing'
          : 'Music · Paused'
        : 'Music · Idle',
      title: `${currentTrack.title} — ${currentTrack.artist}`,
      onExecute: (shiftKey) => {
        if (shiftKey) {
          copyToClipboard(`${currentTrack.title} — ${currentTrack.artist}`);
          onFlashPill('Copied track');
        } else if (hasActiveMedia) {
          onTogglePlay();
        } else {
          onNavigate('music');
        }
      },
    };

    const shelfTile: MiniTile = {
      id: 'shelf',
      icon: (
        <Layers
          className={`h-3.5 w-3.5 ${shelfPayload.count > 0 ? 'text-gold' : 'text-muted'}`}
          strokeWidth={1.75}
        />
      ),
      label: firstValidShelf ? firstValidShelf.name : 'Shelf',
      status:
        shelfPayload.count > 0
          ? `${shelfPayload.count} ${shelfPayload.count === 1 ? 'file' : 'files'}`
          : 'Empty',
      title: shelfPayload.count > 0 ? 'Copy all shelf files' : 'Open Files',
      onExecute: () => {
        if (shelfPayload.count > 0) {
          if (onCopyAllShelf) {
            onCopyAllShelf();
          } else {
            copyToClipboard(shelfPayload.paths);
            onFlashPill(
              `Copied ${shelfPayload.count} ${shelfPayload.count === 1 ? 'file' : 'files'}`
            );
          }
        } else {
          onNavigate('files');
        }
      },
    };

    const clipboardTile: MiniTile = {
      id: 'clipboard',
      icon: latestClip ? (
        <SourceAppMark app={latestClip.sourceApp} size={14} />
      ) : (
        <Clipboard className="h-3.5 w-3.5 text-muted" strokeWidth={1.75} />
      ),
      label: latestClip ? latestClip.content : 'Clipboard',
      status: latestClip
        ? formatRelativeAge(latestClip.createdAtMs, nowMs)
        : 'Empty',
      title: latestClip
        ? 'Click to paste · Shift+Click to copy'
        : 'Open Clipboard',
      onExecute: (shiftKey) => {
        if (latestClip) {
          if (shiftKey && onCopyClipboard) {
            onCopyClipboard(latestClip);
          } else if (!shiftKey && onPasteClipboard) {
            onPasteClipboard(latestClip);
          } else {
            copyToClipboard(latestClip.content);
            if (shiftKey) {
              onFlashPill('Copied');
            } else {
              onFlashPill('Pasted');
              onCollapse();
            }
          }
        } else {
          onNavigate('clipboard');
        }
      },
    };

    const tiles: MiniTile[] = [];
    if (!(heroKind === 'alert' && isMeetingAlert)) {
      tiles.push(meetingTile);
    }
    if (heroKind !== 'timer' && heroKind !== 'fallback' && !(heroKind === 'alert' && !isMeetingAlert)) {
      tiles.push(timerTile);
    } else if (heroKind === 'alert' && isMeetingAlert) {
      tiles.push(timerTile);
    }
    if (heroKind !== 'music') {
      tiles.push(musicTile);
    }
    tiles.push(shelfTile, clipboardTile);
    return tiles;
  }, [
    calendarConnected,
    currentTrack.artist,
    currentTrack.sourceApp,
    currentTrack.title,
    firstValidShelf,
    hasActiveMedia,
    heroKind,
    isMeetingAlert,
    isPlaying,
    isTimerActive,
    latestClip,
    nextEvent,
    nextJoin,
    nowMs,
    onCollapse,
    onCopyAllShelf,
    onCopyClipboard,
    onFlashPill,
    onNavigate,
    onPasteClipboard,
    onStartTimer,
    onTogglePlay,
    onToggleTimer,
    shelfPayload.count,
    shelfPayload.paths,
    timer.remainingSec,
    timer.running,
  ]);

  useEffect(() => {
    onRegisterKeyboard({
      rowCount: miniTiles.length,
      onExecute: (idx, { shiftKey }) => {
        const tile = miniTiles[idx];
        if (tile) tile.onExecute(shiftKey);
      },
    });
    return () => onRegisterKeyboard(null);
  }, [miniTiles, onRegisterKeyboard]);

  return (
    <div className="flex h-full min-h-0 flex-col justify-between gap-2">
      {/* Zone 1 — Active Focus Hero */}
      <SurfaceTray className="flex min-h-0 flex-1 flex-col justify-between gap-2.5 p-3">
        {heroKind === 'alert' && activeAlert && (
          <>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex h-7 w-7 items-center justify-center rounded-md ${
                    activeAlert.joinUrl || isMeetingAlert
                      ? 'bg-cobalt/10 text-cobalt'
                      : 'bg-orange/10 text-orange'
                  }`}
                >
                  {activeAlert.joinUrl || isMeetingAlert ? (
                    <Video className="h-4 w-4" strokeWidth={1.85} />
                  ) : (
                    <Bell className="h-4 w-4" strokeWidth={1.85} />
                  )}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  {isMeetingAlert
                    ? 'Starting now'
                    : activeAlert.kind === 'timer_done'
                      ? 'Timer complete'
                      : 'Active alert'}
                </span>
              </div>

              <div>
                <h2 className="text-[16px] font-semibold leading-snug tracking-tight text-ink">
                  {activeAlert.title}
                </h2>
                {activeAlert.subtitle && (
                  <p className="mt-0.5 text-[12.5px] text-muted">{activeAlert.subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeAlert.joinUrl && (
                <Button
                  variant="primary"
                  tone="cobalt"
                  size="md"
                  onClick={() => onJoinAlert(activeAlert)}
                >
                  <Video className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Join
                </Button>
              )}
              <Button variant="secondary" size="md" onClick={onSnoozeAlert}>
                Snooze
              </Button>
              <Button variant="ghost" size="md" onClick={onDismissAlert}>
                Dismiss
              </Button>
            </div>
          </>
        )}

        {heroKind === 'timer' && (
          <>
            <div className="space-y-3">
              <div className="flex items-baseline justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                    {timer.running ? 'Active Focus' : 'Focus Paused'}
                  </div>
                  <div
                    className={`timer-digits text-[28px] font-bold leading-none tabular-nums ${
                      timer.running ? 'text-orange' : 'text-ink'
                    }`}
                  >
                    {formatClock(timer.remainingSec)}
                  </div>
                </div>
                <span className="text-[12px] font-medium text-muted">{timer.label}</span>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-hairline">
                <div
                  className="h-full bg-orange transition-[width] duration-300"
                  style={{ width: `${timerProgressPct}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="primary" tone="orange" size="md" onClick={onToggleTimer}>
                {timer.running ? (
                  <Pause className="h-3.5 w-3.5" strokeWidth={1.75} />
                ) : (
                  <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
                {timer.running ? 'Pause' : 'Resume'}
              </Button>
              <Button
                variant="secondary"
                size="md"
                onClick={onResetTimer}
                aria-label="Reset timer"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                Reset
              </Button>
            </div>
          </>
        )}

        {heroKind === 'music' && (
          <>
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  Now Playing
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('music')}
                  className="text-[11px] font-medium text-emerald hover:underline"
                >
                  Open Music
                </button>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-hairline bg-surface">
                  <SourceAppMark app={currentTrack.sourceApp} size={24} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[15px] font-semibold text-ink">
                    {currentTrack.title}
                  </div>
                  <div className="truncate text-[12px] text-muted">
                    {currentTrack.artist} · {currentTrack.sourceApp}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-hairline">
                  <div
                    className="h-full bg-emerald transition-[width] duration-300"
                    style={{ width: `${musicProgressPct}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10.5px] font-medium tabular-nums text-muted">
                  <span>{formatTrackDuration(seekSec)}</span>
                  <span>{formatTrackDuration(currentTrack.durationSec)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="icon"
                aria-label="Previous track"
                onClick={onPrevTrack}
              >
                <SkipBack className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Button>
              <Button variant="primary" tone="emerald" size="md" onClick={onTogglePlay}>
                <Pause className="h-3.5 w-3.5" strokeWidth={1.75} />
                Pause
              </Button>
              <Button
                variant="secondary"
                size="icon"
                aria-label="Next track"
                onClick={onNextTrack}
              >
                <SkipForward className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Button>
            </div>
          </>
        )}

        {heroKind === 'fallback' && (
          <>
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">
                    Timer
                  </div>
                  <div className="timer-digits text-[24px] font-bold leading-none tabular-nums text-ink">
                    {formatClock(timer.remainingSec)}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {TIMER_PRESETS.map((mins) => (
                  <Button
                    key={mins}
                    variant="secondary"
                    size="sm"
                    className="px-2.5 tabular-nums"
                    onClick={() => onStartTimer(mins, `${mins}m Focus`)}
                  >
                    {mins}m
                  </Button>
                ))}

                <form onSubmit={handleStartCustomTimer} className="flex items-center gap-1.5 pl-1">
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={customMinutes}
                    onChange={(e) => setCustomMinutes(e.target.value)}
                    placeholder="Min"
                    aria-label="Custom timer minutes"
                    className="h-7 w-14 rounded-md border border-hairline bg-surface px-2 text-[11.5px] font-medium tabular-nums text-ink placeholder:text-muted/65 focus:border-cobalt/50 focus:outline-none focus:ring-2 focus:ring-cobalt/15"
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    tone="orange"
                    size="sm"
                    disabled={!canStartCustom}
                  >
                    Go
                  </Button>
                </form>
              </div>
            </div>

            {nextEvent && (
              <div className="flex items-center justify-between gap-2 border-t border-hairline pt-2.5">
                <div className="flex min-w-0 items-center gap-1.5 text-[12px]">
                  <span className="shrink-0 font-medium text-muted">Next up:</span>
                  <span className="truncate font-semibold text-ink">{nextEvent.title}</span>
                  <span className="shrink-0 tabular-nums text-muted">
                    · {formatShortTime(nextEvent.startIso)}
                  </span>
                  {nextLeave?.mode === 'route' && (
                    <span className="shrink-0 font-semibold tabular-nums text-orange">
                      · Leave {formatShortTime(nextLeave.leaveAtIso)}
                    </span>
                  )}
                </div>

                {nextJoin ? (
                  <Button
                    variant="primary"
                    tone="cobalt"
                    size="sm"
                    onClick={() => {
                      onFlashPill(`Joined ${nextJoin.provider}`);
                      onCollapse();
                    }}
                  >
                    <Video className="h-3 w-3" strokeWidth={1.75} />
                    Join
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    tone="cobalt"
                    size="sm"
                    onClick={() => onNavigate('calendar')}
                  >
                    Agenda
                  </Button>
                )}
              </div>
            )}
          </>
        )}
      </SurfaceTray>

      {/* Zone 2 — Compact Quick Strip */}
      <div className="grid shrink-0 grid-cols-2 gap-1.5 sm:grid-cols-4">
        {miniTiles.map((tile, idx) => {
          const isSelected = idx === selectedRowIndex;
          return (
            <button
              key={tile.id}
              type="button"
              title={tile.title}
              onClick={(e) => tile.onExecute(e.shiftKey)}
              className={`flex min-w-0 flex-col gap-0.5 rounded-lg border p-2 text-left transition-colors ${
                isSelected
                  ? 'border-bevel bg-hover shadow-[inset_2px_0_0_#1C1D22]'
                  : 'border-hairline bg-paper/80 hover:border-bevel hover:bg-surface'
              }`}
            >
              <div className="flex min-w-0 items-center gap-1.5">
                <span className="shrink-0">{tile.icon}</span>
                <span className="truncate text-[11px] font-semibold text-ink">
                  {tile.label}
                </span>
              </div>
              <span className="truncate text-[10.5px] tabular-nums text-muted">
                {tile.status}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
