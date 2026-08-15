'use client';

import React, { useMemo, useRef, useState } from 'react';
import { BeamShell } from '@ui/components/beam-shell/BeamShell';
import type { BeamView } from '@ui/components/beam-shell/types';
import { FEATURE_WALKTHROUGHS } from '../../content/site';
import { createWebDemoHostAdapter } from '../../lib/web-host';

const ACTIVE_TAB_COLOR: Record<BeamView, string> = {
  today: 'text-[#C2410C]',
  calendar: 'text-cobalt',
  files: 'text-[#B45309]',
  clipboard: 'text-ink',
  music: 'text-[#047857]',
  settings: 'text-ink',
};

const QUICK_COMMANDS: ReadonlyArray<{
  label: string;
  view: BeamView;
  openCommand?: boolean;
}> = [
  { label: '> timer 25m', view: 'today' },
  { label: 'Ctrl+2 Calendar', view: 'calendar' },
  { label: 'Ctrl+3 Files', view: 'files' },
  { label: 'Ctrl+4 Clipboard', view: 'clipboard' },
  { label: 'Ctrl+5 Music', view: 'music' },
  { label: '/ Search', view: 'today', openCommand: true },
];

export function FeaturesSection() {
  const [activeFeatureView, setActiveFeatureView] = useState<BeamView>('today');
  const [trigger, setTrigger] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const { host } = useMemo(
    () =>
      createWebDemoHostAdapter({
        initialOpen: true,
        bindGlobalHotkeys: false,
        collapseOnOutsideClick: false,
      }),
    [],
  );

  const handleSelectFeature = (view: BeamView, openCommand = false) => {
    if (openCommand) {
      host.shell.open(activeFeatureView, true);
      return;
    }
    setActiveFeatureView(view);
    setTrigger((prev) => prev + 1);
  };

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const count = FEATURE_WALKTHROUGHS.length;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % count;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + count) % count;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = count - 1;
    if (nextIdx === null) return;
    e.preventDefault();
    const nextFeature = FEATURE_WALKTHROUGHS[nextIdx];
    if (!nextFeature) return;
    handleSelectFeature(nextFeature.id);
    tabRefs.current[nextIdx]?.focus();
  };

  const activeFeature =
    FEATURE_WALKTHROUGHS.find((item) => item.id === activeFeatureView) ?? FEATURE_WALKTHROUGHS[0];

  return (
    <section id="features" className="border-y border-hairline bg-paper">
      <div className="mx-auto w-full max-w-6xl border-x border-hairline px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center rounded-md border border-hairline bg-surface px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-cobalt">
            01 / Overview
          </div>
          <h2 className="mt-2.5 text-[28px] font-bold tracking-[-0.028em] text-ink sm:text-[36px]">
            Five everyday tools. <span className="text-muted">In one bar.</span>
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-muted">
            Explore each view with sample data. This preview simulates actions and may differ from the current release.
          </p>
        </div>

        <div className="mt-8 flex flex-col items-center">
          <div
            role="tablist"
            aria-label="Beam features"
            className="inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-xl border border-hairline bg-[rgba(29,29,31,0.05)] p-1"
          >
            {FEATURE_WALKTHROUGHS.map((feature, idx) => {
              const isActive = activeFeatureView === feature.id;
              return (
                <button
                  key={feature.id}
                  id={`site-tab-${feature.id}`}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="site-features-panel"
                  tabIndex={isActive ? 0 : -1}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  onClick={() => handleSelectFeature(feature.id)}
                  className={`inline-flex items-center rounded-lg border px-3 py-1.5 text-[13px] font-semibold transition-all duration-150 ${
                    isActive
                      ? `tab-tactile-active ${ACTIVE_TAB_COLOR[feature.id]}`
                      : 'border-transparent text-muted hover:bg-[rgba(29,29,31,0.05)] hover:text-ink'
                  }`}
                >
                  <span>{feature.tabLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-3.5 flex max-w-2xl flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-center">
            <p className="text-[13.5px] leading-relaxed text-muted">{activeFeature.summary}</p>
            <kbd className="kbd-cap text-[11px]">{activeFeature.shortcut}</kbd>
          </div>
        </div>

        <div
          id="site-features-panel"
          role="tabpanel"
          aria-labelledby={`site-tab-${activeFeatureView}`}
          className="mt-6 w-full"
        >
          <div className="rounded-xl border border-hairline bg-surface p-4 sm:hidden">
            <p className="text-xs font-semibold uppercase tracking-wide text-cobalt">Feature preview</p>
            <h3 className="mt-2 text-lg font-bold text-ink">{activeFeature.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">{activeFeature.summary}</p>
            <p className="mt-3 text-xs text-muted">Beam runs on Windows 11. Preview uses sample data.</p>
          </div>
          <div className="beam-scroll hidden w-full overflow-x-auto sm:block md:overflow-visible">
            <div className="mx-auto w-fit">
              <BeamShell
                host={host}
                initialOpen
                bare
                bindGlobalHotkeys={false}
                collapseOnOutsideClick={false}
                externalView={activeFeatureView}
                externalTrigger={trigger}
              />
            </div>
          </div>
        </div>

        {/* Interactive tactile keycap & command strip */}
        <div className="mt-6 hidden flex-wrap items-center justify-center gap-1.5 sm:flex">
          {QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd.label}
              type="button"
              onClick={() => handleSelectFeature(cmd.view, Boolean(cmd.openCommand))}
              className="kbd-cap cursor-pointer px-2.5 py-1 text-[11px] transition-transform duration-150 hover:-translate-y-0.5 hover:border-cobalt/40 active:translate-y-0"
            >
              {cmd.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
