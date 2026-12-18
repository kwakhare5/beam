import type { BeamView } from '@ui/components/beam-shell/types';

export const SITE_URL = 'https://beamm.vercel.app';
export const SITE_TITLE = 'Beam for Windows 11';
export const SITE_DESCRIPTION =
  'Check your calendar, control Windows music, keep files handy, and search your clipboard with Alt+Space.';
export const APP_VERSION = '0.1.0';

export const RELEASE_URL = 'https://github.com/kwakhare5/beam/releases/latest';
export const REPO_URL = 'https://github.com/kwakhare5/beam';
export const SUPPORT_URL = `${REPO_URL}/issues`;
export const DOWNLOAD_URL = `${RELEASE_URL}/download/Beam-Setup.exe`;

export type FeatureAccent = 'orange' | 'cobalt' | 'gold' | 'ink' | 'emerald';

export interface FeatureWalkthrough {
  id: BeamView;
  tabLabel: string;
  title: string;
  summary: string;
  shortcut: string;
  accent: FeatureAccent;
}

export const FEATURE_WALKTHROUGHS: FeatureWalkthrough[] = [
  {
    id: 'today',
    tabLabel: 'Today',
    title: 'Today & Timer',
    summary: 'See your next meeting, active track, saved files, and timer in one view.',
    shortcut: '> timer 25m',
    accent: 'orange',
  },
  {
    id: 'calendar',
    tabLabel: 'Calendar',
    title: 'Calendar & Leave Alerts',
    summary: 'Connect work and personal Google Calendars, join calls in one click, and get leave reminders.',
    shortcut: 'Ctrl+2',
    accent: 'cobalt',
  },
  {
    id: 'files',
    tabLabel: 'Files',
    title: 'Shelf & Downloads',
    summary: 'Pin file shortcuts beside your recent downloads, grouped by source website.',
    shortcut: 'Ctrl+3',
    accent: 'gold',
  },
  {
    id: 'clipboard',
    tabLabel: 'Clipboard',
    title: 'Clipboard History',
    summary: 'Search text, links, images, and files you copied, pin favorites, and paste back fast.',
    shortcut: 'Ctrl+4',
    accent: 'ink',
  },
  {
    id: 'music',
    tabLabel: 'Music',
    title: 'Music & Spotify',
    summary: 'Control any Windows audio app, or connect Spotify to search and play songs.',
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
    title: 'Encrypted logins',
    body: 'Account sign-ins stay encrypted with your Windows user login.',
  },
  {
    title: 'Stored on your drive',
    body: 'Your file shelf, clipboard history, and saved events stay on your PC.',
  },
  {
    title: 'Skips password managers',
    body: 'Beam ignores 1Password, Bitwarden, KeePassXC, and sensitive Windows copies.',
  },
];

export const TRUST_POINTS = [
  {
    title: 'Direct connections',
    body: 'Google Calendar and Spotify talk straight to your PC.',
  },
  {
    title: 'Encrypted on Windows',
    body: 'Your logins and local database stay protected by Windows 11.',
  },
  {
    title: 'Password safe',
    body: 'Beam skips password managers and lets you exclude extra apps.',
  },
  {
    title: 'Stays tucked away',
    body: 'Rests above your taskbar, hides during fullscreen apps, and opens on Alt+Space.',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'How does Beam stay out of my way?',
    a: 'It rests above your Windows 11 taskbar and hides during fullscreen apps. Click it or press Alt+Space to open, then Esc to close.',
  },
  {
    q: 'How do I switch views and run actions?',
    a: 'Click a side icon, press Ctrl+1 through Ctrl+5 for views, or press Ctrl+, for Settings. Press / to search or type > timer 25m to start a timer.',
  },
  {
    q: 'Why do alerts show one at a time?',
    a: 'Only the top alert shows on the bar so notices stay clear. Snooze or dismiss it to see the next one.',
  },
  {
    q: 'Does Shelf copy my files?',
    a: 'No. Shelf saves file paths on disk, and Downloads groups files by website using saved Windows download info.',
  },
  {
    q: 'Do I need Spotify Premium?',
    a: 'Play, pause, skip, and seek work on any Windows audio app for free. Searching and starting tracks in Spotify needs Spotify Premium.',
  },
];

export const DOWNLOAD_SPECS = [
  { label: 'OS', value: 'Windows 11' },
  { label: 'Shortcut', value: 'Alt+Space shortcut' },
  { label: 'Storage', value: 'Local storage' },
  { label: 'Plan', value: 'Free · No account' },
];
