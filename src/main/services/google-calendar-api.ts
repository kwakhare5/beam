export const MAX_CALENDAR_PAGES = 5;
export const DEFAULT_CALENDAR_COLOR = '#286EF9';

export interface SelectedCalendar {
  id: string;
  backgroundColor: string;
}

export async function fetchSelectedCalendars(
  token: string,
): Promise<{ calendars: SelectedCalendar[]; error?: 'auth' | 'connection'; fallback?: boolean }> {
  const fallback: SelectedCalendar[] = [{ id: 'primary', backgroundColor: DEFAULT_CALENDAR_COLOR }];
  const selected: SelectedCalendar[] = [];
  try {
    const seen = new Set<string>();
    let pageToken: string | undefined;

    for (let page = 0; page < MAX_CALENDAR_PAGES; page += 1) {
      const url = new URL('https://www.googleapis.com/calendar/v3/users/me/calendarList');
      url.searchParams.set('minAccessRole', 'reader');
      if (pageToken) url.searchParams.set('pageToken', pageToken);

      const resp = await fetch(url.toString(), {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!resp.ok) {
        return {
          calendars: selected.length ? selected : fallback,
          fallback: !selected.length,
          error: resp.status === 401 ? 'auth' : 'connection',
        };
      }

      const data = (await resp.json()) as {
        items?: Array<{
          id?: string;
          selected?: boolean;
          hidden?: boolean;
          backgroundColor?: string;
        }>;
        nextPageToken?: string;
      };

      for (const item of data.items ?? []) {
        if (!item.id || item.selected === false || item.hidden) continue;
        if (seen.has(item.id)) continue;
        seen.add(item.id);
        selected.push({
          id: item.id,
          backgroundColor: item.backgroundColor || DEFAULT_CALENDAR_COLOR,
        });
      }
      pageToken = data.nextPageToken;
      if (!pageToken) break;
    }

    if (pageToken) {
      return {
        calendars: selected.length ? selected : fallback,
        fallback: !selected.length,
        error: 'connection',
      };
    }
    return { calendars: selected.length > 0 ? selected : fallback };
  } catch {
    return {
      calendars: selected.length ? selected : fallback,
      fallback: !selected.length,
      error: 'connection',
    };
  }
}
