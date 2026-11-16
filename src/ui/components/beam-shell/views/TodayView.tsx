'use client';

import { useEffect, useMemo } from 'react';
import { Clipboard, Layers, Music2 } from 'lucide-react';
import {
  extractJoinLink,
  formatCopyAllPayload,
  formatShortTime,
  type BeamSettings,
  type CalendarEvent,
  type ClipboardItem,
  type MediaStateSnapshot,
  type QueuedAlert,
  type ShelfItem,
} from '@core/index.ts';
import { GoogleCalendarMark, ProviderMark, SourceAppMark } from '@ui/components/icons';
import { Button } from '@ui/components/ui';
import type { ActiveTimerState, BeamView, ViewKeyboardAdapter } from '../types';
import { TodayAlertBanner } from './today/TodayAlertBanner';
import { TodayBriefGrid, type MiniTileItem } from './today/TodayBriefGrid';
import { TodayCompactTimerCard } from './today/TodayTimerCard';

type HeroKind = 'alert' | 'fallback';

export interface TodayViewProps {
  events: CalendarEvent[];
  selectedRowIndex: number;
  nowMs: number;
  settings: BeamSettings;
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
  onPrevTrack: () => void;
  onNextTrack: () => void;
  shelfItems: ShelfItem[];
  clipboardItems: ClipboardItem[];
  onCopyAllShelf: () => void;
  onPasteClipboard: (item: ClipboardItem) => void;
  onCopyClipboard: (item: ClipboardItem) => void;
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
  onCopyClipboard,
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
  const firstValidShelf = shelfItems.find((s) => !s.missing) ?? null;
  const latestClip = clipboardItems.reduce<ClipboardItem | null>(
    (latest, item) => !latest || item.createdAtMs > latest.createdAtMs ? item : latest,
    null,
  );

  const heroKind: HeroKind = activeAlert ? 'alert' : 'fallback';

  const miniTiles = useMemo<MiniTileItem[]>(() => {
    const meetingTile: MiniTileItem = {
      id: 'meeting',
      icon: nextJoin ? (
        <ProviderMark provider={nextJoin.provider} size={14} />
      ) : (
        <GoogleCalendarMark size={14} />
      ),
      label: calendarConnected && nextJoin ? 'Join meeting' : 'Calendar',
      status: nextEvent
        ? `${nextEvent.title} · ${formatShortTime(nextEvent.startIso)}`
        : calendarError
          ? 'Calendar unavailable'
          : calendarConnected
          ? 'No upcoming meetings'
          : 'Connect Google',
      title: nextEvent
        ? `${nextEvent.title} (${formatShortTime(nextEvent.startIso)})`
        : 'Open Calendar',
      onExecute: () => {
        if (!calendarConnected) {
          onNavigate('calendar');
        } else if (nextJoin) {
          onOpenExternal(nextJoin.url, `Joined ${nextJoin.provider}`);
          onCollapse();
        } else {
          onNavigate('calendar');
        }
      },
    };

    const musicTile: MiniTileItem = {
      id: 'music',
      icon: currentTrack ? (
        <SourceAppMark app={currentTrack.sourceApp} size={14} />
      ) : (
        <Music2 className="h-3.5 w-3.5 text-ink" strokeWidth={1.75} />
      ),
      label: media.hasActiveMedia ? (media.isPlaying ? 'Pause music' : 'Play music') : 'Music',
      status:
        media.hasActiveMedia && currentTrack
          ? `${currentTrack.title} · ${media.isPlaying ? 'Playing' : 'Paused'}`
          : 'Idle',
      title: currentTrack ? `${currentTrack.title} - ${currentTrack.artist}` : 'Open Music',
      onExecute: () => {
        if (media.hasActiveMedia) {
          onTogglePlay();
        } else {
          onNavigate('music');
        }
      },
    };

    const shelfTile: MiniTileItem = {
      id: 'shelf',
      icon: (
        <Layers
          className={`h-3.5 w-3.5 ${shelfPayload.count > 0 ? 'text-ink' : 'text-muted'}`}
          strokeWidth={1.75}
        />
      ),
      label: shelfPayload.count > 0 ? 'Copy shelf' : 'Files',
      status:
        shelfPayload.count > 0
          ? `${firstValidShelf?.name ?? 'Shelf'} (${shelfPayload.count})`
          : 'Shelf empty',
      title: shelfPayload.count > 0 ? 'Copy shelf paths' : 'Open Files',
      onExecute: () => {
        if (shelfPayload.count > 0) {
          onCopyAllShelf();
        } else {
          onNavigate('files');
        }
      },
    };

    const clipboardTile: MiniTileItem = {
      id: 'clipboard',
      icon: latestClip ? (
        <SourceAppMark app={latestClip.sourceApp} size={14} />
      ) : (
        <Clipboard className="h-3.5 w-3.5 text-muted" strokeWidth={1.75} />
      ),
      label: latestClip ? 'Paste recent' : 'Clipboard',
      status: latestClip ? latestClip.content : 'Empty',
      title: latestClip ? 'Paste recent' : 'Open Clipboard',
      onExecute: () => {
        if (!latestClip) {
          onNavigate('clipboard');
        } else {
          onPasteClipboard(latestClip);
        }
      },
    };

    return [meetingTile, musicTile, shelfTile, clipboardTile];
  }, [
    calendarConnected,
    calendarError,
    currentTrack,
    firstValidShelf,
    latestClip,
    media.hasActiveMedia,
    media.isPlaying,
    nextEvent,
    nextJoin,
    onCollapse,
    onCopyAllShelf,
    onNavigate,
    onOpenExternal,
    onPasteClipboard,
    onTogglePlay,
    shelfPayload.count,
  ]);

  const quickActionTiles = useMemo(
    () => miniTiles.filter((t) => t.id === 'music' || t.id === 'shelf'),
    [miniTiles],
  );

  useEffect(() => {
    onRegisterKeyboard({
      rowCount: quickActionTiles.length,
      onExecute: (idx, { shiftKey }) => {
        if (shiftKey) return;
        const tile = quickActionTiles[idx];
        if (tile) tile.onExecute();
      },
    });
    return () => onRegisterKeyboard(null);
  }, [quickActionTiles, onRegisterKeyboard]);

  return (
    <div className="beam-scroll grid h-full min-h-0 grid-cols-[minmax(0,1.08fr)_minmax(160px,0.92fr)] items-start gap-2.5 overflow-y-auto pt-0.5">
      <div className="flex min-w-0 flex-col gap-2.5">
      <div
        className="card-elevated flex min-w-0 flex-col justify-between gap-3 bg-surface p-4"
      >
        {heroKind === 'alert' && activeAlert && (
          <TodayAlertBanner
            alert={activeAlert}
            onJoin={onJoinAlert}
            onSnooze={onSnoozeAlert}
            onDismiss={onDismissAlert}
          />
        )}

        {heroKind === 'fallback' && (
          <div className="flex min-w-0 flex-1 flex-col items-start justify-center gap-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-feature-calendar-bg px-2 py-0.5 text-[11px] font-semibold text-feature-calendar">Up next</div>
            <h2 className="w-full text-[19px] font-semibold leading-[1.2] tracking-[-0.03em] text-ink" title={nextEvent?.title}>{nextEvent?.title ?? (calendarError ? 'Calendar unavailable' : calendarConnected ? 'Nothing coming up' : 'Connect Calendar')}</h2>
            <p className="text-[12px] leading-relaxed text-muted">{nextEvent ? formatShortTime(nextEvent.startIso) : calendarError ? 'Calendar could not be refreshed.' : calendarConnected ? 'Your schedule is clear.' : 'See meetings and join in one click.'}</p>
            <div className="pt-1.5">
              {nextJoin ? <Button variant="primary" tone="blue" size="sm" onClick={() => { onOpenExternal(nextJoin.url, `Joined ${nextJoin.provider}`); onCollapse(); }}>Join meeting</Button> : <Button variant="primary" tone="blue" size="sm" onClick={() => onNavigate('calendar')}>Open Calendar</Button>}
            </div>
          </div>
        )}
      </div>
      {calendarError && <p role="status" className="shrink-0 truncate text-xs text-ink" title={calendarError}>{calendarError} · Events may be out of date.</p>}
      {latestClip ? (
        <div className="card-elevated flex min-w-0 items-center justify-between gap-2 bg-surface px-3 py-2.5">
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold text-feature-clipboard">Latest clip</div>
            <div className="truncate text-[12.5px] font-medium text-ink">{latestClip.content}</div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <Button variant="primary" tone="ink" size="xs" onClick={() => onPasteClipboard(latestClip)}>
              Paste
            </Button>
            <Button variant="secondary" size="xs" onClick={() => onCopyClipboard(latestClip)}>
              Copy recent
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onNavigate('clipboard')}
          className="card-elevated flex min-w-0 items-center justify-between gap-2 bg-surface px-3 py-2.5 text-left transition-colors hover:bg-hover/60"
        >
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold text-feature-clipboard">Clipboard</div>
            <div className="truncate text-[12.5px] text-muted">Nothing copied yet</div>
          </div>
        </button>
      )}
      </div>
      <div className="flex min-w-0 flex-col gap-2.5">
        <TodayCompactTimerCard timer={timer} onStartTimer={onStartTimer} onToggleTimer={onToggleTimer} onResetTimer={onResetTimer} />
        <TodayBriefGrid tiles={quickActionTiles} selectedRowIndex={selectedRowIndex} />
      </div>
    </div>
  );
}
