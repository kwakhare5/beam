import { esc, panelBody } from '../../shared/html';
import { icon } from '../../shared/icons';

export interface CalendarOptions {
  picking?: boolean;
  copied?: boolean;
}

type WeekInfoLocale = {
  getWeekInfo?: () => { firstDay: number };
  weekInfo?: { firstDay: number };
};

function firstDayOfWeek(): number {
  try {
    const locale = new Intl.Locale(navigator.language) as unknown as WeekInfoLocale;
    const info = locale.getWeekInfo?.() ?? locale.weekInfo;
    if (info) return info.firstDay % 7;
  } catch {
    /* fall through */
  }
  return 0;
}

function weekdayLabels(firstDay: number): string {
  const long = new Intl.DateTimeFormat(undefined, { weekday: 'long' });
  const short = new Intl.DateTimeFormat(undefined, { weekday: 'short' });
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(2024, 0, 7 + ((firstDay + index) % 7));
    return `<th scope="col" abbr="${esc(long.format(date))}">${esc(short.format(date).replace('.', '').slice(0, 2))}</th>`;
  }).join('');
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function monthGrid(year: number, viewMonth: number, now: Date): string {
  const fmt = new Intl.DateTimeFormat(undefined, { month: 'short' });
  const buttons = Array.from({ length: 12 }, (_, month) => {
    const label = fmt.format(new Date(year, month, 1));
    const current = now.getFullYear() === year && now.getMonth() === month;
    const selected = month === viewMonth;
    return `<button type="button" class="cal-month-btn${current ? ' is-now' : ''}${selected ? ' is-selected' : ''}" data-cal-month="${month}">${esc(label)}</button>`;
  }).join('');
  return `<div class="cal-months" role="group" aria-label="Pick month">${buttons}</div>`;
}

export function calendarPanel(
  now: Date,
  active = true,
  view: Date = now,
  firstDay = firstDayOfWeek(),
  options: CalendarOptions = {}
): string {
  const year = view.getFullYear();
  const month = view.getMonth();
  const picking = options.picking === true;
  const copied = options.copied === true;
  const title = picking ? String(year) : view.toLocaleString(undefined, { month: 'long', year: 'numeric' });
  const prevAttr = picking ? 'data-cal-year-prev aria-label="Previous year"' : 'data-cal-prev aria-label="Previous month"';
  const nextAttr = picking ? 'data-cal-year-next aria-label="Next year"' : 'data-cal-next aria-label="Next month"';
  const copiedBadge = `<span class="cal-copied" data-cal-copied${copied ? '' : ' hidden'} role="status">Copied</span>`;

  const head = `<div class="cal-head"><div class="cal-nav-group"><button type="button" class="cal-nav-btn" ${prevAttr}>${icon('chevronLeft')}</button><button type="button" class="cal-title" data-cal-jump aria-expanded="${picking}">${esc(title)}</button><button type="button" class="cal-nav-btn" ${nextAttr}>${icon('chevronRight')}</button></div><div class="cal-head-right">${copiedBadge}<button type="button" class="cal-today-btn" data-cal-today>Today</button></div></div>`;

  if (picking) {
    return panelBody('calendar', `${head}${monthGrid(year, month, now)}`, '', active);
  }

  const offset = (new Date(year, month, 1).getDay() - firstDay + 7) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const prevDays = new Date(year, month, 0).getDate();
  const isCurrentMonth = now.getFullYear() === year && now.getMonth() === month;
  const cells: string[] = [];

  for (let i = offset - 1; i >= 0; i--) {
    cells.push(`<td class="cal-cell other" aria-hidden="true">${prevDays - i}</td>`);
  }
  for (let day = 1; day <= days; day++) {
    const today = isCurrentMonth && day === now.getDate();
    const iso = `${year}-${pad2(month + 1)}-${pad2(day)}`;
    const label = new Date(year, month, day).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    cells.push(
      `<td class="cal-cell${today ? ' today' : ''}"${today ? ' aria-current="date"' : ''}><button type="button" class="cal-day" data-cal-date="${iso}" aria-label="${esc(label)} — copy ${iso}" title="Copy ${iso}">${day}</button></td>`
    );
  }
  const weekCount = Math.max(5, Math.ceil((offset + days) / 7));
  let next = 1;
  while (cells.length < weekCount * 7) {
    cells.push(`<td class="cal-cell other" aria-hidden="true">${next++}</td>`);
  }

  const weeks = Array.from({ length: weekCount }, (_, row) => `<tr>${cells.slice(row * 7, row * 7 + 7).join('')}</tr>`).join('');
  return panelBody(
    'calendar',
    `${head}<table class="cal-grid"><caption class="sr-only">${esc(title)}</caption><thead><tr>${weekdayLabels(firstDay)}</tr></thead><tbody>${weeks}</tbody></table>`,
    '',
    active
  );
}
