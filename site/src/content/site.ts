export const SITE_URL = 'https://usebeam.app';
export const SITE_TITLE = 'beam — Floating Windows 11 command pill.';
export const SITE_DESCRIPTION =
  'Calendar, Spotify, Shelf, Clipboard, Downloads — one Alt + Space away.';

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
    eyebrow: 'Google Calendar',
    title: 'Agenda, month grid, and 1-click Join',
    summary:
      'Sync personal and work Google accounts. Join Meet, Zoom, or Teams in one click with alerts that queue cleanly.',
    highlights: ['Multi-account PKCE', '1-click Join', 'Queued alerts'],
    widthHint: '540px wide',
  },
  {
    id: 'ttl',
    accent: 'orange',
    hex: '#FB7C01',
    eyebrow: 'Time-to-Leave',
    title: 'Leave on time for physical events',
    summary:
      'Checks real drive time for events with an address and takes over the pill before you run late. Includes quick timers.',
    highlights: ['Live travel time', 'Snooze 5m', 'Quick timers'],
    widthHint: 'Pill takeover',
  },
  {
    id: 'capture',
    accent: 'violet',
    hex: '#894EF0',
    eyebrow: 'Quick Capture',
    title: 'Plain English to Calendar',
    summary:
      'Type "call mom tomorrow 5pm" or "25m". Beam parses date, time, and duration offline, then saves or queues.',
    highlights: ['Offline NLP', 'Events & reminders', '"25m" timers'],
    widthHint: '380px bar',
  },
  {
    id: 'clipboard',
    accent: 'pink',
    hex: '#F12B93',
    eyebrow: 'Clipboard',
    title: 'Searchable history with source tags',
    summary:
      'Saves text, links, images, and files with app name and age. Pin favorites and paste back to your last window.',
    highlights: ['200 items + pins', 'App exclusions', 'Enter to paste'],
    widthHint: '440px view',
  },
  {
    id: 'spotify',
    accent: 'emerald',
    hex: '#10A760',
    eyebrow: 'Spotify & Media',
    title: 'Search Spotify or control any player',
    summary:
      'Play, pause, skip, and seek via Windows SMTC. Connect Spotify to search tracks and wake playback.',
    highlights: ['Windows SMTC', 'Spotify search', 'Auto-wake app'],
    widthHint: '440px view',
  },
  {
    id: 'shelf-downloads',
    accent: 'gold',
    hex: '#E5A915',
    eyebrow: 'Shelf & Downloads',
    title: 'Persistent shelf and grouped downloads',
    summary:
      'Drop files onto Beam across restarts with 0 MB duplication. Downloads auto-group by source domain.',
    highlights: ['SQLite path shelf', 'CF_HDROP Copy all', 'Origin grouping'],
    widthHint: '380px / 540px',
  },
];

export const TRUST_POINTS = [
  {
    title: 'Zero Beam servers',
    body: 'Google and Spotify sign in directly via desktop PKCE OAuth. Nothing routes through Beam.',
    accent: '#286EF9',
  },
  {
    title: 'Local SQLite + DPAPI',
    body: 'Shelf paths, clipboard history, and offline captures stay in SQLite. Tokens use Windows DPAPI.',
    accent: '#10A760',
  },
  {
    title: 'Privacy controls',
    body: 'Honors Windows clipboard exclusion flags and blocks password managers from history.',
    accent: '#F12B93',
  },
  {
    title: 'Light on your desktop',
    body: 'Rests 12px above the Windows 11 taskbar and hides automatically during fullscreen.',
    accent: '#FB7C01',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Why does Beam sit at the bottom-center?',
    a: 'Windows apps put tabs and title bars at the top. Sitting 12px above the taskbar keeps Beam close to your cursor without covering browser tabs or VS Code—and you can drag it anywhere.',
  },
  {
    q: 'What does "queued alerts" mean?',
    a: 'If a timer ends alongside a meeting or Time-to-Leave alert, Beam shows only the highest-priority alert. Join, Snooze, or Dismiss reveals the next one.',
  },
  {
    q: 'Does Shelf duplicate my files on disk?',
    a: 'No. Beam stores only file paths in local SQLite (0 MB duplicated). Moved or deleted files show a Missing badge.',
  },
  {
    q: 'How does Beam group downloads by source?',
    a: 'Windows browsers write an NTFS Zone.Identifier stream onto downloaded files. Beam reads that local metadata—no browser extension needed.',
  },
  {
    q: 'Do I need Spotify Premium?',
    a: 'Universal Now Playing controls work with any media player via Windows SMTC without an account. Searching and playing specific Spotify tracks requires Spotify Premium.',
  },
  {
    q: 'Is there a light theme for the desktop app?',
    a: 'No. The desktop pill and panel are dark-only.',
  },
];

export const DOWNLOAD_SPECS = [
  { label: 'OS', value: 'Windows 11 (x64)' },
  { label: 'DPI', value: '100% – 150%+' },
  { label: 'Theme', value: 'Dark App Shell' },
  { label: 'Memory', value: '< 180 MB' },
  { label: 'Storage', value: 'SQLite + DPAPI' },
  { label: 'Backend', value: 'Direct PKCE' },
];
