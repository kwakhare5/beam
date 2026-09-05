import { Menu, Tray, nativeImage } from 'electron';
import { existsSync, readFileSync } from 'node:fs';
import { logoSvgPath, trayIconPath } from './paths.ts';

/** Loads the Beam SVG mark as a square NativeImage at the requested pixel size. */
export function loadLogoNativeImage(size: number): Electron.NativeImage {
  const svgPath = logoSvgPath();
  if (!existsSync(svgPath)) return nativeImage.createEmpty();
  const svg = readFileSync(svgPath, 'utf8');
  const dataUrl = `data:image/svg+xml;base64,${Buffer.from(svg, 'utf8').toString('base64')}`;
  return nativeImage.createFromDataURL(dataUrl).resize({ width: size, height: size });
}

function loadTrayImage(): Electron.NativeImage {
  const icoPath = trayIconPath();
  if (existsSync(icoPath)) {
    const icon = nativeImage.createFromPath(icoPath);
    if (!icon.isEmpty()) return icon;
  }

  const svgIcon = loadLogoNativeImage(32);
  if (!svgIcon.isEmpty()) return svgIcon;

  return nativeImage.createEmpty();
}

export interface TrayHandlers {
  getHotkey?: () => string;
  onOpenSearch: () => void;
  onOpenToday: () => void;
  onOpenSettings: () => void;
  onResetPosition: () => void;
  onToggleHidden: () => void;
  onQuit: () => void;
}

export function createTray(
  handlers: TrayHandlers,
): { tray: Tray; updateMenu: (hidden?: boolean) => void } {
  const tray = new Tray(loadTrayImage());
  tray.setToolTip('Beam');
  tray.on('click', handlers.onOpenSearch);

  let isHidden = false;
  const updateMenu = (hidden?: boolean) => {
    if (typeof hidden === 'boolean') {
      isHidden = hidden;
    }
    const hotkey = handlers.getHotkey?.().trim();
    const searchLabel = hotkey ? `Open Search (${hotkey})` : 'Open Search';

    tray.setContextMenu(
      Menu.buildFromTemplate([
        { label: searchLabel, click: handlers.onOpenSearch },
        { label: 'Open Beam', click: handlers.onOpenToday },
        { label: 'Settings', click: handlers.onOpenSettings },
        { type: 'separator' },
        { label: 'Reset Position', click: handlers.onResetPosition },
        { label: isHidden ? 'Show Pill' : 'Hide Pill', click: handlers.onToggleHidden },
        { type: 'separator' },
        { label: 'Quit Beam', click: handlers.onQuit },
      ]),
    );
  };

  updateMenu(false);
  console.log('[tray] ready');
  return { tray, updateMenu };
}
