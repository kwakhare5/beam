'use client';

import { Pause, Pin, Video } from 'lucide-react';
import { FileTypeMark, GoogleCalendarMark, SourceAppMark } from '@ui/components/icons';
import { Button, RowItem, SurfaceList } from '@ui/components/ui';
import type { FeatureViewId } from './bento-config';

const CARD_CLASS =
  'rounded-xl border-0 bg-white shadow-[0_1px_4px_rgb(15_20_30_/_6%),inset_0_0_0_1px_rgb(15_20_30_/_6%)]';

export function FeaturePreview({ id }: { id: FeatureViewId }) {
  if (id === 'today') {
    return (
      <div className={`flex items-center justify-between gap-4 p-4 ${CARD_CLASS}`}>
        <div>
          <span className="inline-flex rounded-full bg-feature-today-bg px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309]">
            Focus timer
          </span>
          <div className="timer-digits mt-2 font-mono text-[32px] font-semibold leading-none tracking-[-0.03em] text-site-ink">
            25:00
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex gap-1 font-mono">
            <span className="rounded-lg bg-site-tray px-2 py-1 text-[11px] font-medium text-site-body">5m</span>
            <span className="rounded-lg bg-site-tray px-2 py-1 text-[11px] font-medium text-site-body">15m</span>
            <span className="rounded-lg bg-[#FEF3C7] px-2 py-1 text-[11px] font-semibold text-[#92400E]">25m</span>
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
      <SurfaceList className={CARD_CLASS}>
        <RowItem
          leading={<GoogleCalendarMark size={16} />}
          primary="Project catch-up"
          secondary={
            <>
              <span className="rounded-full bg-feature-calendar-bg px-1.5 py-0.5 text-[11px] font-semibold text-feature-calendar">
                In 12m
              </span>
              <span>Google Meet</span>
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
          secondary="4:00 PM · Zoom"
        />
      </SurfaceList>
    );
  }

  if (id === 'files') {
    return (
      <SurfaceList className={CARD_CLASS}>
        <RowItem
          leading={<FileTypeMark fileName="Q3-deck.pdf" size={16} />}
          primary={<span className="font-mono text-[12.5px]">Q3-deck.pdf</span>}
          secondary="4.2 MB · Downloads"
        />
        <RowItem
          leading={<FileTypeMark fileName="Invoice.xlsx" size={16} />}
          primary={<span className="font-mono text-[12.5px]">Invoice.xlsx</span>}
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
      <SurfaceList className={CARD_CLASS}>
        <RowItem
          leading={<SourceAppMark app="Notes" size={15} />}
          primary="Meeting notes"
          secondary={
            <>
              <span>2m ago</span>
              <span className="inline-flex items-center gap-0.5 rounded-full bg-[#EEF2FF] px-1.5 py-0.5 text-[11px] font-semibold text-[#4338CA]">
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
          primary={<span className="font-mono text-[12px]">meet.google.com/new</span>}
          secondary="14m ago"
        />
      </SurfaceList>
    );
  }

  return (
    <div className={`p-3.5 ${CARD_CLASS}`}>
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
