'use client';

import { useEffect, useRef, useState } from 'react';

import { DEMO_PATH } from '../content/site';

const INSTANCE = 'hero';

export function LiveDemo() {
  const [open, setOpen] = useState(false);
  const [mountedDesktop, setMountedDesktop] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px)');
    const sync = () => setMountedDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const requestClose = () => {
    frameRef.current?.contentWindow?.postMessage(
      { source: 'beam-host', instance: INSTANCE, type: 'close' },
      window.location.origin
    );
  };

  useEffect(() => {
    if (!open) return;
    const onDocumentClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (target?.closest('.demo-shell')) return;
      requestClose();
    };
    document.addEventListener('click', onDocumentClick);
    return () => document.removeEventListener('click', onDocumentClick);
  }, [open]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as { source?: string; instance?: string; type?: string } | null;
      if (!data || data.source !== 'beam-demo' || data.instance !== INSTANCE) return;
      if (data.type === 'open-request') {
        setOpen(true);
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            frameRef.current?.contentWindow?.postMessage(
              { source: 'beam-host', instance: INSTANCE, type: 'resized' },
              window.location.origin
            );
          })
        );
      }
      if (data.type === 'closed') setOpen(false);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      if (rect.bottom <= window.innerHeight - 16 && rect.top >= 72) return;
      stage.scrollIntoView({
        block: 'center',
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
      });
    }, 240);
    return () => window.clearTimeout(id);
  }, [open]);

  return (
    <div className="demo-shell flex w-full flex-col items-center">
      <p
        className={`mb-2 font-hand text-2xl text-purple transition-opacity duration-150 ${
          open ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
        aria-hidden={open}
      >
        go on, click the star.
      </p>

      <div className="demo-stage" data-open={open} ref={stageRef}>
        {mountedDesktop ? (
          <iframe
            src={`${DEMO_PATH}?instance=${INSTANCE}`}
            title="beam live app demo"
            className="demo-frame"
            data-open={open}
            ref={frameRef}
          />
        ) : null}
      </div>
    </div>
  );
}
