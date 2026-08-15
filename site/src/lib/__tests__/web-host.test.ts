import { afterEach, expect, it, vi } from 'vitest';
import { createWebDemoHostAdapter } from '../web-host';

afterEach(() => vi.unstubAllGlobals());

it('keeps sample copy, paste, and join actions inside the demo', async () => {
  const writeText = vi.fn(async () => {});
  const open = vi.fn();
  vi.stubGlobal('navigator', { clipboard: { writeText } });
  vi.stubGlobal('window', { open });
  const { host } = createWebDemoHostAdapter();
  expect(host.capabilities.simulatedActions).toBe(true);
  const item = (await host.clipboard.list())[0];
  if (!item || !host.alerts.triggerTest) throw new Error('Demo fixtures are missing');
  await host.clipboard.copyItem(item);
  await host.clipboard.pasteItem(item);
  await host.files.copyAllShelf();
  await host.files.copyPath('sample');
  await host.app.copyText('sample');
  await host.app.openExternal('https://example.invalid/');
  const alerts = await host.alerts.triggerTest();
  if (!alerts[0]) throw new Error('Demo alert is missing');
  await host.alerts.join(alerts[0]);
  expect(writeText).not.toHaveBeenCalled();
  expect(open).not.toHaveBeenCalled();
});
