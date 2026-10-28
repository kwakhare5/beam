import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { DEFAULT_BEAM_SETTINGS } from '../src/core/index';
import { TodayView, type TodayViewProps } from '../src/ui/components/beam-shell/views/TodayView';

it('shows the newest clipboard item even when an older item is pinned first', () => {
  const noop = () => {};
  const props: TodayViewProps = {
    events: [], travelMinutesByEventId: {}, settings: DEFAULT_BEAM_SETTINGS,
    calendarConnected: false, nowMs: 0, activeAlert: null,
    timer: { label: 'Focus', running: false, remainingSec: 1500, totalSec: 1500 },
    media: { currentTrack: null, hasActiveMedia: false, isPlaying: false, seekSec: 0, tracks: [], playlists: [], sessions: [], spotifyConnected: false },
    shelfItems: [], selectedRowIndex: 0,
    clipboardItems: [
      { id: 'old', kind: 'text', content: 'older pinned clip', sourceApp: 'Test', pinned: true, createdAtMs: 1000 },
      { id: 'new', kind: 'text', content: 'newest clip', sourceApp: 'Test', pinned: false, createdAtMs: 2000 },
    ],
    onJoinAlert: noop, onSnoozeAlert: noop, onDismissAlert: noop,
    onStartTimer: noop, onToggleTimer: noop, onResetTimer: noop,
    onTogglePlay: noop, onPrevTrack: noop, onNextTrack: noop,
    onCopyAllShelf: noop, onPasteClipboard: noop, onCopyClipboard: noop,
    onOpenExternal: noop, onNavigate: noop,
    onCollapse: noop, onRegisterKeyboard: noop,
  };
  props.media = { ...props.media, hasActiveMedia: true, isPlaying: true, currentTrack: { id: 'track', title: 'Sample track', artist: 'Sample artist', durationSec: 180, sourceApp: 'Sample' } };
  const html = renderToStaticMarkup(createElement(TodayView, props));
  expect(html).toContain('Your day, at a glance');
  expect(html).toContain('newest clip');
  expect(html).not.toContain('older pinned clip');
});
