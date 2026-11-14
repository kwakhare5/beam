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
  'Check meetings, pause music, find files, grab copied stuff, and set a quick timer with Alt+Space.';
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
    summary: "See what's next and start a quick countdown.",
    shortcut: 'Ctrl+1',
  },
  {
    id: 'calendar',
    tabLabel: 'Calendar',
    title: 'Calendar',
    summary: 'Check your schedule and jump into calls in one click.',
    shortcut: 'Ctrl+2',
  },
  {
    id: 'files',
    tabLabel: 'Files',
    title: 'Shelf & downloads',
    summary: "Pin files you're using and spot new downloads fast.",
    shortcut: 'Ctrl+3',
  },
  {
    id: 'clipboard',
    tabLabel: 'Clipboard',
    title: 'Clipboard',
    summary: 'Find things you copied earlier and paste them back.',
    shortcut: 'Ctrl+4',
  },
  {
    id: 'music',
    tabLabel: 'Music',
    title: 'Music & Spotify',
    summary: 'Play, pause, or skip from any app — or connect Spotify.',
    shortcut: 'Ctrl+5',
  },
];

export interface PrivacyProof {
  title: string;
  body: string;
}

export const PRIVACY_PROOFS: PrivacyProof[] = [
  {
    title: 'Encrypted sign-ins',
    body: 'Google and Spotify logins stay locked with your Windows account.',
  },
  {
    title: 'Saved on your PC',
    body: 'Your clipboard, file shelf, and saved events never leave your computer.',
  },
  {
    title: 'Password apps skipped',
    body: 'Beam skips known password managers, and you can block any extra app.',
  },
];

export const TRUST_POINTS = [
  {
    title: 'Direct connections',
    body: 'Google Calendar and Spotify talk straight to your PC — no middleman server.',
  },
  {
    title: 'Locked by Windows',
    body: 'Saved logins are encrypted using Windows protection.',
  },
  {
    title: 'Clipboard controls',
    body: 'Skips password managers by default, plus lets you add any app to ignore.',
  },
  {
    title: 'Out of your way',
    body: 'Sits quietly above the taskbar, hides in fullscreen, and opens on Alt+Space.',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'How does Beam stay out of my way?',
    a: 'It rests above your Windows 11 taskbar and hides during fullscreen apps or games. Press Alt+Space or click it to open, and press Esc to close.',
  },
  {
    q: 'How do I jump between features?',
    a: 'Click any item in the sidebar, press Ctrl+1 through Ctrl+5, or hit Ctrl+, for Settings.',
  },
  {
    q: 'Why do I only see one alert at a time?',
    a: 'One clear alert is easier to read than a stack. Snooze or dismiss it to see the next one.',
  },
  {
    q: 'Does Shelf duplicate my files?',
    a: 'No. It only saves a shortcut to the file on disk. Removing it from Shelf never deletes your original file.',
  },
  {
    q: 'Do I need Spotify Premium?',
    a: 'No. Beam controls music from compatible Windows apps without signing in. Starting specific Spotify tracks requires Spotify Premium.',
  },
];

export const DOWNLOAD_SPECS = [
  { label: 'OS', value: 'Windows 11' },
  { label: 'Shortcut', value: 'Alt+Space' },
  { label: 'Storage', value: 'Stays on your PC' },
  { label: 'Account', value: 'No Beam account needed' },
];
