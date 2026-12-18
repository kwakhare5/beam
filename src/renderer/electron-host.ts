import type { BeamHostAdapter } from '@ui/components/beam-shell/host-adapter';
import { getBeamApi } from './lib/beam-api';

export function createElectronHostAdapter(): BeamHostAdapter {
  const api = getBeamApi();
  if (!api) {
    throw new Error('window.beam preload bridge is unavailable');
  }
  let cachedDownloads: import('../core/types.ts').DownloadItem[] = [];

  return {
    capabilities: {
      frameless: true,
      bindGlobalHotkeys: true,
      collapseOnOutsideClick: false,
      hasNativeDrag: true,
      hasNativeContextMenu: true,
      supportsFilePicker: true,
      supportsHotkeyRebind: true,
      supportsStartupToggle: true,
      supportsUpdates: true,
      supportsResetPosition: true,
      supportsOAuthClientConfig: true,
    },

    shell: {
      getState: () => api.getShellState(),
      open: (tab, focusSearch = false) => api.openShell(tab, focusSearch),
      collapse: () => api.collapseShell(),
      syncBounds: (bounds) => api.syncShellBounds(bounds),
      startDrag: (sx, sy) => api.startDrag(sx, sy),
      moveDrag: (sx, sy, shift) => api.moveDrag(sx, sy, shift),
      endDrag: (sx, sy, shift) => api.endDrag(sx, sy, shift),
      showContextMenu: () => api.showContextMenu(),
      resetPosition: () => api.resetPosition(),
      onStateChange: (listener) => api.onShellState(listener),
    },

    settings: {
      get: () => api.getSettings(),
      update: (patch) => api.updateSettings(patch),
      onChange: (listener) => api.onSettingsChanged(listener),
      rebindHotkey: (chord) => api.rebindHotkey(chord),
      getStartup: () => api.getStartup(),
      setStartup: (enabled) => api.setStartup(enabled),
      getUpdateState: () => api.getUpdateState(),
      checkForUpdates: () => api.checkForUpdates(),
      installUpdate: () => api.installUpdate(),
      onUpdateState: (listener) => api.onUpdateChanged(listener),
      pingBridge: () => api.pingBridge(),
      onBridgeStatus: (listener) => api.onBridgeStatus(listener),
    },

    timer: {
      get: () => api.getTimer(),
      start: (minutes, label) => api.startTimer(minutes, label),
      toggle: () => api.toggleTimer(),
      reset: () => api.resetTimer(),
      onChange: (listener) => api.onTimerChanged(listener),
    },

    alerts: {
      list: () => api.listAlerts(),
      join: (alert) => api.joinAlert(alert),
      snooze: (minutes) => api.snoozeAlert(minutes),
      dismiss: () => api.dismissAlert(),
      triggerTest: (kind) => api.triggerTestAlert(kind),
      onChange: (listener) => api.onAlertsChanged(listener),
    },

    calendar: {
      getState: () => api.getCalendarState(),
      connectAccount: (tag) => api.connectCalendarAccount(tag),
      disconnectAccount: (accountId) => api.disconnectCalendarAccount(accountId),
      setAccountTag: (accountId, tag) => api.setCalendarAccountTag(accountId, tag),
      syncNow: () => api.syncCalendarNow(),
      onChange: (listener) => api.onCalendarChanged(listener),
    },

    media: {
      getState: () => api.getMediaState(),
      togglePlay: () => api.mediaTogglePlay(),
      nextTrack: () => api.mediaNext(),
      prevTrack: () => api.mediaPrev(),
      stopMedia: () => api.mediaStop(),
      seek: (sec) => api.mediaSeek(sec),
      selectTrack: (trackId) => api.mediaSelectTrack(trackId),
      switchSession: (sessionId) => api.mediaSwitchSession(sessionId),
      connectSpotify: () => api.connectSpotify(),
      disconnectSpotify: () => api.disconnectSpotify(),
      searchSpotify: (query) => api.searchSpotify(query),
      onChange: (listener) => api.onMediaChanged(listener),
    },

    files: {
      listShelf: () => api.listShelf(),
      addDroppedFiles: async (files) => {
        const paths = api.getPathForFiles(files);
        if (paths.length === 0) return { items: await api.listShelf(), addedCount: 0 };
        return api.addShelfPaths(paths);
      },
      pickShelfFiles: () => api.pickShelfFiles(),
      removeShelfItem: (id) => api.removeShelfItem(id),
      restoreShelfItem: (item, index) => api.restoreShelfItem(item, index),
      clearShelf: () => api.clearShelf(),
      copyAllShelf: async () => {
        const res = await api.copyAllShelf();
        return { ok: res.ok, count: res.count, error: res.error };
      },
      startShelfDrag: (paths) => api.startShelfDrag(paths),
      listDownloads: async () => {
        cachedDownloads = await api.listDownloads();
        return cachedDownloads;
      },
      addDownloadToShelf: async (dlId) => {
        let match = cachedDownloads.find((d) => d.id === dlId);
        if (!match) {
          cachedDownloads = await api.listDownloads();
          match = cachedDownloads.find((d) => d.id === dlId);
        }
        if (!match) return { items: await api.listShelf(), addedCount: 0 };
        const res = await api.addShelfPaths([match.path]);
        return { ...res, fileName: match.fileName };
      },
      openPath: (filePath) => api.openFilePath(filePath),
      revealPath: (filePath) => api.revealFilePath(filePath),
      copyPath: (text) => api.copyFilePath(text),
      onShelfChange: (listener) => api.onShelfChanged(listener),
      onDownloadsChange: (listener) =>
        api.onDownloadsChanged((items) => {
          cachedDownloads = items;
          listener(items);
        }),
    },

    clipboard: {
      list: () => api.listClipboard(),
      togglePin: (id) => api.toggleClipboardPin(id),
      clear: () => api.clearClipboard(),
      copyItem: (item) => api.copyClipboardItem(item.id),
      pasteItem: (item) => api.pasteClipboardItem(item.id),
      onChange: (listener) => api.onClipboardChanged(listener),
    },

    app: {
      openExternal: (url) => api.openExternal(url),
      copyText: (text) => api.copyFilePath(text),
    },
  };
}
