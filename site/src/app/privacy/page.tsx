import { pageMetadata } from '../../lib/page-meta';
import { Subpage } from '../../components/subpage';
import { REPO } from '../../content/site';

export const metadata = pageMetadata(
  'privacy',
  'What Beam stores locally and what this website collects.',
  '/privacy'
);

export default function PrivacyPage() {
  return (
    <Subpage>
      <h1 className="text-[clamp(2.2rem,5.6vw,3.9rem)] font-semibold leading-[1]">privacy.</h1>
      <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-muted">
        Beam collects no personal data, requires no account, and makes zero network requests from the desktop app.
      </p>
      <p className="mt-3 text-[13px] text-muted">Last updated: 2026-11-11</p>

      <h2 className="mt-12 text-2xl font-semibold">desktop app.</h2>
      <ul className="mt-4 flex max-w-2xl flex-col gap-2 text-[15px] leading-relaxed text-muted">
        <li>Zero network requests, accounts, cloud sync, or telemetry.</li>
        <li>Preferences (theme, volume, shortcut, startup, position) are saved in %APPDATA%\Beam\settings.json.</li>
        <li>Dropped files are stored as paths in memory only and cleared when Beam exits.</li>
      </ul>

      <h2 className="mt-10 text-2xl font-semibold">website.</h2>
      <ul className="mt-4 flex max-w-2xl flex-col gap-2 text-[15px] leading-relaxed text-muted">
        <li>Hosted statically on Vercel with cookie-free aggregate page view analytics (Vercel Web Analytics).</li>
        <li>Interactive demo files and audio remain local to your browser session and are never uploaded.</li>
      </ul>

      <h2 className="mt-10 text-2xl font-semibold">contact.</h2>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">
        Questions can be filed on{' '}
        <a
          href={`${REPO}/issues`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-hairline underline-offset-2 hover:text-ink"
        >
          GitHub
        </a>
        .
      </p>
    </Subpage>
  );
}
