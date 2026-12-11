'use client';

import Link from 'next/link';
import { ArrowUpRight, CalendarDays, Clipboard, Clock3, Files, Music2, Pause, Pin, Video } from 'lucide-react';
import { FileTypeMark, GoogleCalendarMark, SourceAppMark } from '@ui/components/icons';
import { Button, RowItem, SurfaceList } from '@ui/components/ui';
import { FEATURE_WALKTHROUGHS } from '../../content/site';

function FeaturePreview({ id }: { id: string }) {
  if (id === 'today') {
    return (
      <div className="flex items-center justify-between gap-4 rounded-xl bg-white p-4 shadow-[0_2px_10px_rgb(11_18_32_/_5%)]">
        <div>
          <span className="inline-flex rounded-full bg-feature-today-bg px-2.5 py-0.5 text-[11px] font-semibold text-feature-today">
            Focus timer
          </span>
          <div className="timer-digits mt-2 text-[32px] font-semibold leading-none text-site-ink">25:00</div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex gap-1">
            <span className="rounded-lg bg-site-canvas px-2 py-1 text-[11px] font-medium text-site-body">5m</span>
            <span className="rounded-lg bg-site-canvas px-2 py-1 text-[11px] font-medium text-site-body">15m</span>
            <span className="rounded-lg bg-site-track px-2 py-1 text-[11px] font-semibold text-site-ink">25m</span>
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
      <SurfaceList className="rounded-xl border-0 bg-white shadow-[0_2px_10px_rgb(11_18_32_/_5%)]">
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
      <SurfaceList className="rounded-xl border-0 bg-white shadow-[0_2px_10px_rgb(11_18_32_/_5%)]">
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
      <SurfaceList className="rounded-xl border-0 bg-white shadow-[0_2px_10px_rgb(11_18_32_/_5%)]">
        <RowItem
          leading={<SourceAppMark app="Notes" size={15} />}
          primary="Meeting notes"
          secondary={
            <>
              <span>2m ago</span>
              <span className="inline-flex items-center gap-0.5 rounded-full bg-site-canvas px-1.5 py-0.5 text-[11px] font-semibold text-site-ink">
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
    <div className="rounded-xl bg-white p-3.5 shadow-[0_2px_10px_rgb(11_18_32_/_5%)]">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-feature-music-bg text-feature-music">
          <SourceAppMark app="Spotify" size={17} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-semibold text-site-ink">Morning light</div>
          <div className="truncate text-[11px] text-site-muted">Playing · Spotify</div>
        </div>
        <Button variant="primary" tone="green" size="xs-icon" tabIndex={-1} aria-hidden="true">
          <Pause className="h-3 w-3" strokeWidth={1.9} />
        </Button>
      </div>
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-site-track">
        <div className="h-full w-3/5 rounded-full bg-feature-music" />
      </div>
    </div>
  );
}

const META = [
  { icon: Clock3, badge: 'bg-feature-today-bg text-[#B45309] border-[#FDE68A]', well: 'bg-feature-today-bg' },
  { icon: CalendarDays, badge: 'bg-feature-calendar-bg text-[#1D4ED8] border-blue-light', well: 'bg-feature-calendar-bg' },
  { icon: Files, badge: 'bg-feature-files-bg text-[#BE123C] border-[#FECDD3]', well: 'bg-feature-files-bg' },
  { icon: Clipboard, badge: 'bg-[#EEF2FF] text-[#4338CA] border-[#C7D2FE]', well: 'bg-[#F1F5F9]' },
  { icon: Music2, badge: 'bg-feature-music-bg text-[#15803D] border-[#BBF7D0]', well: 'bg-feature-music-bg' },
];

const BENTO_SPANS = [
  'md:col-span-6 lg:col-span-5', // Today & timer
  'md:col-span-6 lg:col-span-7', // Calendar
  'md:col-span-6 lg:col-span-4', // Shelf & downloads
  'md:col-span-6 lg:col-span-4', // Clipboard
  'md:col-span-12 lg:col-span-4', // Music & Spotify
] as const;

export function FeaturesSection() {
  return (
    <section id="features" className="bg-surface px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-[1160px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-feature-calendar">
              Features
            </p>
            <h2 className="mt-2 text-[28px] font-semibold leading-[1.12] tracking-[-0.03em] text-site-ink sm:text-[38px]">
              Five tools in one panel.
            </h2>
          </div>
          <Link
            href="/app"
            className="inline-flex items-center gap-1 text-[14px] font-semibold text-site-ink transition-colors hover:text-feature-calendar"
          >
            <span>Open live demo</span>
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.85} />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-12">
          {FEATURE_WALKTHROUGHS.map((feature, index) => {
            const meta = META[index]!;
            const Icon = meta.icon;
            const spanClass = BENTO_SPANS[index] ?? 'md:col-span-6 lg:col-span-4';
            const isTopRow = index < 2;
            return (
              <Link
                key={feature.id}
                href={`/app?view=${feature.id}`}
                className={`group flex flex-col justify-between rounded-[20px] border border-site-line bg-surface transition-colors hover:border-[#C5D3E4] hover:bg-site-canvas/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-ink ${
                  isTopRow ? 'p-6 sm:p-7' : 'p-5 sm:p-6'
                } ${spanClass}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center justify-center rounded-xl border ${
                        isTopRow ? 'h-9 w-9' : 'h-8 w-8 rounded-lg'
                      } ${meta.badge}`}
                    >
                      <Icon
                        aria-hidden="true"
                        className={isTopRow ? 'h-4.5 w-4.5' : 'h-4 w-4'}
                        strokeWidth={1.85}
                      />
                    </span>
                    <span className="rounded-md border border-site-line bg-site-canvas px-2 py-0.5 text-[11px] font-semibold text-site-muted">
                      {feature.shortcut}
                    </span>
                  </div>
                  <h3
                    className={`mt-4 font-semibold tracking-[-0.02em] text-site-ink ${
                      isTopRow ? 'text-[20px] sm:text-[22px]' : 'text-[17px]'
                    }`}
                  >
                    {feature.title}
                  </h3>
                  <p className={`mt-1.5 leading-relaxed text-site-body ${isTopRow ? 'text-[14.5px]' : 'text-[13.5px]'}`}>
                    {feature.summary}
                  </p>
                </div>

                <div className="mt-5 flex flex-col gap-3.5">
                  <div
                    className={`pointer-events-none rounded-2xl ${
                      isTopRow ? 'p-4 sm:p-5' : 'p-3'
                    } ${meta.well}`}
                    aria-hidden="true"
                  >
                    <FeaturePreview id={feature.id} />
                  </div>
                  <span className="inline-flex w-fit items-center gap-1 text-[13px] font-semibold text-site-ink transition-colors group-hover:text-feature-calendar">
                    Try {feature.tabLabel}
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
