import { createHash } from 'node:crypto';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it } from 'vitest';
import { runLoopbackPkceFlow } from '../services/oauth-pkce.ts';

const activeServers: http.Server[] = [];

async function listenEphemeral(): Promise<{ server: http.Server; port: number }> {
  const server = http.createServer();
  activeServers.push(server);
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve());
  });
  const addr = server.address() as AddressInfo;
  return { server, port: addr.port };
}

async function reserveFreePort(): Promise<number> {
  const { server, port } = await listenEphemeral();
  await new Promise<void>((resolve) => server.close(() => resolve()));
  return port;
}

afterEach(async () => {
  while (activeServers.length > 0) {
    const srv = activeServers.pop();
    if (srv?.listening) {
      await new Promise<void>((resolve) => srv.close(() => resolve()));
    }
  }
});

describe('runLoopbackPkceFlow', () => {
  it('binds the exact preferred port and completes PKCE S256 loopback callback', async () => {
    const port = await reserveFreePort();
    const expectedRedirectUri = `http://127.0.0.1:${port}/callback`;
    let capturedAuthUrl = '';

    const result = await runLoopbackPkceFlow({
      authEndpoint: 'https://accounts.spotify.com/authorize',
      clientId: 'test-client-id',
      scopes: ['user-read-playback-state'],
      preferredPorts: [port],
      timeoutMs: 5_000,
      openExternal: async (url) => {
        capturedAuthUrl = url;
        const parsed = new URL(url);
        const state = parsed.searchParams.get('state')!;
        const callbackUrl = new URL(parsed.searchParams.get('redirect_uri')!);
        callbackUrl.searchParams.set('code', 'auth-code-123');
        callbackUrl.searchParams.set('state', state);
        const resp = await fetch(callbackUrl);
        expect(resp.status).toBe(200);
      },
    });

    const parsedAuth = new URL(capturedAuthUrl);
    expect(parsedAuth.searchParams.get('redirect_uri')).toBe(expectedRedirectUri);
    expect(parsedAuth.searchParams.get('code_challenge_method')).toBe('S256');
    const expectedChallenge = createHash('sha256')
      .update(result.verifier)
      .digest('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
    expect(parsedAuth.searchParams.get('code_challenge')).toBe(expectedChallenge);
    expect(result.code).toBe('auth-code-123');
    expect(result.redirectUri).toBe(expectedRedirectUri);
  });

  it('falls back to the next preferred port when the first port is busy', async () => {
    const { port: busyPort } = await listenEphemeral();
    const fallbackPort = await reserveFreePort();
    const expectedRedirectUri = `http://127.0.0.1:${fallbackPort}/callback`;

    const result = await runLoopbackPkceFlow({
      authEndpoint: 'https://accounts.spotify.com/authorize',
      clientId: 'test-client-id',
      scopes: ['user-read-playback-state'],
      preferredPorts: [busyPort, fallbackPort],
      timeoutMs: 5_000,
      openExternal: async (url) => {
        const parsed = new URL(url);
        expect(parsed.searchParams.get('redirect_uri')).toBe(expectedRedirectUri);
        const callbackUrl = new URL(expectedRedirectUri);
        callbackUrl.searchParams.set('code', 'fallback-code');
        callbackUrl.searchParams.set('state', parsed.searchParams.get('state')!);
        const resp = await fetch(callbackUrl);
        expect(resp.status).toBe(200);
      },
    });

    expect(result.code).toBe('fallback-code');
    expect(result.redirectUri).toBe(expectedRedirectUri);
  });

  it('defaults to an ephemeral loopback port when preferredPorts is omitted', async () => {
    const result = await runLoopbackPkceFlow({
      authEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
      clientId: 'google-client-id',
      scopes: ['https://www.googleapis.com/auth/calendar.readonly'],
      timeoutMs: 5_000,
      openExternal: async (url) => {
        const parsed = new URL(url);
        const callbackUrl = new URL(parsed.searchParams.get('redirect_uri')!);
        expect(callbackUrl.hostname).toBe('127.0.0.1');
        expect(Number(callbackUrl.port)).toBeGreaterThan(0);
        callbackUrl.searchParams.set('code', 'ephemeral-code');
        callbackUrl.searchParams.set('state', parsed.searchParams.get('state')!);
        const resp = await fetch(callbackUrl);
        expect(resp.status).toBe(200);
      },
    });

    expect(result.code).toBe('ephemeral-code');
    expect(result.redirectUri).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/callback$/);
  });

  it('rejects with a clear busy-port error when all preferred ports are busy', async () => {
    const { port: busyPort } = await listenEphemeral();

    await expect(
      runLoopbackPkceFlow({
        authEndpoint: 'https://accounts.spotify.com/authorize',
        clientId: 'test-client-id',
        scopes: ['user-read-playback-state'],
        preferredPorts: [busyPort],
        timeoutMs: 5_000,
        openExternal: async () => {},
      }),
    ).rejects.toThrow(`Sign-in callback port ${busyPort} is busy; close the other sign-in window and try again`);
  });

  it('rejects when callback state does not match (CSRF protection)', async () => {
    const port = await reserveFreePort();

    await expect(
      runLoopbackPkceFlow({
        authEndpoint: 'https://accounts.spotify.com/authorize',
        clientId: 'test-client-id',
        scopes: ['user-read-playback-state'],
        preferredPorts: [port],
        timeoutMs: 5_000,
        openExternal: async (url) => {
          const parsed = new URL(url);
          const callbackUrl = new URL(parsed.searchParams.get('redirect_uri')!);
          callbackUrl.searchParams.set('code', 'auth-code-123');
          callbackUrl.searchParams.set('state', 'tampered-state');
          const resp = await fetch(callbackUrl);
          expect(resp.status).toBe(400);
        },
      }),
    ).rejects.toThrow("Sign-in didn't finish");
  });
});
