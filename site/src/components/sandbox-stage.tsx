'use client';

import React, { useMemo } from 'react';
import { BeamShell } from '@ui/components/beam-shell/BeamShell';
import { createWebDemoHostAdapter } from '../lib/web-host';

export function SandboxStage() {
  const { host } = useMemo(
    () =>
      createWebDemoHostAdapter({
        initialOpen: true,
        bindGlobalHotkeys: true,
        collapseOnOutsideClick: true,
      }),
    [],
  );

  return (
    <div className="beam-scroll w-full overflow-x-auto py-1 md:overflow-visible">
      <div className="mx-auto w-fit">
        <BeamShell
          host={host}
          initialOpen
          bare
          bindGlobalHotkeys
          collapseOnOutsideClick
          showCollapsedHint={false}
        />
      </div>
    </div>
  );
}
