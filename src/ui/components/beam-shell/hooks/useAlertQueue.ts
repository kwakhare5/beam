'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getActiveAlert, type AlertKind, type QueuedAlert } from '@core/index.ts';
import { playBeamChime } from '@ui/lib/chime';
import type { BeamHostAdapter } from '../host-adapter';

export function useAlertQueue(
  host: BeamHostAdapter,
  nowMs: number,
  soundEnabled: boolean,
  onFlash: (msg: string) => void,
  onCollapse: () => void,
  onAlertUpdate: () => void,
) {
  const [alerts, setAlerts] = useState<QueuedAlert[]>([]);
  const lastChimedIdRef = useRef<string | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  useEffect(() => {
    let mounted = true;
    let receivedUpdate = false;
    void host.alerts.list().then((loaded) => {
      if (mounted && !receivedUpdate) {
        onAlertUpdate();
        setAlerts(loaded);
      }
    });
    const off = host.alerts.onChange?.((next) => {
      receivedUpdate = true;
      onAlertUpdate();
      setAlerts(next);
    });
    return () => {
      mounted = false;
      off?.();
    };
  }, [host, onAlertUpdate]);

  const activeAlert = useMemo(() => getActiveAlert(alerts, nowMs), [alerts, nowMs]);

  useEffect(() => {
    if (!activeAlert) {
      lastChimedIdRef.current = null;
      return;
    }
    if (activeAlert.id !== lastChimedIdRef.current) {
      lastChimedIdRef.current = activeAlert.id;
      if (soundEnabledRef.current) {
        playBeamChime();
      }
    }
  }, [activeAlert]);

  const joinAlert = useCallback(
    async (alert: QueuedAlert) => {
      const result = await host.alerts.join(alert);
      setAlerts(result.alerts);
      if (!result.joined) {
        onFlash('This alert is no longer available');
        return;
      }
      onFlash(`Joined ${alert.title}`);
      onCollapse();
    },
    [host, onFlash, onCollapse],
  );

  const snoozeAlert = useCallback(async () => {
    const next = await host.alerts.snooze(5);
    setAlerts(next);
    onFlash('Snoozed 5m');
  }, [host, onFlash]);

  const dismissAlert = useCallback(async () => {
    const next = await host.alerts.dismiss();
    setAlerts(next);
  }, [host]);

  const triggerTestAlert = useCallback(
    async (kind?: AlertKind) => {
      if (!host.alerts.triggerTest) return;
      lastChimedIdRef.current = null;
      const next = await host.alerts.triggerTest(kind);
      setAlerts(next);
      onCollapse();
    },
    [host, onCollapse],
  );

  return {
    alerts,
    activeAlert,
    joinAlert,
    snoozeAlert,
    dismissAlert,
    triggerTestAlert,
  };
}
