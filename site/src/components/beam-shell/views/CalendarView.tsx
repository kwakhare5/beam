'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, Video } from 'lucide-react';
import {
  computeLeaveTime,
  extractJoinLink,
  formatShortTime,
  toLocalDateKey,
  type BeamSettings,
  type CalendarEvent,
} from '@core/index.ts';
import { copyToClipboard } from '../../../lib/clipboard-browser';
import { GoogleCalendarMark, ProviderMark } from '../../icons';
import { Button, EmptyState, RowItem, SegmentedTabs, SurfaceTray } from '../../ui';
import { SEED_EVENT_TRAVEL_MIN } from '../seed-data';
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
  selectedRowIndex: number;
  nowMs: number;
  settings: BeamSettings;
  calendarConnected: boolean;
  onConnectCalendar: () => void;
  onFlashPill: (msg: string) => void;
  onCollapse: () => void;
  onRegisterKeyboard: (adapter: ViewKeyboardAdapter | null) => void;
}

/** 7-day horizontal week strip + full-width Hardware Paper agenda list. */
export function CalendarView({
  events,
  selectedRowIndex,
  nowMs,
  settings,
  calendarConnected,
  onConnectCalendar,
  onFlashPill,
  onCollapse,
  onRegisterKeyboard,
}: CalendarViewProps) {
  const todayDate = useMemo(() => new Date(nowMs), [nowMs]);
  const todayIso = toLocalDateKey(todayDate);

  const [accountFilter, setAccountFilter] = useState<CalendarFilter>('all');
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDateIso, setSelectedDateIso] = useState<string>(todayIso);

  const weekDays = useMemo(() => {
    const startOfWeek = new Date(
      todayDate.getFullYear(),
      todayDate.getMonth(),
      todayDate.getDate() - todayDate.getDay() + weekOffset * 7
    );
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(
        startOfWeek.getFullYear(),
        startOfWeek.getMonth(),
        startOfWeek.getDate() + i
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
    return firstLabel === lastLabel
      ? `${firstLabel} ${year}`
      : `${firstLabel} – ${lastLabel} ${year}`;
  }, [weekDays, todayDate]);

  const filteredEvents = useMemo(() => {
    if (!calendarConnected) return [];
    return events.filter((evt) => {
      if (accountFilter !== 'all' && evt.calendarName !== accountFilter) return false;
      return true;
    });
  }, [calendarConnected, events, accountFilter]);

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
          copyToClipboard(join.url);
          onFlashPill('Copied meeting link');
          return;
        }
        if (join) {
          onFlashPill(`Joined ${join.provider}`);
          onCollapse();
        } else {
          onFlashPill(evt.title);
        }
      },
    });
    return () => onRegisterKeyboard(null);
  }, [calendarConnected, dayEvents, onRegisterKeyboard, onFlashPill, onCollapse]);

  if (!calendarConnected) {
    return (
      <div className="flex h-full min-h-0 flex-col justify-center">
        <EmptyState
          className="h-full"
          icon={<GoogleCalendarMark size={20} />}
          title="Connect Google Calendar"
          description="View your weekly agenda, one-click meeting joins, and leave reminders."
          action={
            <Button variant="primary" size="sm" onClick={onConnectCalendar}>
              Connect Google Calendar
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <SegmentedTabs
          items={ACCOUNT_FILTER_ITEMS}
          value={accountFilter}
          onChange={setAccountFilter}
          ariaLabel="Filter calendars"
        />

        <div className="flex items-center gap-1">
          <span className="mr-1 text-[11.5px] font-medium tabular-nums text-muted">
            {weekMonthLabel}
          </span>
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
            onClick={() => {
              setWeekOffset((prev) => prev + 1);
              setSelectedDateIso((prev) => shiftLocalDateKey(prev, 7));
            }}
          >
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Button>
        </div>
      </div>

      <SurfaceTray className="shrink-0 p-1">
        <div className="grid grid-cols-7 gap-1" role="listbox" aria-label="Select day">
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
                onClick={() => setSelectedDateIso(day.dateIso)}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-md border py-1 transition-colors ${
                  isSelected
                    ? 'border-hairline bg-surface font-semibold text-ink shadow-xs'
                    : 'border-transparent text-muted hover:bg-surface/65 hover:text-ink'
                }`}
              >
                <span
                  className={`text-[10px] leading-none ${
                    isToday ? 'font-semibold text-ink' : 'font-medium text-muted'
                  }`}
                >
                  {day.weekdayLetter}
                </span>
                <span
                  className={`inline-flex h-5 w-5 items-center justify-center rounded-md text-[12px] leading-none tabular-nums ${
                    isToday
                      ? 'font-semibold text-ink ring-1 ring-ink/25'
                      : isSelected
                        ? 'font-semibold text-ink'
                        : 'font-medium'
                  }`}
                >
                  {day.dayNumber}
                </span>
                <span className="flex h-1.5 items-center justify-center gap-0.5">
                  {count > 0 ? (
                    Array.from({ length: Math.min(count, 3) }).map((_, dotIdx) => (
                      <span
                        key={dotIdx}
                        aria-hidden="true"
                        className="h-1 w-1 rounded-full bg-cobalt"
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
      </SurfaceTray>

      <div className="flex shrink-0 items-center justify-between px-0.5 text-[11px] font-medium text-muted">
        <span>{formatAgendaDateHeading(selectedDateIso, todayIso)}</span>
        <span className="tabular-nums">
          {dayEvents.length} {dayEvents.length === 1 ? 'event' : 'events'}
        </span>
      </div>

      <div className="beam-scroll min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-0.5">
        {dayEvents.length === 0 ? (
          <EmptyState
            className="h-full"
            icon={<GoogleCalendarMark size={18} />}
            title="No events scheduled"
            description={
              accountFilter !== 'all'
                ? 'No events match this calendar filter.'
                : 'Your agenda is clear for this day.'
            }
            action={
              accountFilter !== 'all' ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setAccountFilter('all')}
                >
                  Show all
                </Button>
              ) : undefined
            }
          />
        ) : (
          dayEvents.map((evt, idx) => {
            const join = extractJoinLink(evt);
            const travelMin = SEED_EVENT_TRAVEL_MIN[evt.id] ?? null;
            const leave = computeLeaveTime(
              evt.startIso,
              travelMin,
              settings.defaultLeadBufferMin
            );
            const isSelected = idx === selectedRowIndex;

            return (
              <RowItem
                key={evt.id}
                selected={isSelected}
                onClick={() => {
                  if (join) {
                    onFlashPill(`Joined ${join.provider}`);
                    onCollapse();
                  } else {
                    onFlashPill(evt.title);
                  }
                }}
                leading={
                  join ? (
                    <ProviderMark provider={join.provider} size={16} />
                  ) : leave.mode === 'route' ? (
                    <MapPin className="h-4 w-4 text-orange" strokeWidth={1.75} />
                  ) : (
                    <GoogleCalendarMark size={16} />
                  )
                }
                primary={evt.title}
                secondary={
                  <>
                    <span>
                      {formatShortTime(evt.startIso)} – {formatShortTime(evt.endIso)}
                    </span>
                    {leave.mode === 'route' ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-orange">
                        <span>·</span>
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-orange"
                          aria-hidden="true"
                        />
                        <span>
                          Leave {formatShortTime(leave.leaveAtIso)} · {travelMin}m
                        </span>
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
                      size="sm"
                      onClick={() => {
                        onFlashPill(`Joined ${join.provider}`);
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
          })
        )}
      </div>
    </div>
  );
}
