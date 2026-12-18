'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Check, MapPin, Video } from 'lucide-react';
import {
  buildMonthGrid,
  computeLeaveTime,
  extractJoinLink,
  formatShortTime,
  type CalendarEvent,
} from '@core/index.ts';
import { GoogleCalendarMark, ProviderMark } from '../../icons';

const CALENDAR_SEED_EVENTS: CalendarEvent[] = [
  {
    id: 'bento-evt-sync',
    accountEmail: 'karan@beamapp.dev',
    calendarName: 'work',
    title: 'Product Revamp Sync',
    startIso: '2026-12-17T11:45:00.000Z',
    endIso: '2026-12-17T12:15:00.000Z',
    hangoutLink: 'https://meet.google.com/kwa-beam-sync',
    colorHex: '#286EF9',
  },
  {
    id: 'bento-evt-coffee',
    accountEmail: 'karan.personal@gmail.com',
    calendarName: 'personal',
    title: 'Coffee with Dev',
    startIso: '2026-12-17T14:00:00.000Z',
    endIso: '2026-12-17T14:45:00.000Z',
    location: 'Blue Bottle Coffee, Indiranagar',
    colorHex: '#FB7C01',
  },
  {
    id: 'bento-evt-zoom',
    accountEmail: 'karan@beamapp.dev',
    calendarName: 'work',
    title: 'Windows Shell Architecture',
    startIso: '2026-12-17T16:30:00.000Z',
    endIso: '2026-12-17T17:15:00.000Z',
    description: 'Join Zoom Meeting: https://zoom.us/j/9421882104',
    colorHex: '#286EF9',
  },
  {
    id: 'bento-evt-teams',
    accountEmail: 'karan@beamapp.dev',
    calendarName: 'work',
    title: 'Design Critique',
    startIso: '2026-12-18T10:30:00.000Z',
    endIso: '2026-12-18T11:15:00.000Z',
    location: 'https://teams.microsoft.com/l/meetup-join/beam-critique',
    colorHex: '#286EF9',
  },
  {
    id: 'bento-evt-release',
    accountEmail: 'karan.personal@gmail.com',
    calendarName: 'personal',
    title: 'Weekend Flight Check-in',
    startIso: '2026-12-21T15:00:00.000Z',
    endIso: '2026-12-21T15:30:00.000Z',
    colorHex: '#FB7C01',
  },
];

const CALENDAR_TRAVEL_MIN: Record<string, number | null> = {
  'bento-evt-coffee': 18,
};

const TODAY_ISO = '2026-12-17';

/** Interactive Calendar preview card in the Bento grid. */
export function CalendarCard() {
  const [accountFilter, setAccountFilter] = useState<'all' | 'work' | 'personal'>('all');
  const [selectedDateIso, setSelectedDateIso] = useState<string>(TODAY_ISO);
  const [joinedId, setJoinedId] = useState<string | null>(null);

  useEffect(() => {
    if (!joinedId) return;
    const t = window.setTimeout(() => setJoinedId(null), 1600);
    return () => window.clearTimeout(t);
  }, [joinedId]);

  const filteredEvents = useMemo(
    () =>
      CALENDAR_SEED_EVENTS.filter(
        (evt) => accountFilter === 'all' || evt.calendarName === accountFilter
      ),
    [accountFilter]
  );

  const eventDays = useMemo(() => {
    const counts = new Map<string, number>();
    for (const evt of filteredEvents) {
      const key = evt.startIso.slice(0, 10);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  }, [filteredEvents]);

  const dayEvents = useMemo(
    () => filteredEvents.filter((evt) => evt.startIso.slice(0, 10) === selectedDateIso),
    [filteredEvents, selectedDateIso]
  );

  const decemberGrid = useMemo(() => buildMonthGrid(2026, 11, 0), []);

  return (
    <div className="recessed-tray rounded-lg p-3 text-ink">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 text-[12px] font-semibold text-ink">
          <GoogleCalendarMark size={20} />
          <span>Google Calendar</span>
        </span>

        <div
          role="group"
          aria-label="Filter calendar account"
          className="inline-flex rounded-lg border border-hairline bg-surface p-0.5"
        >
          {(['all', 'work', 'personal'] as const).map((acct) => (
            <button
              key={acct}
              type="button"
              onClick={() => setAccountFilter(acct)}
              className={`inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold capitalize transition-colors ${
                accountFilter === acct
                  ? 'bg-paper text-cobalt'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {acct}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
        {/* Left: Today Agenda */}
        <div className="flex flex-col rounded-lg border border-hairline bg-surface p-2.5 sm:col-span-7">
          <div className="mb-2 flex items-center justify-between px-0.5 text-[11px] font-medium text-muted">
            <span>{selectedDateIso === TODAY_ISO ? 'Today · Dec 17' : selectedDateIso}</span>
            {selectedDateIso !== TODAY_ISO && (
              <button
                type="button"
                onClick={() => setSelectedDateIso(TODAY_ISO)}
                className="btn-chip h-7 rounded-md px-2.5 text-[11px] font-semibold text-cobalt"
              >
                Today
              </button>
            )}
          </div>

          <div className="space-y-1.5">
            {dayEvents.length === 0 ? (
              <div className="flex min-h-[124px] flex-col items-center justify-center gap-2 rounded-md border border-dashed border-hairline bg-paper/60 p-3 text-center text-[11.5px] text-muted">
                <span>No events on {selectedDateIso}</span>
                <button
                  type="button"
                  onClick={() => setSelectedDateIso(TODAY_ISO)}
                  className="btn-chip h-7 rounded-md px-2.5 text-[11px] font-semibold text-ink"
                >
                  Back to Dec 17
                </button>
              </div>
            ) : (
              dayEvents.map((evt) => {
                const join = extractJoinLink(evt);
                const travelMin = CALENDAR_TRAVEL_MIN[evt.id] ?? null;
                const leave = computeLeaveTime(evt.startIso, travelMin, 10);
                const justJoined = joinedId === evt.id;

                return (
                  <div
                    key={evt.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-hairline bg-paper/55 px-2.5 py-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[12px] font-semibold text-ink">
                        {join ? (
                          <ProviderMark provider={join.provider} size={16} />
                        ) : leave.mode === 'route' ? (
                          <MapPin className="h-4 w-4 shrink-0 text-orange" strokeWidth={1.75} />
                        ) : (
                          <GoogleCalendarMark size={16} />
                        )}
                        <span className="truncate">{evt.title}</span>
                      </div>
                      <div className="mt-0.5 truncate text-[11px] tabular-nums text-muted">
                        {formatShortTime(evt.startIso, 'UTC')} – {formatShortTime(evt.endIso, 'UTC')}
                        {leave.mode === 'route' && (
                          <span className="ml-1.5 font-semibold text-orange">
                            · Leave {formatShortTime(leave.leaveAtIso, 'UTC')}
                          </span>
                        )}
                      </div>
                    </div>

                    {join && (
                      <button
                        type="button"
                        onClick={() => setJoinedId(evt.id)}
                        className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold ${
                          justJoined
                            ? 'btn-chip text-emerald'
                            : 'btn-accent bg-cobalt text-white'
                        }`}
                      >
                        {justJoined ? (
                          <>
                            <Check className="h-3 w-3 text-emerald" strokeWidth={2} />
                            <span>Joined</span>
                          </>
                        ) : (
                          <>
                            <Video className="h-3 w-3" strokeWidth={1.75} />
                            <span>Join</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Clickable December Mini-Grid */}
        <div className="flex flex-col justify-between rounded-lg border border-hairline bg-surface p-2.5 sm:col-span-5">
          <div>
            <div className="mb-1.5 flex items-center justify-between px-0.5">
              <span className="text-[11.5px] font-semibold text-ink">December 2026</span>
              <span className="text-[11px] tabular-nums text-muted">
                {dayEvents.length} {dayEvents.length === 1 ? 'event' : 'events'}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] font-medium text-muted">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, idx) => (
                <span key={idx} className="py-0.5">
                  {d}
                </span>
              ))}
              {decemberGrid.map((cell) => {
                const count = eventDays.get(cell.dateIso) ?? 0;
                const isToday = cell.dateIso === TODAY_ISO;
                const isSelected = cell.dateIso === selectedDateIso;

                return (
                  <button
                    key={cell.dateIso}
                    type="button"
                    onClick={() => setSelectedDateIso(cell.dateIso)}
                    aria-label={`Select ${cell.dateIso}`}
                    className={`flex h-6 flex-col items-center justify-center gap-[1px] rounded-md text-[11px] leading-none tabular-nums transition-colors ${
                      isToday
                        ? isSelected
                          ? 'bg-cobalt font-semibold text-white'
                          : 'bg-cobalt/12 font-semibold text-cobalt ring-1 ring-cobalt/45'
                        : isSelected
                          ? 'bg-ink font-semibold text-white'
                          : cell.inMonth
                            ? 'text-ink hover:bg-paper'
                            : 'text-muted/45 hover:bg-paper/60'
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

          <div className="mt-2 truncate border-t border-hairline pt-1.5 text-[11px] text-muted">
            Origin: Indiranagar · 10m lead buffer
          </div>
        </div>
      </div>
    </div>
  );
}
