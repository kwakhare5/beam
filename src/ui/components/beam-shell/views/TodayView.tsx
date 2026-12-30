'use client';

import { useEffect, useMemo } from 'react';
import {
  extractJoinLink,
  extractUrlHostname,
  formatClock,
  formatCopyAllPayload,
  formatShortTime,
  type CalendarEvent,
  type ClipboardItem,
  type MediaStateSnapshot,
  type QueuedAlert,
  type ShelfItem,
} from '@core/index.ts';
import { Files, Music2 } from 'lucide-react';
import { Button, PlayPauseButton } from '@ui/components/ui';
import type { ActiveTimerState, BeamView, ViewKeyboardAdapter } from '../types';
import { getTimerRemainingSec, useSecondTick } from '../hooks/useSecondTick';
import { TodayAlertBanner } from './today/TodayAlertBanner';

const TIMER_PRESETS = [5, 15, 25] as const;

function TimerReadout({ timer }: { timer: ActiveTimerState }) {
  const tickNowMs = useSecondTick(timer.running, timer.deadlineMs);
  return (
    <div className="timer-digits mt-2 text-[26px] font-semibold leading-none tabular-nums text-ink">
      {formatClock(getTimerRemainingSec(timer, tickNowMs))}
    </div>
  );
}

export interface TodayViewProps {
  events: CalendarEvent[];
  selectedRowIndex: number;
  nowMs: number;
  calendarConnected: boolean;
  calendarError?: string;
  activeAlert: QueuedAlert | null;
  onJoinAlert: (alert: QueuedAlert) => void;
  onSnoozeAlert: () => void;
  onDismissAlert: () => void;
  timer: ActiveTimerState;
  onStartTimer: (minutes: number, label?: string) => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  media: MediaStateSnapshot;
  onTogglePlay: () => void;
  shelfItems: ShelfItem[];
  clipboardItems: ClipboardItem[];
  onCopyAllShelf: () => void;
  onPasteClipboard: (item: ClipboardItem) => void;
  onOpenExternal: (url: string, label?: string) => void;
  onNavigate: (view: BeamView) => void;
  onCollapse: () => void;
  onRegisterKeyboard: (adapter: ViewKeyboardAdapter | null) => void;
}

export function TodayView({
  events,
  selectedRowIndex,
  nowMs,
  calendarConnected,
  calendarError,
  activeAlert,
  onJoinAlert,
  onSnoozeAlert,
  onDismissAlert,
  timer,
  onStartTimer,
  onToggleTimer,
  onResetTimer,
  media,
  onTogglePlay,
  shelfItems,
  clipboardItems,
  onCopyAllShelf,
  onPasteClipboard,
  onOpenExternal,
  onNavigate,
  onCollapse,
  onRegisterKeyboard,
}: TodayViewProps) {
  const nextEvent = useMemo(() => {
    if (!calendarConnected) return null;
    const sorted = [...events].sort(
      (a, b) => new Date(a.startIso).getTime() - new Date(b.startIso).getTime(),
    );
    return sorted.find((e) => !e.allDay && new Date(e.endIso).getTime() >= nowMs)
      ?? sorted.find((e) => new Date(e.endIso).getTime() >= nowMs) ?? null;
  }, [calendarConnected, events, nowMs]);

  const nextJoin = nextEvent ? extractJoinLink(nextEvent) : null;
  const currentTrack = media.currentTrack;
  const shelfPayload = useMemo(() => formatCopyAllPayload(shelfItems), [shelfItems]);
  const latestClip = clipboardItems.reduce<ClipboardItem | null>(
    (latest, item) => !latest || item.createdAtMs > latest.createdAtMs ? item : latest,
    null,
  );
  const latestClipHost = latestClip?.kind === 'link' ? extractUrlHostname(latestClip.content) : null;
  const latestClipPreview = latestClip
    ? latestClip.kind === 'image'
      ? 'Image copied'
      : latestClipHost ?? latestClip.content
    : 'Nothing copied';
  const timerActive = timer.running || timer.remainingSec < timer.totalSec;

  const quickActions = useMemo(
    () => [
      () => {
        if (latestClip) onPasteClipboard(latestClip);
        else onNavigate('clipboard');
      },
      () => {
        if (media.hasActiveMedia) onTogglePlay();
        else onNavigate('music');
      },
      () => {
        if (shelfPayload.count > 0) onCopyAllShelf();
        else onNavigate('files');
      },
    ],
    [latestClip, media.hasActiveMedia, onCopyAllShelf, onNavigate, onPasteClipboard, onTogglePlay, shelfPayload.count],
  );

  useEffect(() => {
    onRegisterKeyboard({
      rowCount: quickActions.length,
      onExecute: (idx, { shiftKey }) => {
        if (shiftKey) return;
        quickActions[idx]?.();
      },
    });
    return () => onRegisterKeyboard(null);
  }, [quickActions, onRegisterKeyboard]);

  return (
    <div className="flex h-full min-h-0 flex-col gap-2 pt-0.5">
      {calendarError && (
        <p role="status" className="shrink-0 truncate px-0.5 text-[11px] text-muted" title={calendarError}>
          {calendarError} · Events may be out of date.
        </p>
      )}

      {/* Bento A: Top 7/5 (Up next | Timer) + Bottom 5/4/3 (Last copied | Music | Files) */}
      <div className="grid min-h-0 flex-1 grid-cols-12 grid-rows-[1.2fr_1fr] gap-2.5">
        {/* Up next — 7 cols */}
        <section className="card-elevated col-span-7 flex min-w-0 flex-col justify-between p-3.5">
          {activeAlert ? (
            <TodayAlertBanner
              alert={activeAlert}
              onJoin={onJoinAlert}
              onSnooze={onSnoozeAlert}
              onDismiss={onDismissAlert}
            />
          ) : (
            <>
              <div className="min-w-0">
                <span className="inline-flex rounded-full bg-feature-calendar-bg px-2 py-0.5 text-[11px] font-semibold text-feature-calendar">
                  Up next
                </span>
                <h2
                  className="mt-2 truncate text-[16px] font-semibold leading-snug tracking-[-0.02em] text-ink"
                  title={nextEvent?.title}
                >
                  {nextEvent?.title ?? (calendarError ? 'Calendar unavailable' : calendarConnected ? 'Nothing coming up' : 'Connect Calendar')}
                </h2>
                <p className="mt-0.5 truncate text-[11.5px] tabular-nums text-muted">
                  {nextEvent
                    ? formatShortTime(nextEvent.startIso)
                    : calendarConnected ? 'Clear schedule' : 'Google Calendar'}
                </p>
              </div>
              <div className="pt-2">
                {nextJoin ? (
                  <Button
                    variant="primary"
                    tone="blue"
                    size="sm"
                    onClick={() => {
                      onOpenExternal(nextJoin.url, `Joined ${nextJoin.provider}`);
                      onCollapse();
                    }}
                  >
                    Join
                  </Button>
                ) : (
                  <Button variant="primary" tone="blue" size="sm" onClick={() => onNavigate('calendar')}>
                    {calendarConnected ? 'Open' : 'Connect'}
                  </Button>
                )}
              </div>
            </>
          )}
        </section>

        {/* Focus Timer — 5 cols */}
        <section
          aria-label="Focus Timer"
          className={`card-elevated col-span-5 flex min-w-0 flex-col justify-between p-3.5 transition-colors ${
            timer.running && !activeAlert ? 'border-feature-today/50 bg-feature-today-bg/40' : ''
          }`}
        >
          <div>
            <span className="inline-flex rounded-full bg-feature-today-bg px-2 py-0.5 text-[11px] font-semibold text-feature-today">
              Focus Timer
            </span>
            <TimerReadout timer={timer} />
          </div>

          {timerActive ? (
            <div className="flex items-center gap-1 pt-2">
              <Button variant="primary" tone="amber" size="xs" onClick={onToggleTimer}>
                {timer.running ? 'Pause' : 'Resume'}
              </Button>
              <Button variant="secondary" size="xs" onClick={onResetTimer}>
                Reset
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-1 pt-2">
              <div className="flex items-center gap-1">
                {TIMER_PRESETS.slice(0, 2).map((mins) => (
                  <Button
                    key={mins}
                    variant="secondary"
                    size="xs"
                    data-timer-preset={mins}
                    onClick={() => onStartTimer(mins, `${mins}m timer`)}
                  >
                    {mins}m
                  </Button>
                ))}
              </div>
              <Button
                variant="primary"
                tone="amber"
                size="xs"
                data-timer-start
                onClick={() => onStartTimer(25, '25m timer')}
              >
                Start
              </Button>
            </div>
          )}
        </section>

        {/* Last copied — 6 cols */}
        <div
          role="button"
          tabIndex={0}
          onClick={(e) => { if (!e.shiftKey) quickActions[0]?.(); }}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !(e.target as HTMLElement)?.closest('button')) {
              e.preventDefault();
              quickActions[0]?.();
            }
          }}
          className={`card-elevated col-span-6 flex min-w-0 cursor-pointer flex-col justify-between p-3.5 transition-colors hover:bg-hover/60 ${
            selectedRowIndex === 0 ? 'border-ink/25 bg-hover' : ''
          }`}
        >
          <div className="min-w-0">
            <div className="text-[11.5px] font-semibold text-ink">Last copied</div>
            <div className="mt-0.5 truncate text-[11px] text-muted">
              {latestClipPreview}
            </div>
          </div>
          <div className="flex items-center gap-1 pt-2" onClick={(e) => e.stopPropagation()}>
            {latestClip ? (
              <>
                <Button variant="primary" tone="ink" size="xs" onClick={() => onPasteClipboard(latestClip)}>
                  Paste
                </Button>
                {latestClipHost && (
                  <Button
                    variant="secondary"
                    size="xs"
                    onClick={() => onOpenExternal(latestClip.content, `Opened ${latestClipHost}`)}
                  >
                    Open
                  </Button>
                )}
              </>
            ) : (
              <Button variant="secondary" size="xs" onClick={() => onNavigate('clipboard')}>
                Open
              </Button>
            )}
          </div>
        </div>

        {/* Music + Files stacked — 6 cols */}
        <div className="col-span-6 flex min-h-0 min-w-0 flex-col gap-2">
          <div
            role="button"
            tabIndex={0}
            onClick={(e) => { if (!e.shiftKey) quickActions[1]?.(); }}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && !(e.target as HTMLElement)?.closest('button')) {
                e.preventDefault();
                quickActions[1]?.();
              }
            }}
            className={`card-elevated flex min-h-0 min-w-0 flex-1 cursor-pointer items-center justify-between gap-2.5 px-3 transition-colors hover:bg-hover/60 ${
              selectedRowIndex === 1 ? 'border-ink/25 bg-hover' : ''
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-feature-music-bg text-feature-music">
                <Music2 className="h-3.5 w-3.5" strokeWidth={1.85} />
              </span>
              <div className="min-w-0">
                <div className="truncate text-[12px] font-semibold text-ink">
                  {media.hasActiveMedia && currentTrack ? currentTrack.title : 'Music'}
                </div>
                <div className="truncate text-[11px] text-muted">
                  {media.hasActiveMedia && currentTrack ? currentTrack.artist || currentTrack.sourceApp : 'Not playing'}
                </div>
              </div>
            </div>
            <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
              {media.hasActiveMedia ? (
                <PlayPauseButton playing={media.isPlaying} onClick={onTogglePlay} />
              ) : (
                <Button variant="secondary" size="xs" onClick={() => onNavigate('music')}>
                  Open
                </Button>
              )}
            </div>
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={(e) => { if (!e.shiftKey) quickActions[2]?.(); }}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && !(e.target as HTMLElement)?.closest('button')) {
                e.preventDefault();
                quickActions[2]?.();
              }
            }}
            className={`card-elevated flex min-h-0 min-w-0 flex-1 cursor-pointer items-center justify-between gap-2.5 px-3 transition-colors hover:bg-hover/60 ${
              selectedRowIndex === 2 ? 'border-ink/25 bg-hover' : ''
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-feature-files-bg text-feature-files">
                <Files className="h-3.5 w-3.5" strokeWidth={1.85} />
              </span>
              <div className="min-w-0">
                <div className="truncate text-[12px] font-semibold text-ink">Files</div>
                <div className="truncate text-[11px] tabular-nums text-muted">
                  {shelfPayload.count > 0
                    ? `${shelfPayload.count} ${shelfPayload.count === 1 ? 'file' : 'files'}`
                    : 'Empty'}
                </div>
              </div>
            </div>
            <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
              {shelfPayload.count > 0 ? (
                <Button variant="primary" tone="rose" size="xs" onClick={onCopyAllShelf}>
                  Copy
                </Button>
              ) : (
                <Button variant="secondary" size="xs" onClick={() => onNavigate('files')}>
                  Open
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
