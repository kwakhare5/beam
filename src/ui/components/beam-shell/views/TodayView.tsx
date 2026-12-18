'use client';

import React, { useEffect, useMemo } from 'react';
import { Clipboard, Clock, Layers, Music2 } from 'lucide-react';
import {
  computeLeaveTime,
  extractJoinLink,
  formatClock,
  formatCopyAllPayload,
  formatRelativeAge,
  formatShortTime,
  type BeamSettings,
  type CalendarEvent,
  type ClipboardItem,
  type MediaStateSnapshot,
  type QueuedAlert,
  type ShelfItem,
} from '@core/index.ts';
import { GoogleCalendarMark, ProviderMark, SourceAppMark } from '@ui/components/icons';
import { SurfaceTray } from '@ui/components/ui';
import type { ActiveTimerState, BeamView, ViewKeyboardAdapter } from '../types';
import { TodayAlertBanner } from './today/TodayAlertBanner';
import { TodayBriefGrid, TodayMusicHero, type MiniTileItem } from './today/TodayBriefGrid';
import { TodayActiveTimerCard, TodayIdleTimerCard } from './today/TodayTimerCard';

type HeroKind = 'alert' | 'timer' | 'music' | 'fallback';

export interface TodayViewProps {
  events: CalendarEvent[];
  travelMinutesByEventId: Record<string, number>;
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

/** 2-zone Today overview: single Active Focus hero block + compact Quick Strip. */
export function TodayView({
  events,
  travelMinutesByEventId,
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
    return sorted.find((e) => new Date(e.endIso).getTime() >= nowMs) ?? null;
  }, [calendarConnected, events, nowMs]);

  const nextJoin = nextEvent ? extractJoinLink(nextEvent) : null;
  const nextTravelMin = nextEvent ? (travelMinutesByEventId[nextEvent.id] ?? null) : null;
  const nextLeave = nextEvent
    ? computeLeaveTime(nextEvent.startIso, nextTravelMin, settings.defaultLeadBufferMin)
    : null;

  const currentTrack = media.currentTrack;
  const shelfPayload = useMemo(() => formatCopyAllPayload(shelfItems), [shelfItems]);
  const firstValidShelf = shelfItems.find((s) => !s.missing) ?? null;
  const latestClip = clipboardItems[0] ?? null;

  const isTimerActive = timer.running || timer.remainingSec < timer.totalSec;
  const heroKind: HeroKind = activeAlert
    ? 'alert'
    : isTimerActive
      ? 'timer'
      : media.hasActiveMedia && media.isPlaying && currentTrack
        ? 'music'
        : 'fallback';

  const isMeetingAlert = activeAlert?.kind === 'meeting_now';

  const miniTiles = useMemo<MiniTileItem[]>(() => {
    const meetingTile: MiniTileItem = {
      id: 'meeting',
      icon: nextJoin ? (
        <ProviderMark provider={nextJoin.provider} size={14} />
      ) : (
        <GoogleCalendarMark size={14} />
      ),
      label: nextEvent ? nextEvent.title : 'Calendar',
      status: nextEvent
        ? nextJoin
          ? `Join · ${formatShortTime(nextEvent.startIso)}`
          : `Next · ${formatShortTime(nextEvent.startIso)}`
        : calendarConnected
          ? 'Next · Clear'
          : 'Connect',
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

    const timerTile: MiniTileItem = {
      id: 'timer',
      icon: <Clock className="h-3.5 w-3.5 text-orange" strokeWidth={1.75} />,
      label: isTimerActive ? formatClock(timer.remainingSec) : 'Focus timer',
      status: timer.running
        ? 'Timer · Running'
        : isTimerActive
          ? 'Timer · Paused'
          : 'Timer · 25m',
      title: isTimerActive ? 'Pause or resume timer' : 'Start 25m timer',
      onExecute: () => {
        if (isTimerActive) {
          onToggleTimer();
        } else {
          onStartTimer(25, '25m timer');
        }
      },
    };

    const musicTile: MiniTileItem = {
      id: 'music',
      icon: currentTrack ? (
        <SourceAppMark app={currentTrack.sourceApp} size={14} />
      ) : (
        <Music2 className="h-3.5 w-3.5 text-muted" strokeWidth={1.75} />
      ),
      label: media.hasActiveMedia && currentTrack ? currentTrack.title : 'Music',
      status:
        media.hasActiveMedia && currentTrack
          ? media.isPlaying
            ? 'Music · Playing'
            : 'Music · Paused'
          : 'Music · Idle',
      title: currentTrack ? `${currentTrack.title} — ${currentTrack.artist}` : 'Open Music',
      onExecute: (shiftKey) => {
        if (shiftKey && currentTrack) {
          onCopyText(`${currentTrack.title} — ${currentTrack.artist}`, 'Copied track');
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
          className={`h-3.5 w-3.5 ${shelfPayload.count > 0 ? 'text-gold' : 'text-muted'}`}
          strokeWidth={1.75}
        />
      ),
      label: firstValidShelf ? firstValidShelf.name : 'Shelf',
      status:
        shelfPayload.count > 0
          ? `${shelfPayload.count} ${shelfPayload.count === 1 ? 'file' : 'files'}`
          : 'Empty',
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
      label: latestClip ? latestClip.content : 'Clipboard',
      status: latestClip ? formatRelativeAge(latestClip.createdAtMs, nowMs) : 'Empty',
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

    const tiles: MiniTileItem[] = [];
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
    currentTrack,
    firstValidShelf,
    heroKind,
    isMeetingAlert,
    isTimerActive,
    latestClip,
    media.hasActiveMedia,
    media.isPlaying,
    nextEvent,
    nextJoin,
    nowMs,
    onCollapse,
    onCopyAllShelf,
    onCopyClipboard,
    onCopyText,
    onNavigate,
    onOpenExternal,
    onPasteClipboard,
    onStartTimer,
    onTogglePlay,
    onToggleTimer,
    shelfPayload.count,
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
      <SurfaceTray className="flex min-h-0 flex-1 flex-col justify-between gap-2.5 p-3">
        {heroKind === 'alert' && activeAlert && (
          <TodayAlertBanner
            alert={activeAlert}
            onJoin={onJoinAlert}
            onSnooze={onSnoozeAlert}
            onDismiss={onDismissAlert}
          />
        )}

        {heroKind === 'timer' && (
          <TodayActiveTimerCard
            timer={timer}
            onToggleTimer={onToggleTimer}
            onResetTimer={onResetTimer}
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
          <TodayIdleTimerCard
            timer={timer}
            onStartTimer={onStartTimer}
            nextEvent={nextEvent}
            nextJoin={nextJoin}
            nextLeave={nextLeave}
            onJoinEvent={(url, provider) => {
              onOpenExternal(url, `Joined ${provider}`);
              onCollapse();
            }}
            onNavigate={onNavigate}
          />
        )}
      </SurfaceTray>

      <TodayBriefGrid tiles={miniTiles} selectedRowIndex={selectedRowIndex} />
    </div>
  );
}
