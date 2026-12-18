import type {
  CalendarEvent,
  ClipboardItem,
  DownloadItem,
  ShelfItem,
} from './types.ts';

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

export interface SearchableTrack {
  id: string;
  title: string;
  artist: string;
  sourceApp: string;
}

export type GlobalSearchCategory =
  | 'calendar'
  | 'clipboard'
  | 'shelf'
  | 'download'
  | 'music';

export interface GlobalSearchHit {
  category: GlobalSearchCategory;
  id: string;
  title: string;
  subtitle: string;
  payloadId: string;
}

const STATIC_COMMANDS: QuickCommandSuggestion[] = [
  {
    id: 'timer',
    command: '> timer 25m',
    title: 'Start Focus Timer',
    subtitle: 'Run a countdown (e.g. > timer 15m, > 45s)',
    action: { kind: 'timer', seconds: 25 * 60, label: '25m timer' },
  },
  {
    id: 'timer-15',
    command: '> 15m',
    title: 'Start 15m Timer',
    subtitle: 'Quick 15-minute countdown',
    action: { kind: 'timer', seconds: 15 * 60, label: '15m timer' },
  },
  {
    id: 'quiet',
    command: '> quiet',
    title: 'Toggle Quiet Mode',
    subtitle: 'Fade the resting pill to low contrast',
    action: { kind: 'toggle_quiet' },
  },
  {
    id: 'clear-shelf',
    command: '> clear shelf',
    title: 'Clear File Shelf',
    subtitle: 'Remove all stashed file paths',
    action: { kind: 'clear_shelf' },
  },
  {
    id: 'test-alert',
    command: '> test alert',
    title: 'Preview Alert Queue',
    subtitle: 'Trigger queued meeting & leave alerts',
    action: { kind: 'test_alert' },
  },
  {
    id: 'settings',
    command: '> settings',
    title: 'Open Settings',
    subtitle: 'Configure hotkey, accounts, and origin',
    action: { kind: 'open_settings' },
  },
];

function formatDurationLabel(seconds: number): string {
  if (seconds % 60 === 0) {
    return `${seconds / 60}m timer`;
  }
  return `${seconds}s timer`;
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

  if (body === 'quiet' || body === 'quiet mode') {
    return { kind: 'toggle_quiet' };
  }
  if (body === 'clear shelf' || body === 'clear') {
    return { kind: 'clear_shelf' };
  }
  if (body === 'settings' || body === 'prefs') {
    return { kind: 'open_settings' };
  }
  if (body === 'test alert' || body === 'alert') {
    return { kind: 'test_alert' };
  }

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
        subtitle: 'Press Enter to start countdown',
        action: parsed,
      },
      ...matches.filter((m) => m.id !== 'timer'),
    ];
  }

  return matches;
}

/** Searches globally across Calendar, Shelf, Downloads, Clipboard, and Music. */
export function searchAllBeamItems(
  rawQuery: string,
  sources: {
    events: CalendarEvent[];
    shelfItems: ShelfItem[];
    downloads: DownloadItem[];
    clipboardItems: ClipboardItem[];
    tracks: SearchableTrack[];
  }
): GlobalSearchHit[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q || q.startsWith('>')) return [];

  const hits: GlobalSearchHit[] = [];

  for (const evt of sources.events) {
    if (
      evt.title.toLowerCase().includes(q) ||
      (evt.location && evt.location.toLowerCase().includes(q)) ||
      evt.calendarName.toLowerCase().includes(q)
    ) {
      hits.push({
        category: 'calendar',
        id: `cal-${evt.id}`,
        title: evt.title,
        subtitle: evt.location || evt.accountEmail,
        payloadId: evt.id,
      });
    }
  }

  for (const clip of sources.clipboardItems) {
    if (
      clip.content.toLowerCase().includes(q) ||
      clip.sourceApp.toLowerCase().includes(q)
    ) {
      hits.push({
        category: 'clipboard',
        id: `clip-${clip.id}`,
        title: clip.content,
        subtitle: `Clipboard · ${clip.sourceApp}`,
        payloadId: clip.id,
      });
    }
  }

  for (const item of sources.shelfItems) {
    if (item.name.toLowerCase().includes(q) || item.path.toLowerCase().includes(q)) {
      hits.push({
        category: 'shelf',
        id: `shelf-${item.id}`,
        title: item.name,
        subtitle: `Shelf · ${item.path}`,
        payloadId: item.id,
      });
    }
  }

  for (const dl of sources.downloads) {
    if (
      dl.fileName.toLowerCase().includes(q) ||
      dl.sourceDomain.toLowerCase().includes(q)
    ) {
      hits.push({
        category: 'download',
        id: `dl-${dl.id}`,
        title: dl.fileName,
        subtitle: `Downloads · ${dl.sourceDomain}`,
        payloadId: dl.id,
      });
    }
  }

  for (const track of sources.tracks) {
    if (
      track.title.toLowerCase().includes(q) ||
      track.artist.toLowerCase().includes(q) ||
      track.sourceApp.toLowerCase().includes(q)
    ) {
      hits.push({
        category: 'music',
        id: `trk-${track.id}`,
        title: track.title,
        subtitle: `${track.artist} · ${track.sourceApp}`,
        payloadId: track.id,
      });
    }
  }

  return hits;
}
