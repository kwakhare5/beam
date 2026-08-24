import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('electron', () => ({
  safeStorage: {
    isEncryptionAvailable: () => true,
    encryptString: (plain: string) => Buffer.from(`test-enc:${plain}`, 'utf8'),
    decryptString: (buf: Buffer) => buf.toString('utf8').replace(/^test-enc:/, ''),
  },
}));

import { DEFAULT_BEAM_SETTINGS } from '../../core/types.ts';
import { openBeamDatabase, type BeamDatabase } from '../db/client.ts';
import { encryptSecret } from '../security/secrets.ts';
import { CalendarSyncService } from '../services/calendar-sync.ts';
import { RoutingOsrmService } from '../services/routing-osrm.ts';

const tempDirs: string[] = [];
const openDbs: BeamDatabase[] = [];
const originalFetch = globalThis.fetch;

function makeTempDb(): BeamDatabase {
  const dir = mkdtempSync(join(tmpdir(), 'beam-cal-test-'));
  tempDirs.push(dir);
  const db = openBeamDatabase(join(dir, 'beam.db'));
  openDbs.push(db);
  return db;
}

function seedAccount(db: BeamDatabase, id = 'acc-1', email = 'user@example.com'): void {
  const encrypted = encryptSecret(
    JSON.stringify({
      accessToken: 'valid-access-token',
      expiresAtMs: Date.now() + 3_600_000,
    }),
  );
  db.prepare(
    'INSERT INTO calendar_accounts (id, email, display_name, encrypted_tokens_b64, enabled, account_tag, last_synced_at) VALUES (?, ?, ?, ?, 1, ?, ?)',
  ).run(id, email, 'Test User', encrypted, 'work', null);
}

afterEach(() => {
  globalThis.fetch = originalFetch;
  while (openDbs.length > 0) {
    const db = openDbs.pop();
    if (db?.open) db.close();
  }
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('CalendarSyncService multi-calendar & 48h routing', () => {
  it('keeps cached events and reports an error when the calendar list fails', async () => {
    const db = makeTempDb();
    seedAccount(db);
    const start = new Date(Date.now() + 3_600_000).toISOString();
    const end = new Date(Date.now() + 7_200_000).toISOString();
    db.prepare('INSERT INTO calendar_events (id, account_id, calendar_id, title, start_iso, end_iso, all_day) VALUES (?, ?, ?, ?, ?, ?, 0)')
      .run('sample-event', 'acc-1', 'other-calendar', 'Cached meeting', start, end);
    globalThis.fetch = (async (input: string | URL | Request) => {
      const url = String(input);
      if (url.includes('/users/me/calendarList')) return new Response('Unavailable', { status: 503 });
      return new Response(JSON.stringify({ items: [] }));
    }) as typeof fetch;
    const svc = new CalendarSyncService(db, async () => {}, () => DEFAULT_BEAM_SETTINGS, () => ({ clientId: 'sample' }));
    await svc.syncAll();
    expect(svc.getState().error).toBeTruthy();
    expect(svc.getState().events.map((event) => event.title)).toContain('Cached meeting');
  });

  it('does not duplicate cached primary events when the calendar list is unavailable', async () => {
    const db = makeTempDb();
    seedAccount(db);
    const start = new Date(Date.now() + 3_600_000).toISOString();
    const end = new Date(Date.now() + 7_200_000).toISOString();
    db.prepare('INSERT INTO calendar_events (id, account_id, calendar_id, title, start_iso, end_iso, all_day) VALUES (?, ?, ?, ?, ?, ?, 0)')
      .run('acc-1:real-primary:event', 'acc-1', 'real-primary', 'Cached meeting', start, end);
    globalThis.fetch = (async (input: string | URL | Request) => String(input).includes('/users/me/calendarList')
      ? new Response('Unavailable', { status: 503 })
      : new Response(JSON.stringify({ items: [{ id: 'event', summary: 'Cached meeting', start: { dateTime: start }, end: { dateTime: end } }] }))) as typeof fetch;
    const svc = new CalendarSyncService(db, async () => {}, () => DEFAULT_BEAM_SETTINGS, () => ({ clientId: 'sample' }));
    await svc.syncAll();
    expect(svc.getState().events.filter((event) => event.title === 'Cached meeting')).toHaveLength(1);
  });

  it('refreshes known calendars but retains other cached events when a later list page fails', async () => {
    const db = makeTempDb();
    seedAccount(db);
    const start = new Date(Date.now() + 3_600_000).toISOString();
    const end = new Date(Date.now() + 7_200_000).toISOString();
    db.prepare('INSERT INTO calendar_events (id, account_id, calendar_id, title, start_iso, end_iso, all_day) VALUES (?, ?, ?, ?, ?, ?, 0)')
      .run('other-event', 'acc-1', 'other', 'Other cached meeting', start, end);
    const requested: string[] = [];
    globalThis.fetch = (async (input: string | URL | Request) => {
      const url = String(input);
      requested.push(url);
      if (url.includes('/users/me/calendarList')) return url.includes('pageToken=')
        ? new Response('Unavailable', { status: 503 })
        : new Response(JSON.stringify({ items: [{ id: 'known', selected: true }], nextPageToken: 'next' }));
      return new Response(JSON.stringify({ items: [{ id: 'new', summary: 'Updated meeting', start: { dateTime: start }, end: { dateTime: end } }] }));
    }) as typeof fetch;
    const svc = new CalendarSyncService(db, async () => {}, () => DEFAULT_BEAM_SETTINGS, () => ({ clientId: 'sample' }));
    await svc.syncAll();
    expect(svc.getState().error).toBeTruthy();
    expect(svc.getState().events.map((event) => event.title)).toEqual(expect.arrayContaining(['Other cached meeting', 'Updated meeting']));
    expect(requested.some((url) => url.includes('/calendars/known/events'))).toBe(true);
  });

  it('retains cached events when event pagination exceeds its limit', async () => {
    const db = makeTempDb();
    seedAccount(db);
    const start = new Date(Date.now() + 3_600_000).toISOString();
    const end = new Date(Date.now() + 7_200_000).toISOString();
    db.prepare('INSERT INTO calendar_events (id, account_id, calendar_id, title, start_iso, end_iso, all_day) VALUES (?, ?, ?, ?, ?, ?, 0)')
      .run('cached', 'acc-1', 'primary', 'Cached meeting', start, end);
    globalThis.fetch = (async (input: string | URL | Request) => String(input).includes('/users/me/calendarList')
      ? new Response(JSON.stringify({ items: [{ id: 'primary', selected: true }] }))
      : new Response(JSON.stringify({ items: [], nextPageToken: 'more' }))) as typeof fetch;
    const svc = new CalendarSyncService(db, async () => {}, () => DEFAULT_BEAM_SETTINGS, () => ({ clientId: 'sample' }));
    await svc.syncAll();
    expect(svc.getState().error).toBeTruthy();
    expect(svc.getState().events.map((event) => event.title)).toContain('Cached meeting');
  });

  it('retains unlisted calendars when calendar-list pagination exceeds its limit', async () => {
    const db = makeTempDb();
    seedAccount(db);
    const start = new Date(Date.now() + 3_600_000).toISOString();
    const end = new Date(Date.now() + 7_200_000).toISOString();
    db.prepare('INSERT INTO calendar_events (id, account_id, calendar_id, title, start_iso, end_iso, all_day) VALUES (?, ?, ?, ?, ?, ?, 0)')
      .run('cached', 'acc-1', 'not-yet-listed', 'Cached meeting', start, end);
    globalThis.fetch = (async (input: string | URL | Request) => String(input).includes('/users/me/calendarList')
      ? new Response(JSON.stringify({ items: [{ id: 'listed', selected: true }], nextPageToken: 'more' }))
      : new Response(JSON.stringify({ items: [] }))) as typeof fetch;
    const svc = new CalendarSyncService(db, async () => {}, () => DEFAULT_BEAM_SETTINGS, () => ({ clientId: 'sample' }));
    await svc.syncAll();
    expect(svc.getState().error).toBeTruthy();
    expect(svc.getState().events.map((event) => event.title)).toContain('Cached meeting');
  });

  it('keeps an expired sign-in message when another account has a connection failure', async () => {
    const db = makeTempDb();
    seedAccount(db, 'first', 'first@example.com');
    seedAccount(db, 'second', 'second@example.com');
    const expired = encryptSecret(JSON.stringify({ accessToken: 'sample', expiresAtMs: 0 }));
    db.prepare('UPDATE calendar_accounts SET encrypted_tokens_b64 = ? WHERE id = ?').run(expired, 'first');
    globalThis.fetch = (async () => new Response('Unavailable', { status: 503 })) as typeof fetch;
    const svc = new CalendarSyncService(db, async () => {}, () => DEFAULT_BEAM_SETTINGS, () => ({ clientId: 'sample' }));
    await svc.syncAll();
    expect(svc.getState().error).toBe('Sign-in expired for first@example.com');
  });

  it('does not report an expired sign-in when token refresh cannot reach the network', async () => {
    const db = makeTempDb();
    seedAccount(db);
    const tokens = encryptSecret(JSON.stringify({ accessToken: 'sample', refreshToken: 'sample', expiresAtMs: 0 }));
    db.prepare('UPDATE calendar_accounts SET encrypted_tokens_b64 = ? WHERE id = ?').run(tokens, 'acc-1');
    const start = new Date(Date.now() + 3_600_000).toISOString();
    const end = new Date(Date.now() + 7_200_000).toISOString();
    db.prepare('INSERT INTO calendar_events (id, account_id, calendar_id, title, start_iso, end_iso, all_day) VALUES (?, ?, ?, ?, ?, ?, 0)')
      .run('sample-event', 'acc-1', 'primary', 'Sample meeting', start, end);
    globalThis.fetch = (async () => { throw new TypeError('network unavailable'); }) as typeof fetch;
    const svc = new CalendarSyncService(db, async () => {}, () => DEFAULT_BEAM_SETTINGS, () => ({ clientId: 'sample' }));
    await svc.syncAll();
    expect(svc.getState().error).toBe('Calendar connection failed; check your network or reconnect');
    expect(svc.getState().events.map((event) => event.title)).toContain('Sample meeting');
  });

  it.each([
    { status: 503, body: { error: 'temporarily_unavailable' }, expected: 'Calendar connection failed; check your network or reconnect' },
    { status: 400, body: { error: 'invalid_grant' }, expected: 'Sign-in expired for user@example.com' },
  ])('reports the correct recovery for token refresh status $status', async ({ status, body, expected }) => {
    const db = makeTempDb();
    seedAccount(db);
    const tokens = encryptSecret(JSON.stringify({ accessToken: 'sample', refreshToken: 'sample', expiresAtMs: 0 }));
    db.prepare('UPDATE calendar_accounts SET encrypted_tokens_b64 = ? WHERE id = ?').run(tokens, 'acc-1');
    globalThis.fetch = (async () => new Response(JSON.stringify(body), { status })) as typeof fetch;
    const svc = new CalendarSyncService(db, async () => {}, () => DEFAULT_BEAM_SETTINGS, () => ({ clientId: 'sample' }));
    await svc.syncAll();
    expect(svc.getState().error).toBe(expected);
  });

  it('syncs visible selected calendars from calendarList into calendar_events with composite keys and colors', async () => {
    const db = makeTempDb();
    seedAccount(db, 'acc-1', 'alex@example.com');

    const requestedUrls: string[] = [];
    const now = Date.now();
    const start1 = new Date(now + 72 * 3_600_000).toISOString();
    const end1 = new Date(now + 73 * 3_600_000).toISOString();
    const start2 = new Date(now + 75 * 3_600_000).toISOString();
    const end2 = new Date(now + 76 * 3_600_000).toISOString();

    globalThis.fetch = (async (input: string | URL | Request) => {
      const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      requestedUrls.push(urlStr);

      if (urlStr.startsWith('https://www.googleapis.com/calendar/v3/users/me/calendarList')) {
        return new Response(
          JSON.stringify({
            items: [
              { id: 'primary', summary: 'Primary', selected: true, backgroundColor: '#286EF9' },
              {
                id: 'family@group.calendar.google.com',
                summary: 'Family',
                selected: true,
                backgroundColor: '#E11D48',
              },
              {
                id: 'unselected@group.calendar.google.com',
                summary: 'Unselected',
                selected: false,
                backgroundColor: '#999999',
              },
              {
                id: 'hidden@group.calendar.google.com',
                summary: 'Hidden',
                selected: true,
                hidden: true,
                backgroundColor: '#111111',
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      if (urlStr.includes('/calendars/primary/events')) {
        return new Response(
          JSON.stringify({
            items: [
              {
                id: 'shared-id',
                summary: 'Work Standup',
                start: { dateTime: start1 },
                end: { dateTime: end1 },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      if (urlStr.includes('/calendars/family%40group.calendar.google.com/events')) {
        return new Response(
          JSON.stringify({
            items: [
              {
                id: 'shared-id',
                summary: 'Family Dinner',
                start: { dateTime: start2 },
                end: { dateTime: end2 },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }

      return new Response('Not found', { status: 404 });
    }) as typeof fetch;

    const svc = new CalendarSyncService(
      db,
      async () => {},
      () => ({ ...DEFAULT_BEAM_SETTINGS, originAddress: '' }),
      () => ({ clientId: 'cid' }),
    );

    await svc.syncAll();

    expect(requestedUrls.some((u) => u.includes('calendarList?minAccessRole=reader'))).toBe(true);
    expect(requestedUrls.some((u) => u.includes('unselected'))).toBe(false);
    expect(requestedUrls.some((u) => u.includes('hidden'))).toBe(false);

    const rows = db
      .prepare('SELECT id, calendar_id, title, color_hex FROM calendar_events ORDER BY start_iso ASC')
      .all() as Array<{ id: string; calendar_id: string; title: string; color_hex: string | null }>;

    expect(rows).toEqual([
      {
        id: 'acc-1:primary:shared-id',
        calendar_id: 'primary',
        title: 'Work Standup',
        color_hex: '#286EF9',
      },
      {
        id: 'acc-1:family@group.calendar.google.com:shared-id',
        calendar_id: 'family@group.calendar.google.com',
        title: 'Family Dinner',
        color_hex: '#E11D48',
      },
    ]);

    db.close();
  });

  it('falls back to primary calendar when calendarList fails', async () => {
    const db = makeTempDb();
    seedAccount(db, 'acc-1', 'alex@example.com');

    const now = Date.now();
    const start = new Date(now + 72 * 3_600_000).toISOString();
    const end = new Date(now + 73 * 3_600_000).toISOString();

    globalThis.fetch = (async (input: string | URL | Request) => {
      const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (urlStr.includes('calendarList')) {
        return new Response('Server Error', { status: 500 });
      }
      if (urlStr.includes('/calendars/primary/events')) {
        return new Response(
          JSON.stringify({
            items: [{ id: 'evt-1', summary: 'Primary Event', start: { dateTime: start }, end: { dateTime: end } }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response('Not found', { status: 404 });
    }) as typeof fetch;

    const svc = new CalendarSyncService(
      db,
      async () => {},
      () => ({ ...DEFAULT_BEAM_SETTINGS, originAddress: '' }),
      () => ({ clientId: 'cid' }),
    );

    await svc.syncAll();

    const rows = db
      .prepare('SELECT id, calendar_id, title, color_hex FROM calendar_events')
      .all() as Array<{ id: string; calendar_id: string; title: string; color_hex: string | null }>;

    expect(rows).toEqual([
      {
        id: 'acc-1:primary:evt-1',
        calendar_id: 'primary',
        title: 'Primary Event',
        color_hex: '#286EF9',
      },
    ]);

    db.close();
  });

  it('only routes upcoming non-all-day non-video events within 48h and caches travel_minutes', async () => {
    const db = makeTempDb();
    seedAccount(db, 'acc-1', 'alex@example.com');

    const geocodedQueries: string[] = [];
    const osrmRequests: string[] = [];
    const now = Date.now();
    const isoOffset = (msOffset: number) => new Date(now + msOffset).toISOString();
    const todayDate = new Date(now + 4 * 3_600_000).toISOString().slice(0, 10);

    globalThis.fetch = (async (input: string | URL | Request) => {
      const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (urlStr.includes('calendarList')) {
        return new Response(
          JSON.stringify({
            items: [{ id: 'primary', selected: true, backgroundColor: '#286EF9' }],
          }),
          { status: 200 },
        );
      }

      if (urlStr.includes('/calendars/primary/events')) {
        return new Response(
          JSON.stringify({
            items: [
              {
                id: 'past-evt',
                summary: 'Past Meeting',
                location: 'Past Place',
                start: { dateTime: isoOffset(-2 * 3_600_000) },
                end: { dateTime: isoOffset(-1 * 3_600_000) },
              },
              {
                id: 'far-evt',
                summary: 'Next Week Coffee',
                location: 'Far Future Place',
                start: { dateTime: isoOffset(60 * 3_600_000) },
                end: { dateTime: isoOffset(61 * 3_600_000) },
              },
              {
                id: 'all-day-evt',
                summary: 'Conference Day',
                location: 'All Day Place',
                start: { date: todayDate },
                end: { date: todayDate },
              },
              {
                id: 'video-evt',
                summary: 'Zoom Sync',
                location: 'Room 101',
                hangoutLink: 'https://meet.google.com/abc-defg-hij',
                start: { dateTime: isoOffset(3 * 3_600_000) },
                end: { dateTime: isoOffset(4 * 3_600_000) },
              },
              {
                id: 'in-window-evt',
                summary: 'Dentist',
                location: '200 Beacon St, Boston, MA',
                start: { dateTime: isoOffset(2 * 3_600_000) },
                end: { dateTime: isoOffset(3 * 3_600_000) },
              },
            ],
          }),
          { status: 200 },
        );
      }

      if (urlStr.startsWith('https://nominatim.openstreetmap.org/search')) {
        const parsed = new URL(urlStr);
        const q = parsed.searchParams.get('q') ?? '';
        geocodedQueries.push(q);
        if (q.includes('100 Main St')) {
          return new Response(JSON.stringify([{ lat: '42.3601', lon: '-71.0589' }]), { status: 200 });
        }
        if (q.includes('200 Beacon St')) {
          return new Response(JSON.stringify([{ lat: '42.3555', lon: '-71.0700' }]), { status: 200 });
        }
        return new Response(JSON.stringify([]), { status: 200 });
      }

      if (urlStr.startsWith('https://router.project-osrm.org/route/v1/driving/')) {
        osrmRequests.push(urlStr);
        return new Response(JSON.stringify({ routes: [{ duration: 900 }] }), { status: 200 });
      }

      return new Response('Not found', { status: 404 });
    }) as typeof fetch;

    const svc = new CalendarSyncService(
      db,
      async () => {},
      () => ({ ...DEFAULT_BEAM_SETTINGS, originAddress: '100 Main St, Boston, MA' }),
      () => ({ clientId: 'cid' }),
    );

    await svc.syncAll();

    expect(geocodedQueries).toEqual(['100 Main St, Boston, MA', '200 Beacon St, Boston, MA']);
    expect(osrmRequests).toHaveLength(1);

    const rows = db
      .prepare('SELECT id, travel_minutes FROM calendar_events')
      .all() as Array<{ id: string; travel_minutes: number | null }>;
    const byId = Object.fromEntries(rows.map((r) => [r.id, r.travel_minutes]));

    expect(byId['acc-1:primary:past-evt']).toBeNull();
    expect(byId['acc-1:primary:far-evt']).toBeNull();
    expect(byId['acc-1:primary:all-day-evt']).toBeNull();
    expect(byId['acc-1:primary:video-evt']).toBeNull();
    expect(byId['acc-1:primary:in-window-evt']).toBe(15);
    expect(svc.getState().travelMinutesByEventId['acc-1:primary:in-window-evt']).toBe(15);

    db.close();
  });

  it('preserves cached events for a failed calendar when another calendar succeeds', async () => {
    const db = makeTempDb();
    seedAccount(db, 'acc-1', 'alex@example.com');
    const now = Date.now();
    const start = new Date(now + 72 * 3_600_000).toISOString();
    const end = new Date(now + 73 * 3_600_000).toISOString();

    db.prepare(
      'INSERT INTO calendar_events (id, account_id, calendar_id, title, start_iso, end_iso, all_day) VALUES (?, ?, ?, ?, ?, ?, 0)',
    ).run('acc-1:team@group:cached-evt', 'acc-1', 'team@group', 'Cached Team Event', start, end);

    globalThis.fetch = (async (input: string | URL | Request) => {
      const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (urlStr.includes('calendarList')) {
        return new Response(
          JSON.stringify({
            items: [
              { id: 'primary', selected: true, backgroundColor: '#286EF9' },
              { id: 'team@group', selected: true, backgroundColor: '#00AA66' },
            ],
          }),
          { status: 200 },
        );
      }
      if (urlStr.includes('/calendars/primary/events')) {
        return new Response(
          JSON.stringify({
            items: [{ id: 'fresh-evt', summary: 'Fresh Primary', start: { dateTime: start }, end: { dateTime: end } }],
          }),
          { status: 200 },
        );
      }
      if (urlStr.includes('/calendars/team%40group/events')) {
        return new Response('Upstream error', { status: 500 });
      }
      return new Response('Not found', { status: 404 });
    }) as typeof fetch;

    const svc = new CalendarSyncService(
      db,
      async () => {},
      () => ({ ...DEFAULT_BEAM_SETTINGS, originAddress: '' }),
      () => ({ clientId: 'cid' }),
    );

    await svc.syncAll();

    const rows = db.prepare('SELECT id, title FROM calendar_events ORDER BY id').all() as Array<{
      id: string;
      title: string;
    }>;
    expect(rows).toEqual([
      { id: 'acc-1:primary:fresh-evt', title: 'Fresh Primary' },
      { id: 'acc-1:team@group:cached-evt', title: 'Cached Team Event' },
    ]);

    db.close();
  });
});

describe('RoutingOsrmService rate limiting & 429 handling', () => {
  it('spaces uncached Nominatim requests sequentially and does not cache HTTP 429 errors', async () => {
    const nominatimTimestamps: number[] = [];
    let failFirstDestWith429 = true;

    globalThis.fetch = (async (input: string | URL | Request) => {
      const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      if (urlStr.startsWith('https://nominatim.openstreetmap.org/search')) {
        nominatimTimestamps.push(Date.now());
        const q = new URL(urlStr).searchParams.get('q') ?? '';
        if (q === 'Dest One' && failFirstDestWith429) {
          failFirstDestWith429 = false;
          return new Response('Too Many Requests', { status: 429 });
        }
        return new Response(JSON.stringify([{ lat: '42.36', lon: '-71.06' }]), { status: 200 });
      }

      if (urlStr.startsWith('https://router.project-osrm.org/route/v1/driving/')) {
        return new Response(JSON.stringify({ routes: [{ duration: 600 }] }), { status: 200 });
      }

      return new Response('Not found', { status: 404 });
    }) as typeof fetch;

    const routing = new RoutingOsrmService(350, 0);

    // First attempt hits 429 on Dest One -> returns null, should NOT cache the 429
    const firstResult = await routing.estimateDrivingMinutes('Origin A', 'Dest One');
    expect(firstResult).toBeNull();

    // Origin A was cached from first attempt, Dest One was NOT cached due to 429 -> retries and succeeds
    const retryResult = await routing.estimateDrivingMinutes('Origin A', 'Dest One');
    expect(retryResult).toBe(10);

    // At least 3 uncached Nominatim requests happened: Origin A, Dest One (429), Dest One (200)
    expect(nominatimTimestamps.length).toBe(3);
    for (let i = 1; i < nominatimTimestamps.length; i += 1) {
      expect(nominatimTimestamps[i] - nominatimTimestamps[i - 1]).toBeGreaterThanOrEqual(330);
    }
  });
});
