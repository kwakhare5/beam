'use client';

import Link from 'next/link';
import { ArrowUpRight, CalendarDays, Clipboard, Clock3, Files, Music2, Pause, Pin, Video } from 'lucide-react';
import { FileTypeMark, GoogleCalendarMark, SourceAppMark } from '@ui/components/icons';
import { Button, RowItem, SurfaceList } from '@ui/components/ui';
import { FEATURE_WALKTHROUGHS } from '../../content/site';

function FeaturePreview({ id }: { id: string }) {
  if (id === 'today') {
    return (
      <div className="flex items-center justify-between gap-4 rounded-xl border border-site-line bg-white p-4">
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
      <SurfaceList className="rounded-xl border-site-line bg-white">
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
      <SurfaceList className="rounded-xl border-site-line bg-white">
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
      <SurfaceList className="rounded-xl border-site-line bg-white">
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
    <div className="rounded-xl border border-site-line bg-white p-3.5">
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

export function FeaturesSection() {
  const topFeatures = FEATURE_WALKTHROUGHS.slice(0, 2);
  const bottomFeatures = FEATURE_WALKTHROUGHS.slice(2);

  return (
    <section id="features" className="bg-surface px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-[1160px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-feature-calendar">
              Five tools, one bar
            </p>
            <h2 className="mt-2 text-[28px] font-semibold leading-[1.12] tracking-[-0.03em] text-site-ink sm:text-[38px]">
              Everything you reach for. Zero clutter.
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

        <div className="mt-10 overflow-hidden rounded-[22px] border border-site-line bg-surface">
          {/* Top asymmetric editorial split rows */}
          <div className="divide-y divide-site-line">
            {topFeatures.map((feature, index) => {
              const meta = META[index]!;
              const Icon = meta.icon;
              const reversed = index === 1;
              return (
                <Link
                  key={feature.id}
                  href={`/app?view=${feature.id}`}
                  className="group grid items-center gap-8 p-6 transition-colors hover:bg-site-canvas/50 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-site-ink sm:p-9 lg:grid-cols-12"
                >
                  <div className={`lg:col-span-5 ${reversed ? 'lg:order-2' : ''}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border ${meta.badge}`}>
                        <Icon aria-hidden="true" className="h-4.5 w-4.5" strokeWidth={1.85} />
                      </span>
                      <span className="rounded-md border border-site-line bg-site-canvas px-2 py-0.5 text-[11px] font-semibold text-site-muted">
                        {feature.shortcut}
                      </span>
                    </div>
                    <h3 className="mt-5 text-[22px] font-semibold tracking-[-0.025em] text-site-ink sm:text-[24px]">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-site-body">
                      {feature.summary}
                    </p>
                    <span className="mt-5 inline-flex items-center gap-1 text-[13.5px] font-semibold text-site-ink group-hover:text-feature-calendar">
                      Try {feature.tabLabel}
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
                    </span>
                  </div>
                  <div className={`pointer-events-none lg:col-span-7 ${reversed ? 'lg:order-1' : ''}`} aria-hidden="true">
                    <div className={`rounded-2xl border border-site-line p-5 sm:p-7 ${meta.well}`}>
                      <FeaturePreview id={feature.id} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Bottom connected 3-column hairline matrix */}
          <div className="grid divide-y divide-site-line border-t border-site-line md:grid-cols-3 md:divide-x md:divide-y-0">
            {bottomFeatures.map((feature, idx) => {
              const meta = META[idx + 2]!;
              const Icon = meta.icon;
              return (
                <Link
                  key={feature.id}
                  href={`/app?view=${feature.id}`}
                  className="group flex flex-col justify-between p-6 transition-colors hover:bg-site-canvas/50 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-site-ink sm:p-7"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${meta.badge}`}>
                        <Icon aria-hidden="true" className="h-4 w-4" strokeWidth={1.85} />
                      </span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="h-4 w-4 text-site-muted opacity-0 transition-opacity group-hover:opacity-100"
                        strokeWidth={1.75}
                      />
                    </div>
                    <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.02em] text-site-ink">
                      {feature.title}
                    </h3>
                    <p className="mt-1 text-[14px] leading-relaxed text-site-body">
                      {feature.summary}
                    </p>
                  </div>
                  <div className={`pointer-events-none mt-6 rounded-xl border border-site-line p-3 ${meta.well}`} aria-hidden="true">
                    <FeaturePreview id={feature.id} />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
