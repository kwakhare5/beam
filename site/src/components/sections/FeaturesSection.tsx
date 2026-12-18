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
    <section id="features" className="bg-surface py-20 sm:py-28">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-[28px] font-bold tracking-[-0.028em] text-ink sm:text-[36px]">
            Five everyday tools in one bar.
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-muted">
            Pick a tab below, or open Search and type <kbd className="kbd-cap text-[11px]">&gt;</kbd>{' '}
            for actions.
          </p>
        </div>

        <div className="mt-8 flex flex-col items-center">
          <div
            role="tablist"
            aria-label="Beam features"
            className="inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-xl border border-hairline bg-paper p-1 shadow-[inset_0_1px_1px_rgba(28,29,34,0.02)]"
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
                      ? `border-hairline bg-surface shadow-xs ${FEATURE_ACCENT_TEXT[feature.accent]}`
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

        <div className="mt-6 w-full overflow-x-auto py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:overflow-visible md:py-8">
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
    </section>
  );
}
