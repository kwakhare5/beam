import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALERT_PRIORITY,
  addShelfItems,
  buildMonthGrid,
  clearShelf,
  computeLeaveTime,
  dismissActiveAlert,
  enqueueAlert,
  extractJoinLink,
  extractSourceDomain,
  extractUrlHostname,
  formatBytes,
  formatClock,
  formatCopyAllPayload,
  formatRelativeAge,
  formatShortTime,
  formatTrackDuration,
  getActiveAlert,
  getPendingCount,
  groupDownloadsBySource,
  markMissingPaths,
  parseZoneIdentifier,
  pushClipboardItem,
  removeShelfItem,
  restoreRemovedItem,
  searchClipboardItems,
  shouldExcludeSourceApp,
  snoozeActiveAlert,
  toLocalDateKey,
  togglePinClipboardItem,
  listQuickCommands,
  parseQuickCommand,
  searchAllBeamItems,
} from '../index.ts';
import type {
  ClipboardItem,
  DownloadItem,
  QueuedAlert,
  ShelfItem,
} from '../index.ts';

test('calendar-logic: extractJoinLink detects providers in priority order', () => {
  const meet = extractJoinLink({
    hangoutLink: 'https://meet.google.com/abc-defg-hij',
    location: 'https://zoom.us/j/123456',
    description: 'Join https://teams.microsoft.com/l/meetup-join/xyz',
  });
  assert.deepEqual(meet, {
    url: 'https://meet.google.com/abc-defg-hij',
    provider: 'Google Meet',
  });

  const zoom = extractJoinLink({
    location: 'Room 4 / https://us02web.zoom.us/j/999111222.',
    description: 'https://discord.gg/beam',
  });
  assert.deepEqual(zoom, {
    url: 'https://us02web.zoom.us/j/999111222',
    provider: 'Zoom',
  });

  const teams = extractJoinLink({
    description: 'Join on Teams: https://teams.microsoft.com/l/meetup-join/123)',
  });
  assert.deepEqual(teams, {
    url: 'https://teams.microsoft.com/l/meetup-join/123',
    provider: 'Microsoft Teams',
  });

  const webex = extractJoinLink({
    description: 'https://acme.webex.com/meet/alex',
  });
  assert.deepEqual(webex, {
    url: 'https://acme.webex.com/meet/alex',
    provider: 'Webex',
  });

  const discord = extractJoinLink({
    description: 'Voice channel https://discord.com/channels/1/2',
  });
  assert.deepEqual(discord, {
    url: 'https://discord.com/channels/1/2',
    provider: 'Discord',
  });

  const generic = extractJoinLink({
    description: 'Video call: https://whereby.com/beam-room',
  });
  assert.deepEqual(generic, {
    url: 'https://whereby.com/beam-room',
    provider: 'Meeting',
  });

  const none = extractJoinLink({
    location: '123 Main St, Seattle',
    description: 'Bring laptop',
  });
  assert.equal(none, null);
});

test('calendar-logic: computeLeaveTime handles route and buffer modes', () => {
  const startIso = '2026-12-17T18:00:00.000Z';

  const route = computeLeaveTime(startIso, 25, 10);
  assert.equal(route.mode, 'route');
  assert.equal(route.totalLeadMinutes, 35);
  assert.equal(route.leaveAtIso, '2026-12-17T17:25:00.000Z');

  const buffer = computeLeaveTime(startIso, null);
  assert.equal(buffer.mode, 'buffer');
  assert.equal(buffer.totalLeadMinutes, 10);
  assert.equal(buffer.leaveAtIso, '2026-12-17T17:50:00.000Z');
});

test('calendar-logic: buildMonthGrid produces clean 35- and 42-cell grids', () => {
  // Dec 2026 starts on Tuesday (2) and has 31 days -> 2 + 31 = 33 <= 35
  const decSun = buildMonthGrid(2026, 11, 0);
  assert.equal(decSun.length, 35);
  assert.equal(decSun[0].dateIso, '2026-11-29');
  assert.equal(decSun[0].inMonth, false);
  assert.equal(decSun[2].dateIso, '2026-12-01');
  assert.equal(decSun[2].inMonth, true);
  assert.equal(decSun[32].dateIso, '2026-12-31');
  assert.equal(decSun[32].inMonth, true);

  // Aug 2026 starts on Saturday (6) and has 31 days -> 6 + 31 = 37 -> 42 cells (weekStartsOn=0)
  const augSun = buildMonthGrid(2026, 7, 0);
  assert.equal(augSun.length, 42);
  assert.equal(augSun[6].dateIso, '2026-08-01');
  assert.equal(augSun[6].inMonth, true);

  // Monday start
  const decMon = buildMonthGrid(2026, 11, 1);
  assert.equal(decMon.length, 35);
  assert.equal(decMon[0].dateIso, '2026-11-30');
  assert.equal(decMon[1].dateIso, '2026-12-01');
});

test('alert-queue: non-stacking priority, deduplication, snooze, and dismiss', () => {
  assert.equal(ALERT_PRIORITY.timer_done, 1);
  assert.equal(ALERT_PRIORITY.meeting_now, 1);
  assert.equal(ALERT_PRIORITY.time_to_leave, 2);
  assert.equal(ALERT_PRIORITY.upcoming_reminder, 3);

  const t = 10_000;
  let queue: QueuedAlert[] = [];

  queue = enqueueAlert(queue, {
    id: 'rem-1',
    kind: 'upcoming_reminder',
    title: 'Dentist later',
    subtitle: 'In 30m',
    triggerAtMs: 5_000,
  }, t);
  queue = enqueueAlert(queue, {
    id: 'leave-1',
    kind: 'time_to_leave',
    title: 'Leave for Coffee',
    subtitle: '20m drive',
    triggerAtMs: 8_000,
  }, t);
  queue = enqueueAlert(queue, {
    id: 'timer-1',
    kind: 'timer_done',
    title: '25m timer done',
    subtitle: 'Focus',
    triggerAtMs: 9_000,
  }, t);
  // Deduplicate by id
  queue = enqueueAlert(queue, {
    id: 'leave-1',
    kind: 'time_to_leave',
    title: 'Leave for Coffee (Updated)',
    subtitle: '22m drive',
    triggerAtMs: 8_000,
  }, t);

  assert.equal(queue.length, 3);
  assert.equal(queue.filter((a) => a.status === 'active').length, 1);
  assert.equal(getActiveAlert(queue, t)?.id, 'timer-1');
  assert.equal(getPendingCount(queue, t), 2);

  // Future alert is not active before its trigger time
  const futureQueue = enqueueAlert([], {
    id: 'future-1',
    kind: 'meeting_now',
    title: 'Future Sync',
    subtitle: 'Later',
    triggerAtMs: t + 600_000,
  }, t);
  assert.equal(getActiveAlert(futureQueue, t), null);
  assert.equal(getPendingCount(futureQueue, t), 0);

  // Snooze active alert (timer-1) by 5m -> leave-1 becomes active
  queue = snoozeActiveAlert(queue, 5, t);
  assert.equal(getActiveAlert(queue, t)?.id, 'leave-1');
  assert.equal(getActiveAlert(queue, t)?.title, 'Leave for Coffee (Updated)');
  assert.equal(getPendingCount(queue, t), 1);

  // Dismiss leave-1 -> rem-1 becomes active
  queue = dismissActiveAlert(queue, t);
  assert.equal(getActiveAlert(queue, t)?.id, 'rem-1');
  assert.equal(getPendingCount(queue, t), 0);

  // Once snooze expires, timer-1 becomes active again ahead of rem-1
  const afterSnooze = t + 5 * 60_000;
  assert.equal(getActiveAlert(queue, afterSnooze)?.id, 'timer-1');
});

test('shelf-store: add, dedupe, remove/restore, missing detection, copy all, clear', () => {
  const s1: ShelfItem = {
    id: 's1',
    path: 'C:\\Users\\demo\\Doc.pdf',
    name: 'Doc.pdf',
    sizeBytes: 1024,
    isDir: false,
    missing: false,
    addedAtMs: 100,
  };
  const s2: ShelfItem = {
    id: 's2',
    path: 'C:\\Users\\demo\\Slides.pptx',
    name: 'Slides.pptx',
    sizeBytes: 2048,
    isDir: false,
    missing: false,
    addedAtMs: 200,
  };

  let shelf = addShelfItems([], [s1, s2, { ...s1, id: 's1-dup', path: 'c:\\users\\demo\\doc.pdf' }]);
  assert.equal(shelf.length, 2);

  const removedRes = removeShelfItem(shelf, 's1');
  assert.equal(removedRes.items.length, 1);
  assert.equal(removedRes.removed?.id, 's1');

  shelf = restoreRemovedItem(removedRes.items, removedRes.removed, removedRes.index);
  assert.equal(shelf.length, 2);
  assert.equal(shelf[0].id, 's1');

  shelf = markMissingPaths(shelf, new Set(['C:\\Users\\demo\\Slides.pptx']));
  assert.equal(shelf[0].missing, true);
  assert.equal(shelf[1].missing, false);

  const payload = formatCopyAllPayload(shelf);
  assert.deepEqual(payload, {
    count: 1,
    paths: 'C:\\Users\\demo\\Slides.pptx',
  });

  shelf = clearShelf();
  assert.equal(shelf.length, 0);
});

test('clipboard-store: exclusion, dedupe, link detection, 200 cap, pin, search, relative age', () => {
  assert.equal(shouldExcludeSourceApp('1Password.exe', []), true);
  assert.equal(shouldExcludeSourceApp('KeePassXC.exe', []), true);
  assert.equal(shouldExcludeSourceApp('CustomVault', ['CustomVault']), true);
  assert.equal(shouldExcludeSourceApp('Notepad.exe', [], true), true);
  assert.equal(shouldExcludeSourceApp('Code.exe', ['1password']), false);

  let items: ClipboardItem[] = [];
  items = pushClipboardItem(items, {
    id: 'c1',
    content: 'https://beam.app/docs',
    sourceApp: 'Chrome',
    sourceColor: '#286EF9',
    pinned: false,
    createdAtMs: 1000,
  });
  assert.equal(items[0].kind, 'link');

  // Dedupe consecutive identical top entry
  items = pushClipboardItem(items, {
    id: 'c1-dup',
    content: 'https://beam.app/docs',
    sourceApp: 'Chrome',
    sourceColor: '#286EF9',
    pinned: false,
    createdAtMs: 2000,
  });
  assert.equal(items.length, 1);

  // Pin item 1, then push 205 unpinned items -> 1 pinned + 200 unpinned retained
  items = togglePinClipboardItem(items, 'c1');
  assert.equal(items[0].pinned, true);

  for (let i = 0; i < 205; i++) {
    items = pushClipboardItem(items, {
      id: `u-${i}`,
      content: `snippet ${i}`,
      sourceApp: i % 2 === 0 ? 'VS Code' : 'Terminal',
      sourceColor: '#894EF0',
      pinned: false,
      createdAtMs: 3000 + i,
    });
  }
  const unpinned = items.filter((x) => !x.pinned);
  const pinned = items.filter((x) => x.pinned);
  assert.equal(unpinned.length, 200);
  assert.equal(pinned.length, 1);
  assert.equal(pinned[0].id, 'c1');

  const searchRes = searchClipboardItems(items, 'beam.app');
  assert.equal(searchRes.length, 1);
  assert.equal(searchRes[0].id, 'c1');

  const searchByApp = searchClipboardItems(items, 'terminal');
  assert.ok(searchByApp.length > 0);
  assert.ok(searchByApp.every((x) => x.sourceApp === 'Terminal'));

  const now = 10_000_000;
  assert.equal(formatRelativeAge(now - 20_000, now), 'now');
  assert.equal(formatRelativeAge(now - 2 * 60_000, now), '2m');
  assert.equal(formatRelativeAge(now - 3_600_000, now), '1h');
  assert.equal(formatRelativeAge(now - 26 * 3_600_000, now), 'Yesterday');
  assert.equal(formatRelativeAge(now - 3 * 86_400_000, now), '3d');
});

test('downloads-grouping: parses Zone.Identifier, normalizes domains, and groups by newest', () => {
  const ini = `[ZoneTransfer]\r\nZoneId=3\r\nReferrerUrl=https://github.com/beam/app/releases\r\nHostUrl=https://objects.githubusercontent.com/github-production-release-asset/beam.exe\r\n`;
  const parsed = parseZoneIdentifier(ini);
  assert.equal(parsed.zoneId, 3);
  assert.equal(
    parsed.hostUrl,
    'https://objects.githubusercontent.com/github-production-release-asset/beam.exe'
  );
  assert.equal(
    parsed.referrerUrl,
    'https://github.com/beam/app/releases'
  );

  assert.equal(extractSourceDomain(ini), 'github.com');
  assert.equal(
    extractSourceDomain('https://www.drive.google.com/file/d/123'),
    'drive.google.com'
  );
  assert.equal(
    extractSourceDomain('https://cdn.discordapp.com/attachments/1/2/pic.png'),
    'discord.com'
  );
  assert.equal(extractSourceDomain(undefined), 'Direct / Unknown');
  assert.equal(extractSourceDomain('[ZoneTransfer]\nZoneId=3'), 'Direct / Unknown');

  const downloads: DownloadItem[] = [
    {
      id: 'd1',
      fileName: 'old.zip',
      path: 'C:\\Downloads\\old.zip',
      sizeBytes: 100,
      downloadedAtMs: 1000,
      sourceDomain: 'github.com',
      category: 'archive',
    },
    {
      id: 'd2',
      fileName: 'spec.pdf',
      path: 'C:\\Downloads\\spec.pdf',
      sizeBytes: 200,
      downloadedAtMs: 3000,
      sourceDomain: 'drive.google.com',
      category: 'document',
    },
    {
      id: 'd3',
      fileName: 'new.exe',
      path: 'C:\\Downloads\\new.exe',
      sizeBytes: 300,
      downloadedAtMs: 5000,
      sourceDomain: 'github.com',
      category: 'installer',
    },
  ];

  const grouped = groupDownloadsBySource(downloads);
  assert.equal(grouped.length, 2);
  assert.equal(grouped[0].domain, 'github.com');
  assert.deepEqual(
    grouped[0].items.map((x) => x.id),
    ['d3', 'd1']
  );
  assert.equal(grouped[1].domain, 'drive.google.com');
});

test('formatters: formats bytes, clocks, durations, dates, and URL hostnames', () => {
  assert.equal(formatBytes(0), 'Folder');
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(4096), '4 KB');
  assert.equal(formatBytes(2_516_582), '2.4 MB');

  assert.equal(formatClock(1500), '25:00');
  assert.equal(formatClock(3665), '1:01:05');
  assert.equal(formatTrackDuration(134), '2:14');

  assert.equal(formatShortTime('2026-12-17T11:45:00.000Z', 'UTC'), '11:45 AM');
  assert.equal(toLocalDateKey(new Date(2026, 11, 7, 10, 0, 0)), '2026-12-07');

  assert.equal(extractUrlHostname('https://www.github.com/kwakhare/Beam'), 'github.com');
  assert.equal(extractUrlHostname('plain text note'), null);
});

test('search-commands: parses > quick commands and returns suggestions', () => {
  assert.deepEqual(parseQuickCommand('> timer 25m'), {
    kind: 'timer',
    seconds: 1500,
    label: '25m timer',
  });
  assert.deepEqual(parseQuickCommand('> 10m'), {
    kind: 'timer',
    seconds: 600,
    label: '10m timer',
  });
  assert.deepEqual(parseQuickCommand('> timer 45s'), {
    kind: 'timer',
    seconds: 45,
    label: '45s timer',
  });
  assert.deepEqual(parseQuickCommand('> quiet'), { kind: 'toggle_quiet' });
  assert.deepEqual(parseQuickCommand('> clear shelf'), { kind: 'clear_shelf' });
  assert.deepEqual(parseQuickCommand('> settings'), { kind: 'open_settings' });
  assert.deepEqual(parseQuickCommand('> test alert'), { kind: 'test_alert' });
  assert.equal(parseQuickCommand('meeting'), null);

  const allSuggestions = listQuickCommands('>');
  assert.ok(allSuggestions.length >= 5);
  const timerSuggestions = listQuickCommands('> tim');
  assert.equal(timerSuggestions[0].id, 'timer');
});

test('search-commands: searches globally across calendar, clips, files, and music', () => {
  const hits = searchAllBeamItems('beam', {
    events: [
      {
        id: 'e1',
        accountEmail: 'a@b.com',
        calendarName: 'work',
        title: 'Beam Sync',
        startIso: '2026-12-18T12:00:00.000Z',
        endIso: '2026-12-18T12:30:00.000Z',
        hangoutLink: 'https://meet.google.com/abc-defg-hij',
        colorHex: '#286EF9',
      },
    ],
    shelfItems: [
      {
        id: 's1',
        path: 'D:\\Beam\\spec.pdf',
        name: 'beam-spec.pdf',
        sizeBytes: 1024,
        isDir: false,
        missing: false,
        addedAtMs: 1000,
      },
    ],
    downloads: [
      {
        id: 'd1',
        fileName: 'beam-setup.exe',
        path: 'C:\\Downloads\\beam-setup.exe',
        sizeBytes: 2048,
        downloadedAtMs: 2000,
        sourceDomain: 'github.com',
        category: 'Installer',
      },
    ],
    clipboardItems: [
      {
        id: 'c1',
        kind: 'text',
        content: 'git status',
        sourceApp: 'Terminal',
        sourceColor: '#1C1D22',
        pinned: false,
        createdAtMs: 3000,
      },
    ],
    tracks: [
      {
        id: 't1',
        title: 'Midnight City',
        artist: 'M83',
        sourceApp: 'Spotify',
      },
    ],
  });

  assert.deepEqual(
    hits.map((h) => h.category),
    ['calendar', 'shelf', 'download']
  );
  assert.equal(hits[0].title, 'Beam Sync');
});
