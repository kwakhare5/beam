import { pageMetadata } from '../../lib/page-meta';
import { Subpage } from '../../components/subpage';

export const metadata = pageMetadata('changelog', 'Release history for Beam on Windows 11.', '/changelog');

const ENTRIES = [
  {
    date: '2026-12-08',
    title: 'v0.1.2 — search, quiet mode & auto-updates',
    items: [
      'Instant Alt + Space local search across installed apps and desktop user folders (names and paths only).',
      'In-place auto-hide quiet mode fades the untouched capsule out after 5s and wakes on cursor proximity (+8px).',
      'Redesigned 3-zone Files shelf with keyboard-accessible row actions and shared status timer.',
      'Automatic GitHub Releases updates with delta downloads, SHA-512 verification, and a Settings update footer.'
    ]
  },
  {
    date: '2026-11-16',
    title: 'v0.1.1 — installer',
    items: [
      'Per-user Windows 11 installer with Start Menu and desktop shortcuts and no admin prompt.',
      'First launch opens the panel once.',
      'Reduced installed footprint by ~50 MB.'
    ]
  },
  {
    date: '2026-11-15',
    title: 'v0.1.0 — windows build',
    items: [
      'Initial portable Windows 11 release.',
      'Shipped bar, panel, music controls, file shelf, countdown timer, calendar, and settings.'
    ]
  },
  {
    date: '2026-11-11',
    title: 'capsule & panel refinement',
    items: [
      'Contextual panel opening based on active bar state.',
      'Hover music bar reveals 24px transport and panel controls.',
      'Content-hugging capsule sizing with always-visible timer cancel.'
    ]
  },
  {
    date: '2026-11-04',
    title: 'keyboard & quiet behavior',
    items: [
      'Full keyboard navigation and Alt + Space toggle with Ctrl + Shift + Space fallback.',
      'Windows file picker support and 5-second Undo for cleared shelf rows.',
      '10-second quiet star mode, shaped window hit area, and automatic fullscreen hide.'
    ]
  }
];

export default function ChangelogPage() {
  return (
    <Subpage>
      <h1 className="text-[clamp(2.2rem,5.6vw,3.9rem)] font-semibold leading-[1]">changelog.</h1>

      <div className="mt-10 flex flex-col gap-10">
        {ENTRIES.map((entry) => (
          <article key={entry.date} className="border-t border-hairline pt-6">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="text-[16px] font-semibold">{entry.title}</h2>
              <time dateTime={entry.date} className="text-[13px] text-muted">
                {entry.date}
              </time>
            </div>
            <ul className="mt-3 flex flex-col gap-2">
              {entry.items.map((item) => (
                <li key={item} className="flex gap-3 text-[15px] leading-relaxed text-muted">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-muted" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Subpage>
  );
}
