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
      <div className="flex flex-col items-center overflow-hidden rounded-2xl border border-hairline bg-surface/80 px-4 pb-3 pt-5 shadow-[inset_0_1px_0_#ffffff,0_1px_3px_rgba(28,29,34,0.03)] sm:px-8 sm:pt-6">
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

        <div
          aria-hidden="true"
          className="mt-3 flex w-full items-center justify-center border-t border-hairline/70 pt-2.5"
        >
          <div className="flex items-center gap-2 opacity-60">
            <span className="h-2.5 w-2.5 rounded-[3px] bg-cobalt/35" />
            <span className="h-2.5 w-2.5 rounded-[3px] bg-ink/15" />
            <span className="h-2.5 w-2.5 rounded-[3px] bg-ink/15" />
            <span className="h-2.5 w-2.5 rounded-[3px] bg-ink/15" />
          </div>
        </div>
      </div>
    </div>
  );
}
