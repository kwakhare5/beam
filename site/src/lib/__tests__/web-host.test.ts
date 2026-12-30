import { afterEach, expect, it, vi } from 'vitest';
import { createWebDemoHostAdapter } from '../web-host';

afterEach(() => vi.unstubAllGlobals());

it('keeps sample copy, paste, and join actions inside the demo', async () => {
  const writeText = vi.fn(async () => {});
  const open = vi.fn();
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  vi.stubGlobal('window', { open });
  const { host, demo } = createWebDemoHostAdapter();
  expect(host.capabilities.simulatedActions).toBe(true);
  const item = (await host.clipboard.list())[0];
  if (!item) throw new Error('Demo fixtures are missing');
  await host.clipboard.copyItem(item);
  await host.clipboard.pasteItem(item);
  await host.files.copyAllShelf();
  await host.files.copyPath('sample');
  await host.app.copyText('sample');
  await host.app.openExternal('https://example.invalid/');
  demo.previewPillPreset('alert_meeting');
  const alerts = await host.alerts.list();
  if (!alerts[0]) throw new Error('Demo alert is missing');
  const joined = await host.alerts.join(alerts[0]);
  expect(joined.joined).toBe(true);
  expect((await host.alerts.list()).find((alert) => alert.id === alerts[0].id)?.status).toBe('dismissed');
  expect((await host.alerts.join(alerts[0])).joined).toBe(false);
  expect(writeText).not.toHaveBeenCalled();
  expect(open).not.toHaveBeenCalled();
});

it('marks an explicit view open as a one-time search dismissal', async () => {
  const { host } = createWebDemoHostAdapter();
  const states: Array<{ dismissSearch?: boolean }> = [];
  host.shell.onStateChange?.((state) => states.push(state));
  host.shell.open('settings', false);
  expect(states.at(-1)?.dismissSearch).toBe(true);
  host.shell.open(undefined, true);
  expect(states.at(-1)?.dismissSearch).toBe(false);
  expect((await host.shell.getState()).dismissSearch).toBeUndefined();
});

it('preserves elapsed time when a sample timer is paused and resumed', async () => {
  vi.useFakeTimers();
  try {
    vi.setSystemTime(new Date('2026-12-22T10:00:00Z'));
    const { host } = createWebDemoHostAdapter();
    await host.timer.start(7);
    vi.setSystemTime(new Date('2026-12-22T10:00:10Z'));
    expect(await host.timer.toggle()).toMatchObject({ running: false, remainingSec: 410 });
    vi.setSystemTime(new Date('2026-12-22T10:01:00Z'));
    expect(await host.timer.toggle()).toMatchObject({ running: true, remainingSec: 410, deadlineMs: Date.parse('2026-12-22T10:07:50Z') });
  } finally {
    vi.useRealTimers();
  }
});

it('wraps media tracks, starts preset timers, and adds downloads to the sample shelf', async () => {
  const { host, demo } = createWebDemoHostAdapter({ initialOpen: true });
  const initialMedia = await host.media.getState();
  const trackCount = initialMedia.tracks.length;
  expect(trackCount).toBeGreaterThan(1);

  await host.media.prevTrack();
  expect((await host.media.getState()).currentTrack?.id).toBe(initialMedia.tracks[trackCount - 1]?.id);
  await host.media.nextTrack();
  expect((await host.media.getState()).currentTrack?.id).toBe(initialMedia.tracks[0]?.id);
  await host.media.selectTrack(initialMedia.tracks[1]!.id);
  expect((await host.media.getState()).currentTrack?.id).toBe(initialMedia.tracks[1]?.id);

  demo.previewPillPreset('timer');
  expect((await host.shell.getState()).open).toBe(false);
  expect(await host.timer.get()).toMatchObject({ label: 'Focus', running: true, totalSec: 1500 });

  demo.previewPillPreset('quiet');
  expect((await host.settings.get()).quietMode).toBe(true);
  expect((await host.timer.get()).running).toBe(false);

  const download = (await host.files.listDownloads())[0];
  if (!download) throw new Error('Demo download fixture is missing');
  const added = await host.files.addDownloadToShelf(download.id);
  expect(added.addedCount).toBe(1);
  expect(added.fileName).toBe(download.fileName);
});
