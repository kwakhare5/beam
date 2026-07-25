import React from 'react';
import {
  Calendar,
  Clipboard,
  Clock,
  FolderDown,
  Layers,
  Music2,
  Sparkles,
} from 'lucide-react';
import { BENTO_FEATURES, type BentoFeature } from '../content/site';
import {
  DomainMark,
  GoogleCalendarMark,
  MeetMark,
  SourceAppMark,
  SpotifyMark,
} from './service-icons';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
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
        <div className="recessed-tray mt-4 rounded-[12px] p-3 text-[11.5px] text-ink">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <GoogleCalendarMark size={13} />
              <span>Design Review · 2:00 PM</span>
            </span>
            <span className="btn-chip inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold text-cobalt">
              <MeetMark size={11} />
              Join
            </span>
          </div>
          <div className="mt-1.5 text-[10.5px] text-muted">
            1 active alert · 1 of 3 queued
          </div>
        </div>
      );
    case 'ttl':
      return (
        <div className="recessed-tray mt-4 rounded-[12px] p-3 text-[11.5px] text-ink">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-orange" />
              Leave in 12m
            </span>
            <span className="tabular-nums text-[10.5px] text-muted">18m drive</span>
          </div>
          <div className="mt-1.5 text-[10.5px] text-muted">
            Snooze 5m or Dismiss promotes next alert
          </div>
        </div>
      );
    case 'capture':
      return (
        <div className="recessed-tray mt-4 rounded-[12px] p-3 text-[11.5px] text-ink">
          <div className="text-[11.5px] text-muted">“call mom tomorrow 5pm”</div>
          <div className="mt-1.5 font-semibold text-ink">
            Call mom · Tomorrow 5:00 PM · 30m
          </div>
        </div>
      );
    case 'clipboard':
      return (
        <div className="recessed-tray mt-4 rounded-[12px] p-3 text-[11.5px] text-ink">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 truncate font-medium">
              <SourceAppMark app="VS Code" size={12} />
              <span className="truncate">npx electron-builder --win</span>
            </span>
            <span className="text-[10.5px] font-medium text-muted">Pinned</span>
          </div>
          <div className="mt-1.5 text-[10.5px] tabular-nums text-muted">
            VS Code · 14m ago · Paste back
          </div>
        </div>
      );
    case 'spotify':
      return (
        <div className="recessed-tray mt-4 rounded-[12px] p-3 text-[11.5px] text-ink">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <SpotifyMark size={13} />
              <span>Midnight City · M83</span>
            </span>
            <span className="text-[10.5px] tabular-nums text-muted">2:14</span>
          </div>
          <div className="mt-2 h-0.5 w-full overflow-hidden rounded-full bg-hairline">
            <div className="h-full w-2/3 rounded-full bg-emerald" />
          </div>
        </div>
      );
    default:
      return (
        <div className="recessed-tray mt-4 rounded-[12px] p-3 text-[11.5px] text-ink">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <DomainMark domain="github.com" size={13} />
              <span>github.com · 2 files</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-ink">
              <FolderDown className="h-3 w-3" strokeWidth={1.75} />
              Copy all
            </span>
          </div>
          <div className="mt-1.5 text-[10.5px] text-muted">
            Shelf survives restarts · Drag out anywhere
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
            className="card-paper flex flex-col justify-between rounded-2xl p-6"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline bg-paper text-ink">
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                </span>
                <span className="text-[11px] font-medium tabular-nums text-muted">
                  {feature.widthHint}
                </span>
              </div>

              <div className="mt-4 text-[11.5px] font-semibold uppercase tracking-wider text-muted">
                {feature.eyebrow}
              </div>
              <h3 className="mt-1 text-[18px] font-bold leading-snug text-ink">
                {feature.title}
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">
                {feature.summary}
              </p>

              <MiniSnippet feature={feature} />
            </div>
          </article>
        );
      })}
    </div>
  );
}
