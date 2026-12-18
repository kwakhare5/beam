import type {
  BeamSettings,
  CalendarAccountInfo,
  CalendarEvent,
  ClipboardItem,
  DownloadItem,
  MediaTrack,
  QueuedAlert,
  ShelfItem,
  SpotifyPlaylistSummary,
} from '@core/index.ts';

export const DEMO_ANCHOR_MS = Date.UTC(2026, 11, 17, 11, 30, 0);

function toLocalDayIso(baseDate: Date, dayOffset: number, hour: number, minute: number): string {
  const d = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate() + dayOffset,
    hour,
    minute,
    0,
    0,
  );
  return d.toISOString();
}

export const DEMO_CALENDAR_ACCOUNTS: CalendarAccountInfo[] = [
  {
    id: 'demo-work',
    email: 'alex@studio.co',
    displayName: 'Work',
    tag: 'work',
    enabled: true,
  },
  {
    id: 'demo-personal',
    email: 'alex.personal@gmail.com',
    displayName: 'Personal',
    tag: 'personal',
    enabled: true,
  },
];

export function buildDemoCalendarEvents(baseDate: Date = new Date()): CalendarEvent[] {
  return [
    {
      id: 'evt-sync',
      accountEmail: 'alex@studio.co',
      calendarName: 'work',
      title: 'Weekly Design Sync',
      startIso: toLocalDayIso(baseDate, 0, 11, 45),
      endIso: toLocalDayIso(baseDate, 0, 12, 15),
      hangoutLink: 'https://meet.google.com/abc-defg-hij',
      colorHex: '#286EF9',
    },
    {
      id: 'evt-coffee',
      accountEmail: 'alex.personal@gmail.com',
      calendarName: 'personal',
      title: 'Coffee with Maya',
      startIso: toLocalDayIso(baseDate, 0, 14, 0),
      endIso: toLocalDayIso(baseDate, 0, 14, 45),
      location: 'Blue Bottle Coffee, Mission St',
      colorHex: '#FB7C01',
    },
    {
      id: 'evt-zoom',
      accountEmail: 'alex@studio.co',
      calendarName: 'work',
      title: 'Q4 Launch Review',
      startIso: toLocalDayIso(baseDate, 0, 16, 30),
      endIso: toLocalDayIso(baseDate, 0, 17, 15),
      description: 'Join Zoom Meeting: https://zoom.us/j/9421882104',
      colorHex: '#286EF9',
    },
    {
      id: 'evt-teams',
      accountEmail: 'alex@studio.co',
      calendarName: 'work',
      title: 'Design Critique',
      startIso: toLocalDayIso(baseDate, 1, 10, 30),
      endIso: toLocalDayIso(baseDate, 1, 11, 15),
      location: 'https://teams.microsoft.com/l/meetup-join/design-critique',
      colorHex: '#286EF9',
    },
    {
      id: 'evt-retro',
      accountEmail: 'alex@studio.co',
      calendarName: 'work',
      title: 'Friday Sprint Wrap-up',
      startIso: toLocalDayIso(baseDate, 3, 15, 0),
      endIso: toLocalDayIso(baseDate, 3, 15, 30),
      hangoutLink: 'https://meet.google.com/sprint-wrap',
      colorHex: '#286EF9',
    },
  ];
}

export const DEMO_TRAVEL_MIN: Record<string, number> = {
  'evt-coffee': 18,
};

export function buildDemoAlerts(nowMs: number = Date.now()): QueuedAlert[] {
  return [
    {
      id: 'alert-ttl-coffee',
      kind: 'time_to_leave',
      priority: 2,
      title: 'Leave in 12m · Coffee with Maya',
      subtitle: '18m drive · +10m early',
      triggerAtMs: nowMs - 60_000,
      status: 'active',
    },
    {
      id: 'alert-meet-sync',
      kind: 'meeting_now',
      priority: 1,
      title: 'Weekly Design Sync',
      subtitle: 'Google Meet · alex@studio.co',
      joinUrl: 'https://meet.google.com/abc-defg-hij',
      triggerAtMs: nowMs - 30_000,
      status: 'queued',
    },
    {
      id: 'alert-rem-zoom',
      kind: 'upcoming_reminder',
      priority: 3,
      title: 'Q4 Launch Review in 15m',
      subtitle: 'Zoom · alex@studio.co',
      joinUrl: 'https://zoom.us/j/9421882104',
      triggerAtMs: nowMs - 10_000,
      status: 'queued',
    },
  ];
}

export const DEMO_MUSIC_TRACKS: MediaTrack[] = [
  {
    id: 'trk-1',
    title: 'Midnight City',
    artist: 'M83',
    durationSec: 243,
    sourceApp: 'Spotify',
  },
  {
    id: 'trk-2',
    title: 'Starboy',
    artist: 'The Weeknd, Daft Punk',
    durationSec: 230,
    sourceApp: 'Spotify',
  },
  {
    id: 'trk-3',
    title: 'Instant Crush',
    artist: 'Daft Punk, Julian Casablancas',
    durationSec: 337,
    sourceApp: 'Spotify',
  },
  {
    id: 'trk-4',
    title: 'After Hours',
    artist: 'The Weeknd',
    durationSec: 361,
    sourceApp: 'Apple Music',
  },
];

export const DEMO_SPOTIFY_PLAYLISTS: SpotifyPlaylistSummary[] = [
  { id: 'pl-1', name: 'Deep Work Electronics', uri: 'spotify:playlist:1', trackCount: 24, leadTrackId: 'trk-1' },
  { id: 'pl-2', name: 'Late Night Synth', uri: 'spotify:playlist:2', trackCount: 18, leadTrackId: 'trk-2' },
];

export const DEMO_SHELF_ITEMS: ShelfItem[] = [
  {
    id: 'shelf-deck',
    path: 'C:\\Users\\alex\\Documents\\launch-deck.pdf',
    name: 'launch-deck.pdf',
    sizeBytes: 2_516_582,
    isDir: false,
    missing: false,
    addedAtMs: DEMO_ANCHOR_MS - 1_200_000,
  },
  {
    id: 'shelf-notes',
    path: 'C:\\Users\\alex\\Documents\\project-brief.docx',
    name: 'project-brief.docx',
    sizeBytes: 428_032,
    isDir: false,
    missing: false,
    addedAtMs: DEMO_ANCHOR_MS - 900_000,
  },
  {
    id: 'shelf-archive',
    path: 'C:\\Users\\alex\\Downloads\\archive-backup.zip',
    name: 'archive-backup.zip',
    sizeBytes: 14_820_112,
    isDir: false,
    missing: true,
    addedAtMs: DEMO_ANCHOR_MS - 3_600_000,
  },
];

export function buildDemoClipboardItems(nowMs: number = Date.now()): ClipboardItem[] {
  return [
    {
      id: 'clip-1',
      kind: 'link',
      content: 'https://meet.google.com/abc-defg-hij',
      sourceApp: 'Chrome',
      sourceColor: '#1C1D22',
      pinned: true,
      createdAtMs: nowMs - 2 * 60_000,
    },
    {
      id: 'clip-2',
      kind: 'text',
      content: 'Updated deck link and Q4 timeline ready for tomorrow’s review',
      sourceApp: 'Slack',
      sourceColor: '#1C1D22',
      pinned: false,
      createdAtMs: nowMs - 14 * 60_000,
    },
    {
      id: 'clip-3',
      kind: 'text',
      content: 'Brand palette · #F5F5F3 / #FFFFFF / #1C1D22',
      sourceApp: 'Figma',
      sourceColor: '#1C1D22',
      pinned: false,
      createdAtMs: nowMs - 65 * 60_000,
    },
    {
      id: 'clip-4',
      kind: 'text',
      content: '425 Market St, Suite 400, San Francisco, CA',
      sourceApp: 'Edge',
      sourceColor: '#1C1D22',
      pinned: false,
      createdAtMs: nowMs - 26 * 3_600_000,
    },
  ];
}

export function buildDemoDownloads(nowMs: number = Date.now()): DownloadItem[] {
  return [
    {
      id: 'dl-1',
      fileName: 'design-system-v3.zip',
      path: 'C:\\Users\\alex\\Downloads\\design-system-v3.zip',
      sizeBytes: 18_420_480,
      downloadedAtMs: nowMs - 4 * 60_000,
      zoneIdentifierRaw:
        '[ZoneTransfer]\nZoneId=3\nHostUrl=https://github.com/acme-studio/brand-kit/releases/latest/download/design-system-v3.zip',
      sourceDomain: 'github.com',
      category: 'Archive',
    },
    {
      id: 'dl-2',
      fileName: 'invoice-november.pdf',
      path: 'C:\\Users\\alex\\Downloads\\invoice-november.pdf',
      sizeBytes: 1_245_184,
      downloadedAtMs: nowMs - 18 * 60_000,
      zoneIdentifierRaw:
        '[ZoneTransfer]\nZoneId=3\nReferrerUrl=https://drive.google.com/drive/my-drive',
      sourceDomain: 'drive.google.com',
      category: 'Document',
    },
    {
      id: 'dl-3',
      fileName: 'q4-roadmap.pdf',
      path: 'C:\\Users\\alex\\Downloads\\q4-roadmap.pdf',
      sizeBytes: 4_300_800,
      downloadedAtMs: nowMs - 55 * 60_000,
      zoneIdentifierRaw:
        '[ZoneTransfer]\nZoneId=3\nHostUrl=https://drive.google.com/uc?id=1AbC&export=download',
      sourceDomain: 'drive.google.com',
      category: 'Document',
    },
    {
      id: 'dl-4',
      fileName: 'hero-mockup.png',
      path: 'C:\\Users\\alex\\Downloads\\hero-mockup.png',
      sizeBytes: 1_887_436,
      downloadedAtMs: nowMs - 3 * 3_600_000,
      zoneIdentifierRaw:
        '[ZoneTransfer]\nZoneId=3\nHostUrl=https://cdn.discord.com/attachments/100/hero-mockup.png',
      sourceDomain: 'discord.com',
      category: 'Image',
    },
  ];
}

export const DEMO_DEFAULT_SETTINGS: BeamSettings = {
  originAddress: 'Mission District, San Francisco',
  defaultLeadBufferMin: 10,
  hotkey: 'Alt+Space',
  autoHideFullscreen: true,
  quietFadeSeconds: 5,
  restAnchor: 'bottom-center',
  blockedClipboardApps: ['1Password', 'Bitwarden', 'KeePassXC'],
  soundEnabled: true,
  quietMode: false,
};

export function filesToDemoShelfItems(files: FileList, idPrefix = 'drop'): ShelfItem[] {
  const now = Date.now();
  return Array.from(files).map((file, idx) => ({
    id: `${idPrefix}-${now}-${idx}`,
    path: `C:\\Users\\alex\\Desktop\\${file.name}`,
    name: file.name,
    sizeBytes: file.size || 1024,
    isDir: false,
    missing: false,
    addedAtMs: now,
  }));
}
