import { pageMetadata } from '../../lib/page-meta';
import { Subpage } from '../../components/subpage';

export const metadata = pageMetadata(
  'about',
  'Beam is a free, offline Windows 11 bar for media controls, a file shelf, a countdown timer, and a calendar.',
  '/about'
);

const FACTS = [
  ['Platform', 'Windows 11'],
  ['Price', 'Free'],
  ['Account', 'Not required'],
  ['Network', 'Offline features · GitHub Releases auto-update'],
  ['License', 'MIT'],
  ['Shortcut', 'Alt + Space (fallback: Ctrl + Shift + Space)'],
  ['Status', 'v0.1.2'],
  ['Source', 'GitHub']
];

export default function AboutPage() {
  return (
    <Subpage>
      <h1 className="text-[clamp(2.2rem,5.6vw,3.9rem)] font-semibold leading-[1]">about.</h1>

      <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-muted">
        Beam is an offline Windows 11 utility that sits above the taskbar. Press Alt + Space anywhere to search apps and
        local files, or click the bar for media controls, a file shelf, a countdown timer, and a month calendar.
      </p>

      <dl className="mt-10 grid grid-cols-1 gap-x-8 gap-y-4 border-y border-hairline py-6 text-[14px] sm:grid-cols-2">
        {FACTS.map(([term, value]) => (
          <div key={term} className="flex justify-between gap-6 sm:block">
            <dt className="text-muted">{term}</dt>
            <dd className="mt-1 font-medium">{value}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mt-12 text-2xl font-semibold">architecture.</h2>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">
        Beam connects to Windows media sessions for playback control, keeps dropped files as memory-only paths until
        quit, tracks timer deadlines against system time, and indexes app and file names locally for Alt + Space
        search.
      </p>

      <h2 className="mt-10 text-2xl font-semibold">privacy guarantees.</h2>
      <ul className="mt-4 flex max-w-2xl flex-col gap-2 text-[15px] leading-relaxed text-muted">
        <li>No accounts, cloud sync, or telemetry.</li>
        <li>Desktop features run offline; installed builds check GitHub Releases only for automatic updates.</li>
        <li>Preferences stay locally in %APPDATA%\Beam\settings.json.</li>
      </ul>
    </Subpage>
  );
}
