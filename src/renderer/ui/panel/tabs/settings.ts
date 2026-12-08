import type { UpdateSnapshot } from '../../../../shared/ipc';
import { icon } from '../../shared/icons';
import { esc, panelBody } from '../../shared/html';

export interface SettingsData {
  startup: boolean;
  shortcut: string;
  volume: number;
  theme: 'dark' | 'light';
  rebinding?: boolean;
  error?: string;
  update?: UpdateSnapshot;
}

function updateFooter(update?: UpdateSnapshot): string {
  if (!update) return '';
  const version = `v${esc(update.version)}`;
  let note = 'Up to date';
  let button = `<button type="button" class="btn ghost setting-foot-btn" data-setting="update-check"${!update.packaged || update.phase === 'checking' || update.phase === 'downloading' ? ' disabled' : ''}>Check</button>`;

  if (!update.packaged) {
    note = 'Packaged builds only';
  } else if (update.phase === 'checking') {
    note = 'Checking…';
  } else if (update.phase === 'downloading') {
    const next = update.availableVersion ? `v${esc(update.availableVersion)} ` : '';
    const pct = typeof update.percent === 'number' ? `(${update.percent}%)` : '';
    note = `Downloading ${next}${pct}`.trim();
  } else if (update.phase === 'ready') {
    note = `Update v${esc(update.availableVersion ?? '')} ready`;
    button = '<button type="button" class="btn primary setting-foot-btn" data-setting="update-install">Restart to update</button>';
  } else if (update.phase === 'error') {
    note = update.error ?? 'Update check failed';
  }

  return `<footer class="setting-foot"><span class="setting-foot-status" role="status">${version} · ${esc(note)}</span>${button}</footer>`;
}

export function settingsPanel(data: SettingsData, active = true): string {
  const keys = data.shortcut.split('+').map((key) => key.trim()).filter(Boolean);
  const shortcut = data.rebinding
    ? '<button type="button" class="kbd capturing" data-setting="shortcut" aria-label="Press the new shortcut">Press keys…</button>'
    : `<button type="button" class="kbd" data-setting="shortcut" aria-label="Change toggle shortcut (${esc(data.shortcut)})">${keys.map((key) => `<span class="keycap">${esc(key)}</span>`).join('')}</button>`;

  const volume = Math.min(100, Math.max(0, Math.round(data.volume)));
  const shortcutHint = data.error
    ? `<span class="hint error" role="status">${esc(data.error)}</span>`
    : '<span class="hint">Click the keys to change it</span>';

  const content = `<div class="setting"><div>Start with Windows<span class="hint">Starts Beam when you sign in</span></div><button type="button" class="switch" data-setting="startup" role="switch" aria-checked="${data.startup}" aria-label="Start with Windows"></button></div>
    <div class="setting"><div>Shortcut${shortcutHint}</div>${shortcut}</div>
    <div class="setting"><div>Chime volume<span class="hint">Plays once when the timer ends</span></div><div class="stepper"><button type="button" class="step" data-volume-step="-10" aria-label="Lower chime volume">−</button><span class="setting-value">${volume}%</span><button type="button" class="step" data-volume-step="10" aria-label="Raise chime volume">+</button><button type="button" class="step" data-setting="volume-test" aria-label="Play chime">${icon('play')}</button></div></div>
    <div class="setting"><div>Theme<span class="hint">Light or dark, remembered</span></div><div class="setting-inline"><span class="setting-value">${data.theme === 'dark' ? 'Dark' : 'Light'}</span><button type="button" class="switch" data-setting="theme" role="switch" aria-checked="${data.theme === 'dark'}" aria-label="Dark theme"></button></div></div>
    <div class="setting"><div>Reset position<span class="hint">Move the bar back to its default spot</span></div><button type="button" class="btn ghost" data-setting="reset">Reset</button></div>${updateFooter(data.update)}`;

  return panelBody('settings', content, 'panel-settings', active);
}
