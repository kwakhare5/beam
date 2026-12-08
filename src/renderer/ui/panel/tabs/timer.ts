import { icon } from '../../shared/icons';
import { esc, panelBody } from '../../shared/html';

export type TimerMode = 'idle' | 'custom' | 'running' | 'paused' | 'done';

export interface TimerData {
  mode?: TimerMode;
  digits: string;
  note: string;
  preset?: '5' | '10' | '25' | 'custom' | null;
  customMinutes?: string;
}

const PRESETS: ReadonlyArray<{ id: NonNullable<TimerData['preset']>; label: string }> = [
  { id: '5', label: '5 min' },
  { id: '10', label: '10 min' },
  { id: '25', label: '25 min' },
  { id: 'custom', label: 'Custom' }
];

function face(digits: string, note: string): string {
  return `<div class="timer-face"><div class="digits" data-timer-digits role="timer" aria-live="off">${esc(digits)}</div><div class="panel-sub">${esc(note)}</div></div>`;
}

function doneFace(): string {
  return `<div class="timer-face timer-done" role="status"><span class="done-check" aria-hidden="true">${icon('check')}</span><div class="done-title">Time’s up</div></div>`;
}

export function timerPanel(data: TimerData, active = true): string {
  const mode = data.mode ?? 'idle';

  const chips = `<div class="presets">${PRESETS.map(
    (preset) => `<button type="button" class="chip${preset.id === data.preset ? ' active' : ''}" data-timer-preset="${preset.id}" aria-pressed="${preset.id === data.preset}">${preset.label}</button>`
  ).join('')}</div>`;

  const custom = `<div class="timer-custom"><input class="timer-input" type="number" min="1" max="999" inputmode="numeric" data-timer-minutes value="${esc(data.customMinutes ?? '25')}" aria-label="Custom minutes"><span class="timer-unit">min</span><button type="button" class="chip" data-timer-set>Set</button></div>`;

  const start = `<div class="actions center"><button type="button" class="btn primary" data-timer-start>${icon('play')}Start</button></div>`;
  const running = `<div class="actions center"><button type="button" class="btn" data-timer-pause>${icon('pause')}Pause</button><button type="button" class="btn" data-timer-extend="1">+1 min</button><button type="button" class="btn danger" data-timer-cancel>Cancel</button></div>`;
  const paused = `<div class="actions center"><button type="button" class="btn primary" data-timer-resume>${icon('play')}Resume</button><button type="button" class="btn" data-timer-extend="1">+1 min</button><button type="button" class="btn danger" data-timer-cancel>Cancel</button></div>`;
  const done = `<div class="actions center"><button type="button" class="btn primary" data-timer-start>${icon('play')}Start again</button><button type="button" class="btn" data-timer-extend="5">+5 min</button><button type="button" class="btn ghost" data-timer-dismiss>Dismiss</button></div>`;

  const showPicker = mode === 'idle' || mode === 'custom';
  const head = showPicker ? `${chips}${mode === 'custom' ? custom : ''}` : '';
  const body = mode === 'done' ? doneFace() : face(data.digits, data.note);
  const actions = mode === 'running' ? running : mode === 'paused' ? paused : mode === 'done' ? done : start;

  return panelBody('timer', `${head}${body}${actions}`, `panel-timer mode-${mode}`, active);
}
