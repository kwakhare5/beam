'use client';

import React, { useEffect, useMemo } from 'react';
import {
  Copy,
  Layers,
  MapPin,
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
  searchClipboardItems,
  type BeamSettings,
  type CalendarEvent,
  type ClipboardItem,
  type ShelfItem,
} from '@core/index.ts';
import { copyToClipboard } from '../../../lib/clipboard-browser';
import { GoogleCalendarMark, ProviderMark, SourceAppMark } from '../../icons';
import { SEED_EVENT_TRAVEL_MIN, SEED_MUSIC_TRACKS, type MusicTrack } from '../seed-data';
import type { ActiveTimerState, BeamView, ViewKeyboardAdapter } from '../types';

/** Combined 2-column landing overview inside the fixed 620px × 360px panel. */
export function HomeView({
  events,
  filterQuery,
  selectedRowIndex,
  nowMs,
  settings,
  timer,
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
  onNavigate,
  onFlashPill,
  onCollapse,
  onRegisterKeyboard,
}: {
  events: CalendarEvent[];
  filterQuery: string;
  selectedRowIndex: number;
  nowMs: number;
  settings: BeamSettings;
  timer: ActiveTimerState;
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
  onNavigate: (view: BeamView) => void;
  onFlashPill: (msg: string) => void;
  onCollapse: () => void;
  onRegisterKeyboard: (adapter: ViewKeyboardAdapter | null) => void;
}) {
  const nextEvent = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    const sorted = [...events].sort(
      (a, b) => new Date(a.startIso).getTime() - new Date(b.startIso).getTime()
    );
    const matching = q
      ? sorted.filter(
          (e) =>
            e.title.toLowerCase().includes(q) ||
            e.accountEmail.toLowerCase().includes(q) ||
            e.calendarName.toLowerCase().includes(q) ||
            (e.location?.toLowerCase().includes(q) ?? false)
        )
      : sorted;
    return matching.find((e) => new Date(e.endIso).getTime() >= nowMs) ?? matching[0] ?? null;
  }, [events, filterQuery, nowMs]);

  const nextJoin = nextEvent ? extractJoinLink(nextEvent) : null;
  const nextTravelMin = nextEvent ? SEED_EVENT_TRAVEL_MIN[nextEvent.id] ?? null : null;
  const nextLeave = nextEvent
    ? computeLeaveTime(nextEvent.startIso, nextTravelMin, settings.defaultLeadBufferMin)
    : null;

  const currentTrack = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (q) {
      const matched = tracks.find(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.artist.toLowerCase().includes(q) ||
          t.sourceApp.toLowerCase().includes(q)
      );
      if (matched) return matched;
    }
    return tracks[currentTrackIndex % tracks.length] ?? SEED_MUSIC_TRACKS[0];
  }, [tracks, currentTrackIndex, filterQuery]);

  const progressPct = hasActiveMedia
    ? Math.min(100, Math.round((seekSec / currentTrack.durationSec) * 100))
    : 0;
  const timerProgressPct =
    timer.totalSec > 0
      ? Math.min(100, Math.max(0, Math.round(((timer.totalSec - timer.remainingSec) / timer.totalSec) * 100)))
      : 0;

  const visibleShelf = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return shelfItems;
    return shelfItems.filter((item) => item.name.toLowerCase().includes(q));
  }, [shelfItems, filterQuery]);

  const shelfPayload = useMemo(() => formatCopyAllPayload(visibleShelf), [visibleShelf]);
  const latestClip = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return clipboardItems[0] ?? null;
    return searchClipboardItems(clipboardItems, q)[0] ?? null;
  }, [clipboardItems, filterQuery]);

  useEffect(() => {
    onRegisterKeyboard({
      rowCount: 5,
      onExecute: (idx, { shiftKey }) => {
        switch (idx) {
          case 0:
            if (nextJoin) {
              onFlashPill(`Joined ${nextJoin.provider}`);
              onCollapse();
            } else {
              onNavigate('calendar');
            }
            break;
          case 1:
            onToggleTimer();
            break;
          case 2:
            onTogglePlay();
            break;
          case 3:
            if (shelfPayload.count > 0) {
              copyToClipboard(shelfPayload.paths);
              onFlashPill(`Copied ${shelfPayload.count} files`);
            } else {
              onNavigate('files');
            }
            break;
          case 4:
            if (latestClip) {
              copyToClipboard(latestClip.content);
              if (shiftKey) {
                onFlashPill('Copied');
              } else {
                onFlashPill('Pasted');
                onCollapse();
              }
            } else {
              onNavigate('clipboard');
            }
            break;
        }
      },
    });
    return () => onRegisterKeyboard(null);
  }, [
    onRegisterKeyboard,
    nextJoin,
    onFlashPill,
    onCollapse,
    onNavigate,
    onToggleTimer,
    onTogglePlay,
    shelfPayload,
    latestClip,
  ]);

  const firstValidShelf = visibleShelf.find((s) => !s.missing) ?? null;

  return (
    <div className="grid h-full min-h-0 grid-cols-12 gap-3">
      {/* Left column: Next Event / Join + 25m Timer */}
      <div className="col-span-6 flex min-h-0 flex-col gap-3">
        <div
          className={`recessed-tray flex min-h-0 flex-1 flex-col justify-between rounded-lg p-3 ${
            selectedRowIndex === 0 ? 'border-ink' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              Next up
            </span>
            <button
              type="button"
              onClick={() => onNavigate('calendar')}
              className="btn-chip inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[11.5px] font-semibold text-ink"
            >
              <GoogleCalendarMark size={16} />
              Calendar
            </button>
          </div>

          {nextEvent ? (
            <div className="min-w-0 space-y-1.5">
              <div className="flex items-center gap-2">
                {nextJoin ? (
                  <ProviderMark provider={nextJoin.provider} size={16} />
                ) : (
                  <GoogleCalendarMark size={16} />
                )}
                <div className="truncate text-[13px] font-semibold text-ink">
                  {nextEvent.title}
                </div>
              </div>
              <div className="truncate text-[11.5px] tabular-nums text-muted">
                {formatShortTime(nextEvent.startIso)} – {formatShortTime(nextEvent.endIso)}
                {nextLeave?.mode === 'route' && (
                  <span className="ml-1.5 inline-flex items-center gap-1 font-semibold text-orange">
                    · <span className="h-1.5 w-1.5 rounded-full bg-orange" />
                    Leave {formatShortTime(nextLeave.leaveAtIso)}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-[12px] text-muted">No upcoming events</span>
              <button
                type="button"
                onClick={() => onNavigate('calendar')}
                className="btn-chip inline-flex h-7 shrink-0 items-center rounded-md px-2.5 text-[11.5px] font-semibold text-ink"
              >
                Calendar
              </button>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            {nextJoin ? (
              <button
                type="button"
                onClick={() => {
                  onFlashPill(`Joined ${nextJoin.provider}`);
                  onCollapse();
                }}
                className="btn-accent inline-flex h-7 items-center gap-1.5 rounded-md bg-cobalt px-2.5 text-[11.5px] font-semibold text-white"
              >
                <Video className="h-3.5 w-3.5" strokeWidth={1.75} />
                Join
              </button>
            ) : nextLeave?.mode === 'route' ? (
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-orange">
                <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
                {nextTravelMin}m route
              </span>
            ) : (
              <span className="text-[11px] text-muted">Ready</span>
            )}

            {nextEvent && (
              <span className="truncate text-[11px] capitalize text-muted">
                {nextEvent.calendarName}
              </span>
            )}
          </div>
        </div>

        {/* Quick 25m Timer */}
        <div
          className={`recessed-tray relative flex shrink-0 items-center justify-between gap-2 overflow-hidden rounded-lg px-3 py-2.5 ${
            selectedRowIndex === 1 ? 'border-ink' : ''
          }`}
        >
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                timer.running ? 'bg-orange' : 'bg-hairline'
              }`}
            />
            <span className="timer-digits text-[14px] font-bold text-ink">
              {formatClock(timer.remainingSec)}
            </span>
            <span className="truncate text-[11.5px] text-muted">{timer.label}</span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {timer.remainingSec !== timer.totalSec && (
              <button
                type="button"
                onClick={onResetTimer}
                aria-label="Reset timer"
                className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            )}
            <button
              type="button"
              onClick={onToggleTimer}
              className={`inline-flex h-7 items-center rounded-md px-2.5 text-[11.5px] font-semibold ${
                timer.running ? 'btn-chip text-ink' : 'btn-accent bg-orange text-white'
              }`}
            >
              {timer.running ? 'Pause' : 'Start'}
            </button>
          </div>

          {timerProgressPct > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-orange transition-[width] duration-300"
              style={{ width: `${timerProgressPct}%` }}
            />
          )}
        </div>
      </div>

      {/* Right column: Now Playing / Spotify + Shelf & Latest Clipboard */}
      <div className="col-span-6 flex min-h-0 flex-col gap-3">
        <div
          className={`recessed-tray shrink-0 rounded-lg p-3 ${
            selectedRowIndex === 2 ? 'border-ink' : ''
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onNavigate('music')}
              className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md text-left transition-opacity hover:opacity-85"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-hairline bg-surface">
                <SourceAppMark app={currentTrack.sourceApp} size={24} />
              </div>
              <div className="min-w-0">
                <div className="truncate text-[12.5px] font-semibold text-ink">
                  {hasActiveMedia ? currentTrack.title : 'Nothing playing'}
                </div>
                <div className="truncate text-[11px] text-muted">
                  {hasActiveMedia ? currentTrack.artist : 'Open Spotify search'}
                </div>
              </div>
            </button>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={onPrevTrack}
                aria-label="Previous track"
                className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
              >
                <SkipBack className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="btn-accent inline-flex h-7 w-7 items-center justify-center rounded-md bg-emerald text-white"
              >
                {isPlaying ? (
                  <Pause className="h-3.5 w-3.5" strokeWidth={1.75} />
                ) : (
                  <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
              </button>
              <button
                type="button"
                onClick={onNextTrack}
                aria-label="Next track"
                className="btn-hairline inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:text-ink"
              >
                <SkipForward className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <div className="h-[2px] flex-1 overflow-hidden rounded-sm bg-hairline">
              <div
                className="h-full bg-emerald transition-[width]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="text-[11px] tabular-nums text-muted">
              {hasActiveMedia ? formatTrackDuration(seekSec) : '0:00'}
            </span>
          </div>
        </div>

        {/* Shelf (Copy all) & Latest Clipboard (Paste) */}
        <div className="recessed-tray flex min-h-0 flex-1 flex-col justify-between gap-2 rounded-lg p-2.5">
          <div
            className={`flex items-center justify-between gap-2 rounded-lg border bg-surface px-2.5 py-2 ${
              selectedRowIndex === 3 ? 'border-ink' : 'border-hairline'
            }`}
          >
            <button
              type="button"
              onClick={() => onNavigate('files')}
              className="flex min-w-0 flex-1 items-center gap-2 text-left"
            >
              <Layers className="h-4 w-4 shrink-0 text-gold" strokeWidth={1.75} />
              <div className="min-w-0">
                <div className="truncate text-[12px] font-semibold text-ink">
                  {shelfPayload.count} shelf {shelfPayload.count === 1 ? 'file' : 'files'}
                </div>
                <div className="truncate text-[11px] text-muted">
                  {firstValidShelf ? firstValidShelf.name : 'Drop files to stash'}
                </div>
              </div>
            </button>
            {shelfPayload.count > 0 ? (
              <button
                type="button"
                onClick={() => {
                  copyToClipboard(shelfPayload.paths);
                  onFlashPill(`Copied ${shelfPayload.count} files`);
                }}
                className="btn-accent inline-flex h-7 shrink-0 items-center gap-1 rounded-md bg-gold px-2.5 text-[11px] font-semibold text-ink"
              >
                <Copy className="h-3 w-3" strokeWidth={1.75} />
                Copy all
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('files')}
                className="btn-chip inline-flex h-7 shrink-0 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
              >
                Add files
              </button>
            )}
          </div>

          {latestClip ? (
            <div
              className={`flex items-center justify-between gap-2 rounded-lg border bg-surface px-2.5 py-2 ${
                selectedRowIndex === 4 ? 'border-ink' : 'border-hairline'
              }`}
            >
              <button
                type="button"
                onClick={() => onNavigate('clipboard')}
                className="flex min-w-0 flex-1 items-center gap-2 text-left"
              >
                <SourceAppMark app={latestClip.sourceApp} size={16} />
                <div className="min-w-0">
                  <div className="truncate text-[12px] font-medium text-ink">
                    {latestClip.content}
                  </div>
                  <div className="flex items-center gap-1 text-[11px] tabular-nums text-muted">
                    <span>{latestClip.sourceApp}</span>
                    <span>·</span>
                    <span>{formatRelativeAge(latestClip.createdAtMs, nowMs)}</span>
                    {latestClip.pinned && (
                      <span className="font-semibold text-pink">· Pinned</span>
                    )}
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  copyToClipboard(latestClip.content);
                  if (e.shiftKey) {
                    onFlashPill('Copied');
                  } else {
                    onFlashPill('Pasted');
                    onCollapse();
                  }
                }}
                className="btn-accent inline-flex h-7 shrink-0 items-center rounded-md bg-pink px-2.5 text-[11px] font-semibold text-white"
              >
                Paste
              </button>
            </div>
          ) : (
            <div
              className={`flex items-center justify-between gap-2 rounded-lg border bg-surface px-2.5 py-2 ${
                selectedRowIndex === 4 ? 'border-ink' : 'border-hairline'
              }`}
            >
              <span className="text-[11.5px] text-muted">
                {filterQuery.trim() ? 'No matching clips' : 'Clipboard empty'}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('clipboard')}
                className="btn-chip inline-flex h-7 shrink-0 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
              >
                Open
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
