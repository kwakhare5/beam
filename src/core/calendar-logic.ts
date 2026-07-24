import type { CalendarEvent, JoinLinkInfo, JoinProvider } from './types.ts';

const URL_REGEX = /https?:\/\/[^\s<>"']+/gi;

function sanitizeExtractedUrl(rawUrl: string): string {
  let url = rawUrl.trim();
  while (url.length > 0 && /[.,;:!?)\]}]$/.test(url)) {
    const lastChar = url[url.length - 1];
    if (lastChar === ')') {
      const opens = (url.match(/\(/g) ?? []).length;
      const closes = (url.match(/\)/g) ?? []).length;
      if (closes <= opens) break;
    }
    url = url.slice(0, -1);
  }
  return url;
}

function classifyProvider(urlStr: string): JoinProvider | null {
  try {
    const parsed = new URL(urlStr);
    const host = parsed.hostname.toLowerCase();

    if (host === 'meet.google.com') {
      return 'Google Meet';
    }
    if (
      host === 'zoom.us' ||
      host.endsWith('.zoom.us') ||
      host === 'zoomgov.com' ||
      host.endsWith('.zoomgov.com')
    ) {
      return 'Zoom';
    }
    if (
      host === 'teams.microsoft.com' ||
      host === 'teams.live.com' ||
      host.endsWith('.teams.microsoft.com')
    ) {
      return 'Microsoft Teams';
    }
    if (host === 'webex.com' || host.endsWith('.webex.com')) {
      return 'Webex';
    }
    if (
      host === 'discord.gg' ||
      ((host === 'discord.com' || host === 'ptb.discord.com' || host === 'canary.discord.com') &&
        (parsed.pathname.startsWith('/channels') || parsed.pathname.startsWith('/invite')))
    ) {
      return 'Discord';
    }
    if (parsed.protocol === 'https:') {
      return 'Meeting';
    }
    return null;
  } catch {
    return null;
  }
}

function findBestLinkInText(text: string | undefined): JoinLinkInfo | null {
  if (!text) return null;
  const matches = text.match(URL_REGEX);
  if (!matches) return null;

  let genericFallback: JoinLinkInfo | null = null;
  for (const rawMatch of matches) {
    const url = sanitizeExtractedUrl(rawMatch);
    const provider = classifyProvider(url);
    if (!provider) continue;
    if (provider !== 'Meeting') {
      return { url, provider };
    }
    if (!genericFallback) {
      genericFallback = { url, provider };
    }
  }
  return genericFallback;
}

/**
 * Extracts a meeting join URL and provider in priority order: hangoutLink > location > description.
 */
export function extractJoinLink(
  event: Pick<CalendarEvent, 'hangoutLink' | 'location' | 'description'>
): JoinLinkInfo | null {
  const candidates = [event.hangoutLink, event.location, event.description];
  for (const field of candidates) {
    const found = findBestLinkInText(field);
    if (found) {
      return found;
    }
  }
  return null;
}

/**
 * Computes the leave timestamp from event start, optional driving minutes, and lead buffer.
 */
export function computeLeaveTime(
  eventStartIso: string,
  travelMinutes: number | null,
  bufferMinutes: number = 10
): { leaveAtIso: string; mode: 'route' | 'buffer'; totalLeadMinutes: number } {
  const safeBuffer = Math.max(0, bufferMinutes);
  const hasRoute = travelMinutes !== null && Number.isFinite(travelMinutes);
  const totalLeadMinutes = hasRoute
    ? Math.max(0, travelMinutes) + safeBuffer
    : safeBuffer;
  const mode: 'route' | 'buffer' = hasRoute ? 'route' : 'buffer';

  const startMs = new Date(eventStartIso).getTime();
  const leaveAtIso = new Date(startMs - totalLeadMinutes * 60_000).toISOString();

  return {
    leaveAtIso,
    mode,
    totalLeadMinutes,
  };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * Builds a clean 35- or 42-cell month calendar grid for the given year and zero-based month.
 */
export function buildMonthGrid(
  year: number,
  monthZeroBased: number,
  weekStartsOn: 0 | 1 = 0
): Array<{ dateIso: string; day: number; inMonth: boolean }> {
  const firstOfMonth = new Date(year, monthZeroBased, 1);
  const normalizedYear = firstOfMonth.getFullYear();
  const normalizedMonth = firstOfMonth.getMonth();
  const daysInMonth = new Date(normalizedYear, normalizedMonth + 1, 0).getDate();

  const leadingDays = (firstOfMonth.getDay() - weekStartsOn + 7) % 7;
  const totalCells = leadingDays + daysInMonth <= 35 ? 35 : 42;

  const cells: Array<{ dateIso: string; day: number; inMonth: boolean }> = [];
  for (let i = 0; i < totalCells; i++) {
    const cellDate = new Date(
      normalizedYear,
      normalizedMonth,
      1 - leadingDays + i
    );
    const cellYear = cellDate.getFullYear();
    const cellMonth = cellDate.getMonth();
    const day = cellDate.getDate();

    cells.push({
      dateIso: `${cellYear}-${pad2(cellMonth + 1)}-${pad2(day)}`,
      day,
      inMonth: cellYear === normalizedYear && cellMonth === normalizedMonth,
    });
  }

  return cells;
}
