'use client';

import React, { useMemo, useState } from 'react';
import { Bell, Clock, Layers, Music2, Sparkles } from 'lucide-react';
import { BeamShell } from '@ui/components/beam-shell/BeamShell';
import { createWebDemoHostAdapter, type DemoPresetId } from '../lib/web-host';

const PILL_PRESETS: ReadonlyArray<{
  id: DemoPresetId;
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
  const [activePreset, setActivePreset] = useState<DemoPresetId>('idle');

  const { host, demo } = useMemo(
    () =>
      createWebDemoHostAdapter({
        initialOpen: true,
        bindGlobalHotkeys: false,
        collapseOnOutsideClick: false,
      }),
    [],
  );

  const handleSelectPreset = (preset: DemoPresetId) => {
    setActivePreset(preset);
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
          <span className="text-[11.5px] text-muted">
            Simulated preview with sample data. Click a state above or the pill to explore.
          </span>
        </div>

        <div className="mx-auto max-w-md rounded-xl bg-white p-5 text-left lg:hidden">
          <p className="text-xs font-semibold uppercase tracking-wide text-cobalt">Guided sample preview</p>
          <p className="mt-2 text-lg font-semibold text-ink">{PILL_PRESETS.find((preset) => preset.id === activePreset)?.label} on the pill</p>
          <p className="mt-2 text-sm leading-relaxed text-muted">Choose a state above to explore what Beam can show. This is sample data; no actions affect your device.</p>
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
