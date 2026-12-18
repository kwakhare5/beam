'use client';

import React, { useEffect, useRef } from 'react';
import { getBeamApi } from '../../lib/beam-api';
import { Button } from '../ui';
import { BeamHeader } from './BeamHeader';
import { BeamPill } from './BeamPill';
import { BeamRail } from './BeamRail';
import { GlobalSearchResults } from './GlobalSearchResults';
import type { BeamView } from './types';
import { useBeamController } from './useBeamController';
import {
  CalendarView,
  ClipboardView,
  FilesView,
  MusicView,
  SettingsView,
  TodayView,
} from './views';

export interface BeamShellProps {
  /** Compact inline stage for the Home hero vs full-height viewport sandbox for /app */
  layout?: 'hero' | 'sandbox';
  initialOpen?: boolean;
  externalView?: BeamView | null;
  externalTrigger?: number;
  bindGlobalHotkeys?: boolean;
  frameless?: boolean;
}

/**
 * Single deep self-contained Beam UI module shared identically between the Hero and /app.
 * Collapses to the resting 34px pill; expands into a 600px × 280px–420px Hardware Paper panel
 * with top Global Search & `>` Command bar, single-level SegmentedTabs, and flat view modules.
 */
export function BeamShell({
  layout = 'hero',
  initialOpen = false,
  externalView = null,
  externalTrigger = 0,
  bindGlobalHotkeys = true,
  frameless = false,
}: BeamShellProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pillWrapRef = useRef<HTMLDivElement>(null);

  const ctrl = useBeamController({
    layout,
    shellRef,
    initialOpen,
    externalView,
    externalTrigger,
    bindGlobalHotkeys,
  });

  useEffect(() => {
    document.body.classList.toggle('is-open', ctrl.panelOpen);
  }, [ctrl.panelOpen]);

  const showCommandOverlay = ctrl.commandOpen || ctrl.searchQuery.trim().length > 0;
  const panelWidth = !showCommandOverlay && ctrl.activeView === 'files' ? 640 : 580;

  useEffect(() => {
    const api = getBeamApi();
    if (!api || !frameless) return;

    const sync = () => {
      const pillRect = pillWrapRef.current?.getBoundingClientRect();
      const panelRect = panelRef.current?.getBoundingClientRect();
      api.syncShellBounds({
        open: ctrl.panelOpen,
        width: panelWidth,
        height: panelRect ? Math.round(panelRect.height) : 350,
        pillWidth: pillRect ? Math.ceil(pillRect.width) : 92,
        pillHeight: pillRect ? Math.ceil(pillRect.height) : 34,
      });
    };

    sync();
    const observer = new ResizeObserver(() => sync());
    if (pillWrapRef.current) observer.observe(pillWrapRef.current);
    if (panelRef.current) observer.observe(panelRef.current);
    return () => observer.disconnect();
  }, [frameless, panelWidth, ctrl.panelOpen, ctrl.activeView, ctrl.commandOpen, ctrl.searchQuery, ctrl.pillMode, ctrl.flashMessage]);

  const isSandbox = layout === 'sandbox';
  const anchor = ctrl.settings.restAnchor;
  const isTopAnchor = anchor === 'top-center';
  const isRightAnchor = anchor === 'bottom-right';

  const stageAlignmentClass = isTopAnchor
    ? 'justify-start items-center'
    : isRightAnchor
      ? 'justify-end items-end'
      : 'justify-end items-center';

  const renderActiveView = () => {
    switch (ctrl.activeView) {
      case 'today':
        return (
          <TodayView
            events={ctrl.events}
            selectedRowIndex={ctrl.selectedRowIndex}
            nowMs={ctrl.nowMs}
            settings={ctrl.settings}
            calendarConnected={ctrl.accounts.calendarConnected}
            activeAlert={ctrl.activeAlert}
            onJoinAlert={ctrl.joinAlert}
            onSnoozeAlert={ctrl.snoozeAlert}
            onDismissAlert={ctrl.dismissAlert}
            timer={ctrl.timer}
            onStartTimer={ctrl.startTimer}
            onToggleTimer={ctrl.toggleTimer}
            onResetTimer={ctrl.resetTimer}
            tracks={ctrl.tracks}
            currentTrackIndex={ctrl.currentTrackIndex}
            isPlaying={ctrl.isPlaying}
            hasActiveMedia={ctrl.hasActiveMedia}
            seekSec={ctrl.seekSec}
            onTogglePlay={ctrl.togglePlay}
            onPrevTrack={ctrl.prevTrack}
            onNextTrack={ctrl.nextTrack}
            shelfItems={ctrl.shelfItems}
            clipboardItems={ctrl.clipboardItems}
            onCopyAllShelf={() => void ctrl.copyAllShelf()}
            onPasteClipboard={ctrl.pasteClipboardItem}
            onCopyClipboard={ctrl.copyClipboardItem}
            onNavigate={ctrl.navigateView}
            onFlashPill={ctrl.flashPill}
            onCollapse={() => ctrl.setPanelOpen(false)}
            onRegisterKeyboard={ctrl.registerViewKeyboard}
          />
        );
      case 'calendar':
        return (
          <CalendarView
            events={ctrl.events}
            selectedRowIndex={ctrl.selectedRowIndex}
            nowMs={ctrl.nowMs}
            settings={ctrl.settings}
            calendarConnected={ctrl.accounts.calendarConnected}
            onConnectCalendar={ctrl.connectCalendar}
            onFlashPill={ctrl.flashPill}
            onCollapse={() => ctrl.setPanelOpen(false)}
            onRegisterKeyboard={ctrl.registerViewKeyboard}
          />
        );
      case 'files':
        return (
          <FilesView
            shelfItems={ctrl.shelfItems}
            downloads={ctrl.downloads}
            selectedRowIndex={ctrl.selectedRowIndex}
            onAddFiles={(files) => void ctrl.addFilesToShelf(files, false)}
            onPickFiles={() => void ctrl.pickFilesForShelf()}
            onRemoveItem={ctrl.removeShelfById}
            onRestoreItem={(item, idx) => void ctrl.restoreShelfSnapshot(item, idx)}
            onClearShelf={() => void ctrl.clearAllShelf()}
            onCopyAll={ctrl.copyAllShelf}
            onStartDrag={ctrl.startShelfDrag}
            onAddDownloadToShelf={ctrl.addDownloadToShelfById}
            onOpenPath={(path, name) => void ctrl.openFilePath(path, name)}
            onRevealPath={(path, name) => void ctrl.revealFilePath(path, name)}
            onCopyPath={(path, name) => void ctrl.copyFilePath(path, name)}
            onRegisterKeyboard={ctrl.registerViewKeyboard}
          />
        );
      case 'clipboard':
        return (
          <ClipboardView
            items={ctrl.clipboardItems}
            selectedRowIndex={ctrl.selectedRowIndex}
            nowMs={ctrl.nowMs}
            onTogglePin={ctrl.toggleClipboardPin}
            onCopyClip={ctrl.copyClipboardItem}
            onPasteClip={ctrl.pasteClipboardItem}
            onOpenLink={ctrl.openExternalUrl}
            onRegisterKeyboard={ctrl.registerViewKeyboard}
          />
        );
      case 'music':
        return (
          <MusicView
            tracks={ctrl.tracks}
            selectedRowIndex={ctrl.selectedRowIndex}
            currentTrackIndex={ctrl.currentTrackIndex}
            isPlaying={ctrl.isPlaying}
            hasActiveMedia={ctrl.hasActiveMedia}
            seekSec={ctrl.seekSec}
            spotifyConnected={ctrl.accounts.spotifyConnected}
            onConnectSpotify={ctrl.connectSpotify}
            onSelectTrack={ctrl.selectTrack}
            onTogglePlay={ctrl.togglePlay}
            onPrevTrack={ctrl.prevTrack}
            onNextTrack={ctrl.nextTrack}
            onStopMedia={ctrl.stopMedia}
            onSeek={ctrl.setSeekSec}
            onRegisterKeyboard={ctrl.registerViewKeyboard}
          />
        );
      case 'settings':
        return (
          <SettingsView
            settings={ctrl.settings}
            accounts={ctrl.accounts}
            soundEnabled={ctrl.soundEnabled}
            onToggleSound={() => ctrl.setSoundEnabled((s) => !s)}
            onUpdateSettings={ctrl.setSettings}
            onUpdateAccounts={ctrl.setAccounts}
            onClearClipboard={ctrl.clearClipboardHistory}
            onRegisterKeyboard={ctrl.registerViewKeyboard}
          />
        );
    }
  };

  const statusDots = {
    today: ctrl.timer.running ? ('orange' as const) : undefined,
    calendar: ctrl.activeAlert
      ? ctrl.activeAlert.kind === 'time_to_leave'
        ? ('orange' as const)
        : ('cobalt' as const)
      : undefined,
    files: ctrl.shelfItems.some((s) => !s.missing) ? ('gold' as const) : undefined,
    music: ctrl.hasActiveMedia && ctrl.isPlaying ? ('emerald' as const) : undefined,
  };

  const panelElement = ctrl.panelOpen ? (
    <div
      style={frameless ? { width: panelWidth } : undefined}
      className={frameless ? 'shrink-0' : 'beam-scroll w-full max-w-full overflow-x-auto px-1 py-1'}
    >
      <div
        ref={panelRef}
        onMouseMove={ctrl.clearKeyboardNav}
        style={{ width: panelWidth }}
        className="panel-paper-shell beam-panel-enter mx-auto flex h-[350px] min-h-[330px] max-h-[370px] min-w-[560px] max-w-[640px] shrink-0 overflow-hidden rounded-xl text-ink transition-[width] duration-150"
      >
        <BeamRail
          activeView={ctrl.activeView}
          statusDots={statusDots}
          onNavigate={ctrl.navigateView}
          onCollapse={() => ctrl.setPanelOpen(false)}
          onDropDownloadOnFiles={ctrl.addDownloadToShelfById}
        />

        <div className="flex min-w-0 flex-1 flex-col gap-2 overflow-hidden p-2.5">
          <BeamHeader
            activeView={ctrl.activeView}
            commandOpen={ctrl.commandOpen}
            onOpenCommand={ctrl.openCommandBar}
            onCloseCommand={ctrl.closeCommandBar}
            searchQuery={ctrl.searchQuery}
            onSearchChange={ctrl.setSearchQuery}
            searchInputRef={ctrl.searchInputRef}
            focusSearchTrigger={ctrl.focusSearchTrigger}
            onCollapse={() => ctrl.setPanelOpen(false)}
          />

          <div className="flex min-h-0 flex-auto flex-col overflow-hidden">
            {showCommandOverlay ? (
              <GlobalSearchResults
                searchQuery={ctrl.searchQuery}
                selectedRowIndex={ctrl.selectedRowIndex}
                events={ctrl.events}
                shelfItems={ctrl.shelfItems}
                downloads={ctrl.downloads}
                clipboardItems={ctrl.clipboardItems}
                tracks={ctrl.tracks}
                currentTrackId={ctrl.hasActiveMedia ? ctrl.currentTrack?.id : undefined}
                isPlaying={ctrl.isPlaying}
                onExecuteCommand={ctrl.executeCommandAction}
                onNavigate={ctrl.navigateView}
                onAddDownloadToShelf={ctrl.addDownloadToShelfById}
                onOpenFilePath={(path, name) => void ctrl.openFilePath(path, name)}
                onCopyFilePath={(path, name) => void ctrl.copyFilePath(path, name)}
                onPasteClipboard={ctrl.pasteClipboardItem}
                onCopyClipboard={ctrl.copyClipboardItem}
                onSelectTrack={ctrl.selectTrack}
                onFlashPill={ctrl.flashPill}
                onCollapse={() => ctrl.setPanelOpen(false)}
                onRegisterKeyboard={ctrl.registerViewKeyboard}
              />
            ) : (
              renderActiveView()
            )}
          </div>
        </div>
      </div>
    </div>
  ) : frameless ? null : (
    <p className="pb-0.5 text-center text-[12px] text-muted">
      Click the pill, press <kbd className="kbd-cap text-[11px]">Alt + Space</kbd>, or drop a file onto it
    </p>
  );

  const api = getBeamApi();

  const pillElement = (
    <div ref={pillWrapRef} className="inline-flex max-w-full">
      <BeamPill
        mode={ctrl.pillMode}
        logoVariant="b"
        panelOpen={ctrl.panelOpen}
        flashMessage={ctrl.flashMessage}
        onTogglePanel={ctrl.handleTogglePill}
        alerts={ctrl.alerts}
        nowMs={ctrl.nowMs}
        onJoinAlert={ctrl.joinAlert}
        onSnoozeAlert={ctrl.snoozeAlert}
        onDismissAlert={ctrl.dismissAlert}
        track={ctrl.currentTrack}
        isPlaying={ctrl.isPlaying}
        seekSec={ctrl.seekSec}
        onTogglePlay={ctrl.togglePlay}
        onNextTrack={ctrl.nextTrack}
        timer={ctrl.timer}
        onToggleTimer={ctrl.toggleTimer}
        shelfItems={ctrl.shelfItems}
        onDropFilesOnPill={ctrl.handleDropFilesOnPill}
        onDropDownloadOnPill={ctrl.addDownloadToShelfById}
        nextEventSummary={ctrl.nextEventSummary}
        quietMode={ctrl.quietMode || ctrl.autoFaded}
        anchor={anchor}
        onOpenBeam={() => {
          ctrl.navigateView('today');
          ctrl.setPanelOpen(true);
        }}
        onStart25mTimer={() => ctrl.startTimer(25)}
        onTestAlertQueue={() => ctrl.triggerTestAlerts('time_to_leave')}
        onToggleQuietMode={ctrl.handleToggleQuietMode}
        onDragSnap={
          isSandbox
            ? (nextAnchor) => {
                ctrl.setSettings((prev) => ({ ...prev, restAnchor: nextAnchor }));
                ctrl.flashPill(`Docked ${nextAnchor}`);
              }
            : undefined
        }
        onDragPreviewAnchor={isSandbox ? ctrl.setDragPreviewAnchor : undefined}
        dragBoundsRef={isSandbox ? stageRef : undefined}
        onNativeDragStart={api ? (sx, sy) => api.startDrag(sx, sy) : undefined}
        onNativeDragMove={api ? (sx, sy, shift) => api.moveDrag(sx, sy, shift) : undefined}
        onNativeDragEnd={api ? (sx, sy, shift) => api.endDrag(sx, sy, shift) : undefined}
        onNativeContextMenu={api ? () => api.showContextMenu() : undefined}
      />
    </div>
  );

  const sandboxStateStrip = isSandbox ? (
    <div
      data-demo-strip="true"
      className="mx-auto mb-2.5 flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border border-hairline bg-surface px-3 py-1.5"
    >
      <div className="flex flex-wrap items-center gap-1">
        <span className="mr-1 text-[10.5px] font-semibold uppercase tracking-wider text-muted">
          Pill
        </span>
        {(
          [
            ['idle', 'Idle'],
            ['now_playing', 'Music'],
            ['timer', 'Timer'],
            ['alert_meeting', 'Meeting Alert'],
            ['alert_leave', 'Leave Alert'],
            ['shelf_badge', 'Shelf'],
            ['quiet', 'Quiet'],
          ] as const
        ).map(([presetId, label]) => {
          const isActive =
            !ctrl.panelOpen &&
            ((presetId === 'idle' && ctrl.pillMode === 'idle') ||
              (presetId === 'now_playing' && ctrl.pillMode === 'now_playing') ||
              (presetId === 'timer' && ctrl.pillMode === 'timer') ||
              (presetId === 'shelf_badge' && ctrl.pillMode === 'shelf_badge') ||
              (presetId === 'quiet' && ctrl.pillMode === 'quiet') ||
              (presetId === 'alert_meeting' &&
                ctrl.pillMode === 'alert' &&
                ctrl.activeAlert?.kind === 'meeting_now') ||
              (presetId === 'alert_leave' &&
                ctrl.pillMode === 'alert' &&
                ctrl.activeAlert?.kind === 'time_to_leave'));
          return (
            <Button
              key={presetId}
              variant={isActive ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => ctrl.previewPillPreset(presetId)}
              className="!h-6 !px-2 !text-[11px]"
            >
              {label}
            </Button>
          );
        })}
      </div>

      <div className="flex items-center gap-1.5">
        <Button
          variant="secondary"
          size="sm"
          onClick={ctrl.addSampleFileToShelf}
          className="!h-6 !px-2 !text-[11px]"
        >
          + Sample File
        </Button>
        <Button
          variant={ctrl.panelOpen ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => ctrl.setPanelOpen((open) => !open)}
          className="!h-6 !px-2.5 !text-[11px]"
        >
          {ctrl.panelOpen ? 'Collapse' : 'Open Panel'}
        </Button>
      </div>
    </div>
  ) : null;

  if (frameless) {
    return (
      <div
        ref={shellRef}
        onMouseMove={() => {
          if (ctrl.autoFaded) ctrl.setAutoFaded(false);
        }}
        className={`flex w-full flex-col gap-2 ${
          isRightAnchor ? 'items-end' : 'items-center'
        }`}
      >
        {isTopAnchor ? (
          <>
            {pillElement}
            {panelElement}
          </>
        ) : (
          <>
            {panelElement}
            {pillElement}
          </>
        )}
      </div>
    );
  }

  return (
    <div className={isSandbox ? 'w-full' : ''}>
      {sandboxStateStrip}
      <div
        ref={stageRef}
        onMouseMove={() => {
          if (ctrl.autoFaded) ctrl.setAutoFaded(false);
        }}
        className={`relative flex w-full flex-col transition-all duration-200 ${stageAlignmentClass} ${
          isSandbox
            ? 'h-[calc(100vh-11.5rem)] min-h-[460px] px-4 pb-6 pt-4 sm:px-6'
            : ctrl.panelOpen
              ? 'mx-auto min-h-[460px] max-w-4xl px-4 pb-6 pt-6 sm:px-8'
              : 'mx-auto min-h-[140px] max-w-2xl px-4 pb-6 pt-7 sm:px-8'
        }`}
      >
        {isSandbox && ctrl.dragPreviewAnchor && (
          <>
            <div
              className={`pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 rounded-lg border border-dashed px-3 py-1 text-[11px] font-medium transition-colors ${
                ctrl.dragPreviewAnchor === 'top-center'
                  ? 'border-cobalt bg-surface text-cobalt'
                  : 'border-hairline bg-paper/80 text-muted'
              }`}
            >
              top-center
            </div>
            <div
              className={`pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-lg border border-dashed px-3 py-1 text-[11px] font-medium transition-colors ${
                ctrl.dragPreviewAnchor === 'bottom-center'
                  ? 'border-cobalt bg-surface text-cobalt'
                  : 'border-hairline bg-paper/80 text-muted'
              }`}
            >
              bottom-center
            </div>
            <div
              className={`pointer-events-none absolute bottom-4 right-4 rounded-lg border border-dashed px-3 py-1 text-[11px] font-medium transition-colors ${
                ctrl.dragPreviewAnchor === 'bottom-right'
                  ? 'border-cobalt bg-surface text-cobalt'
                  : 'border-hairline bg-paper/80 text-muted'
              }`}
            >
              bottom-right
            </div>
          </>
        )}

        <div
          ref={shellRef}
          className={`flex w-full flex-col gap-2 ${
            isRightAnchor ? 'items-end' : 'items-center'
          }`}
        >
          {isTopAnchor ? (
            <>
              {pillElement}
              {panelElement}
            </>
          ) : (
            <>
              {panelElement}
              {pillElement}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
