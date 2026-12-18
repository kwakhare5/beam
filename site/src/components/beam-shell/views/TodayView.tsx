'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Clipboard,
  Copy,
  Layers,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Video,
  X,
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
import { Button, RowItem, SurfaceTray } from '../../ui';
import { SEED_EVENT_TRAVEL_MIN, SEED_MUSIC_TRACKS, type MusicTrack } from '../seed-data';
import type { ActiveTimerState, BeamView, ViewKeyboardAdapter } from '../types';

const TIMER_PRESETS = [5, 15, 25] as const;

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
  onNavigate: (view: BeamView) => void;
  onFlashPill: (msg: string) => void;
  onCollapse: () => void;
  onRegisterKeyboard: (adapter: ViewKeyboardAdapter | null) => void;
}

/** Focused Today control surface: active alert, quick timer, and 4 actionable feed rows. */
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
  const timerProgressPct =
    timer.totalSec > 0
      ? Math.min(
          100,
          Math.max(0, Math.round(((timer.totalSec - timer.remainingSec) / timer.totalSec) * 100))
        )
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

  useEffect(() => {
    onRegisterKeyboard({
      rowCount: 4,
      onExecute: (idx, { shiftKey }) => {
        switch (idx) {
          case 0:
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
            break;
          case 1:
            if (shiftKey) {
              copyToClipboard(`${currentTrack.title} — ${currentTrack.artist}`);
              onFlashPill('Copied track');
            } else {
              onTogglePlay();
            }
            break;
          case 2:
            if (shelfPayload.count > 0) {
              copyToClipboard(shelfPayload.paths);
              onFlashPill(
                `Copied ${shelfPayload.count} ${shelfPayload.count === 1 ? 'file' : 'files'}`
              );
            } else {
              onNavigate('files');
            }
            break;
          case 3:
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
    calendarConnected,
    currentTrack.artist,
    currentTrack.title,
    latestClip,
    nextEvent,
    nextJoin,
    onCollapse,
    onFlashPill,
    onNavigate,
    onRegisterKeyboard,
    onTogglePlay,
    shelfPayload.count,
    shelfPayload.paths,
  ]);

  const alertDotClass =
    activeAlert?.kind === 'meeting_now' ? 'bg-cobalt' : 'bg-orange';

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      {activeAlert && (
        <SurfaceTray className="shrink-0 p-1.5">
          <RowItem
            leading={
              <span
                aria-hidden="true"
                className={`block h-2 w-2 rounded-full ${alertDotClass}`}
              />
            }
            primary={activeAlert.title}
            secondary={activeAlert.subtitle}
            actions={
              <>
                {activeAlert.joinUrl && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => onJoinAlert(activeAlert)}
                  >
                    <Video className="h-3 w-3" strokeWidth={1.75} />
                    Join
                  </Button>
                )}
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={onSnoozeAlert}
                >
                  Snooze
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Dismiss alert"
                  onClick={onDismissAlert}
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                </Button>
              </>
            }
          />
        </SurfaceTray>
      )}

      <SurfaceTray className="shrink-0 space-y-2 p-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`h-2 w-2 shrink-0 rounded-full ${
                timer.running ? 'bg-orange' : 'bg-muted/35'
              }`}
            />
            <span className="timer-digits text-[15px] font-bold leading-none tabular-nums text-ink">
              {formatClock(timer.remainingSec)}
            </span>
            <span className="text-[11px] font-medium text-muted">{timer.label}</span>

            {isTimerActive && (
              <div className="flex items-center gap-1 pl-0.5">
                <Button
                  variant={timer.running ? 'secondary' : 'primary'}
                  size="sm"
                  onClick={onToggleTimer}
                >
                  {timer.running ? 'Pause' : 'Resume'}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Reset timer"
                  title="Reset timer"
                  onClick={onResetTimer}
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                </Button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            {TIMER_PRESETS.map((mins) => (
              <Button
                key={mins}
                variant="secondary"
                size="sm"
                className="px-2 tabular-nums"
                onClick={() => onStartTimer(mins, `${mins}m Focus`)}
              >
                {mins}m
              </Button>
            ))}

            <form onSubmit={handleStartCustomTimer} className="flex items-center gap-1 pl-0.5">
              <input
                type="number"
                min={1}
                max={180}
                value={customMinutes}
                onChange={(e) => setCustomMinutes(e.target.value)}
                placeholder="Min"
                aria-label="Custom timer minutes"
                className="h-7 w-12 rounded-md border border-hairline bg-surface px-1.5 text-[11.5px] font-medium tabular-nums text-ink placeholder:text-muted/65 focus:border-cobalt/50 focus:outline-none focus:ring-2 focus:ring-cobalt/15"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={!canStartCustom}
                className="px-2"
              >
                Go
              </Button>
            </form>
          </div>
        </div>

        {isTimerActive && timerProgressPct > 0 && (
          <div className="h-[2px] w-full overflow-hidden rounded-sm bg-hairline">
            <div
              className="h-full bg-orange transition-[width] duration-300"
              style={{ width: `${timerProgressPct}%` }}
            />
          </div>
        )}
      </SurfaceTray>

      <div className="beam-scroll min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-0.5">
        {/* 0: Next Meeting / Connect Calendar */}
        {!calendarConnected ? (
          <RowItem
            selected={selectedRowIndex === 0}
            onClick={() => onNavigate('calendar')}
            leading={<GoogleCalendarMark size={16} />}
            primary="Google Calendar not connected"
            secondary="Connect to see upcoming meetings and leave alerts"
            actions={
              <Button
                variant="primary"
                size="sm"
                onClick={() => onNavigate('calendar')}
              >
                Connect
              </Button>
            }
          />
        ) : nextEvent ? (
          <RowItem
            selected={selectedRowIndex === 0}
            onClick={() => {
              if (nextJoin) {
                onFlashPill(`Joined ${nextJoin.provider}`);
                onCollapse();
              } else {
                onNavigate('calendar');
              }
            }}
            leading={
              nextJoin ? (
                <ProviderMark provider={nextJoin.provider} size={16} />
              ) : (
                <GoogleCalendarMark size={16} />
              )
            }
            primary={nextEvent.title}
            secondary={
              <>
                <span>
                  {formatShortTime(nextEvent.startIso)} – {formatShortTime(nextEvent.endIso)}
                </span>
                {nextLeave?.mode === 'route' ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-orange">
                    <span>·</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-orange" aria-hidden="true" />
                    <span>
                      Leave {formatShortTime(nextLeave.leaveAtIso)} · {nextTravelMin}m
                    </span>
                  </span>
                ) : nextJoin ? (
                  <span className="truncate">· {nextJoin.provider}</span>
                ) : nextEvent.location ? (
                  <span className="truncate">· {nextEvent.location}</span>
                ) : null}
              </>
            }
            actions={
              nextJoin ? (
                <Button
                  variant="primary"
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
                  size="sm"
                  onClick={() => onNavigate('calendar')}
                >
                  Agenda
                </Button>
              )
            }
          />
        ) : (
          <RowItem
            selected={selectedRowIndex === 0}
            onClick={() => onNavigate('calendar')}
            leading={<GoogleCalendarMark size={16} />}
            primary="No upcoming meetings"
            secondary="Your schedule is clear"
            actions={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onNavigate('calendar')}
              >
                Calendar
              </Button>
            }
          />
        )}

        {/* 1: Now Playing mini-strip */}
        <RowItem
          selected={selectedRowIndex === 1}
          onClick={() => onNavigate('music')}
          leading={<SourceAppMark app={currentTrack.sourceApp} size={18} />}
          primary={
            <span className="inline-flex items-center gap-1.5">
              {hasActiveMedia && isPlaying && (
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald"
                />
              )}
              <span className="truncate">
                {hasActiveMedia ? currentTrack.title : 'Nothing playing'}
              </span>
            </span>
          }
          secondary={
            hasActiveMedia
              ? `${currentTrack.artist} · ${formatTrackDuration(seekSec)} / ${formatTrackDuration(
                  currentTrack.durationSec
                )}`
              : `${currentTrack.title} · Open Music`
          }
          actions={
            <>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Previous track"
                onClick={onPrevTrack}
              >
                <SkipBack className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Button>
              <Button
                variant="primary"
                size="icon"
                aria-label={isPlaying ? 'Pause' : 'Play'}
                onClick={onTogglePlay}
              >
                {isPlaying ? (
                  <Pause className="h-3.5 w-3.5" strokeWidth={1.75} />
                ) : (
                  <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Next track"
                onClick={onNextTrack}
              >
                <SkipForward className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Button>
            </>
          }
        />

        {/* 2: Latest Shelf quick row */}
        <RowItem
          selected={selectedRowIndex === 2}
          onClick={() => {
            if (shelfPayload.count > 0) {
              copyToClipboard(shelfPayload.paths);
              onFlashPill(
                `Copied ${shelfPayload.count} ${shelfPayload.count === 1 ? 'file' : 'files'}`
              );
            } else {
              onNavigate('files');
            }
          }}
          leading={
            <span className="relative flex h-5 w-5 items-center justify-center">
              <Layers className="h-4 w-4 text-ink" strokeWidth={1.75} />
              {shelfPayload.count > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-gold"
                />
              )}
            </span>
          }
          primary={firstValidShelf ? firstValidShelf.name : 'File Shelf empty'}
          secondary={
            shelfPayload.count > 1
              ? `${shelfPayload.count} files stashed · Ready to copy`
              : firstValidShelf
                ? '1 file stashed · Ready to copy'
                : 'Drop files on the pill to stash'
          }
          actions={
            shelfPayload.count > 0 ? (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onNavigate('files')}
                >
                  Files
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    copyToClipboard(shelfPayload.paths);
                    onFlashPill(
                      `Copied ${shelfPayload.count} ${shelfPayload.count === 1 ? 'file' : 'files'}`
                    );
                  }}
                >
                  <Copy className="h-3 w-3" strokeWidth={1.75} />
                  Copy all
                </Button>
              </>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onNavigate('files')}
              >
                Files
              </Button>
            )
          }
        />

        {/* 3: Latest Clipboard quick row */}
        <RowItem
          selected={selectedRowIndex === 3}
          onClick={(e) => {
            if (latestClip) {
              copyToClipboard(latestClip.content);
              if (e.shiftKey) {
                onFlashPill('Copied');
              } else {
                onFlashPill('Pasted');
                onCollapse();
              }
            } else {
              onNavigate('clipboard');
            }
          }}
          leading={
            latestClip ? (
              <SourceAppMark app={latestClip.sourceApp} size={16} />
            ) : (
              <Clipboard className="h-4 w-4 text-muted" strokeWidth={1.75} />
            )
          }
          primary={latestClip ? latestClip.content : 'Clipboard history empty'}
          secondary={
            latestClip
              ? `${latestClip.sourceApp} · ${formatRelativeAge(latestClip.createdAtMs, nowMs)}`
              : 'Copied text and links appear here'
          }
          actions={
            latestClip ? (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onNavigate('clipboard')}
                >
                  All
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  title="Paste & collapse · Shift+Click to copy only"
                  onClick={(e) => {
                    copyToClipboard(latestClip.content);
                    if (e.shiftKey) {
                      onFlashPill('Copied');
                    } else {
                      onFlashPill('Pasted');
                      onCollapse();
                    }
                  }}
                >
                  Paste
                </Button>
              </>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onNavigate('clipboard')}
              >
                Clipboard
              </Button>
            )
          }
        />
      </div>
    </div>
  );
}
