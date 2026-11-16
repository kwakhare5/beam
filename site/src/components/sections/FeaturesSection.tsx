'use client';

import Link from 'next/link';
import { ArrowUpRight, CalendarDays, Clipboard, Clock3, Files, Music2, Pause, Pin, Video } from 'lucide-react';
import { FileTypeMark, GoogleCalendarMark, SourceAppMark } from '@ui/components/icons';
import { Button, RowItem, SurfaceList } from '@ui/components/ui';
import { FEATURE_WALKTHROUGHS } from '../../content/site';

function BentoPreview({ id }: { id: string }) {
  if (id === 'today') {
    return (
      <div className="card-elevated flex items-center justify-between gap-4 bg-surface p-3.5">
        <div>
          <span className="inline-flex rounded-full bg-feature-today-bg px-2 py-0.5 text-[11px] font-semibold text-feature-today">
            Focus timer
          </span>
          <div className="timer-digits mt-1.5 text-[28px] font-semibold leading-none text-ink">25:00</div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <div className="flex gap-1">
            <span className="rounded-lg bg-paper px-2 py-1 text-[11px] font-medium text-ink">5m</span>
            <span className="rounded-lg bg-paper px-2 py-1 text-[11px] font-medium text-ink">15m</span>
            <span className="rounded-lg bg-hover px-2 py-1 text-[11px] font-semibold text-ink">25m</span>
          </div>
          <Button variant="primary" tone="amber" size="xs" tabIndex={-1}>
            Start
          </Button>
        </div>
      </div>
    );
  }

  if (id === 'calendar') {
    return (
      <SurfaceList>
        <RowItem
          leading={<GoogleCalendarMark size={16} />}
          primary="Project catch-up"
          secondary={
            <>
              <span className="rounded-full bg-feature-calendar-bg px-1.5 py-0.5 text-[11px] font-semibold text-feature-calendar">Next</span>
              <span>2:30 PM</span>
            </>
          }
          actions={
            <Button variant="primary" tone="blue" size="xs" tabIndex={-1}>
              <Video className="h-3 w-3" strokeWidth={1.85} />
              Join
            </Button>
          }
        />
        <RowItem
          leading={<GoogleCalendarMark size={16} />}
          primary="Design review"
          secondary="4:00 PM · Google Meet"
        />
      </SurfaceList>
    );
  }

  if (id === 'files') {
    return (
      <SurfaceList>
        <RowItem
          leading={<FileTypeMark fileName="Project brief.pdf" size={16} />}
          primary="Project brief.pdf"
          secondary="2.4 MB"
        />
        <RowItem
          leading={<FileTypeMark fileName="Invoice.xlsx" size={16} />}
          primary="Invoice.xlsx"
          secondary="184 KB"
          actions={
            <Button variant="primary" tone="rose" size="xs" tabIndex={-1}>
              Copy
            </Button>
          }
        />
      </SurfaceList>
    );
  }

  if (id === 'clipboard') {
    return (
      <SurfaceList>
        <RowItem
          leading={<SourceAppMark app="Notes" size={15} />}
          primary="Meeting notes"
          secondary={
            <>
              <span>2m ago</span>
              <span className="inline-flex items-center gap-0.5 rounded-full bg-paper px-1.5 py-0.5 text-[11px] font-semibold text-ink">
                <Pin className="h-2.5 w-2.5" strokeWidth={1.75} />
                Pinned
              </span>
            </>
          }
          actions={
            <Button variant="primary" tone="ink" size="xs" tabIndex={-1}>
              Paste
            </Button>
          }
        />
        <RowItem
          leading={<SourceAppMark app="Chrome" size={15} />}
          primary="figma.com/file/beam"
          secondary="14m ago"
        />
      </SurfaceList>
    );
  }

  return (
    <div className="card-elevated bg-surface p-3">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-feature-music-bg text-feature-music">
          <SourceAppMark app="Spotify" size={17} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-semibold text-ink">Morning light</div>
          <div className="truncate text-[11px] text-muted">Playing · Spotify</div>
        </div>
        <Button variant="primary" tone="green" size="xs-icon" tabIndex={-1} aria-hidden="true">
          <Pause className="h-3 w-3" strokeWidth={1.9} />
        </Button>
      </div>
      <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-hairline">
        <div className="h-full w-3/5 rounded-full bg-feature-music" />
      </div>
    </div>
  );
}

const META = [
  { icon: Clock3, chip: 'bg-feature-today-bg text-feature-today' },
  { icon: CalendarDays, chip: 'bg-feature-calendar-bg text-feature-calendar' },
  { icon: Files, chip: 'bg-feature-files-bg text-feature-files' },
  { icon: Clipboard, chip: 'bg-feature-clipboard-bg text-feature-clipboard' },
  { icon: Music2, chip: 'bg-feature-music-bg text-feature-music' },
];

export function FeaturesSection() {
  return (
    <section id="features" className="bg-paper px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-[1160px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-[28px] font-semibold leading-[1.12] tracking-[-0.03em] text-ink sm:text-[34px]">
            Everything you reach for. Zero clutter.
          </h2>
          <p className="text-[14px] text-muted">Click any card to try it live.</p>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-6">
          {FEATURE_WALKTHROUGHS.map((feature, index) => {
            const meta = META[index]!;
            const Icon = meta.icon;
            return (
              <Link
                key={feature.id}
                href={`/app?view=${feature.id}`}
                className={`card-elevated group flex flex-col justify-between bg-surface p-5 transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgb(29_29_31_/_7%)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transform-none sm:p-6 ${index < 2 ? 'md:col-span-3' : 'md:col-span-2'}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${meta.chip}`}>
                      <Icon aria-hidden="true" className="h-4.5 w-4.5" strokeWidth={1.85} />
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-4 w-4 text-muted opacity-0 transition-opacity group-hover:opacity-100"
                      strokeWidth={1.75}
                    />
                  </div>
                  <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.02em] text-ink">{feature.title}</h3>
                  <p className="mt-1 text-[14.5px] leading-relaxed text-primary">{feature.summary}</p>
                </div>
                <div className="pointer-events-none mt-5 rounded-2xl bg-paper p-2.5 ring-1 ring-black/[0.04]" aria-hidden="true">
                  <BentoPreview id={feature.id} />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
