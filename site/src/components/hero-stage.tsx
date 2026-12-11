'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Bell, Clock, Layers, Music2, Sparkles } from 'lucide-react';
import { BeamShell } from '@ui/components/beam-shell/BeamShell';
import { StarLogo } from '@ui/components/brand';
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
  { id: 'quiet', label: 'Quiet', activeClass: 'tab-tactile-active font-semibold text-[#4338CA]', icon: Layers },
];

const MOBILE_COPY = {
  idle: { title: 'Your day at a glance', meta: 'No active alerts', cta: 'Open panel', done: 'Panel opened.' },
  alert_meeting: { title: 'Project catch-up', meta: 'In 12 min · Google Meet', cta: 'Join call', done: 'Meeting joined.' },
  timer: { title: 'Focus timer', meta: '25:00 remaining', cta: 'Start timer', done: 'Timer is running.' },
  now_playing: { title: 'Morning light', meta: 'Playing · Spotify', cta: 'Pause', done: 'Music paused.' },
  quiet: { title: 'Quiet mode', meta: 'Alerts muted', cta: 'Turn off', done: 'Alerts restored.' },
} as const;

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

  const mobileState = MOBILE_COPY[activePreset];

  return (
    <div className="mx-auto w-full max-w-[1200px]">
      <div className="beam-stage overflow-hidden rounded-[28px] px-4 py-8 sm:px-10 sm:py-11">
        {/* Preset selector */}
        <div className="mb-6 flex flex-col items-center gap-2.5">
          <div
            role="group"
            aria-label="Preview Beam pill states"
            className="inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-xl border border-white/75 bg-white/80 p-1 shadow-[0_6px_20px_-8px_rgb(15_20_30_/_18%)] backdrop-blur-md"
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
                  className={`press-tactile inline-flex h-7 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium ${
                    isActive
                      ? preset.activeClass
                      : 'border-transparent text-primary hover:bg-hover/70 hover:text-ink'
                  }`}
                >
                  <Icon className="h-3 w-3 shrink-0" strokeWidth={1.85} />
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>
          <span className="hidden items-center gap-1.5 text-[12px] font-medium text-site-ink/80 lg:inline-flex">
            Press{' '}
            <button
              type="button"
              onClick={toggleHeroPill}
              className="kbd-cap keycap-press cursor-pointer font-mono text-[11px] hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Alt+Space
            </button>{' '}
            to toggle preview
          </span>
          <span className="text-center text-[12px] font-medium text-site-ink/80 lg:hidden">
            Tap a state above to preview Beam.
          </span>
        </div>

        {/* Mobile frosted mini preview */}
        <div className="stage-glass-frame mx-auto max-w-md rounded-2xl p-4 text-left lg:hidden">
          <div className="flex items-center justify-between gap-2 pb-3">
            <span className="pill-rest inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[11.5px] font-semibold text-white">
              <StarLogo size={13} />
              <span>beam</span>
            </span>
            <span className="font-mono text-[11px] font-medium text-site-ink/65">
              Windows 11
            </span>
          </div>
          <div className="rounded-xl bg-white/95 p-4 shadow-[0_8px_20px_-10px_rgb(15_20_30_/_18%)]" aria-live="polite">
            <p className="text-[15px] font-semibold text-site-ink">{mobileState.title}</p>
            <p className="mt-0.5 font-mono text-[12px] text-site-muted">
              {sampleAction ? mobileState.done : mobileState.meta}
            </p>
            <button
              type="button"
              onClick={() => setSampleAction(!sampleAction)}
              className="btn-gloss mt-3.5 inline-flex min-h-9 items-center rounded-[9px] px-3.5 text-[12.5px] font-semibold"
            >
              {sampleAction ? 'Reset' : mobileState.cta}
            </button>
          </div>
          <div className="mt-3 flex items-center justify-between px-1">
            <Link href="/app" className="text-[12.5px] font-semibold text-site-ink underline decoration-site-ink/25 underline-offset-4 hover:decoration-site-ink">
              Open full preview
            </Link>
            <span className="font-mono text-[11px] text-site-ink/60">Alt+Space</span>
          </div>
        </div>

        {/* Desktop frosted frame around live BeamShell */}
        {isDesktop && (
          <div className="stage-glass-frame mx-auto hidden w-fit max-w-full rounded-[24px] p-4 pb-2 lg:block">
            <div id="hero-showcase-shell" className="beam-scroll w-full overflow-x-auto pb-2">
              <div className="mx-auto w-fit">
                <BeamShell
                  host={host}
                  initialOpen
                  bare
                  bindGlobalHotkeys={false}
                  collapseOnOutsideClick={false}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
