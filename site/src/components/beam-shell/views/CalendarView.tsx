'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, Video } from 'lucide-react';
import {
  buildMonthGrid,
  computeLeaveTime,
  extractJoinLink,
  formatShortTime,
  toLocalDateKey,
  type BeamSettings,
  type CalendarEvent,
} from '@core/index.ts';
import { GoogleCalendarMark, ProviderMark } from '../../icons';
import { SEED_EVENT_TRAVEL_MIN } from '../seed-data';
import type { ViewKeyboardAdapter } from '../types';

/** Borderless soft-fill Calendar agenda + Month well inside 620px × 360px. */
export function CalendarView({
  events,
  selectedRowIndex,
  nowMs,
  settings,
  onFlashPill,
  onCollapse,
  onRegisterKeyboard,
}: {
  events: CalendarEvent[];
  selectedRowIndex: number;
  nowMs: number;
  settings: BeamSettings;
  onFlashPill: (msg: string) => void;
  onCollapse: () => void;
  onRegisterKeyboard: (adapter: ViewKeyboardAdapter | null) => void;
}) {
  const todayDate = useMemo(() => new Date(nowMs), [nowMs]);
  const todayIso = toLocalDateKey(todayDate);

  const [accountFilter, setAccountFilter] = useState<'all' | 'work' | 'personal'>('all');
  const [selectedDateIso, setSelectedDateIso] = useState<string>(todayIso);
  const [viewMonth, setViewMonth] = useState(() => ({
    year: todayDate.getFullYear(),
    month: todayDate.getMonth(),
  }));

  const filteredEvents = useMemo(() => {
    return events.filter((evt) => {
      if (accountFilter !== 'all' && evt.calendarName !== accountFilter) return false;
      return true;
    });
  }, [events, accountFilter]);

  const eventDays = useMemo(() => {
    const map = new Map<string, number>();
    for (const evt of filteredEvents) {
      const key = toLocalDateKey(new Date(evt.startIso));
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [filteredEvents]);

  const dayEvents = useMemo(() => {
    return filteredEvents.filter(
      (evt) => toLocalDateKey(new Date(evt.startIso)) === selectedDateIso
    );
  }, [filteredEvents, selectedDateIso]);

  useEffect(() => {
    onRegisterKeyboard({
      rowCount: dayEvents.length,
      onExecute: (idx) => {
        const evt = dayEvents[idx];
        if (!evt) return;
        const join = extractJoinLink(evt);
        if (join) {
          onFlashPill(`Joined ${join.provider}`);
          onCollapse();
        } else {
          onFlashPill(evt.title);
        }
      },
    });
    return () => onRegisterKeyboard(null);
  }, [dayEvents, onRegisterKeyboard, onFlashPill, onCollapse]);

  const grid = useMemo(
    () => buildMonthGrid(viewMonth.year, viewMonth.month, 0),
    [viewMonth]
  );

  const monthTitle = new Date(viewMonth.year, viewMonth.month, 1).toLocaleString([], {
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="flex h-full min-h-0 flex-col gap-2.5">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[12.5px] font-semibold text-ink">
          <GoogleCalendarMark size={18} />
          <span>Calendar</span>
          {selectedDateIso !== todayIso && (
            <button
              type="button"
              onClick={() => {
                setSelectedDateIso(todayIso);
                setViewMonth({ year: todayDate.getFullYear(), month: todayDate.getMonth() });
              }}
              className="inline-flex h-6 items-center rounded-md bg-cobalt/10 px-2 text-[11px] font-semibold text-cobalt hover:bg-cobalt/15"
            >
              Today
            </button>
          )}
        </div>

        <div className="inline-flex rounded-lg border border-hairline bg-paper p-0.5">
          {(['all', 'work', 'personal'] as const).map((acct) => (
            <button
              key={acct}
              type="button"
              onClick={() => setAccountFilter(acct)}
              className={`inline-flex h-6 items-center rounded-md px-2.5 text-[11px] font-semibold capitalize transition-colors ${
                accountFilter === acct
                  ? 'bg-surface text-cobalt shadow-xs'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {acct}
            </button>
          ))}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 gap-2.5">
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="mb-1.5 flex shrink-0 items-center justify-between px-0.5 text-[11px] font-medium text-muted">
            <span>{selectedDateIso === todayIso ? 'Today' : selectedDateIso}</span>
            <span className="tabular-nums">{dayEvents.length} events</span>
          </div>

          <div className="beam-scroll min-h-0 flex-1 space-y-2 overflow-y-auto pr-0.5">
            {dayEvents.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 rounded-lg border border-hairline bg-paper p-3 text-center text-[12px] text-muted">
                <span>No events scheduled</span>
                {accountFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setAccountFilter('all')}
                    className="btn-chip inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
                  >
                    Show all
                  </button>
                )}
              </div>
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
                  <div
                    key={evt.id}
                    className={`group flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 transition-colors ${
                      isSelected
                        ? 'border-cobalt/45 bg-hover ring-1 ring-cobalt/20'
                        : 'border-hairline bg-paper hover:border-bevel hover:bg-hover/75'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-[12.5px] font-semibold text-ink">
                        {join ? (
                          <ProviderMark provider={join.provider} size={16} />
                        ) : leave.mode === 'route' ? (
                          <MapPin className="h-4 w-4 shrink-0 text-orange" strokeWidth={1.75} />
                        ) : (
                          <GoogleCalendarMark size={16} />
                        )}
                        <span className="truncate">{evt.title}</span>
                      </div>
                      <div className="mt-0.5 truncate pl-6 text-[11px] tabular-nums text-muted">
                        {formatShortTime(evt.startIso)} – {formatShortTime(evt.endIso)}
                        {leave.mode === 'route' && (
                          <span className="ml-1.5 inline-flex items-center gap-1 font-semibold text-orange">
                            · <span className="h-1.5 w-1.5 rounded-full bg-orange" />
                            Leave {formatShortTime(leave.leaveAtIso)}
                          </span>
                        )}
                      </div>
                    </div>

                    {join && (
                      <button
                        type="button"
                        onClick={() => {
                          onFlashPill(`Joined ${join.provider}`);
                          onCollapse();
                        }}
                        className={`btn-accent inline-flex h-7 shrink-0 items-center gap-1 rounded-md bg-cobalt px-2.5 text-[11px] font-semibold text-white transition-opacity ${
                          idx === 0 || isSelected
                            ? 'opacity-100'
                            : 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
                        }`}
                      >
                        <Video className="h-3 w-3" strokeWidth={1.75} />
                        Join
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="flex w-[212px] shrink-0 flex-col justify-between rounded-lg border border-hairline bg-paper p-2.5">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="pl-1 text-[11.5px] font-semibold text-ink">{monthTitle}</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() =>
                    setViewMonth((prev) =>
                      prev.month === 0
                        ? { year: prev.year - 1, month: 11 }
                        : { year: prev.year, month: prev.month - 1 }
                    )
                  }
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-hairline bg-surface text-muted hover:text-ink"
                >
                  <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() =>
                    setViewMonth((prev) =>
                      prev.month === 11
                        ? { year: prev.year + 1, month: 0 }
                        : { year: prev.year, month: prev.month + 1 }
                    )
                  }
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-hairline bg-surface text-muted hover:text-ink"
                >
                  <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] font-medium text-muted">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <span key={i} className="leading-[15px]">
                  {d}
                </span>
              ))}
              {grid.map((cell) => {
                const count = eventDays.get(cell.dateIso) ?? 0;
                const isToday = cell.dateIso === todayIso;
                const isSelected = cell.dateIso === selectedDateIso;

                return (
                  <button
                    key={cell.dateIso}
                    type="button"
                    onClick={() => setSelectedDateIso(cell.dateIso)}
                    className={`flex h-6 flex-col items-center justify-center gap-[1px] rounded-md text-[11px] leading-none tabular-nums transition-colors ${
                      isSelected
                        ? isToday
                          ? 'bg-cobalt font-semibold text-white'
                          : 'bg-ink font-semibold text-white'
                        : isToday
                          ? 'bg-cobalt/12 font-semibold text-cobalt'
                          : cell.inMonth
                            ? 'text-ink hover:bg-surface'
                            : 'text-muted/45 hover:bg-surface/60'
                    }`}
                  >
                    <span>{cell.day}</span>
                    {count > 0 ? (
                      <span
                        className={`h-1 w-1 rounded-full ${
                          isSelected ? 'bg-white' : 'bg-cobalt'
                        }`}
                      />
                    ) : (
                      <span className="h-1 w-1 opacity-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="truncate border-t border-hairline/70 pt-1.5 text-[11px] text-muted">
            Origin: {settings.originAddress}
          </div>
        </div>
      </div>
    </div>
  );
}
