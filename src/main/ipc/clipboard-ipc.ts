import { ipcMain } from 'electron';
import type { ClipboardItem } from '../../core/types.ts';
import { IPC } from '../../shared/ipc.ts';
import type { ClipboardService } from '../clipboard-service.ts';

export function registerClipboardIpc(deps: {
  clipboardService: ClipboardService;
  emitClipboard: (items: ClipboardItem[]) => void;
}): void {
  const { clipboardService, emitClipboard } = deps;

  ipcMain.handle(IPC.clipboardList, () => clipboardService.list());

  ipcMain.handle(IPC.clipboardTogglePin, (_event, id: string) => {
    const items = clipboardService.togglePin(id);
    emitClipboard(items);
    return items;
  });

  ipcMain.handle(IPC.clipboardClear, () => {
    const items = clipboardService.clear();
    emitClipboard(items);
    return items;
  });

  ipcMain.handle(IPC.clipboardClearAll, (_event, expected: string[]) => {
    const result = clipboardService.clearAllIfUnchanged(expected);
    emitClipboard(result.items);
    return result;
  });

  ipcMain.handle(IPC.clipboardCopy, (_event, id: string) => clipboardService.copyItem(id));
  ipcMain.handle(IPC.clipboardPaste, (_event, id: string) => clipboardService.pasteItem(id));
}
