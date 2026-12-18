'use client';

import React from 'react';
import { BENTO_FEATURES } from '../../content/site';
import { BentoCard } from './BentoCard';

/** Asymmetric 6-column editorial Bento grid showcasing interactive Beam screens. */
export function BentoGrid() {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-6">
      {BENTO_FEATURES.map((feature) => (
        <BentoCard key={feature.id} feature={feature} />
      ))}
    </div>
  );
}
