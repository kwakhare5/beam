'use client';

import React, { useRef } from 'react';
import { BeamPill } from './BeamPill';
import { BeamRail } from './BeamRail';
import { useBeamController } from './useBeamController';
import {
  CalendarView,
  ClipboardView,
  FilesView,
  HomeView,
  MusicView,
  SettingsView,
} from './views';

export interface BeamShellProps {
  /** Compact inline stage for the Home hero vs full-height viewport sandbox for /app */
  layout?: 'hero' | 'sandbox';
}

/**
 * Single deep self-contained Beam UI module shared identically between the Hero and /app.
 * Collapses to the resting pill; expands into a fixed 620px × 360px Hardware Paper panel
 * composed from modular rail and flat view modules.
 */
export function BeamShell({ layout = 'hero' }: BeamShellProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);

  const ctrl = useBeamController({ layout, shellRef });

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
      case 'home':
        return (
          <HomeView
            events={ctrl.events}
            selectedRowIndex={ctrl.selectedRowIndex}
            nowMs={ctrl.nowMs}
            settings={ctrl.settings}
            activeAlert={ctrl.activeAlert}
            onJoinAlert={ctrl.joinAlert}
            onSnoozeAlert={ctrl.snoozeAlert}
            onDismissAlert={ctrl.dismissAlert}
            timer={ctrl.timer}
            onToggleTimer={ctrl.toggleTimer}
            onResetTimer={ctrl.resetTimer}
            onStart25mTimer={() => ctrl.startTimer(25)}
            tracks={ctrl.tracks}
            currentTrackIndex={ctrl.currentTrackIndex}
            isPlaying={ctrl.isPlaying}
            hasActiveMedia={ctrl.hasActiveMedia}
            seekSec={ctrl.seekSec}
            onTogglePlay={ctrl.togglePlay}
            onPrevTrack={ctrl.prevTrack}
            onNextTrack={ctrl.nextTrack}
            onStopMedia={ctrl.stopMedia}
            shelfItems={ctrl.shelfItems}
            clipboardItems={ctrl.clipboardItems}
            onAddSampleFile={ctrl.addSampleFileToShelf}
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
            onUpdateShelf={ctrl.setShelfItems}
            onFlashPill={ctrl.flashPill}
            onRegisterKeyboard={ctrl.registerViewKeyboard}
          />
        );
      case 'clipboard':
        return (
          <ClipboardView
            items={ctrl.clipboardItems}
            selectedRowIndex={ctrl.selectedRowIndex}
            nowMs={ctrl.nowMs}
            onUpdateClipboard={ctrl.setClipboardItems}
            onFlashPill={ctrl.flashPill}
            onCollapse={() => ctrl.setPanelOpen(false)}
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
            soundEnabled={ctrl.soundEnabled}
            onToggleSound={() => ctrl.setSoundEnabled((s) => !s)}
            onUpdateSettings={ctrl.setSettings}
            onRegisterKeyboard={ctrl.registerViewKeyboard}
          />
        );
    }
  };

  const statusDots = {
    home: ctrl.timer.running ? '#FB7C01' : undefined,
    calendar: ctrl.activeAlert ? '#286EF9' : undefined,
    files: ctrl.shelfItems.some((s) => !s.missing) ? '#E5A915' : undefined,
    music: ctrl.hasActiveMedia && ctrl.isPlaying ? '#10A760' : undefined,
  };

  const panelElement = ctrl.panelOpen ? (
    <div className="beam-scroll w-full max-w-full overflow-x-auto px-1 py-1">
      <div
        onMouseMove={ctrl.clearKeyboardNav}
        className="panel-paper-shell beam-panel-enter mx-auto flex h-[360px] w-[620px] shrink-0 overflow-hidden rounded-xl text-ink"
      >
        <BeamRail
          activeView={ctrl.activeView}
          statusDots={statusDots}
          onNavigate={ctrl.navigateView}
          onCollapse={() => ctrl.setPanelOpen(false)}
          onDropDownloadOnFiles={ctrl.addDownloadToShelfById}
        />

        <div className="flex min-w-0 flex-1 flex-col overflow-hidden p-3">
          {renderActiveView()}
        </div>
      </div>
    </div>
  ) : (
    <p className="pb-0.5 text-center text-[12px] text-muted">
      Click the pill, press <kbd className="kbd-cap text-[11px]">Alt + Space</kbd>, or drop a file onto it
    </p>
  );

  const pillElement = (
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
      shelfItems={ctrl.shelfItems}
      onDropFilesOnPill={ctrl.handleDropFilesOnPill}
      onDropDownloadOnPill={ctrl.addDownloadToShelfById}
      nextEventSummary={ctrl.nextEventSummary}
      quietMode={ctrl.quietMode || ctrl.autoFaded}
      anchor={anchor}
      onOpenBeam={() => {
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
    />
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
        ).map(([presetId, label]) => (
          <button
            key={presetId}
            type="button"
            onClick={() => ctrl.previewPillPreset(presetId)}
            className={`inline-flex h-6 items-center rounded-md px-2 text-[11px] font-semibold transition-colors ${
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
                  ctrl.activeAlert?.kind === 'time_to_leave'))
                ? 'btn-graphite text-white'
                : 'btn-hairline text-muted hover:text-ink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={ctrl.addSampleFileToShelf}
          className="btn-hairline inline-flex h-6 items-center rounded-md px-2 text-[11px] font-semibold text-muted hover:text-ink"
        >
          + Sample File
        </button>
        <button
          type="button"
          onClick={() => {
            if (ctrl.panelOpen) {
              ctrl.setPanelOpen(false);
            } else {
              ctrl.setPanelOpen(true);
            }
          }}
          className="btn-chip inline-flex h-6 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
        >
          {ctrl.panelOpen ? 'Collapse' : 'Open Panel'}
        </button>
      </div>
    </div>
  ) : null;

  return (
    <div className={isSandbox ? 'w-full' : ''}>
      {sandboxStateStrip}
      <div
        ref={stageRef}
        onMouseMove={() => {
          if (ctrl.autoFaded) ctrl.setAutoFaded(false);
        }}
        className={`dot-grid-bg relative flex w-full flex-col transition-all duration-200 ${stageAlignmentClass} ${
          isSandbox
            ? 'min-h-[460px] h-[calc(100vh-11.5rem)] rounded-2xl border border-hairline px-4 pb-6 pt-5 sm:px-6'
            : ctrl.panelOpen
              ? 'mx-auto min-h-[460px] max-w-4xl rounded-2xl border border-hairline px-4 pb-6 pt-6 sm:px-8'
              : 'mx-auto min-h-[140px] max-w-2xl rounded-2xl border border-hairline px-4 pb-6 pt-7 sm:px-8'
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
