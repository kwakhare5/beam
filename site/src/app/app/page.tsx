import { SiteFooter, SiteHeader } from '../../components/site-chrome';
import { SandboxStage } from '../../components/sandbox-stage';

export const metadata = {
  title: 'Explore the Beam Demo',
  description:
    'Explore Today, Calendar, Files, Clipboard, and Music in a browser demo with sample data and simulated actions.',
  alternates: { canonical: '/app' },
};

export default function AppPage() {
  return (
    <div className="flex min-h-screen flex-col bg-site-canvas text-site-ink">
      <SiteHeader />

      <main
        id="content"
        className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col items-center px-5 pb-16 pt-8 sm:px-8 sm:pt-12"
      >
        <div className="mb-6 flex w-full flex-col justify-between gap-2 md:flex-row md:items-end md:gap-6">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-feature-calendar">
              Interactive preview
            </p>
            <h1 className="mt-1.5 text-[28px] font-semibold tracking-[-0.03em] text-site-ink sm:text-[32px]">
              Get to know Beam
            </h1>
          </div>
          <p className="max-w-xs text-[14px] leading-relaxed text-site-muted">
            Choose a view in the bar to explore your day, files, clipboard, and music.
          </p>
        </div>
        <SandboxStage />
      </main>

      <SiteFooter />
    </div>
  );
}
