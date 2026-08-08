import { ipcMain } from 'electron';
import { IPC } from '../../shared/ipc.ts';
import type { CalendarSyncService } from '../services/calendar-sync.ts';

export function registerCalendarIpc(calendarService: CalendarSyncService): void {
  ipcMain.handle(IPC.calendarGetState, () => calendarService.getState());
  ipcMain.handle(IPC.calendarConnect, (_event, tag: 'work' | 'personal' = 'work') =>
    calendarService.connectAccount(tag),
  );
  ipcMain.handle(IPC.calendarDisconnect, (_event, accountId: string) =>
    calendarService.disconnectAccount(accountId),
  );
  ipcMain.handle(
    IPC.calendarSetTag,
    (_event, payload: { accountId: string; tag: 'work' | 'personal' }) =>
      calendarService.setAccountTag(payload.accountId, payload.tag),
  );
  ipcMain.handle(IPC.calendarSync, () => calendarService.syncAll());
}
