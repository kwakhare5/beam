'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Calendar, Clipboard, Clock, Layers, Music2 } from 'lucide-react';
import type { BentoFeature } from '../../content/site';
import { CalendarCard } from './cards/CalendarCard';
import { ClipboardCard } from './cards/ClipboardCard';
import { ShelfDownloadsCard } from './cards/ShelfDownloadsCard';
import { SpotifyCard } from './cards/SpotifyCard';
import { TtlTimerCard } from './cards/TtlTimerCard';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  calendar: Calendar,
  ttl: Clock,
  clipboard: Clipboard,
  spotify: Music2,
  'shelf-downloads': Layers,
};

const APP_VIEW_MAP: Record<string, string> = {
  calendar: 'calendar',
  ttl: 'home',
  clipboard: 'clipboard',
  spotify: 'music',
  'shelf-downloads': 'files',
};

const COL_SPAN_MAP: Record<string, string> = {
  calendar: 'lg:col-span-4',
  ttl: 'lg:col-span-2',
  clipboard: 'lg:col-span-3',
  spotify: 'lg:col-span-3',
  'shelf-downloads': 'lg:col-span-6',
};

interface BentoAccent {
  badgeClass: string;
  eyebrowClass: string;
  dotClass: string;
}

const FEATURE_ACCENTS: Record<string, BentoAccent> = {
  calendar: {
    badgeClass: 'bg-cobalt/12 text-cobalt',
    eyebrowClass: 'text-cobalt',
    dotClass: 'bg-cobalt',
  },
  ttl: {
    badgeClass: 'bg-orange/12 text-orange',
    eyebrowClass: 'text-orange',
    dotClass: 'bg-orange',
  },
  clipboard: {
    badgeClass: 'bg-pink/12 text-pink',
    eyebrowClass: 'text-pink',
    dotClass: 'bg-pink',
  },
  spotify: {
    badgeClass: 'bg-emerald/12 text-emerald',
    eyebrowClass: 'text-emerald',
    dotClass: 'bg-emerald',
  },
  'shelf-downloads': {
    badgeClass: 'bg-gold/12 text-gold',
    eyebrowClass: 'text-gold',
    dotClass: 'bg-gold',
  },
};

function renderCardScreen(featureId: string) {
  switch (featureId) {
    case 'calendar':
      return <CalendarCard />;
    case 'ttl':
      return <TtlTimerCard />;
    case 'clipboard':
      return <ClipboardCard />;
    case 'spotify':
      return <SpotifyCard />;
    default:
      return <ShelfDownloadsCard />;
  }
}

/** Editorial Bento card wrapping an interactive Hardware Paper screen preview. */
export function BentoCard({ feature }: { feature: BentoFeature }) {
  const Icon = ICON_MAP[feature.id] ?? Layers;
  const view = APP_VIEW_MAP[feature.id] ?? 'home';
  const spanClass = COL_SPAN_MAP[feature.id] ?? 'lg:col-span-3';
  const accent = FEATURE_ACCENTS[feature.id] ?? FEATURE_ACCENTS.calendar;

  return (
    <article
      className={`card-paper flex flex-col justify-between rounded-2xl p-5 sm:p-6 ${spanClass}`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${accent.badgeClass}`}
            >
              <Icon className="h-4 w-4" strokeWidth={1.75} />
            </span>
            <span
              className={`text-[11.5px] font-semibold uppercase tracking-wider ${accent.eyebrowClass}`}
            >
              {feature.eyebrow}
            </span>
          </div>

          <Link
            href={`/app?view=${view}`}
            className="btn-hairline inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3.5 text-[13px] font-semibold text-ink"
          >
            <span>Open in /app</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>
        </div>

        <h3 className="mt-3.5 text-[18px] font-bold leading-snug text-ink">{feature.title}</h3>
        <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{feature.summary}</p>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center gap-1.5">
          <span className={`h-1.5 w-1.5 rounded-full ${accent.dotClass}`} />
          <span className={`text-[11px] font-semibold ${accent.eyebrowClass}`}>Try it</span>
        </div>
        {renderCardScreen(feature.id)}
      </div>
    </article>
  );
}
