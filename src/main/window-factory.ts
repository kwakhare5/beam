import { pathToFileURL } from 'node:url';
import { BrowserWindow } from 'electron';
import type { Rect } from './geometry.ts';
import { preloadScriptPath, rendererHtmlPath } from './paths.ts';

export function createShellWindow(
  initial: Rect,
  handlers: {
    onBlur: () => void;
    onClosed: () => void;
    onReadyToShow: (win: BrowserWindow) => void;
  },
): BrowserWindow {
  const win = new BrowserWindow({
    width: initial.width,
    height: initial.height,
    x: initial.x,
    y: initial.y,
    frame: false,
    transparent: true,
    resizable: false,
    minimizable: false,
    maximizable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    hasShadow: false,
    show: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: preloadScriptPath(),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.setAlwaysOnTop(true, 'screen-saver');
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

  const allowedRendererHref = pathToFileURL(rendererHtmlPath()).href;
  win.webContents.on('will-navigate', (event, targetUrl) => {
    try {
      const parsed = new URL(targetUrl);
      parsed.hash = '';
      parsed.search = '';
      if (parsed.href !== allowedRendererHref) {
        event.preventDefault();
      }
    } catch {
      event.preventDefault();
    }
  });

  win.on('blur', handlers.onBlur);
  win.on('closed', handlers.onClosed);
  win.once('ready-to-show', () => handlers.onReadyToShow(win));

  void win.loadFile(rendererHtmlPath());
  return win;
}
