'use client';

import React, { useMemo, useState } from 'react';
import { BeamShell } from '@ui/components/beam-shell/BeamShell';
import { FEATURE_WALKTHROUGHS } from '../content/site';
import { createWebDemoHostAdapter } from '../lib/web-host';

export function SandboxStage() {
  const [selectedFeature, setSelectedFeature] = useState(0);
  const feature = FEATURE_WALKTHROUGHS[selectedFeature]!;
  const { host } = useMemo(
    () =>
      createWebDemoHostAdapter({
        initialOpen: true,
        bindGlobalHotkeys: true,
        collapseOnOutsideClick: true,
      }),
    [],
  );

  return (
    <>
      <div className="w-full max-w-md rounded-xl border border-hairline bg-paper p-4 sm:hidden">
        <p className="text-xs font-semibold uppercase tracking-wide text-cobalt">Mobile preview</p>
        <h1 className="mt-2 text-xl font-bold text-ink">Explore Beam for Windows</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Beam runs on Windows 11. This is a guided preview; open this page on a larger screen to try the interactive demo.
        </p>
        <div className="mt-4 flex flex-wrap gap-2" aria-label="Choose a feature">
          {FEATURE_WALKTHROUGHS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={selectedFeature === index}
              onClick={() => setSelectedFeature(index)}
              className={`rounded-md border px-3 py-2 text-sm font-semibold ${
                selectedFeature === index
                  ? 'border-bevel bg-surface text-ink'
                  : 'border-hairline bg-paper text-muted'
              }`}
            >
              {item.tabLabel}
            </button>
          ))}
        </div>
        <div className="mt-4 rounded-lg border border-hairline bg-surface p-4" aria-live="polite">
          <h2 className="font-semibold text-ink">{feature.title}</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">{feature.summary}</p>
          <p className="mt-3 text-xs text-muted">Shortcut: <kbd className="kbd-cap">{feature.shortcut}</kbd></p>
        </div>
      </div>
      <div className="beam-scroll hidden w-full overflow-x-auto py-1 sm:block md:overflow-visible">
        <div className="mx-auto w-fit">
          <BeamShell
            host={host}
            initialOpen
            bare
            bindGlobalHotkeys
            collapseOnOutsideClick
            showCollapsedHint={false}
          />
        </div>
      </div>
    </>
  );
}
