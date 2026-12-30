let sharedAudioContext: AudioContext | null = null;

function resolveAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioCtx) return null;

  if (!sharedAudioContext || sharedAudioContext.state === 'closed') {
    sharedAudioContext = new AudioCtx();
  }

  return sharedAudioContext;
}

function scheduleMarimbaTone(
  ctx: AudioContext,
  frequencyHz: number,
  startTime: number,
  durationSec: number,
  peakGain: number
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(frequencyHz, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + durationSec + 0.01);
}

/**
 * Plays a gentle zero-asset two-note marimba chime (E5 -> B5, ~250ms) via Web Audio API.
 * Safely no-ops in environments without AudioContext support.
 */
export function playBeamChime(): void {
  try {
    const ctx = resolveAudioContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      void ctx.resume().catch((err) => {
        console.warn('[chime] resume blocked:', err);
      });
    }

    const t0 = ctx.currentTime + 0.005;
    scheduleMarimbaTone(ctx, 659.25, t0, 0.14, 0.075); // E5
    scheduleMarimbaTone(ctx, 987.77, t0 + 0.09, 0.16, 0.065); // B5
  } catch (err) {
    console.warn('[chime] playback unavailable:', err);
  }
}
