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
import { Button, SurfaceTray } from '@ui/components/ui';
import type { ActiveTimerState, BeamView, ViewKeyboardAdapter } from '../types';
import { TodayAlertBanner } from './today/TodayAlertBanner';
import { TodayBriefGrid, TodayMusicHero, type MiniTileItem } from './today/TodayBriefGrid';
import { TodayCompactTimerCard } from './today/TodayTimerCard';

type HeroKind = 'alert' | 'music' | 'fallback';

export interface TodayViewProps {
  events: CalendarEvent[];
  travelMinutesByEventId: Record<string, number>;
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
  onCopyText: (text: string, label?: string) => void;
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
  onPrevTrack,
  onNextTrack,
  shelfItems,
  clipboardItems,
  onCopyAllShelf,
  onPasteClipboard,
  onCopyClipboard,
  onOpenExternal,
  onCopyText,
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
  const meetingImminent = Boolean(nextEvent && !nextEvent.allDay
    && new Date(nextEvent.startIso).getTime() - 15 * 60_000 <= nowMs
    && nowMs < new Date(nextEvent.endIso).getTime());
  const shelfPayload = useMemo(() => formatCopyAllPayload(shelfItems), [shelfItems]);
  const firstValidShelf = shelfItems.find((s) => !s.missing) ?? null;
  const latestClip = clipboardItems.reduce<ClipboardItem | null>(
    (latest, item) => !latest || item.createdAtMs > latest.createdAtMs ? item : latest,
    null,
  );

  const heroKind: HeroKind = activeAlert
    ? 'alert'
    : !meetingImminent && media.hasActiveMedia && media.isPlaying && currentTrack
        ? 'music'
        : 'fallback';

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
      onExecute: (shiftKey) => {
        if (!calendarConnected) {
          onNavigate('calendar');
        } else if (shiftKey && nextJoin) {
          onCopyText(nextJoin.url, 'Copied meeting link');
        } else if (shiftKey && nextEvent) {
          onCopyText(nextEvent.title, 'Copied');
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
      onExecute: (shiftKey) => {
        if (shiftKey && currentTrack) {
          onCopyText(`${currentTrack.title} - ${currentTrack.artist}`, 'Copied track');
        } else if (media.hasActiveMedia) {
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
      title: latestClip ? 'Click to paste · Shift+Click to copy' : 'Open Clipboard',
      onExecute: (shiftKey) => {
        if (!latestClip) {
          onNavigate('clipboard');
        } else if (shiftKey) {
          onCopyClipboard(latestClip);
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
    onCopyClipboard,
    onCopyText,
    onNavigate,
    onOpenExternal,
    onPasteClipboard,
    onTogglePlay,
    shelfPayload.count,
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
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_150px] gap-2">
      <SurfaceTray
        className="beam-scroll flex min-h-0 min-w-0 flex-col justify-between gap-2 overflow-y-auto p-3"
      >
        {heroKind === 'alert' && activeAlert && (
          <TodayAlertBanner
            alert={activeAlert}
            onJoin={onJoinAlert}
            onSnooze={onSnoozeAlert}
            onDismiss={onDismissAlert}
          />
        )}

        {heroKind === 'music' && currentTrack && (
          <TodayMusicHero
            track={currentTrack}
            seekSec={media.seekSec}
            onTogglePlay={onTogglePlay}
            onPrevTrack={onPrevTrack}
            onNextTrack={onNextTrack}
            onNavigate={onNavigate}
          />
        )}

        {heroKind === 'fallback' && (
          <div className="flex min-w-0 flex-1 flex-col items-start justify-center gap-2">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-muted">Up next · Calendar</div>
            <h2 className="w-full truncate text-[20px] font-bold leading-tight tracking-tight text-ink" title={nextEvent?.title}>{nextEvent?.title ?? (calendarError ? 'Calendar unavailable' : calendarConnected ? 'No upcoming events' : 'Your day, at a glance')}</h2>
            <p className="text-[12px] leading-relaxed text-muted">{nextEvent ? formatShortTime(nextEvent.startIso) : calendarError ? 'Calendar could not be refreshed.' : calendarConnected ? 'Your calendar is clear.' : 'Connect Calendar to see what’s next.'}</p>
            <Button variant="secondary" size="xs" onClick={() => onNavigate('calendar')}>Open Calendar</Button>
          </div>
        )}
      </SurfaceTray>
      <TodayCompactTimerCard timer={timer} onStartTimer={onStartTimer} onToggleTimer={onToggleTimer} onResetTimer={onResetTimer} />
      </div>

      {calendarError && <p role="status" className="shrink-0 truncate text-xs text-ink" title={calendarError}>{calendarError} · Events may be out of date.</p>}
      {latestClip && (
        <Button variant="secondary" size="xs" onClick={() => onCopyClipboard(latestClip)}>
          Copy recent
        </Button>
      )}
      <TodayBriefGrid tiles={miniTiles} selectedRowIndex={selectedRowIndex} />
    </div>
  );
}
