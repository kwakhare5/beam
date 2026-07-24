import {
  extractSourceDomain,
  type BeamSettings,
  type CalendarEvent,
  type ClipboardItem,
  type DownloadItem,
  type QueuedAlert,
  type ShelfItem,
} from '@core/index.ts';

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  sourceApp: 'Spotify' | 'Chrome' | 'VLC';
  accentColor: string;
}

export interface MusicPlaylist {
  id: string;
  name: string;
  trackCount: number;
  accentColor: string;
  leadTrackId: string;
}

/** Deterministic fallback timestamp for SSR before client clock sync. */
export const SEED_ANCHOR_MS = Date.UTC(2026, 11, 17, 11, 30, 0);

/** LocalStorage key for persisting Shelf items in the App UI workbench. */
export const WORKBENCH_SHELF_STORAGE_KEY = 'beam_workbench_shelf_v1';

/** Fixed metadata for physical route travel time (minutes) keyed by event id. */
export const SEED_EVENT_TRAVEL_MIN: Record<string, number> = {
  'evt-coffee': 18,
  'evt-dentist': 14,
  'evt-dinner': 22,
};

function atLocalTime(base: Date, dayOffset: number, hour: number, minute: number): Date {
  return new Date(
    base.getFullYear(),
    base.getMonth(),
    base.getDate() + dayOffset,
    hour,
    minute,
    0,
    0
  );
}

/** Builds realistic dual-account Google Calendar events anchored around baseDate. */
export function buildSeedCalendarEvents(baseDate: Date): CalendarEvent[] {
  const mkSpan = (dayOffset: number, hour: number, minute: number, durationMin: number) => {
    const start = atLocalTime(baseDate, dayOffset, hour, minute);
    const end = new Date(start.getTime() + durationMin * 60_000);
    return { startIso: start.toISOString(), endIso: end.toISOString() };
  };

  return [
    {
      id: 'evt-revamp',
      accountEmail: 'karan@beamapp.dev',
      calendarName: 'work',
      title: 'Product Revamp Sync',
      ...mkSpan(0, 11, 45, 30),
      hangoutLink: 'https://meet.google.com/kwa-beam-sync',
      description: 'Review stacked header tabs and alert queue priority.',
      colorHex: '#286EF9',
    },
    {
      id: 'evt-crit',
      accountEmail: 'karan@beamapp.dev',
      calendarName: 'work',
      title: 'Design Crit · Pill States',
      ...mkSpan(0, 14, 0, 45),
      location: 'https://zoom.us/j/94218051234',
      description: 'Walk through quiet fade and shelf badge proportions.',
      colorHex: '#894EF0',
    },
    {
      id: 'evt-coffee',
      accountEmail: 'karan@gmail.com',
      calendarName: 'personal',
      title: 'Coffee with Dev',
      ...mkSpan(0, 16, 30, 45),
      location: 'Blue Bottle Coffee, 315 Linden St',
      description: 'Catch up on Windows native bridge benchmarks.',
      colorHex: '#FB7C01',
    },
    {
      id: 'evt-dentist',
      accountEmail: 'karan@gmail.com',
      calendarName: 'personal',
      title: 'Dentist Checkup',
      ...mkSpan(1, 10, 30, 45),
      location: 'SOMA Dental Studio, 540 Howard St',
      colorHex: '#10A760',
    },
    {
      id: 'evt-retro',
      accountEmail: 'karan@beamapp.dev',
      calendarName: 'work',
      title: 'Sprint Retro',
      ...mkSpan(2, 15, 0, 45),
      description: 'Join room: https://teams.microsoft.com/l/meetup-join/beam-retro',
      colorHex: '#286EF9',
    },
    {
      id: 'evt-dinner',
      accountEmail: 'karan@gmail.com',
      calendarName: 'personal',
      title: 'Dinner with Maya',
      ...mkSpan(4, 19, 30, 90),
      location: 'Nopa, 560 Divisadero St',
      colorHex: '#F12B93',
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
    accentColor: '#10A760',
  },
  {
    id: 'trk-2',
    title: 'Starboy',
    artist: 'The Weeknd, Daft Punk',
    album: 'Starboy',
    durationSec: 230,
    sourceApp: 'Spotify',
    accentColor: '#10A760',
  },
  {
    id: 'trk-3',
    title: 'Resonance',
    artist: 'HOME',
    album: 'Odyssey',
    durationSec: 212,
    sourceApp: 'Chrome',
    accentColor: '#286EF9',
  },
  {
    id: 'trk-4',
    title: 'Nightcall',
    artist: 'Kavinsky',
    album: 'OutRun',
    durationSec: 258,
    sourceApp: 'Spotify',
    accentColor: '#10A760',
  },
  {
    id: 'trk-5',
    title: 'Genesis (Live Stem)',
    artist: 'Justice',
    album: 'Cross',
    durationSec: 234,
    sourceApp: 'VLC',
    accentColor: '#FB7C01',
  },
];

export const SEED_SPOTIFY_PLAYLISTS: MusicPlaylist[] = [
  {
    id: 'pl-focus',
    name: 'Deep Work Synth',
    trackCount: 28,
    accentColor: '#10A760',
    leadTrackId: 'trk-1',
  },
  {
    id: 'pl-late',
    name: 'Late Night Build',
    trackCount: 19,
    accentColor: '#894EF0',
    leadTrackId: 'trk-4',
  },
  {
    id: 'pl-sprint',
    name: 'Morning Shipping',
    trackCount: 34,
    accentColor: '#286EF9',
    leadTrackId: 'trk-2',
  },
];

export const SEED_SHELF_ITEMS: ShelfItem[] = [
  {
    id: 'sh-1',
    path: 'C:\\Users\\karan\\Desktop\\beam-launch-deck.pdf',
    name: 'beam-launch-deck.pdf',
    sizeBytes: 2_480_000,
    isDir: false,
    missing: false,
    addedAtMs: SEED_ANCHOR_MS - 45 * 60_000,
  },
  {
    id: 'sh-2',
    path: 'C:\\Users\\karan\\Projects\\beam\\beam-mark-b.svg',
    name: 'beam-mark-b.svg',
    sizeBytes: 4_120,
    isDir: false,
    missing: false,
    addedAtMs: SEED_ANCHOR_MS - 18 * 60_000,
  },
  {
    id: 'sh-3',
    path: 'C:\\Users\\karan\\Exports\\release-notes-v0.9',
    name: 'release-notes-v0.9',
    sizeBytes: 0,
    isDir: true,
    missing: false,
    addedAtMs: SEED_ANCHOR_MS - 6 * 60_000,
  },
];

/** Builds initial clipboard history items relative to nowMs. */
export function buildSeedClipboardItems(nowMs: number): ClipboardItem[] {
  return [
    {
      id: 'clip-1',
      kind: 'link',
      content: 'https://meet.google.com/kwa-beam-sync',
      sourceApp: 'Chrome',
      sourceColor: '#286EF9',
      pinned: true,
      createdAtMs: nowMs - 2 * 60_000,
    },
    {
      id: 'clip-2',
      kind: 'text',
      content: 'npx electron-builder --win nsis',
      sourceApp: 'VS Code',
      sourceColor: '#894EF0',
      pinned: false,
      createdAtMs: nowMs - 14 * 60_000,
    },
    {
      id: 'clip-3',
      kind: 'text',
      content: '#286EF9 · #FB7C01 · #894EF0 · #F12B93 · #10A760 · #E5A915',
      sourceApp: 'Figma',
      sourceColor: '#F12B93',
      pinned: true,
      createdAtMs: nowMs - 52 * 60_000,
    },
    {
      id: 'clip-4',
      kind: 'text',
      content: '{"hotkey":"Alt+Space","restAnchor":"bottom-center"}',
      sourceApp: 'Windows Terminal',
      sourceColor: '#10A760',
      pinned: false,
      createdAtMs: nowMs - 3 * 3_600_000,
    },
    {
      id: 'clip-5',
      kind: 'file',
      content: 'C:\\Users\\karan\\Downloads\\beam-setup-v0.9.4-x64.exe',
      sourceApp: 'Explorer',
      sourceColor: '#E5A915',
      pinned: false,
      createdAtMs: nowMs - 26 * 3_600_000,
    },
  ];
}

/** Builds initial download items with real Zone.Identifier INI payloads parsed live. */
export function buildSeedDownloads(nowMs: number): DownloadItem[] {
  const rawRecords: Array<Omit<DownloadItem, 'sourceDomain'>> = [
    {
      id: 'dl-1',
      fileName: 'beam-setup-v0.9.4-x64.exe',
      path: 'C:\\Users\\karan\\Downloads\\beam-setup-v0.9.4-x64.exe',
      sizeBytes: 68_420_000,
      downloadedAtMs: nowMs - 12 * 60_000,
      zoneIdentifierRaw:
        '[ZoneTransfer]\r\nZoneId=3\r\nReferrerUrl=https://github.com/beam-app/beam/releases\r\nHostUrl=https://objects.githubusercontent.com/github-production-release-asset/beam-setup-v0.9.4-x64.exe',
      category: 'Installer',
    },
    {
      id: 'dl-2',
      fileName: 'q4-product-roadmap.pdf',
      path: 'C:\\Users\\karan\\Downloads\\q4-product-roadmap.pdf',
      sizeBytes: 4_180_000,
      downloadedAtMs: nowMs - 38 * 60_000,
      zoneIdentifierRaw:
        '[ZoneTransfer]\r\nZoneId=3\r\nReferrerUrl=https://drive.google.com/\r\nHostUrl=https://drive.usercontent.google.com/download?id=beam-q4-roadmap',
      category: 'Document',
    },
    {
      id: 'dl-3',
      fileName: 'pill-states-mockup.png',
      path: 'C:\\Users\\karan\\Downloads\\pill-states-mockup.png',
      sizeBytes: 1_840_000,
      downloadedAtMs: nowMs - 95 * 60_000,
      zoneIdentifierRaw:
        '[ZoneTransfer]\r\nZoneId=3\r\nHostUrl=https://cdn.discordapp.com/attachments/1029/9910/pill-states-mockup.png',
      category: 'Image',
    },
    {
      id: 'dl-4',
      fileName: 'design-tokens-export.zip',
      path: 'C:\\Users\\karan\\Downloads\\design-tokens-export.zip',
      sizeBytes: 942_000,
      downloadedAtMs: nowMs - 5 * 3_600_000,
      zoneIdentifierRaw:
        '[ZoneTransfer]\r\nZoneId=3\r\nReferrerUrl=https://www.figma.com/file/beam-obsidian\r\nHostUrl=https://www.figma.com/exports/design-tokens-export.zip',
      category: 'Archive',
    },
    {
      id: 'dl-5',
      fileName: 'spec-review-notes.md',
      path: 'C:\\Users\\karan\\Downloads\\spec-review-notes.md',
      sizeBytes: 28_400,
      downloadedAtMs: nowMs - 29 * 3_600_000,
      zoneIdentifierRaw:
        '[ZoneTransfer]\r\nZoneId=3\r\nHostUrl=https://files.slack.com/files-pri/T01BEAM/spec-review-notes.md',
      category: 'Document',
    },
    {
      id: 'dl-6',
      fileName: 'local-archive.tar.gz',
      path: 'C:\\Users\\karan\\Downloads\\local-archive.tar.gz',
      sizeBytes: 12_600_000,
      downloadedAtMs: nowMs - 48 * 3_600_000,
      zoneIdentifierRaw: '[ZoneTransfer]\r\nZoneId=3',
      category: 'Archive',
    },
  ];

  return rawRecords.map((record) => ({
    ...record,
    sourceDomain: extractSourceDomain(record.zoneIdentifierRaw),
  }));
}

/** Builds initial alert queue items so the Pill demonstrates non-stacking priority queue advancement. */
export function buildSeedAlerts(nowMs: number): QueuedAlert[] {
  return [
    {
      id: 'alt-meeting-now',
      kind: 'meeting_now',
      priority: 1,
      title: 'Product Revamp Sync',
      subtitle: 'Google Meet · karan@beamapp.dev',
      joinUrl: 'https://meet.google.com/kwa-beam-sync',
      triggerAtMs: nowMs - 30_000,
      status: 'active',
    },
    {
      id: 'alt-ttl-coffee',
      kind: 'time_to_leave',
      priority: 2,
      title: 'Leave in 12m · Coffee with Dev',
      subtitle: '18m drive + 10m buffer · Blue Bottle Coffee',
      triggerAtMs: nowMs - 15_000,
      status: 'queued',
    },
    {
      id: 'alt-upcoming-crit',
      kind: 'upcoming_reminder',
      priority: 3,
      title: 'Design Crit · Pill States',
      subtitle: 'Starts in 2h · Zoom',
      joinUrl: 'https://zoom.us/j/94218051234',
      triggerAtMs: nowMs - 5_000,
      status: 'queued',
    },
  ];
}

export const DEFAULT_BEAM_SETTINGS: BeamSettings = {
  originAddress: '548 Market St, San Francisco, CA',
  defaultLeadBufferMin: 10,
  hotkey: 'Alt+Space',
  autoHideFullscreen: true,
  quietFadeSeconds: 8,
  restAnchor: 'bottom-center',
  blockedClipboardApps: ['keepassxc', 'protonpass'],
};
