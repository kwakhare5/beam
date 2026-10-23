'use client';

import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, RefreshCw, Video } from 'lucide-react';
import {
  computeLeaveTime,
  extractJoinLink,
  formatShortTime,
  toLocalDateKey,
  type BeamSettings,
  type CalendarAccountInfo,
  type CalendarEvent,
} from '@core/index.ts';
import { GoogleCalendarMark, ProviderMark } from '@ui/components/icons';
import { Button, EmptyState, RowItem, SegmentedTabs, SurfaceList } from '@ui/components/ui';
import type { ViewKeyboardAdapter } from '../types';

type CalendarFilter = 'all' | 'work' | 'personal';

const ACCOUNT_FILTER_ITEMS: ReadonlyArray<{ id: CalendarFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'work', label: 'Work' },
  { id: 'personal', label: 'Personal' },
];

const WEEKDAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;

function shiftLocalDateKey(dateIso: string, deltaDays: number): string {
  const [y, m, d] = dateIso.split('-').map(Number);
  const shifted = new Date(y, (m || 1) - 1, (d || 1) + deltaDays);
  return toLocalDateKey(shifted);
}

function formatAgendaDateHeading(dateIso: string, todayIso: string): string {
  if (dateIso === todayIso) return 'Today';
  const [y, m, d] = dateIso.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export interface CalendarViewProps {
  events: CalendarEvent[];
  accounts: CalendarAccountInfo[];
  travelMinutesByEventId: Record<string, number>;
  syncing?: boolean;
  error?: string;
  selectedRowIndex: number;
  nowMs: number;
  settings: BeamSettings;
  calendarConnected: boolean;
  onConnectCalendar: (tag?: 'work' | 'personal') => void;
  onSyncCalendar?: () => void;
  onOpenExternal: (url: string, label?: string) => void;
  onCopyText: (text: string, label?: string) => void;
  onFlashPill: (msg: string) => void;
  onCollapse: () => void;
  onRegisterKeyboard: (adapter: ViewKeyboardAdapter | null) => void;
}

export function CalendarView({
  events,
  accounts,
  travelMinutesByEventId,
  syncing = false,
  error,
  selectedRowIndex,
  nowMs,
  settings,
  calendarConnected,
  onConnectCalendar,
  onSyncCalendar,
  onOpenExternal,
  onCopyText,
  onFlashPill,
  onCollapse,
  onRegisterKeyboard,
}: CalendarViewProps) {
  const todayDate = useMemo(() => new Date(nowMs), [nowMs]);
  const todayIso = toLocalDateKey(todayDate);

  const [accountFilter, setAccountFilter] = useState<CalendarFilter>('all');
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDateIso, setSelectedDateIso] = useState<string>(todayIso);

  const accountTagByEmail = useMemo(() => {
    const map = new Map<string, 'work' | 'personal'>();
    for (const acc of accounts) {
      map.set(acc.email.toLowerCase(), acc.tag);
    }
    return map;
  }, [accounts]);

  const weekDays = useMemo(() => {
    const startOfWeek = new Date(
      todayDate.getFullYear(),
      todayDate.getMonth(),
      todayDate.getDate() - todayDate.getDay() + weekOffset * 7,
    );
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(
        startOfWeek.getFullYear(),
        startOfWeek.getMonth(),
        startOfWeek.getDate() + i,
      );
      return {
        dateIso: toLocalDateKey(date),
        dayNumber: date.getDate(),
        weekdayLetter: WEEKDAY_LETTERS[date.getDay()],
        date,
      };
    });
  }, [todayDate, weekOffset]);

  const weekMonthLabel = useMemo(() => {
    const first = weekDays[0]?.date ?? todayDate;
    const last = weekDays[6]?.date ?? todayDate;
    const firstLabel = first.toLocaleString('en-US', { month: 'short' });
    const lastLabel = last.toLocaleString('en-US', { month: 'short' });
    const year = last.getFullYear();
    return firstLabel === lastLabel ? `${firstLabel} ${year}` : `${firstLabel} – ${lastLabel} ${year}`;
  }, [weekDays, todayDate]);

  const filteredEvents = useMemo(() => {
    if (!calendarConnected) return [];
    return events.filter((evt) => {
      if (accountFilter === 'all') return true;
      const tag = accountTagByEmail.get(evt.accountEmail.toLowerCase());
      if (tag) return tag === accountFilter;
      return evt.calendarName.toLowerCase() === accountFilter;
    });
  }, [calendarConnected, events, accountFilter, accountTagByEmail]);

  const eventCountsByDay = useMemo(() => {
    const map = new Map<string, number>();
    for (const evt of filteredEvents) {
      const key = toLocalDateKey(new Date(evt.startIso));
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [filteredEvents]);

  const dayEvents = useMemo(() => {
    return filteredEvents
      .filter((evt) => toLocalDateKey(new Date(evt.startIso)) === selectedDateIso)
      .sort((a, b) => new Date(a.startIso).getTime() - new Date(b.startIso).getTime());
  }, [filteredEvents, selectedDateIso]);

  useEffect(() => {
    onRegisterKeyboard({
      rowCount: calendarConnected ? dayEvents.length : 0,
      onExecute: (idx, { shiftKey }) => {
        const evt = dayEvents[idx];
        if (!evt) return;
        const join = extractJoinLink(evt);
        if (shiftKey && join) {
          onCopyText(join.url, 'Copied meeting link');
          return;
        }
        if (join) {
          onOpenExternal(join.url, `Joined ${join.provider}`);
          onCollapse();
        } else {
          onFlashPill(evt.title);
        }
      },
    });
    return () => onRegisterKeyboard(null);
  }, [calendarConnected, dayEvents, onRegisterKeyboard, onCopyText, onOpenExternal, onFlashPill, onCollapse]);

  if (!calendarConnected) {
    return (
      <div className="flex h-full min-h-0 flex-col justify-center">
        <EmptyState
          icon={<GoogleCalendarMark size={20} />}
          title="No calendar connected"
          description={error ?? 'See your week, join meetings in one click, and get leave reminders.'}
          action={
            <Button variant="primary" tone="cobalt" size="sm" onClick={() => onConnectCalendar('work')}>
              Connect Google
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="beam-scroll flex h-full min-h-0 flex-col gap-3 overflow-y-auto rounded-[18px] border border-hairline bg-white p-3">
      {error && <p role="status" className="shrink-0 rounded-xl border border-orange/20 bg-orange/10 px-3 py-2 text-xs text-ink">{error} · Events may be out of date.</p>}
      <div className="flex shrink-0 flex-wrap-reverse items-center justify-between gap-2 border-b border-hairline pb-3">
        <SegmentedTabs
          items={ACCOUNT_FILTER_ITEMS}
          value={accountFilter}
          onChange={setAccountFilter}
          tone="cobalt"
          ariaLabel="Filter calendars"
        />

        <div className="flex items-center gap-1">
          <span className="mr-1 text-[12px] font-semibold tabular-nums text-ink">
            {weekMonthLabel}
          </span>
          {onSyncCalendar && (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Sync calendar"
              title="Sync calendar"
              onClick={onSyncCalendar}
            >
              <RefreshCw
                className={`h-3 w-3 ${syncing ? 'animate-spin text-ink' : ''}`}
                strokeWidth={1.75}
              />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            aria-label="Previous week"
            onClick={() => {
              setWeekOffset((prev) => prev - 1);
              setSelectedDateIso((prev) => shiftLocalDateKey(prev, -7));
            }}
          >
            <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setWeekOffset(0);
              setSelectedDateIso(todayIso);
            }}
          >
            Today
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Next week"
            data-cal-next
            onClick={() => {
              setWeekOffset((prev) => prev + 1);
              setSelectedDateIso((prev) => shiftLocalDateKey(prev, 7));
            }}
          >
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Button>
        </div>
      </div>

      <div className="flex min-h-[180px] flex-1 flex-col gap-2">
      <div
        className="grid shrink-0 grid-cols-7 gap-1 border-b border-hairline pb-3"
        role="listbox"
        aria-label="Select day"
      >
        {weekDays.map((day) => {
          const count = eventCountsByDay.get(day.dateIso) ?? 0;
          const isToday = day.dateIso === todayIso;
          const isSelected = day.dateIso === selectedDateIso;

          return (
            <button
              key={day.dateIso}
              type="button"
              role="option"
              aria-selected={isSelected}
              aria-label={day.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              onClick={() => setSelectedDateIso(day.dateIso)}
              className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1 py-3 transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt ${
                isSelected
                  ? 'border border-transparent bg-ink text-white font-semibold'
                  : 'border border-transparent text-muted hover:bg-paper/70 hover:text-ink'
              }`}
            >
              <span
                className={`text-[10px] leading-none ${
                  isSelected ? 'font-semibold text-white' : isToday ? 'font-semibold text-ink' : 'font-medium text-muted'
                }`}
              >
                {day.weekdayLetter}
              </span>
              <span
                className={`text-[14px] leading-none tabular-nums ${
                  isSelected ? 'font-bold text-white' : isToday ? 'font-bold text-ink' : 'font-medium text-ink'
                }`}
              >
                {day.dayNumber}
              </span>
              <span className="mt-0.5 flex h-1 items-center justify-center gap-0.5">
                {count > 0 ? (
                  Array.from({ length: Math.min(count, 3) }).map((_, dotIdx) => (
                    <span
                      key={dotIdx}
                      aria-hidden="true"
                      className={`h-1 w-1 rounded-full ${isSelected ? 'bg-white' : 'bg-ink'}`}
                    />
                  ))
                ) : (
                  <span className="h-1 w-1 opacity-0" aria-hidden="true" />
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2">
      <div className="flex shrink-0 items-baseline justify-between px-0.5 pb-1 pt-2">
        <span className="text-[15px] font-semibold tracking-tight text-ink">{formatAgendaDateHeading(selectedDateIso, todayIso)}</span>
        <span className="text-[11px] font-medium tabular-nums text-muted">
          {dayEvents.length} {dayEvents.length === 1 ? 'event' : 'events'}
        </span>
      </div>

      {dayEvents.length === 0 ? (
        <EmptyState
          className="min-h-0 flex-1"
          icon={<GoogleCalendarMark size={18} />}
          title={error ? 'Calendar unavailable' : 'Nothing scheduled'}
          description={
            error ? 'Calendar could not be refreshed.' : accountFilter !== 'all' ? 'No events match this filter.' : 'Your day is clear.'
          }
          action={
            accountFilter !== 'all' ? (
              <Button variant="secondary" size="sm" onClick={() => setAccountFilter('all')}>
                Show all
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="beam-scroll min-h-0 flex-1 overflow-y-auto">
          <SurfaceList>
            {dayEvents.map((evt, idx) => {
              const join = extractJoinLink(evt);
              const travelMin = travelMinutesByEventId[evt.id] ?? null;
              const leave = computeLeaveTime(
                evt.startIso,
                travelMin,
                settings.defaultLeadBufferMin,
              );
              const isSelected = idx === selectedRowIndex;
              const isUpcoming = selectedDateIso === todayIso && !evt.allDay && new Date(evt.startIso).getTime() > nowMs;
              const isNext = isUpcoming && !dayEvents.slice(0, idx).some((event) =>
                !event.allDay && new Date(event.startIso).getTime() > nowMs,
              );

              return (
                <RowItem
                  key={evt.id}
                  selected={isSelected}
                  className={isNext ? 'py-3' : 'py-2.5'}
                  onClick={() => {
                    if (join) {
                      onOpenExternal(join.url, `Joined ${join.provider}`);
                      onCollapse();
                    } else {
                      onFlashPill(evt.title);
                    }
                  }}
                  leading={
                    join ? (
                      <ProviderMark provider={join.provider} size={16} />
                    ) : leave.mode === 'route' ? (
                      <MapPin className="h-4 w-4 text-ink" strokeWidth={1.75} />
                    ) : (
                      <GoogleCalendarMark size={16} />
                    )
                  }
                  primary={<span className={isNext ? 'font-semibold' : ''}>{evt.title}</span>}
                  secondary={
                    <>
                      {isNext && <span className="rounded-md bg-hover px-1.5 py-0.5 font-semibold text-feature-calendar">Next</span>}
                      <span>
                        {evt.allDay
                          ? 'All day'
                          : `${formatShortTime(evt.startIso)} – ${formatShortTime(evt.endIso)}`}
                      </span>
                      {leave.mode === 'route' ? (
                        <span className="inline-flex items-center rounded-md bg-orange/10 px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums text-orange">
                          Leave {formatShortTime(leave.leaveAtIso)} · {travelMin}m
                        </span>
                      ) : evt.location && !join ? (
                        <span className="truncate">· {evt.location}</span>
                      ) : join ? (
                        <span className="truncate">· {join.provider}</span>
                      ) : null}
                    </>
                  }
                  actions={
                    join ? (
                      <Button
                        variant="primary"
                        tone="cobalt"
                        size="sm"
                        onClick={() => {
                          onOpenExternal(join.url, `Joined ${join.provider}`);
                          onCollapse();
                        }}
                      >
                        <Video className="h-3 w-3" strokeWidth={1.75} />
                        Join
                      </Button>
                    ) : undefined
                  }
                />
              );
            })}
          </SurfaceList>
        </div>
      )}
      </div>
      </div>
    </div>
  );
}
