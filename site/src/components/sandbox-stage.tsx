'use client';

import React, { useMemo, useRef, useState } from 'react';
import { BeamShell, type BeamShellController } from '@ui/components/beam-shell/BeamShell';
import type { PillAnchor } from '@ui/components/beam-shell/types';
import { Button } from '@ui/components/ui';
import { createWebDemoHostAdapter, type DemoPresetId } from '../lib/web-host';

const PILL_PRESETS: ReadonlyArray<[DemoPresetId, string]> = [
  ['idle', 'Idle'],
  ['now_playing', 'Music'],
  ['timer', 'Timer'],
  ['alert_meeting', 'Meeting Alert'],
  ['alert_leave', 'Leave Alert'],
  ['quiet', 'Quiet'],
];

export function SandboxStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [dragPreviewAnchor, setDragPreviewAnchor] = useState<PillAnchor | null>(null);

  const { host, demo } = useMemo(
    () =>
      createWebDemoHostAdapter({
        initialOpen: true,
        bindGlobalHotkeys: true,
        collapseOnOutsideClick: true,
      }),
    [],
  );

  const renderTopBar = (ctrl: BeamShellController) => (
    <div
      data-demo-strip="true"
      className="mx-auto mb-2.5 flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border border-hairline bg-surface px-3 py-1.5"
    >
      <div className="flex flex-wrap items-center gap-1">
        <span className="mr-1 text-[10.5px] font-semibold uppercase tracking-wider text-muted">
          Pill
        </span>
        {PILL_PRESETS.map(([presetId, label]) => {
          const isActive =
            !ctrl.panelOpen &&
            ((presetId === 'idle' && ctrl.pillMode === 'idle') ||
              (presetId === 'now_playing' && ctrl.pillMode === 'now_playing') ||
              (presetId === 'timer' && ctrl.pillMode === 'timer') ||
              (presetId === 'quiet' && ctrl.pillMode === 'quiet') ||
              (presetId === 'alert_meeting' &&
                ctrl.pillMode === 'alert' &&
                ctrl.activeAlert?.kind === 'meeting_now') ||
              (presetId === 'alert_leave' &&
                ctrl.pillMode === 'alert' &&
                ctrl.activeAlert?.kind === 'time_to_leave'));
          return (
            <Button
              key={presetId}
              variant={isActive ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => demo.previewPillPreset(presetId)}
              className="!h-6 !px-2 !text-[11px]"
            >
              {label}
            </Button>
          );
        })}
      </div>

      <div className="flex items-center gap-1.5">
        <Button
          variant="secondary"
          size="sm"
          onClick={demo.addSampleFileToShelf}
          className="!h-6 !px-2 !text-[11px]"
        >
          + Sample File
        </Button>
        <Button
          variant={ctrl.panelOpen ? 'primary' : 'secondary'}
          size="sm"
          onClick={demo.togglePanel}
          className="!h-6 !px-2.5 !text-[11px]"
        >
          {ctrl.panelOpen ? 'Collapse' : 'Open Panel'}
        </Button>
      </div>
    </div>
  );

  return (
    <div ref={stageRef} className="beam-scroll w-full overflow-x-auto">
      <div className="min-w-[660px]">
        <BeamShell
          host={host}
          initialOpen
          bindGlobalHotkeys
          collapseOnOutsideClick
          onDragPreviewAnchor={setDragPreviewAnchor}
          dragBoundsRef={stageRef}
          renderTopBar={renderTopBar}
          stageClassName="min-h-[430px] px-4 pb-6 pt-4 sm:px-6"
          stageOverlay={() =>
            dragPreviewAnchor ? (
              <>
                <div
                  className={`pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 rounded-lg border border-dashed px-3 py-1 text-[11px] font-medium transition-colors ${
                    dragPreviewAnchor === 'top-center'
                      ? 'border-cobalt bg-surface text-cobalt'
                      : 'border-hairline bg-paper/80 text-muted'
                  }`}
                >
                  top-center
                </div>
                <div
                  className={`pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-lg border border-dashed px-3 py-1 text-[11px] font-medium transition-colors ${
                    dragPreviewAnchor === 'bottom-center'
                      ? 'border-cobalt bg-surface text-cobalt'
                      : 'border-hairline bg-paper/80 text-muted'
                  }`}
                >
                  bottom-center
                </div>
                <div
                  className={`pointer-events-none absolute bottom-4 right-4 rounded-lg border border-dashed px-3 py-1 text-[11px] font-medium transition-colors ${
                    dragPreviewAnchor === 'bottom-right'
                      ? 'border-cobalt bg-surface text-cobalt'
                      : 'border-hairline bg-paper/80 text-muted'
                  }`}
                >
                  bottom-right
                </div>
              </>
            ) : null
          }
        />
      </div>
    </div>
  );
}
