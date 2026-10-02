'use client';

import React, { useMemo, useRef, useState } from 'react';
import { BeamShell } from '@ui/components/beam-shell/BeamShell';
import type { BeamView } from '@ui/components/beam-shell/types';
import { FEATURE_COLORS, FEATURE_WALKTHROUGHS } from '../../content/site';
import { createWebDemoHostAdapter } from '../../lib/web-host';

const SAMPLE_PREVIEWS: Record<string, string> = {
  today: 'Focus timer - 25 minutes',
  calendar: 'Project catch-up - 2:30 PM',
  files: 'Project brief.pdf - Downloads',
  clipboard: 'Meeting notes copied today',
  music: 'Now playing - Morning playlist',
};

const QUICK_COMMANDS: ReadonlyArray<{
  label: string;
  view: BeamView;
  openCommand?: boolean;
}> = [
  { label: 'Show timer', view: 'today' },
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
    <section id="features" className="border-y border-hairline bg-[#FBFBFC]">
      <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="grid gap-4 border-b border-hairline pb-8 sm:grid-cols-[1fr_18rem] sm:items-end sm:gap-10">
          <div>
          <div className="inline-flex items-center rounded-md border border-hairline bg-surface px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-cobalt">
            Meet Beam
          </div>
          <h2 className="mt-5 text-[32px] font-semibold tracking-[-0.028em] text-ink sm:text-[48px]">
            Five everyday tools. <span className="text-[#46474D]">In one bar.</span>
          </h2>
          </div>
          <p className="text-[15px] leading-relaxed text-muted">
            Try each view with sample data. Actions are simulated and may differ from the release.
          </p>
        </div>

        <div className="mt-10 flex flex-col items-center">
          <div
            role="tablist"
            aria-label="Beam features"
            className="inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-xl border border-hairline bg-white p-1"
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
                      ? `${FEATURE_COLORS[feature.id] ?? 'bg-blue-100 text-cobalt'} border-transparent shadow-sm`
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
          tabIndex={0}
          aria-labelledby={`site-tab-${activeFeatureView}`}
          className="mt-10 w-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
        >
          <div className="rounded-2xl border border-[#EBEDEF] bg-white p-6 shadow-sm lg:hidden">
            <p className="text-xs font-semibold uppercase tracking-wide text-cobalt">Sample feature preview</p>
            <h3 className="mt-2 text-lg font-bold text-ink">{activeFeature.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">{activeFeature.summary}</p>
            <div className={`mt-4 rounded-xl p-4 ${FEATURE_COLORS[activeFeature.id]}`}>
              <p className="text-xs font-semibold uppercase tracking-wide">Example: {activeFeature.tabLabel}</p>
              <p className="mt-2 text-sm font-semibold">{SAMPLE_PREVIEWS[activeFeature.id]}</p>
            </div>
            <p className="mt-3 text-xs text-muted">Sample data. Beam runs on Windows 11.</p>
          </div>
          <div className="beam-scroll hidden w-full overflow-x-auto lg:block lg:overflow-visible">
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

        <div className="mt-6 hidden flex-wrap items-center justify-center gap-1.5 lg:flex">
          {QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd.label}
              type="button"
              onClick={() => handleSelectFeature(cmd.view, Boolean(cmd.openCommand))}
              className="kbd-cap cursor-pointer px-2.5 py-1 text-[11px] motion-safe:transition-transform motion-safe:duration-150 motion-safe:hover:-translate-y-0.5 hover:border-cobalt/40 active:translate-y-0"
            >
              {cmd.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
