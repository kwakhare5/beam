'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { BeamShell } from '@ui/components/beam-shell/BeamShell';
import { FEATURE_WALKTHROUGHS } from '../content/site';
import { createWebDemoHostAdapter } from '../lib/web-host';

const MOBILE_SAMPLES: Record<string, { label: string; value: string; detail: string }> = {
  today: { label: 'Up next', value: 'Project catch-up', detail: '2:30 PM · Calendar' },
  calendar: { label: 'Next meeting', value: 'Design review', detail: '4:00 PM · Work' },
  files: { label: 'On your shelf', value: 'Project brief.pdf', detail: 'File shortcut · Sample' },
  clipboard: { label: 'Recent copy', value: 'Project notes', detail: 'Text · Sample' },
  music: { label: 'Current session', value: 'Morning light', detail: 'Sample track' },
};

export function SandboxStage() {
  const [selectedFeature, setSelectedFeature] = useState(0);
  const [desktopVisible, setDesktopVisible] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(min-width: 48rem)');
    const update = () => setDesktopVisible(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const feature = FEATURE_WALKTHROUGHS[selectedFeature]!;
  const sample = MOBILE_SAMPLES[feature.id];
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
      <div className="w-full max-w-md rounded-xl border border-hairline bg-paper p-4 md:hidden">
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
          <p className="text-xs font-semibold uppercase tracking-wide text-cobalt">
            {selectedFeature + 1} / {FEATURE_WALKTHROUGHS.length}
          </p>
          <h2 className="mt-2 font-semibold text-ink">{feature.title}</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">{feature.summary}</p>
          {sample && (
            <div className="mt-4 rounded-xl border border-hairline bg-paper p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-cobalt">{sample.label} · Sample data</p>
              <p className="mt-1 text-sm font-semibold text-ink">{sample.value}</p>
              <p className="mt-0.5 text-xs text-muted">{sample.detail}</p>
            </div>
          )}
          <p className="mt-3 text-xs text-muted">Shortcut: <kbd className="kbd-cap">{feature.shortcut}</kbd></p>
        </div>
        <div className="mt-4 flex justify-between gap-3">
          <button
            type="button"
            aria-disabled={selectedFeature === 0}
            onClick={() => setSelectedFeature((current) => Math.max(0, current - 1))}
            className="btn-hairline rounded-lg px-4 py-2 text-sm font-semibold aria-disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            aria-disabled={selectedFeature === FEATURE_WALKTHROUGHS.length - 1}
            onClick={() => setSelectedFeature((current) => Math.min(FEATURE_WALKTHROUGHS.length - 1, current + 1))}
            className="btn-graphite rounded-lg px-4 py-2 text-sm font-semibold aria-disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
      <div className="beam-scroll hidden w-full overflow-x-auto py-1 md:block md:overflow-visible">
        <div className="mx-auto w-fit">
          <BeamShell
            host={host}
            initialOpen
            bare
            bindGlobalHotkeys={desktopVisible}
            collapseOnOutsideClick={desktopVisible}
            showCollapsedHint={false}
          />
        </div>
      </div>
    </>
  );
}
