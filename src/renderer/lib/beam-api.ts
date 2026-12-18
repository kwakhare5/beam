import type { BeamPreloadApi } from '../../shared/ipc.ts';

declare global {
  interface Window {
    beam?: BeamPreloadApi;
  }
}

export function getBeamApi(): BeamPreloadApi | null {
  if (typeof window === 'undefined') return null;
  return window.beam ?? null;
}
