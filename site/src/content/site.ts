export const SITE_URL = 'https://usebeam.app';
export const SITE_TITLE = 'beam — Your Windows 11 floating command pill.';
export const SITE_DESCRIPTION =
  'Google Calendar with Time-to-Leave & queued alerts, plain-English capture, Spotify & Now Playing, persistent file shelf, searchable clipboard history, and source-grouped downloads—12px above your taskbar.';

export const RELEASE_URL = 'https://github.com/kwakhare/Beam/releases/latest';
export const REPO_URL = 'https://github.com/kwakhare/Beam';
export const DOWNLOAD_URL = RELEASE_URL;

export type AccentKey = 'cobalt' | 'orange' | 'violet' | 'pink' | 'emerald' | 'gold';

export interface BentoFeature {
  id: string;
  accent: AccentKey;
  hex: string;
  eyebrow: string;
  title: string;
  summary: string;
  highlights: string[];
  widthHint: string;
}

export const BENTO_FEATURES: BentoFeature[] = [
  {
    id: 'calendar',
    accent: 'cobalt',
    hex: '#286EF9',
    eyebrow: 'Google Calendar + Join Links',
    title: 'Real calendar with non-stacking alerts',
    summary:
      'Sync personal and work Google Calendars in one agenda + month view. Auto-detects Meet, Zoom, and Teams links for 1-click Join—and queues overlapping alerts cleanly instead of stacking banners.',
    highlights: ['Multi-account PKCE sync', '1-click Meet / Zoom / Teams', 'Priority alert queue'],
    widthHint: '540px wide view',
  },
  {
    id: 'ttl',
    accent: 'orange',
    hex: '#FB7C01',
    eyebrow: 'Time-to-Leave & Quick Timer',
    title: 'Know when to head out before you run late',
    summary:
      'When an event has a physical address, Beam calculates real travel time from your saved origin and triggers a Time-to-Leave takeover on the pill—plus sleep-safe quick timers.',
    highlights: ['Address-aware travel time', 'Configurable buffer fallback', 'Snooze 5m or Dismiss'],
    widthHint: 'Pill takeover',
  },
  {
    id: 'capture',
    accent: 'violet',
    hex: '#894EF0',
    eyebrow: 'Plain-English Capture',
    title: 'Type naturally, watch the date fill in',
    summary:
      'Hit Alt + Space and type "call mom tomorrow 5pm". Beam parses the title, date, time, and duration offline in real time and saves straight to Google Calendar (or queues if offline).',
    highlights: ['Offline live NLP chips', 'Event or reminder toggle', 'Instant "25m" timers'],
    widthHint: '380px compact bar',
  },
  {
    id: 'clipboard',
    accent: 'pink',
    hex: '#F12B93',
    eyebrow: 'Clipboard History',
    title: 'Searchable history with source & age tags',
    summary:
      'Saves text, links, images, and copied files with the exact source app badge and relative age. Pin favorites permanently and paste straight back into your previous window.',
    highlights: ['200 unpinned + unlimited pins', 'Password-app exclusions', 'Focus-restored Ctrl+V'],
    widthHint: '440px medium view',
  },
  {
    id: 'spotify',
    accent: 'emerald',
    hex: '#10A760',
    eyebrow: 'Spotify + Now Playing',
    title: 'Search Spotify or control any playing app',
    summary:
      'Universal Windows SMTC controls handle play, pause, skip, seek, and volume for any media. Connect Spotify to search songs and start playback—auto-waking the local app if idle.',
    highlights: ['Universal SMTC transport', 'Spotify track & playlist play', 'Auto-wake desktop client'],
    widthHint: '440px medium view',
  },
  {
    id: 'shelf-downloads',
    accent: 'gold',
    hex: '#E5A915',
    eyebrow: 'Shelf & Source Downloads',
    title: 'Survives restarts. Downloads grouped by origin.',
    summary:
      'Drop files onto Beam, close Windows, and find them intact tomorrow—Copy all in one go or drag out anywhere. Downloads automatically group by the site or app they came from.',
    highlights: ['Path-only SQLite shelf', 'Single CF_HDROP Copy All', 'NTFS Zone.Identifier groups'],
    widthHint: '380px / 540px adaptive',
  },
];

export const TRUST_POINTS = [
  {
    title: 'Zero Beam servers',
    body: 'Google Calendar and Spotify authenticate directly from your PC via desktop PKCE OAuth. No relay server ever sees your events, tokens, or searches.',
    accent: '#286EF9',
  },
  {
    title: 'DPAPI + SQLite on disk',
    body: 'Shelf paths, clipboard history, and offline captures live in local SQLite. OAuth refresh tokens are encrypted with Windows DPAPI.',
    accent: '#10A760',
  },
  {
    title: 'Built for privacy',
    body: 'Clipboard watcher respects Windows exclusion flags and lets you block password managers so sensitive copies never touch disk.',
    accent: '#F12B93',
  },
  {
    title: 'Calm & lightweight',
    body: 'Rests 12px above the Windows 11 taskbar, hides during fullscreen games or video, and dynamically sizes to only what you open.',
    accent: '#FB7C01',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Why does Beam sit at the bottom-center by default?',
    a: 'Windows apps put tabs, address bars, and window controls at the top. Resting 12px above the centered Windows 11 taskbar keeps Beam close to your cursor without covering browser tabs or VS Code title bars—and you can still drag and snap it anywhere.',
  },
  {
    q: 'What does "alerts that queue instead of stacking" mean?',
    a: 'When a timer finishes at the same time as a Time-to-Leave or meeting reminder, Beam shows only the highest-priority alert on the pill. Clicking Join, Snooze 5m, or Dismiss cleanly pops the next alert.',
  },
  {
    q: 'Does Shelf duplicate my files on disk?',
    a: 'No. Beam stores only file path references in local SQLite across restarts (0 MB file duplication). If you move or delete an original file, Beam badges it as Missing without breaking valid files.',
  },
  {
    q: 'How does Beam know where a download came from?',
    a: 'Windows browsers write a hidden NTFS Zone.Identifier stream (HostUrl / ReferrerUrl) onto downloaded files. Beam reads that local metadata—no browser extension required—to group files by github.com, drive.google.com, or discord.com.',
  },
  {
    q: 'Do I need Spotify Premium for Spotify Connect?',
    a: 'Universal Now Playing controls (Play/Pause, Skip, Seek, Volume) work for Spotify, Apple Music, and browsers with zero account via Windows SMTC. Searching and triggering specific songs via the Spotify Web API requires Spotify Premium per Spotify rules.',
  },
  {
    q: 'Is there a light theme for the Windows app?',
    a: 'Not in this release. The desktop pill and adaptive panel are crafted exclusively in dark mode, while the website uses warm off-white (#F5F5F3) to showcase it clearly.',
  },
];

export const DOWNLOAD_SPECS = [
  { label: 'OS', value: 'Windows 11 (x64)' },
  { label: 'DPI Scaling', value: '100% – 150%+' },
  { label: 'Theme', value: 'Dark App Shell' },
  { label: 'Memory Target', value: '< 180 MB combined' },
  { label: 'Storage', value: 'Local SQLite + DPAPI' },
  { label: 'Backend', value: 'None (Direct PKCE)' },
];
