'use client';

import { useEffect, useId, useRef, useState } from 'react';

const BEAM_STAR_PATH =
  'M 60.00 18.00 C 70.50 18.00, 68.52 38.67, 74.99 43.37 C 81.46 48.07, 100.50 39.80, 103.75 49.79 C 106.99 59.77, 86.72 64.27, 84.25 71.88 C 81.78 79.49, 95.53 95.04, 87.04 101.21 C 78.54 107.39, 68.00 89.50, 60.00 89.50 C 52.00 89.50, 41.46 107.39, 32.96 101.21 C 24.47 95.04, 38.22 79.49, 35.75 71.88 C 33.28 64.27, 13.01 59.77, 16.25 49.79 C 19.50 39.80, 38.54 48.07, 45.01 43.37 C 51.48 38.67, 49.50 18.00, 60.00 18.00 Z';

const MAX_X = 3.5;
const MAX_Y = 5.0;

/** Hero-only interactive Beam mark whose pupils smoothly track the cursor. */
export function HeroLogo() {
  const uid = useId().replace(/:/g, '');
  const gradId = `hero-beam-grad-${uid}`;
  const leftClipId = `hero-beam-left-${uid}`;
  const rightClipId = `hero-beam-right-${uid}`;
  const ref = useRef<HTMLSpanElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist < 1) {
        setOffset({ x: 0, y: 0 });
        return;
      }
      const strength = Math.min(1, dist / 140);
      setOffset({
        x: (dx / dist) * MAX_X * strength,
        y: (dy / dist) * MAX_Y * strength,
      });
    };

    const handleLeave = () => setOffset({ x: 0, y: 0 });

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  const pupilStyle = {
    transform: `translate(${offset.x.toFixed(2)}px, ${offset.y.toFixed(2)}px)`,
    transition: 'transform 50ms ease-out',
  };

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className="inline-flex h-[1.18em] w-[1.18em] items-center justify-center align-middle -translate-y-[0.06em]"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 120 120"
        fill="none"
        className="h-full w-full select-none"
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

        <g>
          <rect x="43.5" y="51" width="12.5" height="20" rx="6.25" fill="#FFFFFF" />
          <rect x="64" y="51" width="12.5" height="20" rx="6.25" fill="#FFFFFF" />

          <g clipPath={`url(#${leftClipId})`}>
            <g style={pupilStyle}>
              <rect x="46.75" y="55.5" width="6" height="11" rx="3" fill="#111318" />
              <circle cx="48.75" cy="58.5" r="1.4" fill="#FFFFFF" />
            </g>
          </g>

          <g clipPath={`url(#${rightClipId})`}>
            <g style={pupilStyle}>
              <rect x="67.25" y="55.5" width="6" height="11" rx="3" fill="#111318" />
              <circle cx="69.25" cy="58.5" r="1.4" fill="#FFFFFF" />
            </g>
          </g>
        </g>
      </svg>
    </span>
  );
}
