export type ShellView =
  | 'today'
  | 'calendar'
  | 'files'
  | 'clipboard'
  | 'music'
  | 'settings';

export type PillAnchor = 'bottom-center' | 'top-center' | 'bottom-right';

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
  pendingCleanup?: boolean;
  kind: ClipboardKind;
  content: string;
  imagePath?: string;
  imageDataUrl?: string;
  filePaths?: string[];
  sourceApp: string;
  sourceIconB64?: string;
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
}

export interface BeamSettings {
  originAddress: string;
  defaultLeadBufferMin: number;
  hotkey: string;
  autoHideFullscreen: boolean;
  quietFadeSeconds: number;
  restAnchor: PillAnchor;
  lastView: ShellView;
  blockedClipboardApps: string[];
  soundEnabled: boolean;
  quietMode: boolean;
  monitoringDisclosureDismissed: boolean;
  googleClientId?: string;
  googleClientSecret?: string;
  spotifyClientId?: string;
}

export const DEFAULT_BEAM_SETTINGS: BeamSettings = {
  originAddress: '',
  defaultLeadBufferMin: 10,
  hotkey: 'Alt+Space',
  autoHideFullscreen: true,
  quietFadeSeconds: 5,
  restAnchor: 'bottom-center',
  lastView: 'today',
  blockedClipboardApps: ['1Password', 'Bitwarden', 'KeePassXC'],
  soundEnabled: true,
  quietMode: false,
  monitoringDisclosureDismissed: false,
};

export interface ActiveTimerState {
  label: string;
  remainingSec: number;
  totalSec: number;
  running: boolean;
  deadlineMs?: number;
}

export interface MediaTrack {
  id: string;
  title: string;
  artist: string;
  durationSec: number;
  sourceApp: string;
  artworkDataUrl?: string;
  uri?: string;
}

export interface MediaSessionInfo {
  id: string;
  appId: string;
  appName: string;
  isCurrent: boolean;
}

export interface SpotifyPlaylistSummary {
  id: string;
  name: string;
  uri: string;
  trackCount: number;
  leadTrackId?: string;
}

export interface MediaStateSnapshot {
  hasActiveMedia: boolean;
  isPlaying: boolean;
  seekSec: number;
  currentTrack: MediaTrack | null;
  tracks: MediaTrack[];
  playlists: SpotifyPlaylistSummary[];
  sessions: MediaSessionInfo[];
  activeSessionId?: string;
  spotifyConnected: boolean;
}

export interface CalendarAccountInfo {
  id: string;
  email: string;
  displayName: string;
  tag: 'work' | 'personal';
  enabled: boolean;
}

export interface CalendarStateSnapshot {
  accounts: CalendarAccountInfo[];
  events: CalendarEvent[];
  travelMinutesByEventId: Record<string, number>;
  syncing?: boolean;
  error?: string;
}

export interface UpdateSnapshot {
  version: string;
  phase: 'idle' | 'checking' | 'downloading' | 'ready' | 'error';
  packaged: boolean;
  availableVersion?: string;
  percent?: number;
  error?: string;
}
