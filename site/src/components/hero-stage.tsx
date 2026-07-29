'use client';

import React from 'react';
import { BeamShell } from './beam-shell/BeamShell';

export function HeroStage() {
  return (
    <div className="mx-auto w-full max-w-4xl overflow-x-auto px-3 py-2 sm:px-6">
      <div className="mx-auto flex min-w-[600px] justify-center">
        <BeamShell layout="hero" initialOpen frameless />
      </div>
    </div>
  );
}
