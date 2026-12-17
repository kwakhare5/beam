export type PanelTab =
  | 'calendar'
  | 'music'
  | 'shelf'
  | 'clipboard'
  | 'downloads'
  | 'settings';

export type PillMode =
  | 'idle'
  | 'now_playing'
  | 'timer'
  | 'alert'
  | 'shelf_badge'
  | 'quiet';

export interface CalendarEvent {
  id: string;
  accountEmail: string;
  calendarName: string;
  title: string;
  startIso: string;
  endIso: string;
  allDay?: boolean;
  location?: string;
  description?: string;
  hangoutLink?: string;
  colorHex: string;
}

export type JoinProvider =
  | 'Google Meet'
  | 'Zoom'
  | 'Microsoft Teams'
  | 'Webex'
  | 'Discord'
  | 'Meeting';

export interface JoinLinkInfo {
  url: string;
  provider: JoinProvider;
}

export type AlertKind =
  | 'timer_done'
  | 'meeting_now'
  | 'time_to_leave'
  | 'upcoming_reminder';

export interface QueuedAlert {
  id: string;
  kind: AlertKind;
  priority: 1 | 2 | 3;
  title: string;
  subtitle: string;
  joinUrl?: string;
  triggerAtMs: number;
  snoozedUntilMs?: number;
  status: 'queued' | 'active' | 'dismissed';
}

export interface ParsedCapture {
  raw: string;
  kind: 'event' | 'reminder' | 'timer';
  title: string;
  startIso: string;
  endIso: string;
  durationMin: number;
  timerSeconds?: number;
  confidence: 'high' | 'medium';
}

export interface ShelfItem {
  id: string;
  path: string;
  name: string;
  sizeBytes: number;
  isDir: boolean;
  missing: boolean;
  addedAtMs: number;
}

export type ClipboardKind = 'text' | 'link' | 'image' | 'file';

export interface ClipboardItem {
  id: string;
  kind: ClipboardKind;
  content: string;
  preview?: string;
  sourceApp: string;
  sourceColor: string;
  pinned: boolean;
  createdAtMs: number;
}

export interface DownloadItem {
  id: string;
  fileName: string;
  path: string;
  sizeBytes: number;
  downloadedAtMs: number;
  zoneIdentifierRaw?: string;
  sourceDomain: string;
  category: string;
}

export interface BeamSettings {
  originAddress: string;
  defaultLeadBufferMin: number;
  hotkey: string;
  autoHideFullscreen: boolean;
  quietFadeSeconds: number;
  restAnchor: 'bottom-center' | 'top-center' | 'bottom-right';
  blockedClipboardApps: string[];
}
