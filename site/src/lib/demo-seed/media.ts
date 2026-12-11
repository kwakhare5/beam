import type { MediaTrack, SpotifyPlaylistSummary } from '@core/index.ts';

export const DEMO_MUSIC_TRACKS: MediaTrack[] = [
  {
    id: 'trk-1',
    title: 'Midnight City',
    artist: 'M83',
    durationSec: 243,
    sourceApp: 'Spotify',
  },
  {
    id: 'trk-2',
    title: 'Starboy',
    artist: 'The Weeknd, Daft Punk',
    durationSec: 230,
    sourceApp: 'Spotify',
  },
  {
    id: 'trk-3',
    title: 'Instant Crush',
    artist: 'Daft Punk, Julian Casablancas',
    durationSec: 337,
    sourceApp: 'Spotify',
  },
  {
    id: 'trk-4',
    title: 'After Hours',
    artist: 'The Weeknd',
    durationSec: 361,
    sourceApp: 'Apple Music',
  },
];

export const DEMO_SPOTIFY_PLAYLISTS: SpotifyPlaylistSummary[] = [
  { id: 'pl-1', name: 'Deep Work Electronics', uri: 'spotify:playlist:1', trackCount: 24, leadTrackId: 'trk-1' },
  { id: 'pl-2', name: 'Late Night Synth', uri: 'spotify:playlist:2', trackCount: 18, leadTrackId: 'trk-2' },
];
