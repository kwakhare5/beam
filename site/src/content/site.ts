import type { BeamView } from '@ui/components/beam-shell/types';

export const SITE_URL = 'https://usebeam.app';
export const SITE_TITLE = 'beam — Floating quick bar for Windows 11.';
export const SITE_DESCRIPTION =
  'Your calendar, music, saved files, clipboard history, and recent downloads — one Alt + Space away on Windows 11.';

export const RELEASE_URL = 'https://github.com/kwakhare5/beam/releases/latest';
export const REPO_URL = 'https://github.com/kwakhare5/beam';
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
    title: 'Today & Timer',
    summary: 'See your next meeting, music, recent files, and a timer in one simple view.',
    compactSummary: 'Next meeting, music, saved files, and timer.',
    shortcut: '> timer 25m',
    accent: 'orange',
  },
  {
    id: 'calendar',
    tabLabel: 'Calendar',
    title: 'Calendar & Leave Alerts',
    summary:
      'Personal and work Google Calendars in one place, with one-click meeting joins and alerts when it is time to leave.',
    compactSummary: 'All your calendars, one-click join, and leave alerts.',
    shortcut: 'Ctrl + 2',
    accent: 'cobalt',
  },
  {
    id: 'files',
    tabLabel: 'Files',
    title: 'Shelf & Downloads',
    summary:
      'Keep important files close without making copies, right beside your downloads grouped by the website they came from.',
    compactSummary: 'Saved files and downloads grouped by website.',
    shortcut: 'Ctrl + 3',
    accent: 'gold',
  },
  {
    id: 'clipboard',
    tabLabel: 'Clipboard',
    title: 'Clipboard History',
    summary:
      'Find anything you copied — text, links, images, or files — pin your favorites, and paste right back where you were typing.',
    compactSummary: 'Search everything you copied, pin items, and paste fast.',
    shortcut: 'Ctrl + 4',
    accent: 'ink',
  },
  {
    id: 'music',
    tabLabel: 'Music',
    title: 'Music & Spotify',
    summary:
      'Control any music or video playing on Windows, or connect Spotify to search and play songs directly.',
    compactSummary: 'Play/pause any Windows audio plus Spotify search.',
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
    title: 'Locked by Windows',
    body: 'Your account sign-ins are encrypted on your PC using your Windows login.',
  },
  {
    title: 'Saved only on your PC',
    body: 'Your shelf, copied items, and calendar live in a private folder on your computer.',
  },
  {
    title: 'Skips password apps',
    body: 'Automatically ignores password managers so secrets never enter your clipboard history.',
  },
];

export const TRUST_POINTS = [
  {
    title: 'No Beam servers',
    body: 'Google Calendar and Spotify connect straight from your Windows PC — nothing passes through us.',
  },
  {
    title: 'Encrypted on your PC',
    body: 'Your saved files, clipboard history, and sign-ins stay on your computer and are protected by Windows.',
  },
  {
    title: 'Skips passwords',
    body: 'Automatically skips sensitive items and blocks password managers so secrets stay private.',
  },
  {
    title: 'Out of your way',
    body: 'Rests as a small pill above your taskbar, hides during fullscreen apps, and opens when you need it.',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'How does Beam stay out of the way while I work?',
    a: 'Beam sits as a tiny pill just above your Windows 11 taskbar, away from browser tabs and window buttons. Click it or press Alt + Space to open, search, or run an action — then press Esc or click outside to close.',
  },
  {
    q: 'Why does Beam have a slim side bar on the left?',
    a: 'Every tool — Today, Calendar, Files, Clipboard, Music, and Settings — stays one click or Ctrl + 1–5 shortcut away without hidden menus. Type > at the top to run quick actions like > timer 25m.',
  },
  {
    q: 'Why do alerts show one at a time instead of stacking?',
    a: 'If a timer finishes at the same time as a meeting reminder, Beam shows only the most important one on the pill. When you dismiss or snooze it, the next one appears cleanly instead of crowding your screen.',
  },
  {
    q: 'Does Shelf make duplicate copies of my files?',
    a: 'No. Beam only remembers where your files live on your PC, uses zero extra disk space, and tells you clearly if a file was moved or deleted.',
  },
  {
    q: 'How does Beam group downloads by website?',
    a: 'Windows automatically saves the website name on downloaded files. Beam reads that built-in info right on your PC — no browser extension needed — to group downloads by site like github.com or drive.google.com.',
  },
  {
    q: 'Do I need Spotify Premium?',
    a: 'Play, pause, skip, and seek work for any audio app on Windows without an account. Searching and playing specific songs inside Spotify requires Spotify Premium.',
  },
];

export const DOWNLOAD_SPECS = [
  { label: 'OS', value: 'Windows 11' },
  { label: 'Shortcut', value: 'Alt + Space' },
  { label: 'Storage', value: 'Saved locally on your PC' },
  { label: 'Privacy', value: 'Encrypted by Windows' },
  { label: 'Servers', value: 'No Beam servers' },
];
