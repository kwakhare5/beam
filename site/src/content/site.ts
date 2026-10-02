import type { BeamView } from '@ui/components/beam-shell/types';

export const FEATURE_COLORS: Record<string, string> = {
  today: 'bg-feature-today-bg text-feature-today',
  calendar: 'bg-feature-calendar-bg text-feature-calendar',
  files: 'bg-feature-files-bg text-feature-files',
  clipboard: 'bg-feature-clipboard-bg text-feature-clipboard',
  music: 'bg-feature-music-bg text-feature-music',
};

export const SITE_URL = 'https://beamm.vercel.app';
export const SITE_TITLE = 'Beam for Windows 11';
export const SITE_DESCRIPTION =
  'Check your calendar, control Windows music, keep files handy, and search your clipboard with Alt+Space.';
export const APP_VERSION = '0.1.0';

export const RELEASE_URL = 'https://github.com/kwakhare5/beam/releases/latest';
export const REPO_URL = 'https://github.com/kwakhare5/beam';
export const SUPPORT_URL = `${REPO_URL}/issues`;
export const DOWNLOAD_URL = `${RELEASE_URL}/download/Beam-Setup.exe`;

export interface FeatureWalkthrough {
  id: BeamView;
  tabLabel: string;
  title: string;
  summary: string;
  shortcut: string;
}

export const FEATURE_WALKTHROUGHS: FeatureWalkthrough[] = [
  {
    id: 'today',
    tabLabel: 'Today',
    title: 'Today & timer',
    summary: 'See your day and set a timer.',
    shortcut: '> timer 25m',
  },
  {
    id: 'calendar',
    tabLabel: 'Calendar',
    title: 'Calendar & reminders',
    summary: 'See meetings, join calls and get reminders.',
    shortcut: 'Ctrl+2',
  },
  {
    id: 'files',
    tabLabel: 'Files',
    title: 'Shelf & downloads',
    summary: 'Keep files handy and find recent downloads.',
    shortcut: 'Ctrl+3',
  },
  {
    id: 'clipboard',
    tabLabel: 'Clipboard',
    title: 'Clipboard history',
    summary: 'Find and paste things you copied.',
    shortcut: 'Ctrl+4',
  },
  {
    id: 'music',
    tabLabel: 'Music',
    title: 'Music & Spotify',
    summary: 'Control music or connect Spotify.',
    shortcut: 'Ctrl+5',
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
    title: 'Clipboard exclusions',
    body: 'Beam filters listed password managers and Windows copies marked as sensitive.',
  },
];

export const TRUST_POINTS = [
  {
    title: 'Direct connections',
    body: 'Google Calendar and Spotify talk straight to your PC.',
  },
  {
    title: 'Encrypted on Windows',
    body: 'Your account tokens are encrypted using Windows protection.',
  },
  {
    title: 'Clipboard controls',
    body: 'Beam filters known password managers and lets you exclude extra apps.',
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
    a: 'Beam can control compatible Windows media sessions without Spotify. Starting tracks in Spotify needs Spotify Premium.',
  },
];

export const DOWNLOAD_SPECS = [
  { label: 'OS', value: 'Windows 11' },
  { label: 'Shortcut', value: 'Alt+Space shortcut' },
  { label: 'Storage', value: 'Local storage' },
  { label: 'Account', value: 'No Beam account required' },
];
