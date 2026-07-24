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

function MiniSnippet({ feature }: { feature: BentoFeature }) {
  switch (feature.id) {
    case 'calendar':
      return (
        <div className="mt-4 rounded-xl border border-app-border bg-app-bg p-3 text-[11.5px] text-[#F5F5F3]">
          <div className="flex items-center justify-between">
            <span className="font-semibold">Design Review · 2:00 PM</span>
            <span className="rounded-md bg-cobalt px-2 py-0.5 text-[10.5px] font-semibold text-white">
              Join Meet
            </span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[10.5px] text-[#9CA3AF]">
            <Bell className="h-3 w-3 text-cobalt" />
            <span>1 active alert · 2 queued behind it</span>
          </div>
        </div>
      );
    case 'ttl':
      return (
        <div className="mt-4 rounded-xl border border-app-border bg-app-bg p-3 text-[11.5px] text-[#F5F5F3]">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-orange">Leave in 11m</span>
            <span className="font-[family-name:var(--font-mono)] text-[10.5px] text-[#9CA3AF]">
              18m drive
            </span>
          </div>
          <div className="mt-1.5 text-[10.5px] text-[#9CA3AF]">
            Snooze 5m · Dismiss → next queued alert
          </div>
        </div>
      );
    case 'capture':
      return (
        <div className="mt-4 rounded-xl border border-app-border bg-app-bg p-3 text-[11.5px] text-[#F5F5F3]">
          <div className="font-[family-name:var(--font-mono)] text-[11px] text-[#D1D5DB]">
            &quot;call mom tomorrow 5pm&quot;
          </div>
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#894EF0]/20 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#C4B5FD]">
            Call mom · Tomorrow 5:00 PM · 30m
          </div>
        </div>
      );
    case 'clipboard':
      return (
        <div className="mt-4 rounded-xl border border-app-border bg-app-bg p-3 text-[11.5px] text-[#F5F5F3]">
          <div className="flex items-center justify-between">
            <span className="truncate font-[family-name:var(--font-mono)] text-[11px]">
              ssh-ed25519 AAAA...
            </span>
            <span className="rounded bg-[#F12B93]/20 px-1.5 py-0.5 text-[10px] font-semibold text-pink">
              Pinned
            </span>
          </div>
          <div className="mt-1.5 text-[10.5px] text-[#9CA3AF]">
            Terminal · 4m ago · Paste back with Enter
          </div>
        </div>
      );
    case 'spotify':
      return (
        <div className="mt-4 rounded-xl border border-app-border bg-app-bg p-3 text-[11.5px] text-[#F5F5F3]">
          <div className="flex items-center justify-between">
            <span className="font-semibold">Midnight City · M83</span>
            <span className="rounded bg-[#10A760]/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald">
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
        <div className="mt-4 rounded-xl border border-app-border bg-app-bg p-3 text-[11.5px] text-[#F5F5F3]">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <FolderDown className="h-3.5 w-3.5 text-gold" />
              github.com · 3 files
            </span>
            <span className="rounded bg-[#E5A915]/20 px-1.5 py-0.5 text-[10px] font-semibold text-gold">
              Copy all
            </span>
          </div>
          <div className="mt-1.5 text-[10.5px] text-[#9CA3AF]">
            Shelf persists across restarts · Drag out anywhere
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
            className="flex flex-col justify-between rounded-2xl border border-hairline bg-surface p-6 transition-shadow hover:shadow-[0_14px_34px_-18px_rgba(17,19,24,0.16)]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl"
                  style={{ backgroundColor: `${feature.hex}18`, color: feature.hex }}
                >
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <span className="rounded-full border border-hairline bg-paper px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[10.5px] font-medium text-muted">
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
                  className="rounded-md bg-paper px-2 py-1 text-[11px] font-medium text-ink"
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
