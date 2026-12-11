import type { CalendarAccountInfo, CalendarEvent, QueuedAlert } from '@core/index.ts';

function toLocalDayIso(baseDate: Date, dayOffset: number, hour: number, minute: number): string {
  const d = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate() + dayOffset,
    hour,
    minute,
    0,
    0,
  );
  return d.toISOString();
}

export const DEMO_CALENDAR_ACCOUNTS: CalendarAccountInfo[] = [
  {
    id: 'demo-work',
    email: 'alex@studio.co',
    displayName: 'Work',
    tag: 'work',
    enabled: true,
  },
  {
    id: 'demo-personal',
    email: 'alex.personal@gmail.com',
    displayName: 'Personal',
    tag: 'personal',
    enabled: true,
  },
];

export function buildDemoCalendarEvents(baseDate: Date = new Date()): CalendarEvent[] {
  return [
    {
      id: 'evt-sync',
      accountEmail: 'alex@studio.co',
      calendarName: 'work',
      title: 'Weekly Design Sync',
      startIso: toLocalDayIso(baseDate, 0, 11, 45),
      endIso: toLocalDayIso(baseDate, 0, 12, 15),
      hangoutLink: 'https://meet.google.com/abc-defg-hij',
    },
    {
      id: 'evt-coffee',
      accountEmail: 'alex.personal@gmail.com',
      calendarName: 'personal',
      title: 'Coffee with Maya',
      startIso: toLocalDayIso(baseDate, 0, 14, 0),
      endIso: toLocalDayIso(baseDate, 0, 14, 45),
      location: 'Blue Bottle Coffee, Mission St',
    },
    {
      id: 'evt-zoom',
      accountEmail: 'alex@studio.co',
      calendarName: 'work',
      title: 'Q4 Launch Review',
      startIso: toLocalDayIso(baseDate, 0, 16, 30),
      endIso: toLocalDayIso(baseDate, 0, 17, 15),
      description: 'Join Zoom Meeting: https://zoom.us/j/9421882104',
    },
    {
      id: 'evt-teams',
      accountEmail: 'alex@studio.co',
      calendarName: 'work',
      title: 'Design Critique',
      startIso: toLocalDayIso(baseDate, 1, 10, 30),
      endIso: toLocalDayIso(baseDate, 1, 11, 15),
      location: 'https://teams.microsoft.com/l/meetup-join/design-critique',
    },
    {
      id: 'evt-retro',
      accountEmail: 'alex@studio.co',
      calendarName: 'work',
      title: 'Friday Sprint Wrap-up',
      startIso: toLocalDayIso(baseDate, 3, 15, 0),
      endIso: toLocalDayIso(baseDate, 3, 15, 30),
      hangoutLink: 'https://meet.google.com/sprint-wrap',
    },
  ];
}

export function buildDemoAlerts(nowMs: number = Date.now()): QueuedAlert[] {
  return [
    {
      id: 'alert-ttl-coffee',
      kind: 'time_to_leave',
      priority: 2,
      title: 'Leave in 12m · Coffee with Maya',
      subtitle: '18m drive · +10m early',
      triggerAtMs: nowMs - 60_000,
      status: 'active',
    },
    {
      id: 'alert-meet-sync',
      kind: 'meeting_now',
      priority: 1,
      title: 'Weekly Design Sync',
      subtitle: 'Google Meet · alex@studio.co',
      joinUrl: 'https://meet.google.com/abc-defg-hij',
      triggerAtMs: nowMs - 30_000,
      status: 'queued',
    },
    {
      id: 'alert-rem-zoom',
      kind: 'upcoming_reminder',
      priority: 3,
      title: 'Q4 Launch Review in 15m',
      subtitle: 'Zoom · alex@studio.co',
      joinUrl: 'https://zoom.us/j/9421882104',
      triggerAtMs: nowMs - 10_000,
      status: 'queued',
    },
  ];
}
