'use client';

import React, { useMemo, useState } from 'react';
import { BeamShell } from '@ui/components/beam-shell/BeamShell';
import type { BeamView } from '@ui/components/beam-shell/types';
import { FEATURE_WALKTHROUGHS, type FeatureAccent } from '../../content/site';
import { createWebDemoHostAdapter } from '../../lib/web-host';

const FEATURE_ACCENT_TEXT: Record<FeatureAccent, string> = {
  orange: 'text-orange',
  cobalt: 'text-cobalt',
  gold: 'text-gold',
  ink: 'text-ink',
  emerald: 'text-emerald',
};

export function FeaturesSection() {
  const [activeFeatureView, setActiveFeatureView] = useState<BeamView>('today');
  const [trigger, setTrigger] = useState(0);

  const { host } = useMemo(
    () =>
      createWebDemoHostAdapter({
        initialOpen: true,
        bindGlobalHotkeys: false,
        collapseOnOutsideClick: false,
      }),
    [],
  );

  const handleSelectFeature = (view: BeamView) => {
    setActiveFeatureView(view);
    setTrigger((prev) => prev + 1);
  };

  const activeFeature =
    FEATURE_WALKTHROUGHS.find((item) => item.id === activeFeatureView) ?? FEATURE_WALKTHROUGHS[0];

  return (
    <section id="features" className="border-t border-hairline py-16 sm:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <span className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-muted">
          Features
        </span>
        <h2 className="mt-2 text-[28px] font-bold tracking-[-0.028em] text-ink sm:text-[36px]">
          Five everyday tools. One clean place.
        </h2>
        <p className="mt-2.5 text-[15px] leading-relaxed text-muted">
          Click a tab below — or type <kbd className="kbd-cap text-[11px]">&gt;</kbd> inside Beam
          for quick actions.
        </p>
      </div>

      <div className="mt-8 flex flex-col items-center">
        <div
          role="tablist"
          aria-label="Beam features"
          className="inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-xl border border-hairline bg-surface p-1 shadow-[0_1px_2px_rgba(28,29,34,0.03)]"
        >
          {FEATURE_WALKTHROUGHS.map((feature) => {
            const isActive = activeFeatureView === feature.id;
            return (
              <button
                key={feature.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectFeature(feature.id)}
                className={`inline-flex items-center rounded-lg border px-3 py-1.5 text-[13px] font-semibold transition-all duration-150 ${
                  isActive
                    ? `border-hairline bg-paper shadow-[0_1px_2px_rgba(28,29,34,0.04)] ${FEATURE_ACCENT_TEXT[feature.accent]}`
                    : 'border-transparent text-muted hover:bg-hover/70 hover:text-ink'
                }`}
              >
                <span>{feature.tabLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-3.5 flex max-w-2xl flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-center">
          <p className="text-[13.5px] leading-relaxed text-muted">{activeFeature.summary}</p>
          <kbd className="kbd-cap text-[11px] text-muted">{activeFeature.shortcut}</kbd>
        </div>
      </div>

      <div className="beam-scroll mt-5 overflow-x-auto px-4 py-8 sm:py-10">
        <div className="mx-auto flex w-fit min-w-full justify-center">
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

      <div className="mt-4 grid grid-cols-1 divide-y divide-hairline border-t border-hairline sm:grid-cols-2 sm:gap-x-6 sm:divide-y-0 lg:grid-cols-5 lg:gap-x-0 lg:divide-x">
        {FEATURE_WALKTHROUGHS.map((feature) => (
          <div key={feature.id} className="py-5 lg:px-5 lg:first:pl-0 lg:last:pr-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[13.5px] font-bold text-ink">{feature.tabLabel}</h3>
              <kbd className="kbd-cap text-[10px] text-muted">{feature.shortcut}</kbd>
            </div>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
              {feature.compactSummary}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
