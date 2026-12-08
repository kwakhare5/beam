'use client';

import { useEffect, useRef, useState } from 'react';
import { DEMO_PATH } from '../content/site';

const IFRAME_W = 452;
const IFRAME_H = 316;
const PANEL_W = 420;
const PANEL_H = 284;
const PAD = 16;

type ShowcaseFrameProps = {
  mode: string;
  title: string;
  interactive?: boolean;
  maxScale?: number;
  initialScale?: number;
  className?: string;
};

export function ShowcaseFrame({
  mode,
  title,
  interactive = false,
  maxScale = 1,
  initialScale = 1,
  className = 'flex w-full justify-center'
}: ShowcaseFrameProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(initialScale);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const sync = () => {
      const avail = Math.max(240, el.clientWidth);
      setScale(Math.min(maxScale, avail / PANEL_W));
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [maxScale]);

  const boxW = Math.round(PANEL_W * scale);
  const boxH = Math.round(PANEL_H * scale);
  const offset = -Math.round(PAD * scale);
  const radius = Math.round(16 * scale);
  const src = `${DEMO_PATH}?showcase=${mode}${interactive ? '&interactive=1' : ''}`;

  return (
    <div ref={hostRef} aria-hidden={!interactive} className={className}>
      <div
        className="relative overflow-hidden shadow-md"
        style={{
          width: boxW,
          height: boxH,
          borderRadius: radius
        }}
      >
        <iframe
          src={src}
          title={title}
          width={IFRAME_W}
          height={IFRAME_H}
          tabIndex={interactive ? 0 : -1}
          className={`${interactive ? '' : 'pointer-events-none '}absolute border-0 bg-transparent`}
          style={{
            width: IFRAME_W,
            height: IFRAME_H,
            left: offset,
            top: offset,
            colorScheme: 'dark',
            transform: `scale(${scale})`,
            transformOrigin: 'top left'
          }}
        />
      </div>
    </div>
  );
}
