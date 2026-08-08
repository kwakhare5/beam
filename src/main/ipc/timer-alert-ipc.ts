import { ipcMain } from 'electron';
import type { AlertKind, QueuedAlert } from '../../core/types.ts';
import { IPC } from '../../shared/ipc.ts';
import type { AlertService } from '../services/alert-service.ts';
import type { TimerService } from '../services/timer-service.ts';

export function registerTimerAlertIpc(deps: {
  timerService: TimerService;
  alertService: AlertService;
}): void {
  const { timerService, alertService } = deps;

  ipcMain.handle(IPC.timerGet, () => timerService.getState());
  ipcMain.handle(
    IPC.timerStart,
    (_event, payload: { minutes: number; label?: string }) =>
      timerService.start(payload?.minutes ?? 25, payload?.label),
  );
  ipcMain.handle(IPC.timerToggle, () => timerService.toggle());
  ipcMain.handle(IPC.timerReset, () => timerService.reset());

  ipcMain.handle(IPC.alertsList, () => alertService.list());
  ipcMain.handle(IPC.alertsJoin, (_event, alert: QueuedAlert) => alertService.join(alert));
  ipcMain.handle(IPC.alertsSnooze, (_event, minutes?: number) => alertService.snooze(minutes));
  ipcMain.handle(IPC.alertsDismiss, () => alertService.dismiss());
  ipcMain.handle(IPC.alertsTriggerTest, (_event, kind?: AlertKind) =>
    alertService.triggerTest(kind),
  );
}
