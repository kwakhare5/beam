'use client';

import React, { useMemo } from 'react';
import { BeamShell } from '@ui/components/beam-shell/BeamShell';
import { createWebDemoHostAdapter } from '../lib/web-host';

export function HeroStage() {
  const { host } = useMemo(
    () =>
      createWebDemoHostAdapter({
        initialOpen: false,
        bindGlobalHotkeys: false,
        collapseOnOutsideClick: false,
      }),
    [],
  );

  return (
    <div className="flex w-full justify-center px-2 py-1">
      <div className="w-full max-w-4xl">
        <BeamShell
          host={host}
          initialOpen={false}
          bindGlobalHotkeys={false}
          collapseOnOutsideClick={false}
          showCollapsedHint
        />
      </div>
    </div>
  );
}
