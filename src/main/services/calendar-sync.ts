import { computeLeaveTime, extractJoinLink } from '../../core/calendar-logic.ts';
import type {
  BeamSettings,
  CalendarAccountInfo,
  CalendarEvent,
  CalendarStateSnapshot,
  QueuedAlert,
} from '../../core/types.ts';
import type { BeamDatabase } from '../db/client.ts';
import { decryptSecret, encryptSecret } from '../security/secrets.ts';
import {
  exchangeTokenForm,
  runLoopbackPkceFlow,
  toOAuthErrorMessage,
  type StoredOAuthTokens,
} from './oauth-pkce.ts';
import { RoutingOsrmService } from './routing-osrm.ts';

interface AccountRow {
  id: string;
  email: string;
  display_name: string;
  encrypted_tokens_b64: string;
  enabled: number;
  account_tag: string;
  last_synced_at: number | null;
}

interface EventRow {
  id: string;
  account_id: string;
  calendar_id: string;
  title: string;
  start_iso: string;
  end_iso: string;
  all_day: number;
  location: string | null;
  join_url: string | null;
  join_provider: string | null;
  color_hex: string | null;
  etag: string | null;
  travel_minutes: number | null;
  route_origin: string | null;
}

export class CalendarSyncService {
  private readonly listAccountsStmt;
  private readonly getAccountStmt;
  private readonly upsertAccountStmt;
  private readonly deleteAccountStmt;
  private readonly updateTagStmt;
  private readonly listEventsStmt;
  private readonly deleteAccountEventsStmt;
  private readonly insertEventStmt;

  private readonly routing = new RoutingOsrmService();
  private syncTimer: ReturnType<typeof setInterval> | null = null;
  private syncing = false;
  private lastError: string | undefined;

  constructor(
    private readonly db: BeamDatabase,
    private readonly openExternal: (url: string) => Promise<void>,
    private readonly getSettings: () => BeamSettings,
    private readonly getClientCreds: () => { clientId: string; clientSecret?: string },
    private readonly onChanged: (snapshot: CalendarStateSnapshot) => void = () => {},
    private readonly onAlertsGenerated: (
      alerts: Array<Omit<QueuedAlert, 'priority' | 'status'>>,
    ) => void = () => {},
  ) {
    this.listAccountsStmt = this.db.prepare(
      'SELECT id, email, display_name, encrypted_tokens_b64, enabled, account_tag, last_synced_at FROM calendar_accounts ORDER BY email ASC',
    );
    this.getAccountStmt = this.db.prepare(
      'SELECT id, email, display_name, encrypted_tokens_b64, enabled, account_tag, last_synced_at FROM calendar_accounts WHERE id = ?',
    );
    this.upsertAccountStmt = this.db.prepare(
      'INSERT INTO calendar_accounts (id, email, display_name, encrypted_tokens_b64, enabled, account_tag, last_synced_at) VALUES (?, ?, ?, ?, 1, ?, ?) ON CONFLICT(id) DO UPDATE SET email = excluded.email, display_name = excluded.display_name, encrypted_tokens_b64 = excluded.encrypted_tokens_b64, enabled = 1, account_tag = excluded.account_tag, last_synced_at = excluded.last_synced_at',
    );
    this.deleteAccountStmt = this.db.prepare('DELETE FROM calendar_accounts WHERE id = ?');
    this.updateTagStmt = this.db.prepare('UPDATE calendar_accounts SET account_tag = ? WHERE id = ?');
    this.listEventsStmt = this.db.prepare(
      'SELECT id, account_id, calendar_id, title, start_iso, end_iso, all_day, location, join_url, join_provider, color_hex, etag, travel_minutes, route_origin FROM calendar_events ORDER BY start_iso ASC',
    );
    this.deleteAccountEventsStmt = this.db.prepare('DELETE FROM calendar_events WHERE account_id = ?');
    this.insertEventStmt = this.db.prepare(
      'INSERT INTO calendar_events (id, account_id, calendar_id, title, start_iso, end_iso, all_day, location, join_url, join_provider, color_hex, etag, travel_minutes, route_origin, route_destination) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    );
  }

  start(): void {
    this.rebuildAlertsFromCache();
    if (!this.syncTimer) {
      this.syncTimer = setInterval(() => {
        void this.syncAll();
      }, 5 * 60_000);
      this.syncTimer.unref();
    }
    void this.syncAll();
  }

  stop(): void {
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
      this.syncTimer = null;
    }
  }

  getState(): CalendarStateSnapshot {
    const accountRows = this.listAccountsStmt.all() as AccountRow[];
    const accountMap = new Map(accountRows.map((a) => [a.id, a]));
    const eventRows = this.listEventsStmt.all() as EventRow[];

    const accounts: CalendarAccountInfo[] = accountRows.map((r) => ({
      id: r.id,
      email: r.email,
      displayName: r.display_name,
      tag: r.account_tag === 'personal' ? 'personal' : 'work',
      enabled: r.enabled === 1,
      lastSyncedAtMs: r.last_synced_at ?? undefined,
    }));

    const travelMinutesByEventId: Record<string, number> = {};
    const events: CalendarEvent[] = eventRows.map((e) => {
      const acc = accountMap.get(e.account_id);
      if (typeof e.travel_minutes === 'number') {
        travelMinutesByEventId[e.id] = e.travel_minutes;
      }
      return {
        id: e.id,
        accountEmail: acc?.email ?? e.account_id,
        calendarName: acc?.account_tag === 'personal' ? 'personal' : 'work',
        title: e.title,
        startIso: e.start_iso,
        endIso: e.end_iso,
        allDay: e.all_day === 1,
        location: e.location ?? undefined,
        hangoutLink: e.join_url ?? undefined,
        colorHex: e.color_hex ?? '#286EF9',
      };
    });

    return {
      accounts,
      events,
      travelMinutesByEventId,
      syncing: this.syncing,
      error: this.lastError,
    };
  }

  async connectAccount(tag: 'work' | 'personal' = 'work'): Promise<{ ok: boolean; error?: string }> {
    const { clientId, clientSecret } = this.getClientCreds();
    if (!clientId.trim()) {
      return {
        ok: false,
        error: 'Add your Google Client ID in Settings first',
      };
    }

    try {
      const { code, verifier, redirectUri } = await runLoopbackPkceFlow({
        authEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
        clientId: clientId.trim(),
        scopes: [
          'https://www.googleapis.com/auth/calendar.readonly',
          'https://www.googleapis.com/auth/userinfo.email',
          'https://www.googleapis.com/auth/userinfo.profile',
        ],
        extraAuthParams: { access_type: 'offline', prompt: 'consent' },
        openExternal: this.openExternal,
      });

      const params: Record<string, string> = {
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
        client_id: clientId.trim(),
        code_verifier: verifier,
      };
      if (clientSecret?.trim()) params.client_secret = clientSecret.trim();

      const tokens = await exchangeTokenForm('https://oauth2.googleapis.com/token', params);
      const profileResp = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${tokens.accessToken}` },
      });
      if (!profileResp.ok) {
        throw new Error('Could not load your Google profile');
      }
      const profile = (await profileResp.json()) as {
        id?: string;
        email?: string;
        name?: string;
      };
      const email = profile.email ?? 'google-account';
      const id = profile.id ?? email;
      const encrypted = encryptSecret(JSON.stringify(tokens));

      this.upsertAccountStmt.run(id, email, profile.name ?? email, encrypted, tag, Date.now());
      await this.syncAll();
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        error: toOAuthErrorMessage(error, 'Could not connect Google Calendar'),
      };
    }
  }

  disconnectAccount(accountId: string): void {
    const tx = this.db.transaction(() => {
      this.deleteAccountEventsStmt.run(accountId);
      this.deleteAccountStmt.run(accountId);
    });
    tx();
    this.rebuildAlertsFromCache();
    this.onChanged(this.getState());
  }

  setAccountTag(accountId: string, tag: 'work' | 'personal'): void {
    this.updateTagStmt.run(tag, accountId);
    this.onChanged(this.getState());
  }

  async syncAll(): Promise<void> {
    const accounts = this.listAccountsStmt.all() as AccountRow[];
    if (accounts.length === 0 || this.syncing) return;

    this.syncing = true;
    this.lastError = undefined;
    this.onChanged(this.getState());

    try {
      const now = new Date();
      const timeMin = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7).toISOString();
      const timeMax = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 21).toISOString();
      const origin = this.getSettings().originAddress.trim();

      for (const acc of accounts) {
        if (acc.enabled !== 1) continue;
        const token = await this.getValidAccessToken(acc);
        if (!token) {
          this.lastError = `Sign-in expired for ${acc.email}`;
          continue;
        }

        const url = new URL('https://www.googleapis.com/calendar/v3/calendars/primary/events');
        url.searchParams.set('singleEvents', 'true');
        url.searchParams.set('orderBy', 'startTime');
        url.searchParams.set('maxResults', '100');
        url.searchParams.set('timeMin', timeMin);
        url.searchParams.set('timeMax', timeMax);

        const resp = await fetch(url.toString(), {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!resp.ok) {
          this.lastError =
            resp.status === 401
              ? `Sign-in expired for ${acc.email}`
              : 'Could not reach Google Calendar';
          continue;
        }

        const data = (await resp.json()) as {
          items?: Array<{
            id: string;
            summary?: string;
            status?: string;
            etag?: string;
            location?: string;
            description?: string;
            hangoutLink?: string;
            start?: { dateTime?: string; date?: string };
            end?: { dateTime?: string; date?: string };
            conferenceData?: { entryPoints?: Array<{ uri?: string }> };
          }>;
        };

        const items = (data.items ?? []).filter((item) => item.status !== 'cancelled');
        const rowsWithTravel = await Promise.all(
          items.map(async (item) => {
            const allDay = Boolean(item.start?.date && !item.start?.dateTime);
            const startIso = item.start?.dateTime ?? `${item.start?.date ?? ''}T00:00:00`;
            const endIso = item.end?.dateTime ?? `${item.end?.date ?? ''}T00:00:00`;
            const confUrl = item.conferenceData?.entryPoints?.find((e) => e.uri)?.uri;
            const join = extractJoinLink({
              hangoutLink: item.hangoutLink ?? confUrl,
              location: item.location,
              description: item.description,
            });
            const travelMin =
              !allDay && !join && item.location && origin
                ? await this.routing.estimateDrivingMinutes(origin, item.location)
                : null;
            return { item, startIso, endIso, allDay, join, travelMin };
          }),
        );

        const tx = this.db.transaction(() => {
          this.deleteAccountEventsStmt.run(acc.id);
          for (const entry of rowsWithTravel) {
            this.insertEventStmt.run(
              `${acc.id}:${entry.item.id}`,
              acc.id,
              'primary',
              entry.item.summary || 'Untitled event',
              entry.startIso,
              entry.endIso,
              entry.allDay ? 1 : 0,
              entry.item.location ?? null,
              entry.join?.url ?? null,
              entry.join?.provider ?? null,
              '#286EF9',
              entry.item.etag ?? null,
              entry.travelMin,
              origin || null,
              entry.item.location ?? null,
            );
          }
          this.db
            .prepare('UPDATE calendar_accounts SET last_synced_at = ? WHERE id = ?')
            .run(Date.now(), acc.id);
        });
        tx();
      }
      this.rebuildAlertsFromCache();
    } catch {
      this.lastError = 'Could not reach Google Calendar';
    } finally {
      this.syncing = false;
      this.onChanged(this.getState());
    }
  }

  private rebuildAlertsFromCache(): void {
    const state = this.getState();
    if (state.accounts.length === 0) {
      this.onAlertsGenerated([]);
      return;
    }

    const bufferMin = this.getSettings().defaultLeadBufferMin;
    const now = Date.now();
    const horizon = now + 24 * 60 * 60_000;
    const generated: Array<Omit<QueuedAlert, 'priority' | 'status'>> = [];

    for (const evt of state.events) {
      if (evt.allDay) continue;
      const startMs = new Date(evt.startIso).getTime();
      const endMs = new Date(evt.endIso).getTime();
      if (!Number.isFinite(startMs) || endMs < now || startMs > horizon) continue;

      const join = extractJoinLink(evt);
      const travelMin = state.travelMinutesByEventId[evt.id] ?? null;

      if (join) {
        generated.push({
          id: `cal-meet-${evt.id}`,
          kind: 'meeting_now',
          title: evt.title,
          subtitle: join.provider,
          joinUrl: join.url,
          triggerAtMs: startMs - 60_000,
        });
      } else if (travelMin !== null) {
        const leave = computeLeaveTime(evt.startIso, travelMin, bufferMin);
        generated.push({
          id: `cal-leave-${evt.id}`,
          kind: 'time_to_leave',
          title: `Leave for ${evt.title}`,
          subtitle: `${travelMin}m drive · +${bufferMin}m early`,
          triggerAtMs: new Date(leave.leaveAtIso).getTime(),
        });
      } else {
        generated.push({
          id: `cal-up-${evt.id}`,
          kind: 'upcoming_reminder',
          title: evt.title,
          subtitle: evt.location || 'Starting in 10m',
          triggerAtMs: startMs - 10 * 60_000,
        });
      }
    }

    this.onAlertsGenerated(generated);
  }

  private async getValidAccessToken(row: AccountRow): Promise<string | null> {
    let tokens: StoredOAuthTokens;
    try {
      tokens = JSON.parse(decryptSecret(row.encrypted_tokens_b64)) as StoredOAuthTokens;
    } catch {
      return null;
    }
    if (Date.now() < tokens.expiresAtMs) return tokens.accessToken;
    if (!tokens.refreshToken) return null;

    const { clientId, clientSecret } = this.getClientCreds();
    if (!clientId.trim()) return null;

    try {
      const params: Record<string, string> = {
        grant_type: 'refresh_token',
        refresh_token: tokens.refreshToken,
        client_id: clientId.trim(),
      };
      if (clientSecret?.trim()) params.client_secret = clientSecret.trim();

      const refreshed = await exchangeTokenForm('https://oauth2.googleapis.com/token', params);
      const merged: StoredOAuthTokens = {
        accessToken: refreshed.accessToken,
        refreshToken: refreshed.refreshToken ?? tokens.refreshToken,
        expiresAtMs: refreshed.expiresAtMs,
      };
      this.db
        .prepare('UPDATE calendar_accounts SET encrypted_tokens_b64 = ? WHERE id = ?')
        .run(encryptSecret(JSON.stringify(merged)), row.id);
      return merged.accessToken;
    } catch {
      return null;
    }
  }
}
