'use client';

import React from 'react';
import { Search, Terminal } from 'lucide-react';
import type { QuickCommand } from './types';

const QUICK_COMMAND_PRESETS: Array<{ syntax: string; cmd: QuickCommand }> = [
  {
    syntax: '> timer 25m',
    cmd: { id: 'timer', syntax: '> timer 25m', label: 'Start 25m Timer', minutes: 25 },
  },
  {
    syntax: '> test alert',
    cmd: { id: 'test_alert', syntax: '> test alert', label: 'Test Alert Queue' },
  },
  {
    syntax: '> quiet',
    cmd: { id: 'quiet', syntax: '> quiet', label: 'Toggle Quiet Mode' },
  },
  {
    syntax: '> settings',
    cmd: { id: 'settings', syntax: '> settings', label: 'Open Settings' },
  },
  {
    syntax: '> clear shelf',
    cmd: { id: 'clear_shelf', syntax: '> clear shelf', label: 'Clear Shelf' },
  },
];

/** Top search/filter and `>` quick-command bar inside the Beam panel. */
export function BeamSearchBar({
  inputRef,
  value,
  isCommandInput,
  matchedCommand,
  onChange,
  onClear,
  onRunCommand,
  onSubmitSearch,
}: {
  inputRef: React.RefObject<HTMLInputElement | null>;
  value: string;
  isCommandInput: boolean;
  matchedCommand: QuickCommand | null;
  onChange: (next: string) => void;
  onClear: () => void;
  onRunCommand: (cmd: QuickCommand) => void;
  onSubmitSearch: (shiftKey: boolean) => void;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (isCommandInput) {
          if (matchedCommand) onRunCommand(matchedCommand);
          return;
        }
        const nativeEvent = e.nativeEvent as SubmitEvent | KeyboardEvent;
        onSubmitSearch(Boolean((nativeEvent as KeyboardEvent).shiftKey));
      }}
      className="relative shrink-0 border-b border-hairline px-3 py-2"
    >
      <div className="recessed-tray flex h-9 items-center gap-2 rounded-lg px-2.5">
        {isCommandInput ? (
          <Terminal className="h-4 w-4 shrink-0 text-ink" strokeWidth={1.75} />
        ) : (
          <Search className="h-4 w-4 shrink-0 text-muted" strokeWidth={1.75} />
        )}
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.shiftKey && !isCommandInput) {
              e.preventDefault();
              onSubmitSearch(true);
            }
          }}
          placeholder="Search Calendar, Files, Clipboard, Music — or > command..."
          aria-label="Search, filter, or run command"
          className="min-w-0 flex-1 bg-transparent text-[12.5px] text-ink placeholder:text-muted/65 focus:outline-none"
        />
        {isCommandInput && matchedCommand && (
          <button
            type="submit"
            className="btn-graphite inline-flex h-7 shrink-0 items-center gap-1 rounded-md px-2.5 text-[11px] font-semibold text-white"
          >
            Run · {matchedCommand.label}
          </button>
        )}
        {value && (
          <button
            type="button"
            onClick={onClear}
            className="btn-hairline inline-flex h-7 shrink-0 items-center rounded-md px-2.5 text-[11px] font-semibold text-muted hover:text-ink"
          >
            Clear
          </button>
        )}
      </div>

      {isCommandInput && !matchedCommand && (
        <div className="panel-paper-shell absolute left-3 right-3 top-full z-30 mt-1 flex flex-wrap items-center gap-1.5 rounded-lg p-2">
          {QUICK_COMMAND_PRESETS.map((preset) => (
            <button
              key={preset.syntax}
              type="button"
              onClick={() => onRunCommand(preset.cmd)}
              className="btn-chip inline-flex h-7 items-center rounded-md px-2.5 text-[11px] font-semibold text-ink"
            >
              {preset.syntax}
            </button>
          ))}
        </div>
      )}
    </form>
  );
}
