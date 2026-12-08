import { BrowserWindow, dialog, ipcMain, nativeImage, shell } from 'electron';
import { statSync } from 'node:fs';
import { spawn } from 'node:child_process';
import {
  IPC,
  type AddResult,
  type CopyResult,
  type SearchOpenAction,
  type SearchOpenResult,
  type SearchReply,
  type SearchResultKind,
  type ShelfFile,
  type TimerSnapshot
} from '../shared/ipc';
import { MAX_SHELF, type Shelf } from './shelf';
import { trayIconPath } from './paths';
import type { Bridge } from './bridge';
import type { IconCache } from './icons';
import { pushSearchMru, type BeamSettings } from './settings';
import type { BeamTimer } from './timer';
import type { MusicService } from './music';
import { WINDOW_HEIGHT, WINDOW_WIDTH } from './geometry';

export type AppIpcDeps = {
  window: BrowserWindow;
  shelf: Shelf;
  bridge: Bridge;
  icons: IconCache;
  settings: BeamSettings;
  saveSettings: () => void;
  timer: BeamTimer;
  music: MusicService;
  windowDrag: {
    start: (x: number, y: number) => void;
    move: (x: number, y: number, bypassSnap?: boolean) => void;
    end: (x: number, y: number, bypassSnap?: boolean) => void;
  };
  setPillSize: (width: number, height: number) => void;
  setPillQuiet: (quiet: boolean) => void;
  setPicking: (picking: boolean) => void;
  openPanel: () => void;
  showPillMenu: () => void;
  panelCollapsed: () => void;
};

function readPoint(x: unknown, y: unknown): { x: number; y: number } | null {
  if (typeof x !== 'number' || !Number.isFinite(x)) return null;
  if (typeof y !== 'number' || !Number.isFinite(y)) return null;
  return { x, y };
}

export function registerAppIpc(deps: AppIpcDeps): void {
  const { window, shelf, bridge, icons, settings, timer, music } = deps;
  let searchLaunches = new Map<string, SearchResultKind>();

  const enrichAdd = async (result: AddResult): Promise<AddResult> => ({
    ...result,
    files: await icons.enrichFiles(result.files)
  });

  ipcMain.handle(IPC.searchQuery, async (event, query: unknown): Promise<SearchReply> => {
    if (event.sender !== window.webContents) {
      return { results: [], indexing: false, count: 0, error: 'untrusted sender' };
    }
    const text = typeof query === 'string' ? query.slice(0, 200) : '';
    try {
      const reply = await bridge.search(text, settings.searchMru);
      searchLaunches = new Map(reply.results.map((result) => [result.launch, result.kind]));
      const enriched = await icons.enrichSearch(reply.results);
      console.log(`[search] query chars=${text.length} rows=${enriched.length} count=${reply.count} indexing=${reply.indexing}`);
      return { ...reply, results: enriched };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      searchLaunches = new Map();
      console.error(`[search] query failed ${message}`);
      return { results: [], indexing: false, count: 0, error: message };
    }
  });

  ipcMain.handle(IPC.searchOpen, async (event, payload: unknown): Promise<SearchOpenResult> => {
    if (event.sender !== window.webContents) return { ok: false, error: 'untrusted sender' };
    const data = payload as { launch?: unknown; action?: unknown } | null;
    const launch = typeof data?.launch === 'string' ? data.launch : '';
    const action: SearchOpenAction = data?.action === 'shelf' || data?.action === 'reveal' ? data.action : 'open';
    const reveal = action === 'reveal';
    const kind = searchLaunches.get(launch);
    if (!kind) {
      console.error('[search] open rejected: result is not from the latest search');
      return { ok: false, error: 'result is not from the latest search' };
    }
    try {
      if (action === 'shelf') {
        if (kind === 'app') return { ok: false, error: 'apps cannot be added to shelf' };
        const added = await enrichAdd(shelf.add([launch]));
        if (added.accepted === 0 && added.count >= added.limit) {
          return { ok: false, error: 'Shelf full (max 50)' };
        }
        settings.searchMru = pushSearchMru(settings.searchMru, launch);
        deps.saveSettings();
        console.log(`[search] shelf kind=${kind} count=${added.count}`);
        return { ok: true, files: added.files };
      }
      if (kind === 'app') {
        if (!reveal) {
          if (launch.toLowerCase().endsWith('.lnk')) {
            const failure = await shell.openPath(launch);
            if (failure) throw new Error(failure);
          } else {
            spawn('explorer.exe', [`shell:AppsFolder\\${launch}`], { detached: true, stdio: 'ignore' }).unref();
          }
        }
      } else if (reveal) {
        shell.showItemInFolder(launch);
      } else {
        const failure = await shell.openPath(launch);
        if (failure) throw new Error(failure);
      }
      settings.searchMru = pushSearchMru(settings.searchMru, launch);
      deps.saveSettings();
      console.log(`[search] open kind=${kind} reveal=${reveal} ok=true`);
      return { ok: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`[search] open kind=${kind} reveal=${reveal} ok=false ${message}`);
      return { ok: false, error: message };
    }
  });

  ipcMain.on(IPC.windowDragStart, (event, x: unknown, y: unknown) => {
    const point = readPoint(x, y);
    if (event.sender !== window.webContents || !point) return;
    deps.windowDrag.start(point.x, point.y);
  });
  ipcMain.on(IPC.windowDragMove, (event, x: unknown, y: unknown, bypassSnap: unknown) => {
    const point = readPoint(x, y);
    if (event.sender !== window.webContents || !point) return;
    deps.windowDrag.move(point.x, point.y, bypassSnap === true);
  });
  ipcMain.on(IPC.windowDragEnd, (event, x: unknown, y: unknown, bypassSnap: unknown) => {
    const point = readPoint(x, y);
    if (event.sender !== window.webContents || !point) return;
    deps.windowDrag.end(point.x, point.y, bypassSnap === true);
  });

  ipcMain.handle(IPC.filesAdd, async (event, paths: unknown): Promise<AddResult> => {
    if (event.sender !== window.webContents) {
      return { count: shelf.count, accepted: 0, truncated: false, limit: MAX_SHELF, files: icons.attachCachedFiles(shelf.rows()) };
    }
    const list = Array.isArray(paths)
      ? paths.filter((path): path is string => typeof path === 'string' && path.length > 0 && !path.includes('\0'))
      : [];
    const result = shelf.add(list);
    console.log(`[files] add=${list.length} accepted=${result.accepted} count=${result.count} truncated=${result.truncated}`);
    return enrichAdd(result);
  });

  ipcMain.handle(IPC.filesPick, async (event): Promise<AddResult | null> => {
    if (event.sender !== window.webContents) return null;
    deps.setPicking(true);
    try {
      const selection = await dialog.showOpenDialog(window, {
        title: 'Add files to Beam',
        buttonLabel: 'Add',
        properties: ['openFile', 'multiSelections']
      });
      if (selection.canceled || selection.filePaths.length === 0) return null;
      const result = shelf.add(selection.filePaths);
      console.log(
        `[files] pick=${selection.filePaths.length} accepted=${result.accepted} count=${result.count} truncated=${result.truncated}`
      );
      return enrichAdd(result);
    } finally {
      deps.setPicking(false);
    }
  });

  ipcMain.handle(IPC.filesPaste, async (event): Promise<AddResult> => {
    if (event.sender !== window.webContents) {
      return { count: shelf.count, accepted: 0, truncated: false, limit: MAX_SHELF, files: icons.attachCachedFiles(shelf.rows()) };
    }
    const pasted = await bridge.paste();
    const valid = pasted.filter((path) => {
      try {
        statSync(path);
        return true;
      } catch {
        return false;
      }
    });
    const result = shelf.add(valid);
    console.log(`[files] paste=${valid.length} accepted=${result.accepted} count=${result.count} truncated=${result.truncated}`);
    return enrichAdd(result);
  });

  ipcMain.handle(IPC.filesOpen, async (event, path: unknown): Promise<{ ok: boolean; error?: string }> => {
    if (event.sender !== window.webContents) return { ok: false, error: 'untrusted sender' };
    const canonical = typeof path === 'string' ? shelf.canonical([path])?.[0] : undefined;
    if (!canonical) {
      console.error('[files] open rejected: path must come from the shelf');
      return { ok: false, error: 'path must come from the shelf' };
    }
    const failure = await shell.openPath(canonical);
    if (failure) {
      console.error(`[files] open ok=false ${failure}`);
      return { ok: false, error: failure };
    }
    console.log('[files] open ok=true');
    return { ok: true };
  });

  ipcMain.handle(IPC.filesCopy, async (event, payload: unknown): Promise<CopyResult> => {
    if (event.sender !== window.webContents) return { ok: false, error: 'untrusted sender' };
    const data = payload as { paths?: unknown; source?: unknown } | null;
    const source = data?.source === 'row' || data?.source === 'all' ? data.source : null;
    const requested = Array.isArray(data?.paths)
      ? data.paths.filter((path): path is string => typeof path === 'string' && path.length > 0)
      : [];
    const paths = shelf.canonical(requested);
    if (!source || !paths) {
      console.error(`[files] copy rejected source=${source} requested=${requested.length}`);
      return { ok: false, error: 'paths must come from the shelf' };
    }
    try {
      await bridge.copy(paths);
      console.log(`[files] copy=${paths.length} source=${source} ok=true`);
      return { ok: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`[files] copy=${paths.length} source=${source} ok=false ${message}`);
      return { ok: false, error: message };
    }
  });

  ipcMain.on(IPC.filesDrag, (event, paths: unknown) => {
    if (event.sender !== window.webContents) return;
    const requested = Array.isArray(paths)
      ? paths.filter((path): path is string => typeof path === 'string' && path.length > 0)
      : [];
    const dragPaths = shelf.canonical(requested);
    if (!dragPaths) {
      console.error(`[files] drag rejected requested=${requested.length}`);
      return;
    }
    const missing = dragPaths.filter((path) => {
      try {
        statSync(path);
        return false;
      } catch {
        return true;
      }
    });
    const first = dragPaths[0];
    if (!first || missing.length) {
      console.error(`[files] drag rejected missing=${missing.length}`);
      return;
    }
    const icon = nativeImage.createFromPath(trayIconPath());
    console.log(`[files] drag=${dragPaths.length} ok=true`);
    event.sender.startDrag({ file: first, files: dragPaths, icon });
  });

  ipcMain.handle(IPC.filesRemove, async (event, path: unknown): Promise<{ ok: boolean; files: ShelfFile[] }> => {
    if (event.sender !== window.webContents) return { ok: false, files: icons.attachCachedFiles(shelf.rows()) };
    const removed = typeof path === 'string' ? shelf.remove(path) : null;
    if (!removed) {
      console.error(`[files] remove rejected path=${typeof path === 'string' ? path : 'invalid'}`);
      return { ok: false, files: icons.attachCachedFiles(shelf.rows()) };
    }
    console.log(`[files] remove=${removed.index} count=${shelf.count} path=${removed.path}`);
    return { ok: true, files: await icons.enrichFiles(shelf.rows()) };
  });

  ipcMain.handle(IPC.filesClear, (event): { ok: boolean; files: ShelfFile[] } => {
    if (event.sender !== window.webContents) return { ok: false, files: shelf.rows() };
    const count = shelf.clear();
    console.log(`[files] clear=${count}`);
    return { ok: true, files: [] };
  });

  ipcMain.handle(IPC.musicCommand, async (event, cmd: unknown): Promise<{ ok: boolean; error?: string }> => {
    if (event.sender !== window.webContents) return { ok: false, error: 'untrusted sender' };
    const action = cmd === 'toggle' || cmd === 'next' || cmd === 'prev' ? cmd : null;
    if (!action) {
      console.error(`[music] cmd rejected ${String(cmd)}`);
      return { ok: false, error: 'unknown command' };
    }
    try {
      await bridge.music(action);
      console.log(`[music] cmd ${action} ok=true`);
      return { ok: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`[music] cmd ${action} ok=false ${message}`);
      return { ok: false, error: message };
    }
  });

  ipcMain.handle(IPC.musicSeek, async (event, positionMs: unknown): Promise<{ ok: boolean; error?: string }> => {
    if (event.sender !== window.webContents) return { ok: false, error: 'untrusted sender' };
    const current = music.current;
    if (!current) return { ok: false, error: 'no active media session' };
    if (typeof positionMs !== 'number' || !Number.isFinite(positionMs) || positionMs < 0) {
      console.error(`[music] seek rejected ${String(positionMs)}`);
      return { ok: false, error: 'invalid position' };
    }
    const target = Math.round(Math.min(positionMs, current.durationMs));
    try {
      await bridge.musicSeek(target);
      console.log(`[music] seek=${target} ok=true`);
      return { ok: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`[music] seek=${target} ok=false ${message}`);
      return { ok: false, error: message };
    }
  });

  ipcMain.handle(IPC.musicCycle, async (event): Promise<{ ok: boolean; error?: string }> => {
    if (event.sender !== window.webContents) return { ok: false, error: 'untrusted sender' };
    try {
      await bridge.musicCycle();
      console.log('[music] cycle ok=true');
      return { ok: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(`[music] cycle ok=false ${message}`);
      return { ok: false, error: message };
    }
  });

  ipcMain.handle(IPC.timerStart, (event, minutes: unknown): TimerSnapshot | null => {
    if (event.sender !== window.webContents) return null;
    const value = typeof minutes === 'number' && Number.isFinite(minutes) ? Math.round(minutes) : 0;
    if (value < 1 || value > 999) {
      console.error(`[timer] start rejected minutes=${String(minutes)}`);
      return null;
    }
    const snapshot = timer.start(value);
    console.log(`[timer] start id=${snapshot.id} minutes=${value}`);
    return snapshot;
  });

  ipcMain.handle(IPC.timerPause, (event): TimerSnapshot | null => {
    if (event.sender !== window.webContents) return null;
    const snapshot = timer.pause();
    console.log(`[timer] pause id=${snapshot.id} phase=${snapshot.phase}`);
    return snapshot;
  });

  ipcMain.handle(IPC.timerResume, (event): TimerSnapshot | null => {
    if (event.sender !== window.webContents) return null;
    const snapshot = timer.resume();
    console.log(`[timer] resume id=${snapshot.id} phase=${snapshot.phase}`);
    return snapshot;
  });

  ipcMain.handle(IPC.timerExtend, (event, minutes: unknown): TimerSnapshot | null => {
    if (event.sender !== window.webContents) return null;
    const value = typeof minutes === 'number' && Number.isFinite(minutes) ? Math.round(minutes) : 0;
    if (value < 1 || value > 999) return null;
    const snapshot = timer.extend(value);
    console.log(`[timer] extend id=${snapshot.id} minutes=${value} phase=${snapshot.phase}`);
    return snapshot;
  });

  ipcMain.handle(IPC.timerCancel, (event): TimerSnapshot | null => {
    if (event.sender !== window.webContents) return null;
    const snapshot = timer.cancel();
    console.log(`[timer] cancel id=${snapshot.id} phase=${snapshot.phase}`);
    return snapshot;
  });

  ipcMain.handle(IPC.timerDismiss, (event): TimerSnapshot | null => {
    if (event.sender !== window.webContents) return null;
    const snapshot = timer.dismiss();
    console.log(`[timer] dismiss id=${snapshot.id} phase=${snapshot.phase}`);
    return snapshot;
  });

  ipcMain.on(IPC.timerChimed, (event, id: unknown, ok: unknown) => {
    if (event.sender !== window.webContents) return;
    console.log(`[timer] chime id=${typeof id === 'number' ? id : 0} ok=${ok === true}`);
  });

  ipcMain.on(IPC.pillSize, (event, width: unknown, height: unknown) => {
    if (event.sender !== window.webContents) return;
    if (typeof width !== 'number' || !Number.isFinite(width)) return;
    if (typeof height !== 'number' || !Number.isFinite(height)) return;
    deps.setPillSize(
      Math.max(1, Math.min(WINDOW_WIDTH, Math.round(width))),
      Math.max(1, Math.min(WINDOW_HEIGHT, Math.round(height)))
    );
  });

  ipcMain.on(IPC.pillQuiet, (event, quiet: unknown) => {
    if (event.sender !== window.webContents) return;
    deps.setPillQuiet(quiet === true);
  });

  ipcMain.on(IPC.panelRequestOpen, (event) => {
    if (event.sender !== window.webContents) return;
    deps.openPanel();
  });

  ipcMain.on(IPC.pillMenu, (event) => {
    if (event.sender !== window.webContents) return;
    deps.showPillMenu();
  });

  ipcMain.on(IPC.panelCollapsed, (event) => {
    if (event.sender !== window.webContents) return;
    deps.panelCollapsed();
  });

  ipcMain.on(IPC.panelTiming, (event, ms: number, reduced: boolean) => {
    if (event.sender !== window.webContents) return;
    console.log(`[panel] open ${ms}ms reduced=${reduced}`);
  });
}
