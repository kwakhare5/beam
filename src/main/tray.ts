import { Menu, Tray, nativeImage } from 'electron';
import { existsSync, readFileSync } from 'node:fs';
import { logoSvgPath, trayIconPath } from './paths.ts';

function loadTrayImage(): Electron.NativeImage {
  const icoPath = trayIconPath();
  if (existsSync(icoPath)) {
    const icon = nativeImage.createFromPath(icoPath);
    if (!icon.isEmpty()) return icon;
  }

  const svgPath = logoSvgPath();
  if (existsSync(svgPath)) {
    const svg = readFileSync(svgPath, 'utf8');
    const dataUrl = `data:image/svg+xml;base64,${Buffer.from(svg, 'utf8').toString('base64')}`;
    const icon = nativeImage.createFromDataURL(dataUrl).resize({ width: 32, height: 32 });
    if (!icon.isEmpty()) return icon;
  }

  return nativeImage.createEmpty();
}

export interface TrayHandlers {
  onOpenSearch: () => void;
  onOpenToday: () => void;
  onOpenSettings: () => void;
  onResetPosition: () => void;
  onToggleHidden: () => void;
  onQuit: () => void;
}

export function createTray(handlers: TrayHandlers): { tray: Tray; updateMenu: (hidden: boolean) => void } {
  const tray = new Tray(loadTrayImage());
  tray.setToolTip('Beam');
  tray.on('click', handlers.onOpenSearch);

  const updateMenu = (hidden: boolean) => {
    tray.setContextMenu(
      Menu.buildFromTemplate([
        { label: 'Search Beam (Alt+Space)', click: handlers.onOpenSearch },
        { label: 'Today', click: handlers.onOpenToday },
        { label: 'Settings', click: handlers.onOpenSettings },
        { type: 'separator' },
        { label: 'Reset Position', click: handlers.onResetPosition },
        { label: hidden ? 'Show Pill' : 'Hide Pill', click: handlers.onToggleHidden },
        { type: 'separator' },
        { label: 'Quit', click: handlers.onQuit },
      ]),
    );
  };

  updateMenu(false);
  console.log('[tray] ready');
  return { tray, updateMenu };
}
