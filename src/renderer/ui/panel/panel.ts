import { icon } from '../shared/icons';
import type { Tab } from './tab-meta';
import { CONTENT_TABS } from './tab-meta';
import { searchLayer, type SearchData } from './search';
import { calendarPanel } from './tabs/calendar';
import { filesPanel, type FileRow } from './tabs/files';
import { musicPanel, type MusicData } from './tabs/music';
import { settingsPanel, type SettingsData } from './tabs/settings';
import { timerPanel, type TimerData } from './tabs/timer';

export interface PanelData {
  music: MusicData;
  files: FileRow[];
  timer: TimerData;
  calendar: { view: Date; today: Date; picking?: boolean; copied?: boolean };
  settings: SettingsData;
  search?: SearchData;
  searchButton?: boolean;
  enabledTabs?: ReadonlyArray<Tab>;
}

const ALL_TABS: ReadonlyArray<Tab> = ['music', 'files', 'timer', 'calendar', 'settings'];

function tabs(active: Tab, enabled: ReadonlyArray<Tab>, searchButton = true): string {
  const buttons = CONTENT_TABS.filter((tab) => enabled.includes(tab.id))
    .map((tab) => {
      const selected = tab.id === active;
      return `<button type="button" class="tab" role="tab" id="tab-${tab.id}" aria-controls="panel-${tab.id}" aria-selected="${selected}" tabindex="${selected ? 0 : -1}">${icon(tab.icon)}<span class="tab-label">${tab.label}</span></button>`;
    })
    .join('');
  const search = searchButton
    ? `<button type="button" class="tab tab-icon-only tab-search" data-open-search aria-label="Search apps and files" title="Search (Alt+Space)">${icon('search')}</button>`
    : '';
  const settings = enabled.includes('settings')
    ? `<button type="button" class="tab tab-icon-only tab-settings" role="tab" id="tab-settings" aria-controls="panel-settings" aria-label="Settings" title="Settings" aria-selected="${active === 'settings'}" tabindex="${active === 'settings' ? 0 : -1}">${icon('sliders')}</button>`
    : '';

  return `<div class="tabs"><div class="tabs-list" role="tablist" aria-label="Beam panels"><div class="tab-track">${buttons}</div>${settings}</div>${search}</div>`;
}

export function panel(tab: Tab, data: PanelData): string {
  const enabled = data.enabledTabs ?? ALL_TABS;
  const active = enabled.includes(tab) ? tab : enabled[0] ?? 'music';
  const { view, today, picking, copied } = data.calendar;

  const bodies = [
    enabled.includes('music') ? musicPanel(data.music, active === 'music') : '',
    enabled.includes('files') ? filesPanel(data.files, active === 'files') : '',
    enabled.includes('timer') ? timerPanel(data.timer, active === 'timer') : '',
    enabled.includes('calendar') ? calendarPanel(today, active === 'calendar', view, undefined, { picking, copied }) : '',
    enabled.includes('settings') ? settingsPanel(data.settings, active === 'settings') : ''
  ].join('');

  return `<div class="panel${data.search?.active ? ' is-search' : ''}" tabindex="-1">${tabs(active, enabled, data.searchButton !== false)}${bodies}${searchLayer(data.search)}</div>`;
}

export { bindPanelTabs } from './tab-nav';
export type { SearchData } from './search';
