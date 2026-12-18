import type { BeamView } from '@ui/components/beam-shell/types';

export const SITE_URL = 'https://usebeam.app';
export const SITE_TITLE = 'Beam — Floating quick bar for Windows 11';
export const SITE_DESCRIPTION =
  'Calendar, music, files, and clipboard history — one Alt+Space away on Windows 11.';

export const RELEASE_URL = 'https://github.com/kwakhare5/beam/releases/latest';
export const REPO_URL = 'https://github.com/kwakhare5/beam';
export const DOWNLOAD_URL = RELEASE_URL;

export type FeatureAccent = 'orange' | 'cobalt' | 'gold' | 'ink' | 'emerald';

export interface FeatureWalkthrough {
  id: BeamView;
  tabLabel: string;
  title: string;
  summary: string;
  compactSummary?: string;
  shortcut: string;
  accent: FeatureAccent;
}

export const FEATURE_WALKTHROUGHS: FeatureWalkthrough[] = [
  {
    id: 'today',
    tabLabel: 'Today',
    title: 'Today & Timer',
    summary: 'Your next meeting, music, shelf files, and focus timer in one view.',
    shortcut: '> timer 25m',
    accent: 'orange',
  },
  {
    id: 'calendar',
    tabLabel: 'Calendar',
    title: 'Calendar & Leave Alerts',
    summary: 'Combine work and personal Google Calendars with one-click join and leave alerts.',
    shortcut: 'Ctrl+2',
    accent: 'cobalt',
  },
  {
    id: 'files',
    tabLabel: 'Files',
    title: 'Shelf & Downloads',
    summary: 'Pin files without copying them, alongside downloads grouped by source site.',
    shortcut: 'Ctrl+3',
    accent: 'gold',
  },
  {
    id: 'clipboard',
    tabLabel: 'Clipboard',
    title: 'Clipboard History',
    summary: 'Search copied text, links, images, and files, then pin or paste fast.',
    shortcut: 'Ctrl+4',
    accent: 'ink',
  },
  {
    id: 'music',
    tabLabel: 'Music',
    title: 'Music & Spotify',
    summary: 'Control any Windows audio app or search and play tracks on Spotify.',
    shortcut: 'Ctrl+5',
    accent: 'emerald',
  },
];

export interface PrivacyProof {
  title: string;
  body: string;
}

export const PRIVACY_PROOFS: PrivacyProof[] = [
  {
    title: 'Locked to your Windows account',
    body: 'Account sign-ins are encrypted locally with your Windows login.',
  },
  {
    title: 'Stored in one local folder',
    body: 'Shelf paths, clipboard history, and calendar cache stay on your drive.',
  },
  {
    title: 'Skips password managers',
    body: 'Password apps and sensitive copies never enter your clipboard history.',
  },
];

export const TRUST_POINTS = [
  {
    title: 'Direct connections only',
    body: 'Google Calendar and Spotify talk straight to your PC without a Beam server.',
  },
  {
    title: 'Encrypted local state',
    body: 'Settings, history, and account tokens stay protected on Windows 11.',
  },
  {
    title: 'Private by default',
    body: 'Automatically ignores password managers and lets you block extra apps.',
  },
  {
    title: 'Quiet until needed',
    body: 'Rests as a small pill, hides in fullscreen, and opens on Alt+Space.',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'How does Beam stay out of my way?',
    a: 'It rests as a small pill near your taskbar and hides during fullscreen apps. Click it or press Alt+Space to open, then Esc to close.',
  },
  {
    q: 'How do I switch views and run commands?',
    a: 'Use the left rail or press Ctrl+1–5 for views and Ctrl+, for Settings. Press / to search or type > for actions like > timer 25m.',
  },
  {
    q: 'Why do alerts show one at a time?',
    a: 'Only the highest-priority alert appears on the pill so notifications never stack over your screen. Snooze or dismiss it to reveal the next one.',
  },
  {
    q: 'Does Shelf copy my files?',
    a: 'No — it saves only file paths and uses no extra disk space. Recent downloads are grouped by source site using built-in Windows metadata.',
  },
  {
    q: 'Do I need Spotify Premium?',
    a: 'Any Windows audio app works with play, pause, skip, and seek without signing in. Searching and starting specific tracks on Spotify requires Spotify Premium.',
  },
];

export const DOWNLOAD_SPECS = [
  { label: 'OS', value: 'Windows 11' },
  { label: 'Shortcut', value: 'Alt+Space' },
  { label: 'Storage', value: 'Local storage' },
  { label: 'License', value: 'Open source' },
];
