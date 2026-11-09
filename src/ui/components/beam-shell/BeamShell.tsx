'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { SHELL_FILES_PANEL_WIDTH, SHELL_PANEL_WIDTH } from '../../../shared/ipc';
import { BeamHeader } from './BeamHeader';
import { BeamPill } from './BeamPill';
import { BeamRail } from './BeamRail';
import { GlobalSearchResults } from './GlobalSearchResults';
import type { BeamHostAdapter } from './host-adapter';
import type { BeamView, PillAnchor } from './types';
import { useBeamShellController } from './useBeamShellController';
import {
  CalendarView,
  ClipboardView,
  FilesView,
  MusicView,
  SettingsView,
  TodayView,
} from './views';

export type BeamShellController = ReturnType<typeof useBeamShellController>;

export interface BeamShellProps {
  host: BeamHostAdapter;
  initialOpen?: boolean;
  initialView?: BeamView;
  externalView?: BeamView | null;
  externalTrigger?: number;
  bindGlobalHotkeys?: boolean;
  collapseOnOutsideClick?: boolean;
  showCollapsedHint?: boolean;
  bare?: boolean;
  onDragPreviewAnchor?: (anchor: PillAnchor | null) => void;
  dragBoundsRef?: React.RefObject<HTMLDivElement | null>;
  renderTopBar?: (ctrl: BeamShellController) => React.ReactNode;
  stageClassName?: string;
  stageOverlay?: (ctrl: BeamShellController) => React.ReactNode;
}

const ANCHOR_LABELS: Record<PillAnchor, string> = {
  'top-center': 'Top',
  'bottom-center': 'Bottom',
  'bottom-right': 'Right',
};

/**
 * Single shared Hardware Paper UI shell powering both Electron (`frameless`)
 * and the marketing website (`hero` / `/app` sandbox) via `BeamHostAdapter`.
 */
export function BeamShell({
  host,
  initialOpen = false,
  initialView = 'today',
  externalView = null,
  externalTrigger = 0,
  bindGlobalHotkeys,
  collapseOnOutsideClick,
  showCollapsedHint = false,
  bare = false,
  onDragPreviewAnchor,
  dragBoundsRef,
  renderTopBar,
  stageClassName,
  stageOverlay,
}: BeamShellProps) {
  const shellRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const pillWrapRef = useRef<HTMLDivElement>(null);

  const ctrl = useBeamShellController({
    host,
    shellRef,
    initialOpen,
    initialView,
    externalView,
    externalTrigger,
    bindGlobalHotkeys,
    collapseOnOutsideClick,
  });

  const frameless = host.capabilities.frameless;
  const [showMonitoringDisclosure, setShowMonitoringDisclosure] = useState(false);

  useEffect(() => {
    if (!frameless || host.capabilities.simulatedActions) return;
    let active = true;
    void host.settings.get().then((settings) => {
      if (active && !settings.monitoringDisclosureDismissed) setShowMonitoringDisclosure(true);
    }).catch(() => { if (active) setShowMonitoringDisclosure(false); });
    return () => { active = false; };
  }, [host, frameless]);

  useEffect(() => {
    if (!frameless) return;
    document.body.classList.toggle('is-open', ctrl.panelOpen);
  }, [frameless, ctrl.panelOpen]);

  const showCommandOverlay = ctrl.commandOpen || ctrl.searchQuery.trim().length > 0;
  const panelWidth = ctrl.activeView === 'files' ? SHELL_FILES_PANEL_WIDTH : SHELL_PANEL_WIDTH;

  useEffect(() => {
    if (!frameless) return;

    const sync = () => {
      const pillEl = pillWrapRef.current;
      const panelEl = panelRef.current;
      const measuredPillWidth = pillEl
        ? Math.ceil(Math.max(pillEl.offsetWidth, pillEl.scrollWidth))
        : 92;
      const measuredPillHeight = pillEl ? Math.ceil(pillEl.offsetHeight) : 34;
      const measuredPanelHeight = panelEl ? Math.round(panelEl.offsetHeight) : 346;

      host.shell.syncBounds({
        open: ctrl.panelOpen,
        tab: ctrl.activeView,
        width: panelWidth,
        height: measuredPanelHeight,
        pillWidth: measuredPillWidth,
        pillHeight: measuredPillHeight,
      });
    };

    sync();
    const observer = new ResizeObserver(() => sync());
    if (pillWrapRef.current) observer.observe(pillWrapRef.current);
    if (panelRef.current) observer.observe(panelRef.current);
    return () => observer.disconnect();
  }, [
    host,
    frameless,
    panelWidth,
    ctrl.panelOpen,
    ctrl.activeView,
    ctrl.commandOpen,
    ctrl.searchQuery,
    ctrl.pillMode,
    ctrl.flashMessage,
  ]);

  const anchor = ctrl.settings.restAnchor;
  const isTopAnchor = anchor === 'top-center';
  const isRightAnchor = anchor === 'bottom-right';
  const expandDown = frameless ? (ctrl.shellLayout.expandDown ?? isTopAnchor) : isTopAnchor;
  const pillOffsetX =
    frameless && ctrl.panelOpen && typeof ctrl.shellLayout.pillOffsetX === 'number'
      ? ctrl.shellLayout.pillOffsetX
      : null;

  const renderActiveView = () => {
    switch (ctrl.activeView) {
      case 'today':
        return (
          <TodayView
            events={ctrl.calendar.events}
            travelMinutesByEventId={ctrl.calendar.travelMinutesByEventId}
            selectedRowIndex={ctrl.selectedRowIndex}
            nowMs={ctrl.nowMs}
            settings={ctrl.settings}
            calendarConnected={ctrl.calendarConnected}
            calendarError={ctrl.calendar.error}
            activeAlert={ctrl.activeAlert}
            onJoinAlert={(a) => void ctrl.joinAlert(a)}
            onSnoozeAlert={() => void ctrl.snoozeAlert()}
            onDismissAlert={() => void ctrl.dismissAlert()}
            timer={ctrl.timer}
            onStartTimer={(m, lbl) => void ctrl.startTimer(m, lbl)}
            onToggleTimer={() => void ctrl.toggleTimer()}
            onResetTimer={() => void ctrl.resetTimer()}
            media={ctrl.media}
            onTogglePlay={ctrl.togglePlay}
            onPrevTrack={ctrl.prevTrack}
            onNextTrack={ctrl.nextTrack}
            shelfItems={ctrl.shelfItems}
            clipboardItems={ctrl.clipboardItems}
            onCopyAllShelf={() => void ctrl.copyAllShelf()}
            onPasteClipboard={(item) => void ctrl.pasteClipboardItem(item)}
            onCopyClipboard={(item) => void ctrl.copyClipboardItem(item)}
            onOpenExternal={(url, label) => void ctrl.openExternalUrl(url, label)}
            onNavigate={ctrl.navigateView}
            onCollapse={() => ctrl.setPanelOpen(false)}
            onRegisterKeyboard={ctrl.registerViewKeyboard}
          />
        );
      case 'calendar':
        return (
          <CalendarView
            events={ctrl.calendar.events}
            accounts={ctrl.calendar.accounts}
            travelMinutesByEventId={ctrl.calendar.travelMinutesByEventId}
            syncing={ctrl.calendar.syncing}
            error={ctrl.calendar.error}
            selectedRowIndex={ctrl.selectedRowIndex}
            nowMs={ctrl.nowMs}
            settings={ctrl.settings}
            calendarConnected={ctrl.calendarConnected}
            onConnectCalendar={(tag = 'work') => void ctrl.connectCalendarAccount(tag)}
            onSyncCalendar={() => void ctrl.syncCalendarNow()}
            onOpenExternal={(url, label) => void ctrl.openExternalUrl(url, label)}
            onCopyText={(text, label) => void ctrl.copyText(text, label)}
            onFlashPill={ctrl.flashPill}
            onCollapse={() => ctrl.setPanelOpen(false)}
            onRegisterKeyboard={ctrl.registerViewKeyboard}
          />
        );
      case 'files':
        return (
          <FilesView
            onClearKeyboardNav={ctrl.clearKeyboardNav}
            shelfItems={ctrl.shelfItems}
            downloads={ctrl.downloads}
            selectedRowIndex={ctrl.selectedRowIndex}
            supportsFilePicker={host.capabilities.supportsFilePicker}
            simulatedActions={Boolean(host.capabilities.simulatedActions)}
            hasNativeDrag={host.capabilities.hasNativeDrag}
            onAddFiles={(files) => void ctrl.addFilesToShelf(files, false)}
            onPickFiles={() => void ctrl.pickFilesForShelf()}
            onRemoveItem={ctrl.removeShelfById}
            onRestoreItem={(item, idx) => void ctrl.restoreShelfSnapshot(item, idx)}
            onClearShelf={() => void ctrl.clearAllShelf()}
            onCopyAll={ctrl.copyAllShelf}
            onStartDrag={ctrl.startShelfDrag}
            onAddDownloadToShelf={(id) => void ctrl.addDownloadToShelfById(id)}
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
            pendingCleanupCount={ctrl.pendingClipboardCount}
            selectedRowIndex={ctrl.selectedRowIndex}
            nowMs={ctrl.nowMs}
            onTogglePin={(id) => void ctrl.toggleClipboardPin(id)}
            onCopyClip={(item) => void ctrl.copyClipboardItem(item)}
            onPasteClip={(item) => void ctrl.pasteClipboardItem(item)}
            onOpenLink={(url, label) => void ctrl.openExternalUrl(url, label)}
            onRegisterKeyboard={ctrl.registerViewKeyboard}
          />
        );
      case 'music':
        return (
          <MusicView
            media={ctrl.media}
            simulatedActions={Boolean(host.capabilities.simulatedActions)}
            selectedRowIndex={ctrl.selectedRowIndex}
            onConnectSpotify={() => void ctrl.connectSpotify()}
            onSelectTrack={ctrl.selectTrack}
            onTogglePlay={ctrl.togglePlay}
            onPrevTrack={ctrl.prevTrack}
            onNextTrack={ctrl.nextTrack}
            onStopMedia={ctrl.stopMedia}
            onSeek={ctrl.seek}
            onSwitchSession={ctrl.switchSession}
            onRegisterKeyboard={ctrl.registerViewKeyboard}
          />
        );
      case 'settings':
        return (
          <SettingsView
            settings={ctrl.settings}
            calendarAccounts={ctrl.calendar.accounts}
            spotifyConnected={ctrl.media.spotifyConnected}
            simulatedActions={Boolean(host.capabilities.simulatedActions)}
            launchAtStartup={ctrl.launchAtStartup}
            updateState={ctrl.updateState}
            supportsHotkeyRebind={host.capabilities.supportsHotkeyRebind}
            supportsStartupToggle={host.capabilities.supportsStartupToggle}
            supportsResetPosition={host.capabilities.supportsResetPosition}
            supportsUpdates={host.capabilities.supportsUpdates}
            supportsOAuthClientConfig={host.capabilities.supportsOAuthClientConfig}
            onUpdateSettings={ctrl.setSettings}
            onRebindHotkey={ctrl.rebindHotkey}
            onToggleStartup={() => void ctrl.toggleStartup()}
            onResetPosition={() => void ctrl.resetPosition()}
            onCheckForUpdates={() => void ctrl.checkForUpdates()}
            onInstallUpdate={() => void ctrl.installUpdate()}
            onConnectCalendar={(tag) => void ctrl.connectCalendarAccount(tag)}
            onDisconnectCalendar={(id) => void ctrl.disconnectCalendarAccount(id)}
            onSetCalendarTag={(id, tag) => void ctrl.setCalendarAccountTag(id, tag)}
            onConnectSpotify={() => void ctrl.connectSpotify()}
            onDisconnectSpotify={() => void ctrl.disconnectSpotify()}
            onClearClipboard={() => void ctrl.clearClipboardHistory()}
            clipboardItems={ctrl.clipboardItems}
            onClearAllClipboard={(expected) => void ctrl.clearAllClipboard(expected)}
            onRegisterKeyboard={ctrl.registerViewKeyboard}
          />
        );
    }
  };

  const panelElement = ctrl.panelOpen ? (
    <div
      style={frameless || bare ? { width: panelWidth } : undefined}
      className={
        frameless || bare
          ? 'mx-auto shrink-0'
          : 'beam-scroll w-full max-w-full overflow-x-auto px-3 py-4'
      }
    >
      <div
        ref={panelRef}
        onMouseMove={ctrl.clearKeyboardNav}
        style={{ width: panelWidth }}
        className={`panel panel-paper-shell beam-panel-enter mx-auto flex h-[346px] min-h-[310px] max-h-[366px] min-w-[480px] max-w-[660px] shrink-0 flex-row overflow-hidden rounded-[18px] text-ink ${
          frameless ? '' : 'transition-[width] duration-150'
        }`}
      >
        <BeamRail
          activeView={ctrl.activeView}
          onNavigate={ctrl.navigateView}
          onCollapse={() => ctrl.setPanelOpen(false)}
          onSearch={ctrl.openCommandBar}
          onDropDownloadOnFiles={(id) => void ctrl.addDownloadToShelfById(id)}
          panelId={panelId}
        />

        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2 overflow-hidden px-5 pb-3 pt-2">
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

          {showMonitoringDisclosure && (
            <div role="note" className="flex shrink-0 items-center gap-2 rounded-lg bg-slate-100 px-2 py-1 text-xs text-ink">
              <span>Beam automatically monitors your clipboard and Downloads.</span>
              <button type="button" className="ml-auto underline" onClick={() => {
                setShowMonitoringDisclosure(false);
                void host.settings.update({ monitoringDisclosureDismissed: true }).catch(() => {
                  setShowMonitoringDisclosure(true);
                });
              }}>Dismiss</button>
            </div>
          )}

          {ctrl.pasteRecovery && (
            <div role="status" className="flex shrink-0 items-center gap-2 rounded-lg bg-slate-100 px-2 py-1 text-xs text-ink">
              <span>{ctrl.pasteRecovery}</span>
              <button type="button" className="ml-auto underline" onClick={ctrl.dismissPasteRecovery}>Dismiss</button>
            </div>
          )}

          <div
            id={panelId}
            role="tabpanel"
            aria-labelledby={`${panelId}-tab-${ctrl.activeView}`}
            className="flex min-h-0 flex-auto flex-col overflow-hidden"
          >
            {showCommandOverlay ? (
              <GlobalSearchResults
                searchQuery={ctrl.searchQuery}
                selectedRowIndex={ctrl.selectedRowIndex}
                events={ctrl.calendar.events}
                shelfItems={ctrl.shelfItems}
                downloads={ctrl.downloads}
                clipboardItems={ctrl.clipboardItems}
                tracks={ctrl.media.tracks}
                currentTrackId={ctrl.media.hasActiveMedia ? ctrl.media.currentTrack?.id : undefined}
                isPlaying={ctrl.media.isPlaying}
                onExecuteCommand={ctrl.executeCommandAction}
                onNavigate={(view) => ctrl.navigateView(view, false)}
                onAddDownloadToShelf={(id) => void ctrl.addDownloadToShelfById(id)}
                onOpenFilePath={(path, name) => void ctrl.openFilePath(path, name)}
                onCopyFilePath={(path, name) => void ctrl.copyFilePath(path, name)}
                onPasteClipboard={(item) => void ctrl.pasteClipboardItem(item)}
                onCopyClipboard={(item) => void ctrl.copyClipboardItem(item)}
                onSelectTrack={ctrl.selectTrack}
                onOpenExternal={(url, label) => void ctrl.openExternalUrl(url, label)}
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
  ) : showCollapsedHint && !frameless ? (
    <p className="pb-0.5 text-center text-[12px] text-muted">
      Click the pill, press <kbd className="kbd-cap text-[11px]">Alt+Space</kbd>, or drop a file
    </p>
  ) : null;

  const pillElement = (
    <div
      ref={pillWrapRef}
      style={pillOffsetX !== null ? { marginLeft: pillOffsetX } : undefined}
      className={frameless ? 'inline-flex w-max shrink-0' : 'inline-flex max-w-full'}
    >
      <BeamPill
        mode={ctrl.pillMode}
        panelOpen={ctrl.panelOpen}
        flashMessage={ctrl.flashMessage}
        onTogglePanel={ctrl.handleTogglePill}
        alerts={ctrl.alerts}
        nowMs={ctrl.nowMs}
        onJoinAlert={(a) => void ctrl.joinAlert(a)}
        onSnoozeAlert={() => void ctrl.snoozeAlert()}
        onDismissAlert={() => void ctrl.dismissAlert()}
        track={ctrl.media.currentTrack}
        isPlaying={ctrl.media.isPlaying}
        seekSec={ctrl.media.seekSec}
        onTogglePlay={ctrl.togglePlay}
        onNextTrack={ctrl.nextTrack}
        timer={ctrl.timer}
        onToggleTimer={() => void ctrl.toggleTimer()}
        shelfItems={ctrl.shelfItems}
        onDropFilesOnPill={ctrl.handleDropFilesOnPill}
        onDropDownloadOnPill={(id) => void ctrl.addDownloadToShelfById(id)}
        nextEventSummary={ctrl.nextEventSummary}
        quietMode={ctrl.settings.quietMode || ctrl.autoFaded}
        anchor={anchor}
        onOpenBeam={ctrl.openRememberedView}
        onStart25mTimer={() => void ctrl.startTimer(25)}
        onToggleQuietMode={ctrl.handleToggleQuietMode}
        onDragSnap={
          !frameless
            ? (nextAnchor) => {
                ctrl.setSettings((prev) => ({ ...prev, restAnchor: nextAnchor }));
                ctrl.flashPill(`Docked ${ANCHOR_LABELS[nextAnchor]}`);
              }
            : undefined
        }
        onDragPreviewAnchor={!frameless ? onDragPreviewAnchor : undefined}
        dragBoundsRef={!frameless ? dragBoundsRef : undefined}
        onNativeDragStart={host.shell.startDrag}
        onNativeDragMove={host.shell.moveDrag}
        onNativeDragEnd={host.shell.endDrag}
        onNativeContextMenu={host.shell.showContextMenu}
      />
    </div>
  );

  if (frameless || bare) {
    return (
      <div
        ref={shellRef}
        onMouseMove={() => {
          if (ctrl.autoFaded) ctrl.setAutoFaded(false);
        }}
        className={`flex w-full flex-col gap-2 ${
          pillOffsetX !== null
            ? 'items-start'
            : !ctrl.panelOpen
              ? 'items-center'
              : isRightAnchor
                ? 'items-end'
                : 'items-center'
        }`}
      >
        {expandDown ? (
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

  const stageAlignmentClass = isTopAnchor
    ? 'justify-start items-center'
    : isRightAnchor
      ? 'justify-end items-end'
      : 'justify-end items-center';

  return (
    <div className="w-full">
      {renderTopBar?.(ctrl)}
      <div
        onMouseMove={() => {
          if (ctrl.autoFaded) ctrl.setAutoFaded(false);
        }}
        className={`relative flex w-full flex-col transition-all duration-200 ${stageAlignmentClass} ${
          stageClassName ??
          (ctrl.panelOpen
            ? 'mx-auto min-h-[460px] max-w-4xl px-4 pb-6 pt-6 sm:px-8'
            : 'mx-auto min-h-[140px] max-w-2xl px-4 pb-6 pt-7 sm:px-8')
        }`}
      >
        {stageOverlay?.(ctrl)}
        <div
          ref={shellRef}
          className={`flex w-full flex-col gap-2 ${isRightAnchor ? 'items-end' : 'items-center'}`}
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
