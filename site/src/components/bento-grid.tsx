import React from 'react';
import {
  Bell,
  Calendar,
  Clipboard,
  Clock,
  FolderDown,
  Layers,
  Music2,
  Sparkles,
} from 'lucide-react';
import { BENTO_FEATURES, type BentoFeature } from '../content/site';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  calendar: Calendar,
  ttl: Clock,
  capture: Sparkles,
  clipboard: Clipboard,
  spotify: Music2,
  'shelf-downloads': Layers,
};

const MINI_SNIPPET_CLASS =
  'mt-4 rounded-xl border border-app-border bg-app-bg p-3 text-[11.5px] text-[#F5F5F3] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_10px_24px_-12px_rgba(0,0,0,0.55)]';

function MiniSnippet({ feature }: { feature: BentoFeature }) {
  switch (feature.id) {
    case 'calendar':
      return (
        <div className={MINI_SNIPPET_CLASS}>
          <div className="flex items-center justify-between">
            <span className="font-semibold">Design Review · 2:00 PM</span>
            <span className="btn-tactile-accent rounded-md bg-cobalt px-2 py-0.5 text-[10.5px] font-semibold text-white">
              Join Meet
            </span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[10.5px] text-[#F5F5F3]/65">
            <Bell className="h-3 w-3 text-cobalt" />
            <span>1 active · 2 queued</span>
          </div>
        </div>
      );
    case 'ttl':
      return (
        <div className={MINI_SNIPPET_CLASS}>
          <div className="flex items-center justify-between">
            <span className="font-semibold text-orange">Leave in 11m</span>
            <span className="rounded border border-app-border bg-app-card px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10.5px] text-[#F5F5F3]/75">
              18m drive
            </span>
          </div>
          <div className="mt-1.5 text-[10.5px] text-[#F5F5F3]/65">
            Snooze 5m · Dismiss
          </div>
        </div>
      );
    case 'capture':
      return (
        <div className={MINI_SNIPPET_CLASS}>
          <div className="font-[family-name:var(--font-mono)] text-[11px] text-[#F5F5F3]/85">
            &quot;call mom tomorrow 5pm&quot;
          </div>
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-violet/35 bg-violet/15 px-2.5 py-0.5 text-[10.5px] font-semibold text-violet">
            Call mom · Tomorrow 5:00 PM
          </div>
        </div>
      );
    case 'clipboard':
      return (
        <div className={MINI_SNIPPET_CLASS}>
          <div className="flex items-center justify-between">
            <span className="truncate font-[family-name:var(--font-mono)] text-[11px]">
              ssh-ed25519 AAAA...
            </span>
            <span className="rounded border border-pink/35 bg-pink/15 px-1.5 py-0.5 text-[10px] font-semibold text-pink">
              Pinned
            </span>
          </div>
          <div className="mt-1.5 text-[10.5px] text-[#F5F5F3]/65">
            Terminal · 4m ago · Enter to paste
          </div>
        </div>
      );
    case 'spotify':
      return (
        <div className={MINI_SNIPPET_CLASS}>
          <div className="flex items-center justify-between">
            <span className="font-semibold">Midnight City · M83</span>
            <span className="rounded border border-emerald/35 bg-emerald/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald">
              Spotify Connect
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-app-card">
            <div className="h-full w-2/3 rounded-full bg-emerald" />
          </div>
        </div>
      );
    default:
      return (
        <div className={MINI_SNIPPET_CLASS}>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <FolderDown className="h-3.5 w-3.5 text-gold" />
              github.com · 3 files
            </span>
            <span className="rounded border border-gold/35 bg-gold/15 px-1.5 py-0.5 text-[10px] font-semibold text-gold">
              Copy all
            </span>
          </div>
          <div className="mt-1.5 text-[10.5px] text-[#F5F5F3]/65">
            Persists across restarts · Drag out
          </div>
        </div>
      );
  }
}

export function BentoGrid() {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {BENTO_FEATURES.map((feature) => {
        const Icon = ICON_MAP[feature.id] ?? Sparkles;
        return (
          <article
            key={feature.id}
            className="card-tactile flex flex-col justify-between rounded-2xl border border-hairline bg-surface p-6"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-black/5 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]"
                  style={{ backgroundColor: `${feature.hex}26`, color: feature.hex }}
                >
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <span className="rounded-full border border-[#DCDCD5] bg-paper px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[10.5px] font-medium text-muted shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_1px_0_#E4E4DE]">
                  {feature.widthHint}
                </span>
              </div>

              <div
                className="mt-4 text-[11.5px] font-semibold uppercase tracking-wider"
                style={{ color: feature.hex }}
              >
                {feature.eyebrow}
              </div>
              <h3 className="mt-1.5 text-[19px] font-bold leading-snug text-ink">
                {feature.title}
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">
                {feature.summary}
              </p>

              <MiniSnippet feature={feature} />
            </div>

            <ul className="mt-4 flex flex-wrap gap-1.5 border-t border-hairline pt-4">
              {feature.highlights.map((tag) => (
                <li
                  key={tag}
                  className="rounded-md border border-hairline bg-paper px-2 py-1 text-[11px] font-medium text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_0_#E4E4DE]"
                >
                  {tag}
                </li>
              ))}
            </ul>
          </article>
        );
      })}
    </div>
  );
}
