import type {
  BeamSettings,
  CalendarEvent,
  ClipboardItem,
  DownloadItem,
  QueuedAlert,
  ShelfItem,
} from '@core/index.ts';

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  sourceApp: 'Spotify' | 'Apple Music' | 'YouTube';
}

export interface SpotifyPlaylist {
  id: string;
  name: string;
  trackCount: number;
  leadTrackId: string;
}

export const WORKBENCH_SHELF_STORAGE_KEY = 'beam_shell_shelf_v1';
export const SEED_ANCHOR_MS = Date.UTC(2026, 11, 17, 11, 30, 0);

function toLocalDayIso(baseDate: Date, dayOffset: number, hour: number, minute: number): string {
  const d = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate() + dayOffset,
    hour,
    minute,
    0,
    0
  );
  return d.toISOString();
}

export function buildSeedCalendarEvents(baseDate: Date = new Date(SEED_ANCHOR_MS)): CalendarEvent[] {
  return [
    {
      id: 'evt-sync',
      accountEmail: 'karan@beamapp.dev',
      calendarName: 'work',
      title: 'Product Revamp Sync',
      startIso: toLocalDayIso(baseDate, 0, 11, 45),
      endIso: toLocalDayIso(baseDate, 0, 12, 15),
      hangoutLink: 'https://meet.google.com/kwa-beam-sync',
      colorHex: '#286EF9',
    },
    {
      id: 'evt-coffee',
      accountEmail: 'karan.personal@gmail.com',
      calendarName: 'personal',
      title: 'Coffee with Dev',
      startIso: toLocalDayIso(baseDate, 0, 14, 0),
      endIso: toLocalDayIso(baseDate, 0, 14, 45),
      location: 'Blue Bottle Coffee, Indiranagar',
      colorHex: '#FB7C01',
    },
    {
      id: 'evt-zoom',
      accountEmail: 'karan@beamapp.dev',
      calendarName: 'work',
      title: 'Windows Shell Architecture',
      startIso: toLocalDayIso(baseDate, 0, 16, 30),
      endIso: toLocalDayIso(baseDate, 0, 17, 15),
      description: 'Join Zoom Meeting: https://zoom.us/j/9421882104',
      colorHex: '#286EF9',
    },
    {
      id: 'evt-teams',
      accountEmail: 'karan@beamapp.dev',
      calendarName: 'work',
      title: 'Design Critique',
      startIso: toLocalDayIso(baseDate, 1, 10, 30),
      endIso: toLocalDayIso(baseDate, 1, 11, 15),
      location: 'https://teams.microsoft.com/l/meetup-join/beam-critique',
      colorHex: '#286EF9',
    },
    {
      id: 'evt-retro',
      accountEmail: 'karan@beamapp.dev',
      calendarName: 'work',
      title: 'Weekly Release Check-in',
      startIso: toLocalDayIso(baseDate, 3, 15, 0),
      endIso: toLocalDayIso(baseDate, 3, 15, 30),
      hangoutLink: 'https://meet.google.com/beam-release-check',
      colorHex: '#286EF9',
    },
  ];
}

export const SEED_EVENT_TRAVEL_MIN: Record<string, number | null> = {
  'evt-coffee': 18,
};

export function buildSeedAlerts(nowMs: number = SEED_ANCHOR_MS): QueuedAlert[] {
  return [
    {
      id: 'alert-ttl-coffee',
      kind: 'time_to_leave',
      priority: 2,
      title: 'Leave in 12m · Coffee with Dev',
      subtitle: '18m drive + 10m buffer',
      triggerAtMs: nowMs - 60_000,
      status: 'active',
    },
    {
      id: 'alert-meet-sync',
      kind: 'meeting_now',
      priority: 1,
      title: 'Product Revamp Sync',
      subtitle: 'Google Meet · karan@beamapp.dev',
      joinUrl: 'https://meet.google.com/kwa-beam-sync',
      triggerAtMs: nowMs - 30_000,
      status: 'queued',
    },
    {
      id: 'alert-rem-zoom',
      kind: 'upcoming_reminder',
      priority: 3,
      title: 'Windows Shell Architecture in 15m',
      subtitle: 'Zoom · karan@beamapp.dev',
      joinUrl: 'https://zoom.us/j/9421882104',
      triggerAtMs: nowMs - 10_000,
      status: 'queued',
    },
  ];
}

export const SEED_MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'trk-1',
    title: 'Midnight City',
    artist: 'M83',
    album: "Hurry Up, We're Dreaming",
    durationSec: 243,
    sourceApp: 'Spotify',
  },
  {
    id: 'trk-2',
    title: 'Starboy',
    artist: 'The Weeknd, Daft Punk',
    album: 'Starboy',
    durationSec: 230,
    sourceApp: 'Spotify',
  },
  {
    id: 'trk-3',
    title: 'Instant Crush',
    artist: 'Daft Punk, Julian Casablancas',
    album: 'Random Access Memories',
    durationSec: 337,
    sourceApp: 'Spotify',
  },
  {
    id: 'trk-4',
    title: 'After Hours',
    artist: 'The Weeknd',
    album: 'After Hours',
    durationSec: 361,
    sourceApp: 'Apple Music',
  },
];

export const SEED_SPOTIFY_PLAYLISTS: SpotifyPlaylist[] = [
  { id: 'pl-1', name: 'Deep Work Electronics', trackCount: 24, leadTrackId: 'trk-1' },
  { id: 'pl-2', name: 'Late Night Synth', trackCount: 18, leadTrackId: 'trk-2' },
];

export const SEED_SHELF_ITEMS: ShelfItem[] = [
  {
    id: 'shelf-deck',
    path: 'C:\\Users\\karan\\Documents\\launch-deck.pdf',
    name: 'launch-deck.pdf',
    sizeBytes: 2_516_582,
    isDir: false,
    missing: false,
    addedAtMs: SEED_ANCHOR_MS - 1_200_000,
  },
  {
    id: 'shelf-logo',
    path: 'D:\\Beam\\assets\\logo\\beam-mark-b.svg',
    name: 'beam-mark-b.svg',
    sizeBytes: 4_096,
    isDir: false,
    missing: false,
    addedAtMs: SEED_ANCHOR_MS - 900_000,
  },
  {
    id: 'shelf-archive',
    path: 'C:\\Users\\karan\\Downloads\\old-export.zip',
    name: 'old-export.zip',
    sizeBytes: 14_820_112,
    isDir: false,
    missing: true,
    addedAtMs: SEED_ANCHOR_MS - 3_600_000,
  },
];

export function buildSeedClipboardItems(nowMs: number = SEED_ANCHOR_MS): ClipboardItem[] {
  return [
    {
      id: 'clip-1',
      kind: 'link',
      content: 'https://meet.google.com/kwa-beam-sync',
      sourceApp: 'Chrome',
      sourceColor: '#1C1D22',
      pinned: true,
      createdAtMs: nowMs - 2 * 60_000,
    },
    {
      id: 'clip-2',
      kind: 'text',
      content: 'npx electron-builder --win nsis',
      sourceApp: 'VS Code',
      sourceColor: '#1C1D22',
      pinned: false,
      createdAtMs: nowMs - 14 * 60_000,
    },
    {
      id: 'clip-3',
      kind: 'text',
      content: 'Hardware Paper · #F5F5F3 / #FFFFFF / #1C1D22',
      sourceApp: 'Figma',
      sourceColor: '#1C1D22',
      pinned: false,
      createdAtMs: nowMs - 65 * 60_000,
    },
    {
      id: 'clip-4',
      kind: 'text',
      content: 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIBeamKey',
      sourceApp: 'Windows Terminal',
      sourceColor: '#1C1D22',
      pinned: false,
      createdAtMs: nowMs - 26 * 3_600_000,
    },
  ];
}

export function buildSeedDownloads(nowMs: number = SEED_ANCHOR_MS): DownloadItem[] {
  return [
    {
      id: 'dl-1',
      fileName: 'beam-setup-x64.exe',
      path: 'C:\\Users\\karan\\Downloads\\beam-setup-x64.exe',
      sizeBytes: 68_157_440,
      downloadedAtMs: nowMs - 4 * 60_000,
      zoneIdentifierRaw:
        '[ZoneTransfer]\nZoneId=3\nHostUrl=https://github.com/kwakhare/Beam/releases/download/v1.0/beam-setup-x64.exe',
      sourceDomain: 'github.com',
      category: 'Installer',
    },
    {
      id: 'dl-2',
      fileName: 'BeamBridge-win-x64.zip',
      path: 'C:\\Users\\karan\\Downloads\\BeamBridge-win-x64.zip',
      sizeBytes: 12_451_840,
      downloadedAtMs: nowMs - 18 * 60_000,
      zoneIdentifierRaw:
        '[ZoneTransfer]\nZoneId=3\nReferrerUrl=https://github.com/kwakhare/Beam/actions',
      sourceDomain: 'github.com',
      category: 'Archive',
    },
    {
      id: 'dl-3',
      fileName: 'q4-roadmap.pdf',
      path: 'C:\\Users\\karan\\Downloads\\q4-roadmap.pdf',
      sizeBytes: 4_300_800,
      downloadedAtMs: nowMs - 55 * 60_000,
      zoneIdentifierRaw:
        '[ZoneTransfer]\nZoneId=3\nHostUrl=https://drive.google.com/uc?id=1AbC&export=download',
      sourceDomain: 'drive.google.com',
      category: 'Document',
    },
    {
      id: 'dl-4',
      fileName: 'ui-mockup.png',
      path: 'C:\\Users\\karan\\Downloads\\ui-mockup.png',
      sizeBytes: 1_887_436,
      downloadedAtMs: nowMs - 3 * 3_600_000,
      zoneIdentifierRaw:
        '[ZoneTransfer]\nZoneId=3\nHostUrl=https://cdn.discord.com/attachments/100/ui-mockup.png',
      sourceDomain: 'discord.com',
      category: 'Image',
    },
  ];
}

export const DEFAULT_BEAM_SETTINGS: BeamSettings = {
  originAddress: 'Indiranagar, Bengaluru',
  defaultLeadBufferMin: 10,
  hotkey: 'Alt + Space',
  autoHideFullscreen: true,
  quietFadeSeconds: 5,
  restAnchor: 'bottom-center',
  blockedClipboardApps: ['1Password', 'Bitwarden', 'KeePassXC'],
};

export const DEFAULT_CONNECTED_ACCOUNTS = {
  calendarConnected: true,
  spotifyConnected: true,
  launchAtStartup: false,
};

/** Converts dropped or picked browser File objects into ShelfItem entries. */
export function filesToShelfItems(files: FileList, idPrefix: string = 'drop'): ShelfItem[] {
  const now = Date.now();
  return Array.from(files).map((file, idx) => ({
    id: `${idPrefix}-${now}-${idx}`,
    path: `C:\\Users\\karan\\Desktop\\${file.name}`,
    name: file.name,
    sizeBytes: file.size || 1024,
    isDir: false,
    missing: false,
    addedAtMs: now,
  }));
}
