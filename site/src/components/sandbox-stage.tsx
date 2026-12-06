'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { BeamShell } from '@ui/components/beam-shell/BeamShell';
import type { BeamView } from '@ui/components/beam-shell/types';
import { FEATURE_COLORS, FEATURE_WALKTHROUGHS } from '../content/site';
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
  const [initialView, setInitialView] = useState<BeamView | undefined>(undefined);
  const [viewTrigger, setViewTrigger] = useState(0);
  const [resetKey, setResetKey] = useState(0);

  const syncViewUrl = useCallback((view: BeamView) => {
    const url = new URL(window.location.href);
    if (view === 'today') url.searchParams.delete('view');
    else url.searchParams.set('view', view);
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    const idx = FEATURE_WALKTHROUGHS.findIndex((item) => item.id === view);
    if (idx >= 0) setSelectedFeature(idx);
  }, []);

  const handleResetSample = () => {
    setResetKey((k) => k + 1);
  };
  useEffect(() => {
    const query = window.matchMedia('(min-width: 48rem)');
    const update = () => setDesktopVisible(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('view');
    const idx = FEATURE_WALKTHROUGHS.findIndex((item) => item.id === requested);
    if (idx >= 0) {
      setSelectedFeature(idx);
      setInitialView(FEATURE_WALKTHROUGHS[idx]!.id);
      setViewTrigger((n) => n + 1);
    }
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
    [resetKey],
  );

  return (
    <>
      <div className="card-elevated w-full max-w-md rounded-[24px] p-5 sm:p-7 md:hidden">
        <p className="text-xs font-semibold uppercase tracking-wide text-feature-calendar">Mobile preview</p>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink">Explore Beam for Windows</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Beam runs on Windows 11. This preview uses sample data; open it on a larger screen to try the demo.
        </p>
        <div className="mt-6 flex flex-wrap gap-2" aria-label="Choose a feature">
          {FEATURE_WALKTHROUGHS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={selectedFeature === index}
              onClick={() => setSelectedFeature(index)}
              className={`rounded-xl border px-3 py-2 text-sm font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt ${
                selectedFeature === index
                  ? 'tab-tactile-active text-ink'
                  : 'border-hairline bg-paper text-muted'
              }`}
            >
              {item.tabLabel}
            </button>
          ))}
        </div>
        <div className={`mt-5 rounded-2xl border border-hairline p-5 shadow-sm ${FEATURE_COLORS[feature.id] ?? 'bg-surface'}`} aria-live="polite">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink">
            {selectedFeature + 1} / {FEATURE_WALKTHROUGHS.length}
          </p>
          <h2 className="mt-3 text-xl font-bold tracking-tight text-ink">{feature.title}</h2>
          <p className="mt-1 text-sm leading-relaxed text-ink">{feature.summary}</p>
          {sample && (
            <div className="mt-5 rounded-xl border border-hairline bg-white p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{sample.label} · Sample data</p>
              <p className="mt-1 text-sm font-semibold text-ink">{sample.value}</p>
              <p className="mt-0.5 text-xs text-muted">{sample.detail}</p>
            </div>
          )}
          <p className="mt-3 text-xs text-ink">Shortcut: <kbd className="kbd-cap">{feature.shortcut}</kbd></p>
        </div>
        <div className="mt-5 flex justify-between gap-3">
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
      <div className="beam-scroll hidden w-full overflow-x-auto rounded-[28px] border border-hairline bg-paper px-6 py-10 md:block md:overflow-visible">
        <div className="mb-3 hidden justify-end md:flex">
          <button
            type="button"
            onClick={handleResetSample}
            className="btn-hairline inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[12px] font-medium text-muted hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
            Reset sample
          </button>
        </div>
        <div className="mx-auto w-fit">
          <BeamShell
            key={resetKey}
            host={host}
            initialOpen
            bare
            externalView={initialView}
            externalTrigger={viewTrigger}
            onViewChange={syncViewUrl}
            bindGlobalHotkeys={desktopVisible}
            collapseOnOutsideClick={desktopVisible}
            showCollapsedHint={false}
          />
        </div>
      </div>
    </>
  );
}
