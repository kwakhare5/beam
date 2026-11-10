'use client';

import React, { useMemo, useState } from 'react';
import { Bell, Clock, Layers, Music2, Sparkles } from 'lucide-react';
import { BeamShell } from '@ui/components/beam-shell/BeamShell';
import { createWebDemoHostAdapter } from '../lib/web-host';

const PILL_PRESETS: ReadonlyArray<{
  id: 'idle' | 'alert_meeting' | 'timer' | 'now_playing' | 'quiet';
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'idle', label: 'Resting', icon: Sparkles },
  { id: 'alert_meeting', label: 'Meeting', icon: Bell },
  { id: 'timer', label: 'Timer', icon: Clock },
  { id: 'now_playing', label: 'Music', icon: Music2 },
  { id: 'quiet', label: 'Quiet', icon: Layers },
];

export function HeroStage() {
  const [activePreset, setActivePreset] = useState<'idle' | 'alert_meeting' | 'timer' | 'now_playing' | 'quiet'>('idle');
  const [sampleAction, setSampleAction] = useState(false);

  const { host, demo } = useMemo(
    () =>
      createWebDemoHostAdapter({
        initialOpen: true,
        bindGlobalHotkeys: false,
        collapseOnOutsideClick: false,
      }),
    [],
  );

  const handleSelectPreset = (preset: typeof activePreset) => {
    setActivePreset(preset);
    setSampleAction(false);
    demo.previewPillPreset(preset);
  };

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="overflow-hidden rounded-[24px] bg-[#dcecf7] px-4 pb-4 pt-5 sm:px-8">
        <div className="mb-4 flex flex-col items-center gap-2">
          <div
            role="group"
            aria-label="Preview Beam pill states"
            className="inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-xl border border-hairline bg-paper p-1"
          >
            {PILL_PRESETS.map((preset) => {
              const Icon = preset.icon;
              const isActive = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`inline-flex h-7 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-semibold transition-colors duration-150 motion-reduce:transition-none ${
                    isActive
                      ? 'border-blue-300 bg-blue-100 text-blue-900 shadow-sm'
                      : 'border-transparent text-muted hover:bg-[rgba(29,29,31,0.05)] hover:text-ink'
                  }`}
                >
                  <Icon className="h-3 w-3 shrink-0" strokeWidth={1.8} />
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>
          <span className="hidden text-[11.5px] text-muted lg:inline">
            Simulated preview with sample data. Click a state above or the pill to explore.
          </span>
          <span className="text-[11.5px] text-muted lg:hidden">Simulated preview with sample data. Choose a state above and try its action below.</span>
        </div>

        <div className="mx-auto max-w-md rounded-xl bg-white p-5 text-left lg:hidden">
          <p className="text-xs font-semibold uppercase tracking-wide text-cobalt">Guided sample preview</p>
          <p className="mt-2 text-lg font-semibold text-ink">{PILL_PRESETS.find((preset) => preset.id === activePreset)?.label} on the pill</p>
          <div className="mt-4 rounded-xl bg-slate-100 p-4" aria-live="polite">
            <p className="text-sm font-semibold text-ink">{({ idle: 'Your day at a glance', alert_meeting: 'Project catch-up - 2:30 PM', timer: '25:00 - Focus timer', now_playing: 'Morning playlist', quiet: 'Notifications are quiet' } as const)[activePreset]}</p>
            <p className="mt-1 text-xs text-muted">{sampleAction ? ({ idle: 'Sample opened.', alert_meeting: 'Sample meeting joined.', timer: 'Sample timer is running.', now_playing: 'Sample music paused.', quiet: 'Sample notifications changed.' } as const)[activePreset] + ' Simulated only; nothing changed on your device.' : 'Sample data - Choose an action to try it.'}</p>
            <button type="button" onClick={() => setSampleAction(!sampleAction)} className="mt-3 min-h-11 rounded-lg bg-ink px-4 text-sm font-semibold text-white">{sampleAction ? 'Reset sample' : ({ idle: 'Open sample', alert_meeting: 'Try joining', timer: 'Try starting', now_playing: 'Try pausing', quiet: 'Try changing' } as const)[activePreset]}</button>
          </div>
          <a href="/app" className="mt-4 inline-flex min-h-11 items-center font-semibold text-cobalt underline">Explore the full sample</a>
          <p className="mt-2 text-xs text-muted">Beam runs on Windows 11.</p>
        </div>
        <div className="beam-scroll hidden w-full overflow-x-auto pb-4 lg:block">
          <div className="mx-auto w-fit">
            <BeamShell
              host={host}
              initialOpen
              bare
              bindGlobalHotkeys={false}
              collapseOnOutsideClick={false}
              showCollapsedHint={false}
            />
          </div>
        </div>


      </div>
    </div>
  );
}
