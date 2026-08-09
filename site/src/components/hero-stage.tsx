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
    <div className="mx-auto w-full max-w-3xl">
      <div className="card-paper flex flex-col items-center rounded-2xl p-5 sm:p-6">
        <div className="w-full overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:overflow-visible">
          <div className="mx-auto w-fit">
            <BeamShell
              host={host}
              initialOpen={false}
              bare
              bindGlobalHotkeys={false}
              collapseOnOutsideClick={false}
              showCollapsedHint={false}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
