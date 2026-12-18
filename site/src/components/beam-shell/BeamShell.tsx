'use client';

import React, { useRef } from 'react';
import { BeamPill } from './BeamPill';
import { BeamRail } from './BeamRail';
import { BeamSearchBar } from './BeamSearchBar';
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
 * composed from modular rail, search bar, and view modules.
 */
export function BeamShell({ layout = 'hero' }: BeamShellProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const ctrl = useBeamController({ layout, shellRef, inputRef });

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
            filterQuery={ctrl.filterQuery}
            selectedRowIndex={ctrl.selectedRowIndex}
            nowMs={ctrl.nowMs}
            settings={ctrl.settings}
            timer={ctrl.timer}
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
            filterQuery={ctrl.filterQuery}
            selectedRowIndex={ctrl.selectedRowIndex}
            nowMs={ctrl.nowMs}
            settings={ctrl.settings}
            onClearSearch={() => ctrl.setBarInput('')}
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
            filterQuery={ctrl.filterQuery}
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
            filterQuery={ctrl.filterQuery}
            selectedRowIndex={ctrl.selectedRowIndex}
            nowMs={ctrl.nowMs}
            onClearSearch={() => ctrl.setBarInput('')}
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
            filterQuery={ctrl.filterQuery}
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
            onClearSearch={() => ctrl.setBarInput('')}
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

  const panelElement = ctrl.panelOpen ? (
    <div className="beam-scroll w-full max-w-full overflow-x-auto pb-0.5">
      <div className="panel-paper-shell mx-auto flex h-[360px] w-[620px] shrink-0 overflow-hidden rounded-xl text-ink">
        <BeamRail
          activeView={ctrl.activeView}
          onNavigate={ctrl.navigateView}
          onCollapse={() => ctrl.setPanelOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <BeamSearchBar
            inputRef={inputRef}
            value={ctrl.barInput}
            isCommandInput={ctrl.isCommandInput}
            matchedCommand={ctrl.matchedCommand}
            onChange={ctrl.setBarInput}
            onClear={() => ctrl.setBarInput('')}
            onRunCommand={ctrl.executeQuickCommand}
            onSubmitSearch={ctrl.executeSelectedRow}
          />

          <div className="min-h-0 flex-1 overflow-hidden p-3">{renderActiveView()}</div>
        </div>
      </div>
    </div>
  ) : (
    <p className="pb-1 text-center text-[12px] text-muted">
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
      nextEventSummary={ctrl.nextEventSummary}
      quietMode={ctrl.quietMode || ctrl.autoFaded}
      anchor={anchor}
      onOpenBeam={() => {
        ctrl.setPanelOpen(true);
        window.setTimeout(() => inputRef.current?.focus(), 30);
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

  return (
    <div
      ref={stageRef}
      onMouseMove={() => {
        if (ctrl.autoFaded) ctrl.setAutoFaded(false);
      }}
      className={`dot-grid-bg relative flex w-full flex-col transition-all duration-200 ${stageAlignmentClass} ${
        isSandbox
          ? 'min-h-[calc(100vh-7.5rem)] rounded-2xl border border-hairline/70 px-4 pb-8 pt-6 sm:px-6'
          : ctrl.panelOpen
            ? 'mx-auto min-h-[480px] max-w-4xl rounded-2xl border border-hairline px-4 pb-8 pt-8 sm:px-8'
            : 'mx-auto min-h-[150px] max-w-2xl rounded-2xl border border-hairline px-4 pb-7 pt-8 sm:px-8'
      }`}
    >
      {isSandbox && ctrl.dragPreviewAnchor && (
        <>
          <div
            className={`pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 rounded-lg border border-dashed px-3 py-1 text-[11px] font-medium transition-colors ${
              ctrl.dragPreviewAnchor === 'top-center'
                ? 'border-ink bg-surface text-ink'
                : 'border-hairline bg-paper/80 text-muted'
            }`}
          >
            top-center
          </div>
          <div
            className={`pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-lg border border-dashed px-3 py-1 text-[11px] font-medium transition-colors ${
              ctrl.dragPreviewAnchor === 'bottom-center'
                ? 'border-ink bg-surface text-ink'
                : 'border-hairline bg-paper/80 text-muted'
            }`}
          >
            bottom-center
          </div>
          <div
            className={`pointer-events-none absolute bottom-4 right-4 rounded-lg border border-dashed px-3 py-1 text-[11px] font-medium transition-colors ${
              ctrl.dragPreviewAnchor === 'bottom-right'
                ? 'border-ink bg-surface text-ink'
                : 'border-hairline bg-paper/80 text-muted'
            }`}
          >
            bottom-right
          </div>
        </>
      )}

      <div
        ref={shellRef}
        className={`flex w-full flex-col gap-3 ${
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
  );
}
