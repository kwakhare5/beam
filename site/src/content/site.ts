export const SITE_URL = 'https://usebeam.app';
export const SITE_TITLE = 'beam — Floating command pill for Windows 11.';
export const SITE_DESCRIPTION =
  'Google Calendar with Time-to-Leave and queued alerts, plain-English capture, Spotify & Now Playing, restart-proof file shelf, searchable clipboard history, and source-grouped downloads.';

export const RELEASE_URL = 'https://github.com/kwakhare/Beam/releases/latest';
export const REPO_URL = 'https://github.com/kwakhare/Beam';
export const DOWNLOAD_URL = RELEASE_URL;

export interface BentoFeature {
  id: string;
  eyebrow: string;
  title: string;
  summary: string;
  widthHint: string;
}

export const BENTO_FEATURES: BentoFeature[] = [
  {
    id: 'calendar',
    eyebrow: 'Calendar',
    title: 'Events, Join links & queued alerts',
    summary:
      'Personal and work Google Calendars in one view. Auto-detects Meet, Zoom, and Teams links and shows one alert at a time instead of stacking.',
    widthHint: '520px',
  },
  {
    id: 'ttl',
    eyebrow: 'Time-to-Leave',
    title: 'Leave alerts & quick timers',
    summary:
      'Calculates travel time for physical addresses with a lead buffer, plus sleep-safe countdown timers.',
    widthHint: 'Pill',
  },
  {
    id: 'capture',
    eyebrow: 'Plain-English Capture',
    title: 'Type naturally, date fills in',
    summary:
      'Type "call mom tomorrow 5pm" or "25m" in the Alt + Space bar to schedule or start a timer instantly.',
    widthHint: 'Auto',
  },
  {
    id: 'clipboard',
    eyebrow: 'Clipboard History',
    title: 'Searchable history with source & age',
    summary:
      'Tracks text, links, and copied files with source app and age. Pin favorites and paste right back.',
    widthHint: '520px',
  },
  {
    id: 'spotify',
    eyebrow: 'Spotify & Now Playing',
    title: 'Control any player or play Spotify',
    summary:
      'Windows SMTC controls play/pause, skip, and seek for any app. Connect Spotify to play tracks directly.',
    widthHint: '520px',
  },
  {
    id: 'shelf-downloads',
    eyebrow: 'Shelf & Downloads',
    title: 'Survives restarts. Grouped by source.',
    summary:
      'Stash files across restarts, copy all in one go, or drag out anywhere. Downloads group by origin domain.',
    widthHint: '520px',
  },
];

export const TRUST_POINTS = [
  {
    title: 'Zero Beam servers',
    body: 'Google Calendar and Spotify authenticate directly from your PC via desktop PKCE OAuth.',
  },
  {
    title: 'Local SQLite + DPAPI',
    body: 'Shelf paths and clipboard history stay in local SQLite; tokens encrypt via Windows DPAPI.',
  },
  {
    title: 'Password-app guards',
    body: 'Skips Windows clipboard exclusion flags and blocks password managers automatically.',
  },
  {
    title: 'Pill-first footprint',
    body: 'Rests 12px above the Windows 11 taskbar, hides on fullscreen apps, and opens on click.',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'Why does Beam start as a small pill at the bottom?',
    a: 'Resting 12px above the centered Windows 11 taskbar stays out of browser tabs and title bars. Click the pill or press Alt + Space when you need it, then click outside or Esc to collapse.',
  },
  {
    q: 'What does "alerts that queue instead of stacking" mean?',
    a: 'If a timer ends alongside a Time-to-Leave or meeting alert, Beam shows only the highest-priority alert on the pill. Dismissing or snoozing promotes the next alert cleanly.',
  },
  {
    q: 'Does Shelf duplicate my files on disk?',
    a: 'No. Beam stores file paths only in local SQLite across restarts (0 MB duplication) and flags moved or deleted originals as Missing.',
  },
  {
    q: 'How does Beam group downloads by where they came from?',
    a: 'Windows browsers stamp an NTFS Zone.Identifier stream on downloads. Beam reads that local metadata—with no browser extension—to group by github.com, drive.google.com, or discord.com.',
  },
  {
    q: 'Do I need Spotify Premium?',
    a: 'Universal Now Playing controls work for any media app with no account via Windows SMTC. Searching and playing specific tracks via the Spotify Web API requires Spotify Premium.',
  },
  {
    q: 'Why is the open panel 520px × 320px?',
    a: 'Keeping one consistent 520px × 320px frame with a slim left icon rail prevents jumping between views while giving every calendar, list, and file shelf plenty of breathing room.',
  },
];

export const DOWNLOAD_SPECS = [
  { label: 'OS', value: 'Windows 11 (x64)' },
  { label: 'DPI Scaling', value: '100% – 150%+' },
  { label: 'Theme', value: 'Light Hardware Paper' },
  { label: 'Memory Target', value: '< 180 MB combined' },
  { label: 'Storage', value: 'Local SQLite + DPAPI' },
  { label: 'Backend', value: 'None (Direct PKCE)' },
];
