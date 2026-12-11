'use client';

import { useCallback, useEffect, useState } from 'react';
import type { CalendarStateSnapshot } from '@core/index.ts';
import type { BeamHostAdapter } from '../host-adapter';

const EMPTY_CALENDAR: CalendarStateSnapshot = {
  accounts: [],
  events: [],
};

export function useCalendarState(
  host: BeamHostAdapter,
  onFlash: (msg: string) => void,
) {
  const [calendar, setCalendar] = useState<CalendarStateSnapshot>(EMPTY_CALENDAR);

  useEffect(() => {
    let mounted = true;
    void host.calendar.getState().then((loaded) => {
      if (mounted) setCalendar(loaded);
    });
    const off = host.calendar.onChange?.((next) => {
      setCalendar((previous) => next.syncing && !next.error && previous.error
        ? { ...next, error: previous.error }
        : next);
    });
    return () => {
      mounted = false;
      off?.();
    };
  }, [host]);

  const calendarConnected = calendar.accounts.some((a) => a.enabled);

  const connectAccount = useCallback(
    async (tag: 'work' | 'personal' = 'work') => {
      const res = await host.calendar.connectAccount(tag);
      onFlash(res.ok ? 'Google Calendar connected' : res.error || "Google Calendar sign-in didn't finish");
      return res;
    },
    [host, onFlash],
  );

  const disconnectAccount = useCallback(
    async (accountId: string) => {
      await host.calendar.disconnectAccount(accountId);
      onFlash('Calendar disconnected');
    },
    [host, onFlash],
  );

  const setAccountTag = useCallback(
    async (accountId: string, tag: 'work' | 'personal') => {
      await host.calendar.setAccountTag?.(accountId, tag);
    },
    [host],
  );

  const syncNow = useCallback(async () => {
    await host.calendar.syncNow?.();
  }, [host]);

  return {
    calendar,
    calendarConnected,
    connectAccount,
    disconnectAccount,
    setAccountTag,
    syncNow,
  };
}
