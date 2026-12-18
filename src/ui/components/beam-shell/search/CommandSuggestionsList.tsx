'use client';

import React from 'react';
import { Bell, EyeOff, Settings, Terminal, Timer, Trash2 } from 'lucide-react';
import type { QuickCommandAction, QuickCommandSuggestion } from '@core/index.ts';
import { Button, EmptyState, RowItem, SurfaceTray } from '@ui/components/ui';

function renderCommandIcon(kind: QuickCommandAction['kind']) {
  const cls = 'h-3.5 w-3.5 text-muted';
  switch (kind) {
    case 'timer':
      return <Timer className={cls} strokeWidth={1.75} />;
    case 'toggle_quiet':
      return <EyeOff className={cls} strokeWidth={1.75} />;
    case 'clear_shelf':
      return <Trash2 className={cls} strokeWidth={1.75} />;
    case 'test_alert':
      return <Bell className={cls} strokeWidth={1.75} />;
    case 'open_settings':
      return <Settings className={cls} strokeWidth={1.75} />;
  }
}

export function CommandSuggestionsList({
  commands,
  selectedRowIndex,
  hasQuery,
  onExecuteCommand,
}: {
  commands: QuickCommandSuggestion[];
  selectedRowIndex: number;
  hasQuery: boolean;
  onExecuteCommand: (action: QuickCommandAction) => void;
}) {
  if (commands.length === 0) {
    return (
      <div className="flex min-h-0 flex-auto flex-col justify-center">
        <EmptyState
          icon={<Terminal className="h-4 w-4" strokeWidth={1.75} />}
          title="No matching action"
          description="Try > timer 25m, > 15m, > quiet, > clear shelf, > test alert, or > settings"
        />
      </div>
    );
  }

  return (
    <div className="beam-scroll flex min-h-0 flex-auto flex-col gap-1.5 overflow-y-auto pr-0.5">
      <div className="flex items-center justify-between px-0.5">
        <span className="text-[10.5px] font-semibold uppercase tracking-wider text-muted">
          Actions
        </span>
        <span className="text-[10.5px] text-muted">
          {hasQuery ? 'Press Enter to run' : 'Pick an action or type to search'}
        </span>
      </div>

      <SurfaceTray className="space-y-1">
        {commands.map((cmd, idx) => {
          const isSelected = idx === selectedRowIndex;
          return (
            <RowItem
              key={cmd.id}
              selected={isSelected}
              onClick={() => onExecuteCommand(cmd.action)}
              leading={
                <div className="flex h-7 w-7 items-center justify-center rounded-md border border-hairline bg-paper">
                  {renderCommandIcon(cmd.action.kind)}
                </div>
              }
              primary={
                <span className="inline-flex items-center gap-2">
                  <span className="truncate">{cmd.title}</span>
                  <span className="rounded-md border border-orange/20 bg-orange/10 px-1.5 py-0.5 text-[10.5px] font-semibold text-orange">
                    {cmd.command}
                  </span>
                </span>
              }
              secondary={cmd.subtitle}
              actions={
                <Button
                  variant={isSelected ? 'primary' : 'secondary'}
                  tone={isSelected ? 'orange' : 'ink'}
                  size="sm"
                  onClick={() => onExecuteCommand(cmd.action)}
                >
                  Run
                </Button>
              }
            />
          );
        })}
      </SurfaceTray>
    </div>
  );
}
