'use client';

import { useEffect, useMemo } from 'react';
import { BeamShell } from '@ui/components/beam-shell/BeamShell';
import { createWebDemoHostAdapter, type DemoPresetId } from '../lib/web-host';

export function HeroShowcaseShell({
  preset,
  presetVersion,
}: {
  preset: DemoPresetId;
  presetVersion: number;
}) {
  const { host, demo } = useMemo(
    () =>
      createWebDemoHostAdapter({
        initialOpen: true,
        bindGlobalHotkeys: false,
        collapseOnOutsideClick: false,
      }),
    [],
  );

  useEffect(() => {
    if (presetVersion === 0) return;
    demo.previewPillPreset(preset);
  }, [demo, preset, presetVersion]);

  return (
    <BeamShell
      host={host}
      initialOpen
      bare
      bindGlobalHotkeys={false}
      collapseOnOutsideClick={false}
    />
  );
}
