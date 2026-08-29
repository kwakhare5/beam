import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { TodayView, type TodayViewProps } from '../src/ui/components/beam-shell/views/TodayView';

it('shows the newest clipboard item even when an older item is pinned first', () => {
  const html = renderToStaticMarkup(createElement(TodayView, {
    events: [], calendarConnected: false, nowMs: 0, activeAlert: null,
    timer: { running: false, remainingSec: 0, totalSec: 0 },
    media: { currentTrack: null, hasActiveMedia: false, isPlaying: false },
    shelfItems: [], selectedRowIndex: 0,
    clipboardItems: [
      { id: 'old', kind: 'text', content: 'older pinned clip', sourceApp: 'Test', pinned: true, createdAtMs: 1000 },
      { id: 'new', kind: 'text', content: 'newest clip', sourceApp: 'Test', pinned: false, createdAtMs: 2000 },
    ],
  } as TodayViewProps));
  expect(html).toContain('newest clip');
  expect(html).not.toContain('older pinned clip');
});
