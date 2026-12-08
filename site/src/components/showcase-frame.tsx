'use client';

import { useEffect, useRef, useState } from 'react';
import { DEMO_PATH } from '../content/site';

export const PANEL_W = 452;
export const PANEL_H = 316;

type ShowcaseFrameProps = {
  mode: string;
  title: string;
  minWidth?: number;
  padPx?: number;
  maxScale?: number;
  initialScale?: number;
  className?: string;
};

export function ShowcaseFrame({
  mode,
  title,
  minWidth = 240,
  padPx = 16,
  maxScale = 1,
  initialScale = 0.92,
  className = 'relative flex w-full items-center justify-center overflow-hidden border-b border-hairline bg-hover/65 py-3'
}: ShowcaseFrameProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(initialScale);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const sync = () => {
      const avail = Math.max(minWidth, el.clientWidth - padPx);
      setScale(Math.min(maxScale, avail / PANEL_W));
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [minWidth, padPx, maxScale]);

  const scaledH = Math.round(PANEL_H * scale);

  return (
    <div ref={hostRef} aria-hidden="true" className={className}>
      <div className="relative w-full" style={{ height: scaledH }}>
        <iframe
          src={`${DEMO_PATH}?showcase=${mode}`}
          title={title}
          width={PANEL_W}
          height={PANEL_H}
          tabIndex={-1}
          className="pointer-events-none absolute left-1/2 top-0 border-0 bg-transparent"
          style={{
            width: PANEL_W,
            height: PANEL_H,
            colorScheme: 'dark',
            transform: `translateX(-50%) scale(${scale})`,
            transformOrigin: 'top center'
          }}
        />
      </div>
    </div>
  );
}
