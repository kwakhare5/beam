import { execFileSync } from 'node:child_process';
import { app } from 'electron';

const RUN_KEY = 'HKCU\\Software\\Microsoft\\Microsoft\\Windows\\CurrentVersion\\Run'.replace(
  'Microsoft\\Microsoft\\',
  'Microsoft\\',
);
const VALUE = 'Beam';

function startupCommand(): string {
  return app.isPackaged
    ? `"${app.getPath('exe')}"`
    : `"${process.execPath}" "${app.getAppPath()}"`;
}

export function isStartupEnabled(): boolean {
  try {
    execFileSync('reg.exe', ['query', RUN_KEY, '/v', VALUE], { stdio: 'ignore', windowsHide: true });
    return true;
  } catch {
    return false;
  }
}

export function setStartupEnabled(enabled: boolean): { ok: boolean; enabled: boolean; error?: string } {
  try {
    if (enabled) {
      execFileSync(
        'reg.exe',
        ['add', RUN_KEY, '/v', VALUE, '/t', 'REG_SZ', '/d', startupCommand(), '/f'],
        { stdio: 'ignore', windowsHide: true },
      );
    } else {
      try {
        execFileSync('reg.exe', ['delete', RUN_KEY, '/v', VALUE, '/f'], {
          stdio: 'ignore',
          windowsHide: true,
        });
      } catch {
        const current = isStartupEnabled();
        return {
          ok: !current,
          enabled: current,
          error: current ? 'Could not update startup setting' : undefined,
        };
      }
    }
    const actual = isStartupEnabled();
    return {
      ok: actual === enabled,
      enabled: actual,
      error: actual === enabled ? undefined : 'Could not update startup setting',
    };
  } catch {
    return {
      ok: false,
      enabled: isStartupEnabled(),
      error: 'Could not update startup setting',
    };
  }
}
