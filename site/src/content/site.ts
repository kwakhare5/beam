import { CalendarDays, FolderOpen, Music2, Timer } from 'lucide-react';

export const REPO = 'https://github.com/kwakhare5/beam';

export const VERSION = 'v0.1.1';
export const RELEASE_URL = `${REPO}/releases/tag/${VERSION}`;
export const DOWNLOAD_URL = `${REPO}/releases/download/${VERSION}/Beam-Setup-0.1.1.exe`;
export const CHECKSUM_SHA256 = 'b35d680fdc85a389202f31322668ad7e8ded62b947771e1765e356d6f9d4b27f';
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
    title: 'music',
    body: 'Control playback from any active Windows media session. Previous, play/pause, next, and live seek.',
    chip: 'bg-blue-tint',
    ink: 'text-blue-bright'
  },
  {
    id: 'files',
    icon: FolderOpen,
    title: 'files',
    body: 'Drop files onto the bar to keep paths handy. Copy all at once or drag items straight into Explorer.',
    chip: 'bg-orange-tint',
    ink: 'text-orange'
  },
  {
    id: 'timer',
    icon: Timer,
    title: 'timer',
    body: 'A countdown that tracks real deadline time while hidden. Choose a preset or enter custom minutes.',
    chip: 'bg-green-tint',
    ink: 'text-green'
  },
  {
    id: 'calendar',
    icon: CalendarDays,
    title: 'calendar',
    body: 'Browse months at a glance and return directly to today.',
    chip: 'bg-purple-tint',
    ink: 'text-purple'
  }
];

export const QUIET_EXTRAS = [
  {
    id: 'search' as const,
    title: 'Alt + Space search',
    body: 'Launch installed apps and find local files by name or folder path—without reading file contents.'
  },
  {
    id: 'quiet' as const,
    title: 'quiet mode',
    body: 'Shrinks to a 26×26 star after 10 seconds idle, wakes on cursor approach, and hides in fullscreen.'
  }
];

export type FaqGroup = 'Using Beam' | 'Privacy & Offline' | 'Install & Trust';

export const FAQ_GROUPS: readonly FaqGroup[] = ['Using Beam', 'Privacy & Offline', 'Install & Trust'];

export const FAQ: Array<{
  group: FaqGroup;
  question: string;
  answer: string;
}> = [
  {
    group: 'Privacy & Offline',
    question: 'Does beam need an account?',
    answer: 'No. Beam has no accounts, cloud sync, or network requests.'
  },
  {
    group: 'Privacy & Offline',
    question: 'Is beam free and open source?',
    answer: 'Yes. Beam is free and open source on GitHub under the MIT license.'
  },
  {
    group: 'Privacy & Offline',
    question: 'Does beam work offline?',
    answer: 'Yes. The desktop app runs completely offline with zero network calls.'
  },
  {
    group: 'Privacy & Offline',
    question: 'What does it store on my PC?',
    answer:
      'Preferences live locally in %APPDATA%\\Beam\\settings.json. Dropped files stay as paths in memory and clear on quit.'
  },
  {
    group: 'Install & Trust',
    question: 'Windows SmartScreen shows a warning.',
    answer: 'The preview installer is unsigned. Choose More info, then Run anyway.'
  },
  {
    group: 'Using Beam',
    question: 'Alt + Space is already taken.',
    answer: 'Beam falls back to Ctrl + Shift + Space automatically, or you can rebind it in Settings.'
  },
  {
    group: 'Using Beam',
    question: 'Which Windows versions are supported?',
    answer: 'Windows 11.'
  },
  {
    group: 'Install & Trust',
    question: 'How do I uninstall Beam?',
    answer:
      'Uninstall from Windows Settings → Apps → Installed apps. Remove %APPDATA%\\Beam if you also want to clear saved settings.'
  },
  {
    group: 'Using Beam',
    question: 'How large is the app?',
    answer: '141 MB download, 423 MB installed, and roughly 100 MB memory while running.'
  },
  {
    group: 'Install & Trust',
    question: 'How do I verify the installer?',
    answer:
      'Run Get-FileHash .\\Beam-Setup-0.1.1.exe -Algorithm SHA256 in PowerShell and match it against SHA256SUMS.txt on the release page.'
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
