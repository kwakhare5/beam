import React from 'react';
import { AppWorkbench } from '../../components/app-workbench/AppWorkbench';
import { StarLogo } from '../../components/brand';
import { SiteFooter, SiteHeader } from '../../components/site-chrome';

export const metadata = {
  title: 'App UI',
};

export default function AppWorkbenchPage() {
  return (
    <div className="paper-grain min-h-screen bg-paper text-ink">
      <SiteHeader />

      <main id="content" className="mx-auto w-full max-w-6xl px-5 pb-16 pt-8 sm:px-8 sm:pt-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <StarLogo size={22} variant="b" />
              <h1 className="text-[24px] font-bold tracking-tight text-ink sm:text-[28px]">
                App UI Workbench
              </h1>
            </div>
            <p className="mt-1 text-[13.5px] text-muted">
              Interactive dark Tactile Obsidian panel and adaptive floating pill wired directly to Beam&apos;s TypeScript engines.
            </p>
          </div>

          <div className="flex items-center gap-2 text-[12px] text-muted">
            <span className="kbd-cap text-[11px]">Alt+Space</span>
            <span>to capture · click pill logo to collapse</span>
          </div>
        </div>

        <AppWorkbench />
      </main>

      <SiteFooter />
    </div>
  );
}
