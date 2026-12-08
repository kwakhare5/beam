'use client';

import { useEffect, useRef, useState } from 'react';
import { DEMO_PATH, type FeatureId } from '../content/site';
import { StarLogo } from './brand';

const INSTANCE = 'hero';

export function openLiveDemoTab(tab: FeatureId = 'music'): void {
  window.dispatchEvent(new CustomEvent('beam-demo-open', { detail: { tab } }));
}

export function LiveDemo() {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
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
    if (!mountedDesktop) return;
    const fallback = window.setTimeout(() => setReady(true), 1200);
    return () => window.clearTimeout(fallback);
  }, [mountedDesktop]);

  useEffect(() => {
    const onOpenEvent = (event: Event) => {
      const detail = (event as CustomEvent<{ tab?: FeatureId }>).detail;
      const tab = detail?.tab ?? 'music';
      const stage = stageRef.current;
      if (stage) {
        stage.scrollIntoView({
          block: 'center',
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
        });
      }
      frameRef.current?.contentWindow?.postMessage(
        { source: 'beam-host', instance: INSTANCE, type: 'open-tab', tab },
        window.location.origin
      );
    };
    window.addEventListener('beam-demo-open', onOpenEvent);
    return () => window.removeEventListener('beam-demo-open', onOpenEvent);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDocumentClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (target?.closest('.demo-shell, [data-demo-trigger]')) return;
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
      if (data.type === 'ready') {
        setReady(true);
        return;
      }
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
    <div className="demo-shell relative flex w-full flex-col items-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-4 h-36 w-full max-w-lg rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,170,0,0.10),transparent_72%)]"
      />

      <p
        className={`relative mb-2 font-hand text-2xl text-purple transition-opacity duration-150 ${
          open ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
        aria-hidden={open}
      >
        go on, click the star.
      </p>

      <div className="demo-stage relative" data-open={open} ref={stageRef}>
        {!ready && !open && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[6px] left-1/2 flex h-[30px] -translate-x-1/2 items-center gap-2 rounded-full border border-black/15 bg-[#151517] px-2.5 text-[12px] font-medium text-[#ededed] shadow-sm"
          >
            <StarLogo size={16} className="" />
            <span>Beam</span>
          </div>
        )}

        {mountedDesktop ? (
          <iframe
            src={`${DEMO_PATH}?instance=${INSTANCE}`}
            title="beam live app demo"
            className={`demo-frame transition-opacity duration-150 ${ready ? 'opacity-100' : 'opacity-0'}`}
            data-open={open}
            ref={frameRef}
          />
        ) : null}
      </div>
    </div>
  );
}
