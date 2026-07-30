import type { BeamView } from '../components/beam-shell/types';

export const SITE_URL = 'https://usebeam.app';
export const SITE_TITLE = 'beam — Floating command pill for Windows 11.';
export const SITE_DESCRIPTION =
  'Calendar with meeting and leave alerts, Spotify and Now Playing controls, a restart-proof file shelf, searchable clipboard history, and source-grouped downloads—one Alt + Space away.';

export const RELEASE_URL = 'https://github.com/kwakhare/Beam/releases/latest';
export const REPO_URL = 'https://github.com/kwakhare/Beam';
export const DOWNLOAD_URL = RELEASE_URL;

export type FeatureAccent = 'orange' | 'cobalt' | 'gold' | 'ink' | 'emerald';

export interface FeatureWalkthrough {
  id: BeamView;
  tabLabel: string;
  title: string;
  summary: string;
  compactSummary: string;
  shortcut: string;
  accent: FeatureAccent;
}

export const FEATURE_WALKTHROUGHS: FeatureWalkthrough[] = [
  {
    id: 'today',
    tabLabel: 'Today',
    title: 'Today & Quick Timer',
    summary:
      'See your next meeting, active music, recent files, and a sleep-safe countdown timer in one calm view.',
    compactSummary: 'Next meeting, active music, shelf, and sleep-safe timer.',
    shortcut: '> timer 25m',
    accent: 'orange',
  },
  {
    id: 'calendar',
    tabLabel: 'Calendar',
    title: 'Calendar & Leave Alerts',
    summary:
      'Personal and work Google Calendars together, with one-click Meet, Zoom, or Teams links and timely alerts to leave.',
    compactSummary: 'Multi-account agenda, one-click join links, and leave alerts.',
    shortcut: 'Ctrl + 2',
    accent: 'cobalt',
  },
  {
    id: 'files',
    tabLabel: 'Files',
    title: 'Shelf & Downloads',
    summary:
      'Keep files handy across restarts without duplicating them, alongside recent downloads grouped by the website they came from.',
    compactSummary: 'Restart-proof file shelf and site-grouped downloads.',
    shortcut: 'Ctrl + 3',
    accent: 'gold',
  },
  {
    id: 'clipboard',
    tabLabel: 'Clipboard',
    title: 'Clipboard History',
    summary:
      'Search everything you have copied—text, links, and files—see where and when you copied it, pin favorites, and paste right back.',
    compactSummary: 'Searchable text, link, and file history with quick pins.',
    shortcut: 'Ctrl + 4',
    accent: 'ink',
  },
  {
    id: 'music',
    tabLabel: 'Music',
    title: 'Music & Spotify',
    summary:
      'Play, pause, skip, and scrub any audio playing on Windows, or connect Spotify to search and play tracks directly.',
    compactSummary: 'Universal media controls plus direct Spotify search.',
    shortcut: 'Ctrl + 5',
    accent: 'emerald',
  },
];

export interface PrivacyProof {
  title: string;
  body: string;
}

export const PRIVACY_PROOFS: PrivacyProof[] = [
  {
    title: 'Windows DPAPI',
    body: 'OAuth tokens encrypted by the OS user key.',
  },
  {
    title: 'Local SQLite',
    body: 'Shelf paths, clips, and calendar cache stay in %APPDATA%\\Beam\\beam.db.',
  },
  {
    title: 'Password-App Guard',
    body: 'Automatically ignores password managers and sensitive clipboard flags.',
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
    a: 'Beam rests as a slim pill just above your centered Windows 11 taskbar, clear of browser tabs and window title bars. Click the pill or press Alt + Space to open the 600px adaptive panel, switch views, or run a > quick command—then press Esc or click outside to collapse.',
  },
  {
    q: 'Why does Beam keep a slim icon rail on the left?',
    a: 'Every tool—Today, Calendar, Files, Clipboard, Music, and Settings—stays one click or Ctrl + 1–5 shortcut away along the left rail without nested sub-menus. Search appears contextually inside Clipboard and Music, while typing > runs quick commands like > timer 25m.',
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
  { label: 'Display', value: '100–150%+ DPI' },
  { label: 'Panel Frame', value: '600px adaptive panel' },
  { label: 'Shortcut', value: 'Alt + Space' },
  { label: 'Storage', value: 'SQLite + DPAPI' },
  { label: 'Backend', value: 'No backend' },
];
