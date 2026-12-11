import { DEFAULT_BEAM_SETTINGS, type BeamSettings } from '@core/index.ts';

export {
  buildDemoAlerts,
  buildDemoCalendarEvents,
  DEMO_CALENDAR_ACCOUNTS,
} from './demo-seed/calendar-alerts';
export { DEMO_MUSIC_TRACKS, DEMO_SPOTIFY_PLAYLISTS } from './demo-seed/media';
export {
  buildDemoClipboardItems,
  buildDemoDownloads,
  DEMO_SHELF_ITEMS,
  filesToDemoShelfItems,
} from './demo-seed/files-clipboard';

export const DEMO_DEFAULT_SETTINGS: BeamSettings = {
  ...DEFAULT_BEAM_SETTINGS,
  blockedClipboardApps: [...DEFAULT_BEAM_SETTINGS.blockedClipboardApps],
};
