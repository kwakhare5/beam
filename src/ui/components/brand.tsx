'use client';

import React, { useEffect, useId, useRef, useState } from 'react';

export interface StarProps {
  size?: number;
  variant?: 'b' | 'c';
  interactive?: boolean;
  happyBlink?: boolean;
  className?: string;
}

type PointerSubscriber = (clientX: number, clientY: number) => void;

const pointerSubscribers = new Set<PointerSubscriber>();
let pointerListenerAttached = false;

function handleGlobalMouseMove(event: MouseEvent): void {
  for (const subscriber of pointerSubscribers) {
    subscriber(event.clientX, event.clientY);
  }
}

function subscribePointer(subscriber: PointerSubscriber): () => void {
  pointerSubscribers.add(subscriber);
  if (!pointerListenerAttached && typeof window !== 'undefined') {
    window.addEventListener('mousemove', handleGlobalMouseMove, { passive: true });
    pointerListenerAttached = true;
  }
  return () => {
    pointerSubscribers.delete(subscriber);
    if (pointerSubscribers.size === 0 && pointerListenerAttached && typeof window !== 'undefined') {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      pointerListenerAttached = false;
    }
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

const BEAM_STAR_PATH =
  'M 60.00 18.00 C 70.50 18.00, 68.52 38.67, 74.99 43.37 C 81.46 48.07, 100.50 39.80, 103.75 49.79 C 106.99 59.77, 86.72 64.27, 84.25 71.88 C 81.78 79.49, 95.53 95.04, 87.04 101.21 C 78.54 107.39, 68.00 89.50, 60.00 89.50 C 52.00 89.50, 41.46 107.39, 32.96 101.21 C 24.47 95.04, 38.22 79.49, 35.75 71.88 C 33.28 64.27, 13.01 59.77, 16.25 49.79 C 19.50 39.80, 38.54 48.07, 45.01 43.37 C 51.48 38.67, 49.50 18.00, 60.00 18.00 Z';

const MAX_PUPIL_OFFSET_X = 2.2;
const MAX_PUPIL_OFFSET_Y = 3.2;
const BLINK_DURATION_MS = 120;
const PERIODIC_BLINK_MS = 5000;

function StarMarkB({
  size,
  interactive,
  happyBlink,
  className,
}: {
  size: number;
  interactive: boolean;
  happyBlink?: boolean;
  className: string;
}) {
  const uid = useId().replace(/:/g, '');
  const gradId = `beam-b-grad-${uid}`;
  const leftClipId = `beam-b-left-sclera-${uid}`;
  const rightClipId = `beam-b-right-sclera-${uid}`;

  const svgRef = useRef<SVGSVGElement>(null);
  const leftPupilRef = useRef<SVGGElement>(null);
  const rightPupilRef = useRef<SVGGElement>(null);
  const blinkTimerRef = useRef<number | null>(null);
  const prevHappyRef = useRef<boolean | undefined>(happyBlink);

  const [isBlinking, setIsBlinking] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (!interactive || typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [interactive]);

  const triggerBlink = React.useCallback(() => {
    if (!interactive || reducedMotion) return;
    if (blinkTimerRef.current !== null) {
      window.clearTimeout(blinkTimerRef.current);
    }
    setIsBlinking(true);
    blinkTimerRef.current = window.setTimeout(() => {
      setIsBlinking(false);
      blinkTimerRef.current = null;
    }, BLINK_DURATION_MS);
  }, [interactive, reducedMotion]);

  useEffect(() => {
    if (!interactive || reducedMotion) {
      setIsBlinking(false);
      return;
    }
    const intervalId = window.setInterval(() => {
      triggerBlink();
    }, PERIODIC_BLINK_MS);
    return () => {
      window.clearInterval(intervalId);
      if (blinkTimerRef.current !== null) {
        window.clearTimeout(blinkTimerRef.current);
        blinkTimerRef.current = null;
      }
    };
  }, [interactive, reducedMotion, triggerBlink]);

  useEffect(() => {
    if (!interactive) return;
    if (prevHappyRef.current !== happyBlink) {
      prevHappyRef.current = happyBlink;
      triggerBlink();
    }
  }, [interactive, happyBlink, triggerBlink]);

  useEffect(() => {
    const applyTransform = (x: number, y: number) => {
      const value = x === 0 && y === 0 ? '' : `translate(${x.toFixed(2)} ${y.toFixed(2)})`;
      if (value) {
        leftPupilRef.current?.setAttribute('transform', value);
        rightPupilRef.current?.setAttribute('transform', value);
      } else {
        leftPupilRef.current?.removeAttribute('transform');
        rightPupilRef.current?.removeAttribute('transform');
      }
    };

    if (!interactive || reducedMotion) {
      applyTransform(0, 0);
      return;
    }

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId: number | null = null;

    const tick = () => {
      currentX += (targetX - currentX) * 0.24;
      currentY += (targetY - currentY) * 0.24;

      if (Math.abs(targetX - currentX) < 0.01 && Math.abs(targetY - currentY) < 0.01) {
        currentX = targetX;
        currentY = targetY;
        applyTransform(currentX, currentY);
        rafId = null;
        return;
      }

      applyTransform(currentX, currentY);
      rafId = window.requestAnimationFrame(tick);
    };

    const unsubscribe = subscribePointer((clientX, clientY) => {
      const el = svgRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      const dist = Math.hypot(dx, dy);

      if (dist < 1) {
        targetX = 0;
        targetY = 0;
      } else {
        const reach = Math.min(1, dist / 220);
        targetX = clamp((dx / dist) * reach * MAX_PUPIL_OFFSET_X, -MAX_PUPIL_OFFSET_X, MAX_PUPIL_OFFSET_X);
        targetY = clamp((dy / dist) * reach * MAX_PUPIL_OFFSET_Y, -MAX_PUPIL_OFFSET_Y, MAX_PUPIL_OFFSET_Y);
      }

      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    });

    return () => {
      unsubscribe();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [interactive, reducedMotion]);

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 120"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="25" y1="16" x2="95" y2="104" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E5A915" />
          <stop offset="100%" stopColor="#FB7C01" />
        </linearGradient>
        <clipPath id={leftClipId}>
          <rect x="43.5" y="51" width="12.5" height="20" rx="6.25" />
        </clipPath>
        <clipPath id={rightClipId}>
          <rect x="64" y="51" width="12.5" height="20" rx="6.25" />
        </clipPath>
      </defs>

      <path d={BEAM_STAR_PATH} fill={`url(#${gradId})`} />

      <g
        style={{
          transformBox: 'fill-box',
          transformOrigin: 'center',
          transform: isBlinking ? 'scaleY(0.1)' : 'scaleY(1)',
          transition: 'transform 60ms ease-out',
        }}
      >
        <rect x="43.5" y="51" width="12.5" height="20" rx="6.25" fill="#FFFFFF" />
        <rect x="64" y="51" width="12.5" height="20" rx="6.25" fill="#FFFFFF" />

        <g clipPath={`url(#${leftClipId})`}>
          <g ref={leftPupilRef}>
            <rect x="48.5" y="55" width="6" height="11" rx="3" fill="#111318" />
            <circle cx="50.5" cy="58" r="1.4" fill="#FFFFFF" />
          </g>
        </g>

        <g clipPath={`url(#${rightClipId})`}>
          <g ref={rightPupilRef}>
            <rect x="69" y="55" width="6" height="11" rx="3" fill="#111318" />
            <circle cx="71" cy="58" r="1.4" fill="#FFFFFF" />
          </g>
        </g>
      </g>
    </svg>
  );
}

function StarMarkC({ size, className }: { size: number; className: string }) {
  const uid = useId().replace(/:/g, '');
  const gradId = `beam-c-grad-${uid}`;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 120 120"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="25" y1="16" x2="95" y2="104" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E5A915" />
          <stop offset="100%" stopColor="#FB7C01" />
        </linearGradient>
      </defs>
      <path d={BEAM_STAR_PATH} fill={`url(#${gradId})`} />
      <ellipse cx="49.5" cy="61" rx="7" ry="10.5" fill="#FFFFFF" />
      <ellipse cx="70.5" cy="61" rx="7" ry="10.5" fill="#FFFFFF" />
      <ellipse cx="50.5" cy="61.5" rx="3.8" ry="6" fill="#111318" />
      <ellipse cx="71.5" cy="61.5" rx="3.8" ry="6" fill="#111318" />
      <circle cx="49.2" cy="58.5" r="1.5" fill="#FFFFFF" />
      <circle cx="70.2" cy="58.5" r="1.5" fill="#FFFFFF" />
    </svg>
  );
}

/**
 * Beam star brand mark. Always renders inline SVG so it works identically in both
 * Electron (`file://`) and Next.js static export without root-relative image paths.
 */
export function StarLogo({
  size = 28,
  variant = 'b',
  interactive = false,
  happyBlink,
  className = '',
}: StarProps) {
  if (variant === 'c') {
    return <StarMarkC size={size} className={className} />;
  }
  return (
    <StarMarkB
      size={size}
      interactive={interactive}
      happyBlink={happyBlink}
      className={className}
    />
  );
}

/** Horizontal brand lockup combining the Beam star mark with the display wordmark. */
export function BrandLockup({
  size = 26,
  interactive = false,
}: {
  size?: number;
  interactive?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2 font-[family-name:var(--font-display)] text-[19px] font-bold tracking-[-0.03em] text-ink">
      <StarLogo size={size} variant="b" interactive={interactive} />
      <span>beam</span>
    </span>
  );
}
