import type { BeamView } from '@ui/components/beam-shell/types';

export const FEATURE_COLORS: Record<string, string> = {
  today: 'bg-feature-today-bg text-feature-today',
  calendar: 'bg-feature-calendar-bg text-feature-calendar',
  files: 'bg-feature-files-bg text-feature-files',
  clipboard: 'bg-[#F5F5F7] text-[#1D1D1F]',
  music: 'bg-feature-music-bg text-feature-music',
};

export const SITE_URL = 'https://beamm.vercel.app';
export const SITE_TITLE = 'Beam for Windows 11';
export const SITE_DESCRIPTION =
  'Meetings, music, files, clipboard, and timers on Windows 11. Press Alt+Space from any app.';
export const APP_VERSION = '0.1.0';

export const RELEASE_URL = 'https://github.com/kwakhare5/beam/releases/latest';
export const REPO_URL = 'https://github.com/kwakhare5/beam';
export const SUPPORT_URL = `${REPO_URL}/issues`;
export const DOWNLOAD_URL = `${RELEASE_URL}/download/Beam-Setup.exe`;

interface FeatureWalkthrough {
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
    summary: 'Your next event and a countdown timer in one view.',
    shortcut: 'Ctrl+1',
  },
  {
    id: 'calendar',
    tabLabel: 'Calendar',
    title: 'Calendar',
    summary: 'See upcoming events and join Google Meet, Zoom, or Teams in one click.',
    shortcut: 'Ctrl+2',
  },
  {
    id: 'files',
    tabLabel: 'Files',
    title: 'Shelf & downloads',
    summary: 'Keep active files handy and browse recent Downloads. References only—originals stay put.',
    shortcut: 'Ctrl+3',
  },
  {
    id: 'clipboard',
    tabLabel: 'Clipboard',
    title: 'Clipboard',
    summary: 'Search text, links, and images you copied, pin the ones you reuse, and paste back.',
    shortcut: 'Ctrl+4',
  },
  {
    id: 'music',
    tabLabel: 'Music',
    title: 'Music & Spotify',
    summary: 'Control active Windows playback from anywhere, or connect Spotify.',
    shortcut: 'Ctrl+5',
  },
];

interface PrivacyProof {
  title: string;
  body: string;
}

export const PRIVACY_PROOFS: PrivacyProof[] = [
  {
    title: 'Encrypted tokens',
    body: 'Google and Spotify tokens are encrypted with your Windows account.',
  },
  {
    title: 'Local storage',
    body: 'History and Shelf references stay in a local database on your machine.',
  },
  {
    title: 'App exclusions',
    body: 'Skips known password managers, plus any app you add.',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'How does Beam stay out of my way?',
    a: 'It rests above your Windows 11 taskbar and hides during fullscreen apps or games. Press Alt+Space or click it to open, and press Esc to close.',
  },
  {
    q: 'How do I jump between features?',
    a: 'Click any item in the navigation rail, press Ctrl+1 through Ctrl+5, or hit Ctrl+, for Settings.',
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

export const WORKS_WITH_ITEMS = [
  'Google Calendar',
  'Google Meet',
  'Zoom',
  'Microsoft Teams',
  'Spotify',
  'Windows Media',
] as const;

export const BLOCKED_APPS_DEFAULT = ['1Password', 'Bitwarden', 'KeePassXC'] as const;

export const DOWNLOAD_SPECS = [
  { label: 'Version', value: `v${APP_VERSION}` },
  { label: 'OS', value: 'Windows 11' },
  { label: 'Installer', value: 'Beam-Setup.exe' },
  { label: 'Account', value: 'Free · No account' },
];
