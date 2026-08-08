import { app, dialog, ipcMain, nativeImage } from 'electron';
import { existsSync, readFileSync } from 'node:fs';
import type { ShelfItem } from '../../core/types.ts';
import { IPC } from '../../shared/ipc.ts';
import type { DownloadsService } from '../downloads-service.ts';
import { logoSvgPath } from '../paths.ts';
import type { ShelfService } from '../shelf-service.ts';
import type { WindowManager } from '../window-manager.ts';

export function registerFilesIpc(deps: {
  windowManager: WindowManager;
  shelfService: ShelfService;
  downloadsService: DownloadsService;
  emitShelf: (items: ShelfItem[]) => void;
}): void {
  const { windowManager, shelfService, downloadsService, emitShelf } = deps;

  ipcMain.handle(IPC.shelfList, () => shelfService.refreshMissing());

  ipcMain.handle(IPC.shelfAddPaths, (_event, paths: string[]) => {
    const res = shelfService.addPaths(Array.isArray(paths) ? paths : []);
    if (res.addedCount > 0) emitShelf(res.items);
    return res;
  });

  ipcMain.handle(IPC.shelfPickFiles, async () => {
    const win = windowManager.browserWindow;
    windowManager.setModalDialogOpen(true);
    try {
      const dialogResult =
        win && !win.isDestroyed()
          ? await dialog.showOpenDialog(win, {
              title: 'Add files to Beam Shelf',
              properties: ['openFile', 'multiSelections'],
            })
          : await dialog.showOpenDialog({
              title: 'Add files to Beam Shelf',
              properties: ['openFile', 'multiSelections'],
            });
      if (dialogResult.canceled || dialogResult.filePaths.length === 0) {
        return { items: shelfService.list(), addedCount: 0 };
      }
      const res = shelfService.addPaths(dialogResult.filePaths);
      if (res.addedCount > 0) emitShelf(res.items);
      return res;
    } finally {
      windowManager.setModalDialogOpen(false);
    }
  });

  ipcMain.handle(IPC.shelfRemove, (_event, id: string) => {
    const res = shelfService.remove(id);
    if (res.removed) emitShelf(res.items);
    return res;
  });

  ipcMain.handle(IPC.shelfRestore, (_event, payload: { item: ShelfItem; index?: number }) => {
    const items = shelfService.restore(payload.item, payload.index);
    emitShelf(items);
    return items;
  });

  ipcMain.handle(IPC.shelfClear, () => {
    const items = shelfService.clear();
    emitShelf(items);
    return items;
  });

  ipcMain.handle(IPC.shelfValidate, () => {
    const items = shelfService.refreshMissing();
    emitShelf(items);
    return items;
  });

  ipcMain.handle(IPC.shelfCopyAll, async () => {
    const res = await shelfService.copyAll();
    emitShelf(res.items);
    return { ok: res.ok, count: res.count, error: res.error };
  });

  ipcMain.on(IPC.shelfStartDrag, async (event, paths: string[]) => {
    const valid = shelfService.getValidDragPaths(Array.isArray(paths) ? paths : []);
    if (valid.length === 0) return;
    let icon = nativeImage.createEmpty();
    try {
      icon = await app.getFileIcon(valid[0], { size: 'normal' });
    } catch {
      // Fallback below
    }
    if (icon.isEmpty()) {
      const svg = logoSvgPath();
      if (existsSync(svg)) {
        const dataUrl = `data:image/svg+xml;base64,${Buffer.from(readFileSync(svg, 'utf8'), 'utf8').toString('base64')}`;
        icon = nativeImage.createFromDataURL(dataUrl).resize({ width: 24, height: 24 });
      }
    }
    if (icon.isEmpty()) {
      icon = nativeImage.createFromDataURL(
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAQAAAC1+jfqAAAAEUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
      );
    }
    event.sender.startDrag({
      file: valid[0],
      files: valid,
      icon,
    });
  });

  ipcMain.handle(IPC.filesOpenPath, (_event, filePath: string) => shelfService.openPath(filePath));
  ipcMain.handle(IPC.filesRevealPath, (_event, filePath: string) =>
    shelfService.revealPath(filePath),
  );
  ipcMain.handle(IPC.filesCopyPath, (_event, text: string) => shelfService.copyPathText(text));

  ipcMain.handle(IPC.downloadsList, () => downloadsService.scan());
}
