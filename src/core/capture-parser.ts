import type { ParsedCapture } from './types.ts';

const MONTH_INDEX: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

const WEEKDAY_INDEX: Record<string, number> = {
  sun: 0,
  sunday: 0,
  mon: 1,
  monday: 1,
  tue: 2,
  tues: 2,
  tuesday: 2,
  wed: 3,
  wednesday: 3,
  thu: 4,
  thur: 4,
  thurs: 4,
  thursday: 4,
  fri: 5,
  friday: 5,
  sat: 6,
  saturday: 6,
};

const TIME_KEYWORD_HOURS: Record<string, number> = {
  midnight: 0,
  morning: 9,
  noon: 12,
  afternoon: 14,
  evening: 18,
  tonight: 20,
};

interface Span {
  start: number;
  end: number;
}

function unitToSeconds(value: number, unit: string): number {
  const u = unit.toLowerCase();
  if (u.startsWith('h')) return Math.round(value * 3600);
  if (u.startsWith('s')) return Math.round(value);
  if (u.startsWith('d')) return Math.round(value * 86400);
  return Math.round(value * 60);
}

function formatTimerLabel(seconds: number): string {
  if (seconds % 3600 === 0 && seconds >= 3600) {
    return `${seconds / 3600}h timer`;
  }
  if (seconds >= 60 && seconds % 60 === 0) {
    return `${seconds / 60}m timer`;
  }
  if (seconds >= 60) {
    const mins = Math.floor(seconds / 60);
    const rem = seconds % 60;
    return `${mins}m ${rem}s timer`;
  }
  return `${seconds}s timer`;
}

function capitalize(text: string): string {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function stripSpans(text: string, spans: Span[]): string {
  if (spans.length === 0) return text;
  const sorted = [...spans].sort((a, b) => a.start - b.start);
  const parts: string[] = [];
  let cursor = 0;
  for (const span of sorted) {
    if (span.start > cursor) {
      parts.push(text.slice(cursor, span.start));
    }
    cursor = Math.max(cursor, span.end);
  }
  if (cursor < text.length) {
    parts.push(text.slice(cursor));
  }
  return parts.join(' ');
}

function overlaps(spans: Span[], start: number, end: number): boolean {
  return spans.some((s) => start < s.end && end > s.start);
}

function cleanTitle(rawTitle: string, fallback: string): string {
  let cleaned = rawTitle
    .replace(/\s+/g, ' ')
    .replace(/^[\s,:\-–]+|[\s,:\-–]+$/g, '')
    .trim();

  // Strip dangling prepositions left behind after date/time token removal
  cleaned = cleaned
    .replace(/^(?:at|on|for|by)\s+/i, '')
    .replace(/\s+(?:at|on|for|by|from)$/i, '')
    .replace(/^[\s,:\-–]+|[\s,:\-–]+$/g, '')
    .trim();

  return cleaned ? capitalize(cleaned) : fallback;
}

function tryParseTimer(raw: string, now: Date): ParsedCapture | null {
  const trimmed = raw.trim();
  const hasTimerPrefix = /^timer\b/i.test(trimmed);

  // Pure duration without date/time keywords (e.g. "25m", "10 min", "1h", "1h 30m")
  const pureDurationMatch = trimmed.match(
    /^(?:timer\b[:\s]*)?(\d+(?:\.\d+)?)\s*(h|hr|hrs|hour|hours|m|min|mins|minute|minutes|s|sec|secs|second|seconds)(?:\s+(\d+(?:\.\d+)?)\s*(m|min|mins|minute|minutes|s|sec|secs|second|seconds))?$/i
  );

  if (pureDurationMatch) {
    let totalSeconds = unitToSeconds(
      Number(pureDurationMatch[1]),
      pureDurationMatch[2]
    );
    if (pureDurationMatch[3] && pureDurationMatch[4]) {
      totalSeconds += unitToSeconds(
        Number(pureDurationMatch[3]),
        pureDurationMatch[4]
      );
    }
    const timerSeconds = Math.max(1, totalSeconds);
    const durationMin = Math.max(1, Math.round(timerSeconds / 60));
    const end = new Date(now.getTime() + timerSeconds * 1000);
    return {
      raw,
      kind: 'timer',
      title: formatTimerLabel(timerSeconds),
      startIso: now.toISOString(),
      endIso: end.toISOString(),
      durationMin,
      timerSeconds,
      confidence: 'high',
    };
  }

  if (!hasTimerPrefix) {
    return null;
  }

  // "timer 15m pasta" or "timer pasta 15m"
  const withoutPrefix = trimmed.replace(/^timer\b[:\s]*/i, '').trim();
  const durRegex =
    /\b(\d+(?:\.\d+)?)\s*(h|hr|hrs|hour|hours|m|min|mins|minute|minutes|s|sec|secs|second|seconds)\b/gi;
  const spans: Span[] = [];
  let totalSeconds = 0;
  for (const match of withoutPrefix.matchAll(durRegex)) {
    const idx = match.index ?? 0;
    totalSeconds += unitToSeconds(Number(match[1]), match[2]);
    spans.push({ start: idx, end: idx + match[0].length });
  }

  if (totalSeconds <= 0) {
    return null;
  }

  const label = cleanTitle(
    stripSpans(withoutPrefix, spans),
    formatTimerLabel(totalSeconds)
  );
  const durationMin = Math.max(1, Math.round(totalSeconds / 60));
  const end = new Date(now.getTime() + totalSeconds * 1000);
  return {
    raw,
    kind: 'timer',
    title: label,
    startIso: now.toISOString(),
    endIso: end.toISOString(),
    durationMin,
    timerSeconds: totalSeconds,
    confidence: 'high',
  };
}

/**
 * Parses a plain-English capture string into a structured timer, reminder, or calendar event.
 */
export function parsePlainEnglishCapture(
  raw: string,
  now: Date = new Date()
): ParsedCapture {
  const trimmed = raw.trim();
  const timerParsed = tryParseTimer(trimmed, now);
  if (timerParsed) {
    return timerParsed;
  }

  let kind: 'event' | 'reminder' = 'event';
  let working = trimmed;

  const reminderPrefix = working.match(
    /^(?:reminder\s*:?\s*|remind(?:\s+me)?(?:\s+to)?\s+)/i
  );
  if (reminderPrefix) {
    kind = 'reminder';
    working = working.slice(reminderPrefix[0].length);
  }

  const spans: Span[] = [];
  let targetYear = now.getFullYear();
  let targetMonth = now.getMonth();
  let targetDay = now.getDate();
  let targetHour = 9;
  let targetMinute = 0;
  let hasDate = false;
  let hasTime = false;
  let durationMin = 30;

  // 1. Relative offsets: "in 2 hours", "in 30m", "in 1 day"
  const relOffsetRegex =
    /\bin\s+(\d+(?:\.\d+)?)\s*(h|hr|hrs|hour|hours|m|min|mins|minute|minutes|d|day|days)\b/gi;
  for (const match of working.matchAll(relOffsetRegex)) {
    const start = match.index ?? 0;
    const end = start + match[0].length;
    if (overlaps(spans, start, end)) continue;

    const seconds = unitToSeconds(Number(match[1]), match[2]);
    const shifted = new Date(now.getTime() + seconds * 1000);
    targetYear = shifted.getFullYear();
    targetMonth = shifted.getMonth();
    targetDay = shifted.getDate();
    targetHour = shifted.getHours();
    targetMinute = shifted.getMinutes();
    hasDate = true;
    if (!match[2].toLowerCase().startsWith('d')) {
      hasTime = true;
    }
    spans.push({ start, end });
    break;
  }

  // 2. Duration: "for 45m", "for 1h 30m", or standalone "30min"
  const forDurationRegex =
    /\bfor\s+(\d+(?:\.\d+)?)\s*(h|hr|hrs|hour|hours|m|min|mins|minute|minutes)(?:\s+(\d+(?:\.\d+)?)\s*(m|min|mins|minute|minutes))?\b/gi;
  let matchedDuration = false;
  for (const match of working.matchAll(forDurationRegex)) {
    const start = match.index ?? 0;
    const end = start + match[0].length;
    if (overlaps(spans, start, end)) continue;

    let mins = Math.round(unitToSeconds(Number(match[1]), match[2]) / 60);
    if (match[3] && match[4]) {
      mins += Math.round(unitToSeconds(Number(match[3]), match[4]) / 60);
    }
    durationMin = Math.max(1, mins);
    matchedDuration = true;
    spans.push({ start, end });
    break;
  }

  if (!matchedDuration) {
    const bareDurRegex =
      /\b(\d+(?:\.\d+)?)\s*(h|hr|hrs|hour|hours|min|mins|minute|minutes)\b|\b(\d+)\s*m\b/gi;
    for (const match of working.matchAll(bareDurRegex)) {
      const start = match.index ?? 0;
      const end = start + match[0].length;
      if (overlaps(spans, start, end)) continue;

      const value = Number(match[1] ?? match[3]);
      const unit = match[2] ?? 'm';
      durationMin = Math.max(1, Math.round(unitToSeconds(value, unit) / 60));
      spans.push({ start, end });
      break;
    }
  }

  // 3. Explicit ISO dates: YYYY-MM-DD
  const isoDateRegex = /\b(?:on\s+)?(\d{4})-(\d{2})-(\d{2})\b/gi;
  for (const match of working.matchAll(isoDateRegex)) {
    const start = match.index ?? 0;
    const end = start + match[0].length;
    if (overlaps(spans, start, end)) continue;

    targetYear = Number(match[1]);
    targetMonth = Number(match[2]) - 1;
    targetDay = Number(match[3]);
    hasDate = true;
    spans.push({ start, end });
    break;
  }

  // 4. Explicit Month + Day ("dec 20", "december 20th, 2026")
  if (!hasDate) {
    const monthDayRegex =
      /\b(?:on\s+)?(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s*(\d{4}))?\b/gi;
    for (const match of working.matchAll(monthDayRegex)) {
      const start = match.index ?? 0;
      const end = start + match[0].length;
      if (overlaps(spans, start, end)) continue;

      const month = MONTH_INDEX[match[1].toLowerCase()];
      const day = Number(match[2]);
      if (month !== undefined && day >= 1 && day <= 31) {
        let year = match[3] ? Number(match[3]) : now.getFullYear();
        if (!match[3]) {
          const candidate = new Date(year, month, day);
          const todayStart = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate()
          );
          if (candidate.getTime() < todayStart.getTime()) {
            year += 1;
          }
        }
        targetYear = year;
        targetMonth = month;
        targetDay = day;
        hasDate = true;
        spans.push({ start, end });
        break;
      }
    }
  }

  // 5. Explicit Day + Month ("20 dec")
  if (!hasDate) {
    const dayMonthRegex =
      /\b(?:on\s+)?(\d{1,2})(?:st|nd|rd|th)?\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:,?\s*(\d{4}))?\b/gi;
    for (const match of working.matchAll(dayMonthRegex)) {
      const start = match.index ?? 0;
      const end = start + match[0].length;
      if (overlaps(spans, start, end)) continue;

      const day = Number(match[1]);
      const month = MONTH_INDEX[match[2].toLowerCase()];
      if (month !== undefined && day >= 1 && day <= 31) {
        let year = match[3] ? Number(match[3]) : now.getFullYear();
        if (!match[3]) {
          const candidate = new Date(year, month, day);
          const todayStart = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate()
          );
          if (candidate.getTime() < todayStart.getTime()) {
            year += 1;
          }
        }
        targetYear = year;
        targetMonth = month;
        targetDay = day;
        hasDate = true;
        spans.push({ start, end });
        break;
      }
    }
  }

  // 6. Relative day keywords ("today", "tomorrow", "tmrw", "tonight")
  if (!hasDate) {
    const relDayRegex = /\b(?:on\s+)?(today|tomorrow|tmrw|tonight)\b/gi;
    for (const match of working.matchAll(relDayRegex)) {
      const start = match.index ?? 0;
      const end = start + match[0].length;
      if (overlaps(spans, start, end)) continue;

      const token = match[1].toLowerCase();
      const offsetDays = token === 'tomorrow' || token === 'tmrw' ? 1 : 0;
      const d = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + offsetDays
      );
      targetYear = d.getFullYear();
      targetMonth = d.getMonth();
      targetDay = d.getDate();
      hasDate = true;
      if (token === 'tonight') {
        targetHour = TIME_KEYWORD_HOURS.tonight;
        targetMinute = 0;
        hasTime = true;
      }
      spans.push({ start, end });
      break;
    }
  }

  // 7. Weekdays ("monday", "mon", "next friday")
  if (!hasDate) {
    const weekdayRegex =
      /\b(?:(on|this|next)\s+)?(sunday|sun|monday|mon|tuesday|tues|tue|wednesday|wed|thursday|thurs|thur|thu|friday|fri|saturday|sat)\b/gi;
    for (const match of working.matchAll(weekdayRegex)) {
      const start = match.index ?? 0;
      const end = start + match[0].length;
      if (overlaps(spans, start, end)) continue;

      const targetDow = WEEKDAY_INDEX[match[2].toLowerCase()];
      if (targetDow !== undefined) {
        const currentDow = now.getDay();
        let diff = (targetDow - currentDow + 7) % 7;
        if (diff === 0) {
          diff = 7;
        }
        const d = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() + diff
        );
        targetYear = d.getFullYear();
        targetMonth = d.getMonth();
        targetDay = d.getDate();
        hasDate = true;
        spans.push({ start, end });
        break;
      }
    }
  }

  // 8. Times: "5pm", "5:30 pm", "17:00", "noon", "morning", "evening"
  const amPmRegex = /\b(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/gi;
  let explicitTimeFound = false;
  for (const match of working.matchAll(amPmRegex)) {
    const start = match.index ?? 0;
    const end = start + match[0].length;
    if (overlaps(spans, start, end)) continue;

    let hour = Number(match[1]);
    const minute = match[2] ? Number(match[2]) : 0;
    const meridiem = match[3].toLowerCase();
    if (hour >= 1 && hour <= 12 && minute >= 0 && minute <= 59) {
      if (meridiem === 'pm' && hour < 12) hour += 12;
      if (meridiem === 'am' && hour === 12) hour = 0;
      targetHour = hour;
      targetMinute = minute;
      hasTime = true;
      explicitTimeFound = true;
      spans.push({ start, end });
      break;
    }
  }

  if (!explicitTimeFound) {
    const militaryTimeRegex = /\b(?:at\s+)?([01]?\d|2[0-3]):([0-5]\d)\b/gi;
    for (const match of working.matchAll(militaryTimeRegex)) {
      const start = match.index ?? 0;
      const end = start + match[0].length;
      if (overlaps(spans, start, end)) continue;

      targetHour = Number(match[1]);
      targetMinute = Number(match[2]);
      hasTime = true;
      explicitTimeFound = true;
      spans.push({ start, end });
      break;
    }
  }

  if (!explicitTimeFound) {
    const keywordTimeRegex =
      /\b(?:in\s+the\s+|at\s+)?(noon|midnight|morning|afternoon|evening)\b/gi;
    for (const match of working.matchAll(keywordTimeRegex)) {
      const start = match.index ?? 0;
      const end = start + match[0].length;
      if (overlaps(spans, start, end)) continue;

      const hour = TIME_KEYWORD_HOURS[match[1].toLowerCase()];
      if (hour !== undefined) {
        targetHour = hour;
        targetMinute = 0;
        hasTime = true;
        explicitTimeFound = true;
        spans.push({ start, end });
        break;
      }
    }
  }

  // Fallback time if neither date nor time was provided
  if (!hasDate && !hasTime) {
    const nextHour = new Date(now.getTime());
    nextHour.setMinutes(0, 0, 0);
    nextHour.setHours(nextHour.getHours() + 1);
    targetYear = nextHour.getFullYear();
    targetMonth = nextHour.getMonth();
    targetDay = nextHour.getDate();
    targetHour = nextHour.getHours();
    targetMinute = 0;
  } else if (!hasTime && hasDate) {
    targetHour = 9;
    targetMinute = 0;
  }

  const startDate = new Date(
    targetYear,
    targetMonth,
    targetDay,
    targetHour,
    targetMinute,
    0,
    0
  );
  const endDate = new Date(startDate.getTime() + durationMin * 60_000);
  const fallbackTitle = kind === 'reminder' ? 'Reminder' : 'Untitled event';
  const title = cleanTitle(stripSpans(working, spans), fallbackTitle);

  return {
    raw,
    kind,
    title,
    startIso: startDate.toISOString(),
    endIso: endDate.toISOString(),
    durationMin,
    confidence: hasDate || hasTime ? 'high' : 'medium',
  };
}
