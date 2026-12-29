export type QuickCommandAction =
  | { kind: 'timer'; seconds: number; label: string }
  | { kind: 'toggle_quiet' }
  | { kind: 'clear_shelf' }
  | { kind: 'open_settings' }
  | { kind: 'test_alert' };

export interface QuickCommandSuggestion {
  id: string;
  command: string;
  title: string;
  subtitle: string;
  action: QuickCommandAction;
}

const STATIC_COMMANDS: QuickCommandSuggestion[] = [
  {
    id: 'timer',
    command: '> timer 25m',
    title: 'Focus Timer',
    subtitle: 'Start a quick countdown (e.g. 10m or 45s)',
    action: { kind: 'timer', seconds: 25 * 60, label: '25m timer' },
  },
  {
    id: 'timer-15',
    command: '> 15m',
    title: '15m timer',
    subtitle: 'Quick 15m countdown',
    action: { kind: 'timer', seconds: 15 * 60, label: '15m timer' },
  },
  {
    id: 'quiet',
    command: '> quiet',
    title: 'Dim pill',
    subtitle: 'Toggle dimmed pill appearance',
    action: { kind: 'toggle_quiet' },
  },
  {
    id: 'clear-shelf',
    command: '> clear shelf',
    title: 'Clear shelf',
    subtitle: 'Remove all files from the shelf',
    action: { kind: 'clear_shelf' },
  },
  {
    id: 'settings',
    command: '> settings',
    title: 'Open Settings',
    subtitle: 'Shortcut, accounts, and preferences',
    action: { kind: 'open_settings' },
  },
];

function formatDurationLabel(seconds: number): string {
  return seconds % 60 === 0 ? `${seconds / 60}m timer` : `${seconds}s timer`;
}

/**
 * Parses `>` quick commands like `> timer 25m`, `> 10m`, `> timer 45s`,
 * `> quiet`, `> clear shelf`, `> settings`, `> test alert`.
 */
export function parseQuickCommand(rawQuery: string): QuickCommandAction | null {
  const trimmed = rawQuery.trim();
  if (!trimmed.startsWith('>')) return null;

  const body = trimmed.slice(1).trim().toLowerCase();
  if (!body) return null;

  const timerMatch = body.match(/^(?:timer\s+)?(\d+)\s*(m|min|mins|s|sec|secs)?$/);
  if (timerMatch) {
    const amount = Number(timerMatch[1]);
    if (Number.isFinite(amount) && amount > 0) {
      const unit = timerMatch[2] ?? 'm';
      const seconds = unit.startsWith('s') ? amount : amount * 60;
      return {
        kind: 'timer',
        seconds,
        label: formatDurationLabel(seconds),
      };
    }
  }

  if (body === 'quiet' || body === 'quiet mode') return { kind: 'toggle_quiet' };
  if (body === 'clear shelf' || body === 'clear') return { kind: 'clear_shelf' };
  if (body === 'settings' || body === 'prefs') return { kind: 'open_settings' };
  if (body === 'test alert' || body === 'alert') return { kind: 'test_alert' };

  return null;
}

/** Returns matching `>` quick-command suggestions for autocomplete. */
export function listQuickCommands(rawQuery: string): QuickCommandSuggestion[] {
  const trimmed = rawQuery.trim();
  if (!trimmed.startsWith('>')) return [];

  const parsed = parseQuickCommand(trimmed);
  const body = trimmed.slice(1).trim().toLowerCase();

  const matches = STATIC_COMMANDS.filter((cmd) => {
    if (!body) return true;
    return (
      cmd.command.toLowerCase().includes(body) ||
      cmd.title.toLowerCase().includes(body) ||
      cmd.id.includes(body)
    );
  });

  if (parsed && parsed.kind === 'timer') {
    const exactCmd = `> ${trimmed.slice(1).trim()}`;
    return [
      {
        id: 'timer-custom',
        command: exactCmd,
        title: `Start ${parsed.label}`,
        subtitle: 'Press Enter to start',
        action: parsed,
      },
      ...matches.filter((m) => m.id !== 'timer'),
    ];
  }

  return matches;
}
