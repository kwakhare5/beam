import type { SearchResult } from '../../../shared/ipc';
import { esc } from '../shared/html';
import { icon } from '../shared/icons';
import { CONTENT_TABS, type Tab } from './tab-meta';

export type SearchRowItem =
  | SearchResult
  | {
      kind: 'timer' | 'tab';
      name: string;
      detail: string;
      launch: string;
      icon?: string;
    };

export type SearchData = {
  active?: boolean;
  query: string;
  results: SearchRowItem[];
  selected: number;
  indexing: boolean;
  note?: string;
};

const TIMER_RE = /^(?:timer\s+)?(\d{1,3})\s*m(?:in(?:utes?)?)?$/i;

const TAB_ENTRIES: ReadonlyArray<{ id: Tab; label: string }> = [
  ...CONTENT_TABS.map((t) => ({ id: t.id, label: t.label })),
  { id: 'settings', label: 'Settings' }
];

export function mergeSearchResults(query: string, remote: SearchResult[]): SearchRowItem[] {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const items: SearchRowItem[] = [];

  const timerMatch = TIMER_RE.exec(trimmed);
  if (timerMatch) {
    const minutes = Number(timerMatch[1]);
    if (minutes >= 1 && minutes <= 999) {
      items.push({
        kind: 'timer',
        name: `Start ${minutes} min timer`,
        detail: 'Timer',
        launch: `beam:timer:${minutes}`
      });
    }
  }

  items.push(...remote);

  if (items.length < 8) {
    const q = trimmed.toLowerCase();
    for (const tab of TAB_ENTRIES) {
      if (items.length >= 8) break;
      if (tab.label.toLowerCase().includes(q)) {
        items.push({
          kind: 'tab',
          name: `Open ${tab.label} tab`,
          detail: 'Tab',
          launch: `beam:tab:${tab.id}`
        });
      }
    }
  }

  return items.slice(0, 8);
}

function highlightMatch(name: string, query: string): string {
  const q = query.trim();
  if (!q) return esc(name);
  const idx = name.toLowerCase().indexOf(q.toLowerCase());
  if (idx < 0) return esc(name);
  const before = name.slice(0, idx);
  const hit = name.slice(idx, idx + q.length);
  const after = name.slice(idx + q.length);
  return `${esc(before)}<mark class="search-match">${esc(hit)}</mark>${esc(after)}`;
}

function rowVisual(row: SearchRowItem): string {
  if (row.icon) {
    return `<img class="search-icon" src="${esc(row.icon)}" alt="" />`;
  }
  const glyph =
    row.kind === 'app'
      ? 'app'
      : row.kind === 'folder'
        ? 'folder'
        : row.kind === 'timer'
          ? 'timer'
          : row.kind === 'tab'
            ? 'sliders'
            : 'file';
  return icon(glyph);
}

export function searchLayer(data?: SearchData): string {
  const active = data?.active === true;
  const query = data?.query ?? '';
  const results = data?.results ?? [];
  const selected = data?.selected ?? 0;
  const indexing = data?.indexing === true;
  const note = data?.note ?? '';

  return `<div class="panel-search"${active ? '' : ' hidden'} data-search-layer>
  <div class="search-field">${icon('search')}<input class="search-input" type="text" placeholder="Search apps and files" aria-label="Search apps and files" autocomplete="off" spellcheck="false" value="${esc(query)}"><button type="button" class="search-clear" data-search-clear aria-label="Clear search"${query ? '' : ' hidden'}>${icon('x')}</button></div>
  <div class="search-list" role="listbox" aria-label="Search results" data-search-list>${searchRows(results, selected, query, indexing, note)}</div>
  <div class="search-note" data-search-note>${indexing && !note ? 'indexing…' : ''}</div>
</div>`;
}

export function searchRows(
  results: SearchRowItem[],
  selected: number,
  query: string,
  indexing: boolean,
  note = ''
): string {
  if (results.length === 0) {
    const text = note || (query ? (indexing ? 'Searching…' : `No results for “${esc(query)}”`) : 'Type to search apps and files');
    return `<div class="search-empty">${text}</div>`;
  }
  return results
    .map((row, index) => {
      const canShelf = row.kind === 'file' || row.kind === 'folder';
      const shelfBtn = canShelf
        ? `<button type="button" class="search-shelf-btn" data-search-shelf="${esc(row.launch)}" aria-label="Add ${esc(row.name)} to Files" title="Add to Files (Ctrl+Enter)">${icon('plus')}</button>`
        : '';
      return `<div class="search-row" role="option" aria-selected="${index === selected}" data-search-kind="${esc(row.kind)}" data-search-launch="${esc(row.launch)}">${rowVisual(row)}<span class="search-name">${highlightMatch(row.name, query)}</span><span class="search-detail">${esc(row.kind === 'app' ? 'App' : row.detail)}</span>${shelfBtn}</div>`;
    })
    .join('');
}
