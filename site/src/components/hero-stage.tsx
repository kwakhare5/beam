'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Bell, Clock, Layers, Music2, Sparkles } from 'lucide-react';
import { BeamShell } from '@ui/components/beam-shell/BeamShell';
import { Windows11Mark } from '@ui/components/icons';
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
      <div className="rounded-[28px] border border-orange-200 bg-gradient-to-br from-orange-50 via-white to-blue-100 p-6 shadow-[0_24px_60px_-40px_rgba(29,29,31,0.28)] sm:p-8 lg:hidden">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-feature-calendar">A look inside · Sample data</p>
        <div className="mt-5 rounded-2xl border border-hairline bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-muted">Up next · Calendar</p>
          <p className="mt-2 text-lg font-bold tracking-tight text-ink">Project catch-up</p>
          <p className="mt-1 text-xs text-muted">2:30 PM · Sample meeting</p>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted">Explore Beam's views in the sample preview.</p>
        <Link href="/app" className="btn-hairline mt-3 inline-flex h-9 items-center rounded-lg px-3.5 text-sm font-semibold">Explore the demo</Link>
      </div>
      <div className="studio-halo hidden overflow-hidden rounded-[28px] border border-hairline bg-paper px-4 pb-0 pt-8 shadow-[0_28px_70px_-35px_rgba(29,29,31,0.25)] lg:block sm:px-8 sm:pt-10">
        <div className="mb-7 flex flex-col items-center gap-3">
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

        <div className="beam-scroll w-full overflow-x-auto pb-4 md:overflow-visible">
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

        {/* Minimal Windows 11 taskbar silhouette anchoring the pill */}
        <div
          aria-hidden="true"
          className="-mx-4 flex h-10 items-center justify-between border-t border-hairline bg-paper/90 px-4 sm:-mx-8 sm:px-6"
        >
          <span className="text-[11px] font-medium tabular-nums text-muted">72°F Sunny</span>

          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-hairline bg-surface text-cobalt shadow-2xs">
              <Windows11Mark size={12} />
            </span>
            <span className="h-6 w-6 rounded-md border border-hairline bg-surface/80" />
            <span className="h-6 w-6 rounded-md border border-hairline bg-surface/80" />
            <span className="h-6 w-6 rounded-md border border-hairline bg-surface/80" />
          </div>

          <div className="text-right text-[10.5px] font-medium leading-tight tabular-nums text-muted">
            <div>9:41 AM</div>
          </div>
        </div>
      </div>
    </div>
  );
}
