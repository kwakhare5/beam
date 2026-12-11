'use client';

import { useEffect, useRef } from 'react';
import { Bell, EyeOff, Settings, Terminal, Timer, Trash2 } from 'lucide-react';
import type { QuickCommandAction, QuickCommandSuggestion } from '@core/index.ts';
import { Button, EmptyState, RowItem, SurfaceList } from '@ui/components/ui';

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
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedRowIndex < 0) return;
    containerRef.current
      ?.querySelectorAll<HTMLElement>('[role="button"]')[selectedRowIndex]
      ?.scrollIntoView({ block: 'nearest' });
  }, [selectedRowIndex]);

  if (commands.length === 0) {
    return (
      <div className="flex min-h-0 flex-auto flex-col justify-center">
        <EmptyState
          icon={<Terminal className="h-4 w-4" strokeWidth={1.75} />}
          title="No matching action"
          description="Try searching for a timer, meeting, file, or clip."
        />
      </div>
    );
  }

  return (
    <div ref={containerRef} className="beam-scroll flex min-h-0 flex-auto flex-col gap-1.5 overflow-y-auto pb-4 pr-0.5 [mask-image:linear-gradient(to_bottom,black_88%,transparent)]">
      <div className="flex shrink-0 items-center justify-between px-0.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
          Actions
        </span>
        <span className="text-[11px] text-muted">
          {hasQuery ? 'Press Enter to run' : 'Pick an action or type to search'}
        </span>
      </div>

      <SurfaceList className="shrink-0">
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
                <span className="truncate">{cmd.title}</span>
              }
              secondary={cmd.subtitle}
              actions={
                <Button
                  variant={isSelected ? 'primary' : 'secondary'}
                  tone="ink"
                  size="sm"
                  onClick={() => onExecuteCommand(cmd.action)}
                >
                  Run
                </Button>
              }
            />
          );
        })}
      </SurfaceList>
    </div>
  );
}
