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
      <div className="card-paper flex flex-col items-center rounded-2xl bg-surface px-4 pb-3 pt-5 sm:px-8 sm:pt-6">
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
          className="mt-3 flex w-full items-center justify-center border-t border-hairline pt-2.5"
        >
          <div className="flex items-center gap-2 opacity-80">
            <span className="h-2.5 w-2.5 rounded-[3px] bg-cobalt/45" />
            <span className="h-2.5 w-2.5 rounded-[3px] bg-ink/20" />
            <span className="h-2.5 w-2.5 rounded-[3px] bg-ink/20" />
            <span className="h-2.5 w-2.5 rounded-[3px] bg-ink/20" />
          </div>
        </div>
      </div>
    </div>
  );
}
