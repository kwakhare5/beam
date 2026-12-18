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
      <div className="beam-ground-stage flex flex-col items-center rounded-2xl border border-bevel/70 px-4 py-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_12px_28px_-14px_rgba(29,29,31,0.16)] sm:px-10 sm:py-10">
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
