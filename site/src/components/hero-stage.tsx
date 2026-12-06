'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Bell, Clock, Layers, Music2, Sparkles } from 'lucide-react';
import { BeamShell } from '@ui/components/beam-shell/BeamShell';
import { createWebDemoHostAdapter } from '../lib/web-host';

const PILL_PRESETS: ReadonlyArray<{
  id: 'idle' | 'alert_meeting' | 'timer' | 'now_playing' | 'quiet';
  label: string;
  activeClass: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'idle', label: 'Resting', activeClass: 'tab-tactile-active font-semibold text-ink', icon: Sparkles },
  { id: 'alert_meeting', label: 'Meeting', activeClass: 'tab-tactile-active font-semibold text-feature-calendar', icon: Bell },
  { id: 'timer', label: 'Timer', activeClass: 'tab-tactile-active font-semibold text-feature-today', icon: Clock },
  { id: 'now_playing', label: 'Music', activeClass: 'tab-tactile-active font-semibold text-feature-music', icon: Music2 },
  { id: 'quiet', label: 'Quiet', activeClass: 'tab-tactile-active font-semibold text-feature-clipboard', icon: Layers },
];

export function HeroStage() {
  const [activePreset, setActivePreset] = useState<'idle' | 'alert_meeting' | 'timer' | 'now_playing' | 'quiet'>('idle');
  const [sampleAction, setSampleAction] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(min-width: 64rem)');
    const update = () => setIsDesktop(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const shift = Math.max(-24, Math.min(24, window.scrollY * 0.04));
        document.documentElement.style.setProperty('--cloud-shift', `${shift.toFixed(1)}px`);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
      document.documentElement.style.removeProperty('--cloud-shift');
    };
  }, []);

  const toggleHeroPill = () => {
    const pillBtn = document.querySelector<HTMLButtonElement>('#hero-showcase-shell .pill > button');
    pillBtn?.click();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.code === 'Space') {
        e.preventDefault();
        toggleHeroPill();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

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
    <div className="mx-auto w-full max-w-[1200px]">
      <div className="beam-stage overflow-hidden rounded-[28px] px-5 py-10 sm:px-10 sm:py-12">
        <div className="mb-5 flex flex-col items-center gap-2">
          <div
            role="group"
            aria-label="Preview Beam pill states"
            className="inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-xl bg-surface/85 p-1 shadow-[0_2px_10px_rgb(6_10_18_/_6%)] ring-1 ring-black/[0.06] backdrop-blur-sm"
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
                  className={`inline-flex h-7 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium transition-colors duration-150 motion-reduce:transition-none ${
                    isActive
                      ? preset.activeClass
                      : 'border-transparent text-primary hover:bg-black/[0.04] hover:text-ink'
                  }`}
                >
                  <Icon className="h-3 w-3 shrink-0" strokeWidth={1.8} />
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>
          <span className="hidden items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-[12px] font-medium text-ink ring-1 ring-black/[0.06] backdrop-blur-sm lg:inline-flex">
            Press{' '}
            <button
              type="button"
              onClick={toggleHeroPill}
              className="kbd-cap keycap-press cursor-pointer hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Alt+Space
            </button>{' '}
            to toggle preview · Sample data
          </span>
          <span className="rounded-full bg-white/80 px-3 py-1 text-center text-[12px] font-medium text-ink ring-1 ring-black/[0.06] backdrop-blur-sm lg:hidden">Sample preview. Pick a state above to see how Beam looks.</span>
        </div>

        <div className="mx-auto max-w-md rounded-2xl bg-surface p-5 text-left shadow-[0_8px_24px_rgb(6_10_18_/_8%)] ring-1 ring-black/[0.06] lg:hidden">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Guided sample preview</p>
          <p className="mt-1.5 text-lg font-semibold text-ink">{PILL_PRESETS.find((preset) => preset.id === activePreset)?.label} on the pill</p>
          <div className="mt-4 rounded-xl bg-paper p-4 ring-1 ring-black/[0.04]" aria-live="polite">
            <p className="text-sm font-semibold text-ink">{({ idle: 'Your day at a glance', alert_meeting: 'Project catch-up - 2:30 PM', timer: '25:00 - Focus timer', now_playing: 'Morning playlist', quiet: 'Notifications are quiet' } as const)[activePreset]}</p>
            <p className="mt-1 text-xs text-muted">{sampleAction ? ({ idle: 'Sample opened.', alert_meeting: 'Sample meeting joined.', timer: 'Sample timer is running.', now_playing: 'Sample music paused.', quiet: 'Sample notifications changed.' } as const)[activePreset] + ' Simulated only; nothing changed on your device.' : 'Sample data - Choose an action to try it.'}</p>
            <button type="button" onClick={() => setSampleAction(!sampleAction)} className="btn-graphite mt-3 min-h-10 rounded-[10px] px-4 text-[13px] font-semibold">{sampleAction ? 'Reset sample' : ({ idle: 'Open sample', alert_meeting: 'Try joining', timer: 'Try starting', now_playing: 'Try pausing', quiet: 'Try changing' } as const)[activePreset]}</button>
          </div>
          <Link href="/app" className="mt-4 inline-flex min-h-10 items-center text-[13px] font-semibold text-ink underline decoration-hairline underline-offset-4 hover:decoration-ink">Explore the full sample</Link>
          <p className="mt-1 text-xs text-muted">Beam runs on Windows 11.</p>
        </div>
        {isDesktop && (
          <div id="hero-showcase-shell" className="beam-scroll hidden w-full overflow-x-auto pb-4 lg:block">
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
        )}


      </div>
    </div>
  );
}
