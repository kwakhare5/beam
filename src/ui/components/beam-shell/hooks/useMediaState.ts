'use client';

import { useCallback, useEffect, useState } from 'react';
import type { MediaStateSnapshot } from '@core/index.ts';
import type { BeamHostAdapter } from '../host-adapter';

const EMPTY_MEDIA: MediaStateSnapshot = {
  hasActiveMedia: false,
  isPlaying: false,
  seekSec: 0,
  currentTrack: null,
  tracks: [],
  playlists: [],
  sessions: [],
  spotifyConnected: false,
};

export function useMediaState(
  host: BeamHostAdapter,
  onFlash: (msg: string) => void,
) {
  const [media, setMedia] = useState<MediaStateSnapshot>(EMPTY_MEDIA);

  useEffect(() => {
    let mounted = true;
    void host.media.getState().then((loaded) => {
      if (mounted) setMedia(loaded);
    });
    const off = host.media.onChange?.((next) => {
      setMedia(next);
    });
    return () => {
      mounted = false;
      off?.();
    };
  }, [host]);

  useEffect(() => {
    if (!media.hasActiveMedia || !media.isPlaying || !media.currentTrack) return;
    const duration = media.currentTrack.durationSec;
    const id = window.setInterval(() => {
      setMedia((prev) => {
        if (!prev.hasActiveMedia || !prev.isPlaying) return prev;
        const maxDur = prev.currentTrack?.durationSec ?? duration;
        const nextSeek = maxDur > 0 && prev.seekSec + 1 > maxDur ? maxDur : prev.seekSec + 1;
        return { ...prev, seekSec: nextSeek };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [media.hasActiveMedia, media.isPlaying, media.currentTrack]);

  const togglePlay = useCallback(() => {
    void host.media.togglePlay();
  }, [host]);

  const nextTrack = useCallback(() => {
    void host.media.nextTrack();
  }, [host]);

  const prevTrack = useCallback(() => {
    void host.media.prevTrack();
  }, [host]);

  const stopMedia = useCallback(() => {
    void host.media.stopMedia();
  }, [host]);

  const seek = useCallback(
    (sec: number) => {
      setMedia((prev) => ({ ...prev, seekSec: sec }));
      void host.media.seek(sec);
    },
    [host],
  );

  const selectTrack = useCallback(
    (trackId: string) => {
      const match = media.tracks.find((t) => t.id === trackId);
      if (match) onFlash(match.title);
      void host.media.selectTrack(trackId);
    },
    [host, media.tracks, onFlash],
  );

  const switchSession = useCallback(
    (sessionId: string) => {
      void host.media.switchSession?.(sessionId);
    },
    [host],
  );

  const connectSpotify = useCallback(async () => {
    const res = await host.media.connectSpotify();
    onFlash(res.ok ? 'Spotify connected' : res.error || "Spotify sign-in didn't finish");
    return res;
  }, [host, onFlash]);

  const disconnectSpotify = useCallback(async () => {
    await host.media.disconnectSpotify?.();
    onFlash('Spotify disconnected');
  }, [host, onFlash]);

  const searchSpotify = useCallback(
    (query: string) => {
      void host.media.searchSpotify?.(query);
    },
    [host],
  );

  return {
    media,
    togglePlay,
    nextTrack,
    prevTrack,
    stopMedia,
    seek,
    selectTrack,
    switchSession,
    connectSpotify,
    disconnectSpotify,
    searchSpotify,
  };
}
