import { CalendarDays, FolderOpen, Music2, Timer } from 'lucide-react';

export const AUTHOR_GITHUB = 'https://github.com/kwakhare5';
export const REPO = `${AUTHOR_GITHUB}/beam`;

export const VERSION = 'v0.1.2';
export const RELEASE_URL = `${REPO}/releases/tag/${VERSION}`;
export const DOWNLOAD_URL = `${REPO}/releases/download/${VERSION}/Beam-Setup-0.1.2.exe`;
export const CHECKSUM_SHA256 = '087c2890e7049d4b702b7d7c71daa16e8a3a3e086c1b02ca967c99b5a2a44837';
export const SITE_URL = 'https://beamm.vercel.app';
export const DEMO_PATH = process.env.NODE_ENV === 'development' ? '/demo/index.html' : '/demo';

export type FeatureId = 'music' | 'files' | 'timer' | 'calendar';

export const FEATURES: Array<{
  id: FeatureId;
  icon: typeof Music2;
  title: string;
  body: string;
  chip: string;
  ink: string;
}> = [
  {
    id: 'music',
    icon: Music2,
    title: 'Music',
    body: 'Control playback from any active Windows media session. Previous, play/pause, next, and live seek.',
    chip: 'bg-blue-tint',
    ink: 'text-blue-bright'
  },
  {
    id: 'files',
    icon: FolderOpen,
    title: 'Files',
    body: 'Drop files onto the bar to keep paths handy. Copy all at once or drag items straight into Explorer.',
    chip: 'bg-orange-tint',
    ink: 'text-orange'
  },
  {
    id: 'timer',
    icon: Timer,
    title: 'Timer',
    body: 'A countdown that keeps real deadline time while hidden. Choose a preset or enter custom minutes.',
    chip: 'bg-green-tint',
    ink: 'text-green'
  },
  {
    id: 'calendar',
    icon: CalendarDays,
    title: 'Calendar',
    body: 'Browse months at a glance and jump straight back to today.',
    chip: 'bg-purple-tint',
    ink: 'text-purple'
  }
];

export const PROOF_STATS = [
  {
    value: '0',
    label: 'Network requests',
    note: 'Runs offline with no accounts, sync, or telemetry.'
  },
  {
    value: '~100 MB',
    label: 'Memory footprint',
    note: 'Single floating bar backed by a native Windows helper.'
  },
  {
    value: 'Alt + Space',
    label: 'Instant local search',
    note: 'Find installed apps and files without reading contents.'
  }
] as const;

export type FaqGroup = 'Using Beam' | 'Privacy & offline' | 'Install & trust';

export const FAQ_GROUPS: readonly FaqGroup[] = ['Using Beam', 'Privacy & offline', 'Install & trust'];

export const FAQ: Array<{
  group: FaqGroup;
  question: string;
  answer: string;
}> = [
  {
    group: 'Privacy & offline',
    question: 'Does Beam need an account?',
    answer: 'No. Beam has no accounts, cloud sync, or telemetry.'
  },
  {
    group: 'Privacy & offline',
    question: 'Is Beam free and open source?',
    answer: 'Yes. Beam is free and open source on GitHub under the MIT license.'
  },
  {
    group: 'Privacy & offline',
    question: 'Does Beam work offline?',
    answer:
      'Yes. All features (search, file shelf, music controls, timer, calendar) work 100% offline. Installed builds only check GitHub Releases for automatic updates.'
  },
  {
    group: 'Privacy & offline',
    question: 'What does it store on my PC?',
    answer:
      'Preferences live locally in %APPDATA%\\Beam\\settings.json. Dropped files stay as paths in memory and clear on quit.'
  },
  {
    group: 'Install & trust',
    question: 'Windows SmartScreen shows a warning.',
    answer: 'The preview installer is unsigned. Choose More info, then Run anyway.'
  },
  {
    group: 'Using Beam',
    question: 'What if Alt + Space is already taken?',
    answer: 'Beam falls back to Ctrl + Shift + Space automatically, or you can rebind it in Settings.'
  },
  {
    group: 'Using Beam',
    question: 'Which Windows versions are supported?',
    answer: 'Windows 11 only.'
  },
  {
    group: 'Install & trust',
    question: 'How do I uninstall Beam?',
    answer:
      'Uninstall from Windows Settings → Apps → Installed apps. Remove %APPDATA%\\Beam if you also want to clear saved settings.'
  },
  {
    group: 'Using Beam',
    question: 'How large is the app?',
    answer: '141 MB to download, 423 MB installed, and about 100 MB of memory while running.'
  },
  {
    group: 'Install & trust',
    question: 'How do I verify the installer?',
    answer:
      'Run Get-FileHash .\\Beam-Setup-0.1.2.exe -Algorithm SHA256 in PowerShell and match it against SHA256SUMS.txt on the release page.'
  }
];

export const DOWNLOAD_SPECS = [
  { label: 'System', value: 'Windows 11' },
  { label: 'Version', value: VERSION },
  { label: 'Shortcut', value: 'Alt + Space' },
  { label: 'Build', value: 'Unsigned preview' },
  { label: 'Download', value: '141 MB' },
  { label: 'Memory', value: '~100 MB · offline' }
] as const;
