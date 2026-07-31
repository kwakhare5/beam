import { app } from 'electron';
import { dirname, join } from 'node:path';

export const helperPath = (): string =>
  app.isPackaged
    ? join(process.resourcesPath, 'BeamBridge.exe')
    : join(app.getAppPath(), 'native', 'BeamBridge', 'dist', 'BeamBridge.exe');

export const trayIconPath = (): string =>
  app.isPackaged ? join(process.resourcesPath, 'tray.ico') : join(app.getAppPath(), 'assets', 'tray.ico');

export const logoSvgPath = (): string =>
  app.isPackaged
    ? join(process.resourcesPath, 'beam-mark-b.svg')
    : join(app.getAppPath(), 'assets', 'logo', 'beam-mark-b.svg');

export const preloadScriptPath = (): string =>
  join(app.getAppPath(), 'dist', 'preload', 'index.js');

export const rendererHtmlPath = (): string =>
  join(app.getAppPath(), 'dist', 'renderer', 'index.html');

export const dbPath = (): string => {
  const override = process.env.BEAM_DB_PATH?.trim();
  if (override) return override;
  return join(app.getPath('userData'), 'beam.db');
};

export const clipboardImagesDir = (): string => join(dirname(dbPath()), 'clipboard-images');
