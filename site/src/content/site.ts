import type { BeamView } from '../components/beam-shell/types';

export const SITE_URL = 'https://usebeam.app';
export const SITE_TITLE = 'beam — Floating command pill for Windows 11.';
export const SITE_DESCRIPTION =
  'Calendar with meeting and leave alerts, Spotify and Now Playing controls, a restart-proof file shelf, searchable clipboard history, and source-grouped downloads—one Alt + Space away.';

export const RELEASE_URL = 'https://github.com/kwakhare/Beam/releases/latest';
export const REPO_URL = 'https://github.com/kwakhare/Beam';
export const DOWNLOAD_URL = RELEASE_URL;

export interface FeatureWalkthrough {
  id: BeamView;
  title: string;
  summary: string;
  shortcut: string;
}

export const FEATURE_WALKTHROUGHS: FeatureWalkthrough[] = [
  {
    id: 'today',
    title: 'Today & Quick Timer',
    summary:
      'See your next meeting, active music, recent files, and a sleep-safe countdown timer in one calm view.',
    shortcut: '> timer 25m',
  },
  {
    id: 'calendar',
    title: 'Calendar & Leave Alerts',
    summary:
      'Personal and work Google Calendars together, with one-click Meet, Zoom, or Teams links and timely alerts to leave.',
    shortcut: 'Ctrl + 2',
  },
  {
    id: 'files',
    title: 'Shelf & Downloads',
    summary:
      'Keep files handy across restarts without duplicating them, alongside recent downloads grouped by the website they came from.',
    shortcut: 'Ctrl + 3',
  },
  {
    id: 'clipboard',
    title: 'Clipboard History',
    summary:
      'Search everything you have copied—text, links, and files—see where and when you copied it, pin favorites, and paste right back.',
    shortcut: 'Ctrl + 4',
  },
  {
    id: 'music',
    title: 'Music & Spotify',
    summary:
      'Play, pause, skip, and scrub any audio playing on Windows, or connect Spotify to search and play tracks directly.',
    shortcut: 'Ctrl + 5',
  },
];

export const TRUST_POINTS = [
  {
    title: 'Zero Beam servers',
    body: 'Google Calendar and Spotify connect directly from your Windows PC—never through a Beam backend.',
  },
  {
    title: 'Encrypted on your PC',
    body: 'Your shelf, clipboard history, and sign-in tokens stay in local storage protected by Windows encryption.',
  },
  {
    title: 'Password-app guards',
    body: 'Automatically skips sensitive clipboard entries and blocks password managers so secrets stay out of history.',
  },
  {
    title: 'Out of your way',
    body: 'Rests quietly as a compact pill above the taskbar, hides during fullscreen apps, and opens when you call it.',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'How does Beam stay out of the way while I work?',
    a: 'Beam rests as a slim pill just above your centered Windows 11 taskbar, clear of browser tabs and window title bars. Click the pill or press Alt + Space to open the 600px adaptive panel, search across everything, or run a > command—then press Esc or click outside to collapse.',
  },
  {
    q: 'Why does Beam have single-level tabs instead of nested menus?',
    a: 'Every tool—Today, Calendar, Files, Clipboard, and Music—lives one click or shortcut away along the top tab strip, while the global Search & > Command bar lets you filter or trigger actions from anywhere without hunting through sub-menus.',
  },
  {
    q: 'What does "alerts that queue instead of stacking" mean?',
    a: 'If a timer ends while a meeting or Time-to-Leave reminder arrives, Beam displays only the single most urgent alert on the pill. Dismissing or snoozing cleanly promotes the next reminder instead of flooding your screen.',
  },
  {
    q: 'Does Shelf duplicate my files on disk?',
    a: 'No. Beam keeps references to your existing files across restarts with zero extra disk space used, and clearly marks an item if the original file is moved or deleted.',
  },
  {
    q: 'How does Beam group downloads by where they came from?',
    a: 'Windows browsers save the source website with each downloaded file. Beam reads that built-in Windows tag locally—with no browser extension required—to group downloads under sites like github.com, drive.google.com, or discord.com.',
  },
  {
    q: 'Do I need Spotify Premium?',
    a: 'Universal playback controls work for any media app on Windows without an account. Searching and starting specific tracks directly through Spotify requires a Spotify Premium account.',
  },
];

export const DOWNLOAD_SPECS = [
  { label: 'OS', value: 'Windows 11 (x64)' },
  { label: 'Display', value: 'DPI aware (100% – 150%+)' },
  { label: 'Panel Frame', value: '600px adaptive Hardware Paper' },
  { label: 'Shortcut', value: 'Alt + Space · > Commands' },
  { label: 'Storage', value: 'Local SQLite + Windows DPAPI' },
  { label: 'Backend', value: 'None (Direct desktop sign-in)' },
];
