import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BeamPill } from '../src/ui/components/beam-shell/BeamPill';

const base = { panelOpen: false, flashMessage: null, onTogglePanel: () => {}, alerts: [], nowMs: 100, onJoinAlert: () => {}, onSnoozeAlert: () => {}, onDismissAlert: () => {}, track: null, isPlaying: false, seekSec: 0, onTogglePlay: () => {}, onNextTrack: () => {}, timer: { totalSec: 0, remainingSec: 0, running: false, label: '' }, shelfItems: [], nextEventSummary: 'Secret sample meeting' };

describe('pill meeting privacy', () => {
  it('hides meeting titles in the idle tooltip and meeting alerts', () => {
    const idle = renderToStaticMarkup(React.createElement(BeamPill, { ...base, mode: 'idle' }));
    const alert = renderToStaticMarkup(React.createElement(BeamPill, { ...base, mode: 'alert', alerts: [{ id: 'sample', kind: 'meeting_now', title: 'Secret sample meeting', subtitle: '', triggerAtMs: 0, priority: 1, status: 'active' }] }));
    expect(idle).not.toContain('Secret sample meeting');
    expect(alert).not.toContain('Secret sample meeting');
    expect(alert).toContain('Meeting starting now');
    for (const kind of ['time_to_leave', 'upcoming_reminder'] as const) {
      const html = renderToStaticMarkup(React.createElement(BeamPill, { ...base, mode: 'alert', alerts: [{ id: 'sample', kind, title: 'Secret sample meeting', subtitle: '', triggerAtMs: 0, priority: kind === 'time_to_leave' ? 2 : 3, status: 'active' }] }));
      expect(html).not.toContain('Secret sample meeting');
    }
  });
});


describe('pill alert priority', () => {
  it('keeps alert actions visible during copy feedback', () => {
    const html = renderToStaticMarkup(React.createElement(BeamPill, { ...base, mode: 'alert', flashMessage: 'Copied', alerts: [{ id: 'sample', kind: 'meeting_now', title: 'Meeting', subtitle: '', triggerAtMs: 0, priority: 1, status: 'active', joinUrl: 'https://example.com' }] }));
    expect(html).toContain('Meeting starting now');
    expect(html).toContain('Join');
    expect(html).toContain('Snooze');
    expect(html).not.toContain('Copied');
  });
});
