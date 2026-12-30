import { globalShortcut } from 'electron';

const DEFAULT_HOTKEY = 'Alt+Space';
const FALLBACK_HOTKEY = 'Ctrl+Shift+Space';

let active: string | null = null;

function normalizeHotkeyChord(chord: string): string {
  return chord
    .split('+')
    .map((part) => part.trim())
    .filter(Boolean)
    .join('+');
}

function currentHotkey(): string {
  return active ?? '';
}

function isValidHotkey(chord: string): boolean {
  return /^(Ctrl|Alt|Shift|Command)(\+(Ctrl|Alt|Shift|Command))*\+(Space|[A-Z]|[0-9]|F([1-9]|1[0-9]|2[0-4]))$/.test(
    chord,
  );
}

export function activeHotkey(): string {
  return active ?? '';
}

export function registerHotkey(toggle: () => void, preferred = DEFAULT_HOTKEY): string | null {
  globalShortcut.unregisterAll();
  active = null;
  const normalizedPreferred = normalizeHotkeyChord(preferred);
  const candidates = [normalizedPreferred, DEFAULT_HOTKEY, FALLBACK_HOTKEY].filter(
    (chord, index, all) => chord.length > 0 && all.indexOf(chord) === index && isValidHotkey(chord),
  );
  for (const chord of candidates) {
    try {
      if (globalShortcut.register(chord, toggle)) {
        active = chord;
        return chord;
      }
    } catch {
      continue;
    }
  }
  return null;
}

export function rebindHotkey(
  chord: string,
  toggle: () => void,
): { ok: boolean; shortcut: string; error?: string } {
  const normalized = normalizeHotkeyChord(chord);
  if (!isValidHotkey(normalized)) {
    return { ok: false, shortcut: currentHotkey(), error: 'Pick a modifier and a key' };
  }
  const previous = active;
  globalShortcut.unregisterAll();
  active = null;
  let ok = false;
  try {
    ok = globalShortcut.register(normalized, toggle);
  } catch {
    ok = false;
  }
  if (ok) {
    active = normalized;
    return { ok: true, shortcut: normalized };
  }
  if (previous) {
    try {
      if (globalShortcut.register(previous, toggle)) active = previous;
    } catch {
      active = null;
    }
  }
  return { ok: false, shortcut: currentHotkey(), error: 'Already in use' };
}
