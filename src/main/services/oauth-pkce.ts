import { createHash, randomBytes } from 'node:crypto';
import http from 'node:http';

function toBase64Url(buf: Buffer): string {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function createPkcePair(): { verifier: string; challenge: string; state: string } {
  const verifier = toBase64Url(randomBytes(32));
  const challenge = toBase64Url(createHash('sha256').update(verifier).digest());
  const state = toBase64Url(randomBytes(16));
  return { verifier, challenge, state };
}

const SUCCESS_HTML = `<!doctype html>
<html><head><meta charset="utf-8"><title>Beam Sign-In</title>
<style>body{font-family:system-ui,-apple-system,sans-serif;background:#f5f5f7;color:#1d1d1f;display:grid;place-items:center;height:100vh;margin:0}
.card{background:#fff;border:1px solid #d2d2d7;border-radius:12px;padding:24px 28px;text-align:center;max-width:340px}
h1{font-size:17px;margin:0 0 6px}p{font-size:13px;color:#6e6e73;margin:0}</style></head>
<body><div class="card"><h1>Signed in to Beam</h1><p>You can close this tab and return to Beam.</p></div></body></html>`;

const ERROR_HTML = `<!doctype html>
<html><head><meta charset="utf-8"><title>Beam Sign-In</title>
<style>body{font-family:system-ui,-apple-system,sans-serif;background:#f5f5f7;color:#1d1d1f;display:grid;place-items:center;height:100vh;margin:0}
.card{background:#fff;border:1px solid #d2d2d7;border-radius:12px;padding:24px 28px;text-align:center;max-width:340px}
h1{font-size:17px;margin:0 0 6px}p{font-size:13px;color:#6e6e73;margin:0}</style></head>
<body><div class="card"><h1>Sign-in didn't finish</h1><p>You can close this tab and try again in Beam.</p></div></body></html>`;

async function listenOnPreferredPort(
  server: http.Server,
  preferredPorts: number[],
): Promise<number> {
  const ports = preferredPorts.length > 0 ? preferredPorts : [0];
  let lastBusyPort: number | null = null;

  for (let i = 0; i < ports.length; i += 1) {
    const targetPort = ports[i]!;
    const hasMore = i < ports.length - 1;
    try {
      await new Promise<void>((resolve, reject) => {
        const onError = (err: NodeJS.ErrnoException) => {
          server.removeListener('listening', onListening);
          reject(err);
        };
        const onListening = () => {
          server.removeListener('error', onError);
          resolve();
        };
        server.once('error', onError);
        server.once('listening', onListening);
        server.listen(targetPort, '127.0.0.1');
      });
      const address = server.address();
      return typeof address === 'object' && address ? address.port : targetPort;
    } catch (err) {
      const code = (err as NodeJS.ErrnoException | undefined)?.code;
      const isBusyPort = targetPort !== 0 && (code === 'EADDRINUSE' || code === 'EACCES');
      if (isBusyPort) {
        lastBusyPort = targetPort;
        if (hasMore) continue;
        throw new Error(
          `Sign-in callback port ${lastBusyPort} is busy; close the other sign-in window and try again`,
        );
      }
      throw err;
    }
  }

  throw new Error(
    `Sign-in callback port ${lastBusyPort ?? 0} is busy; close the other sign-in window and try again`,
  );
}

export async function runLoopbackPkceFlow(options: {
  authEndpoint: string;
  clientId: string;
  scopes: string[];
  extraAuthParams?: Record<string, string>;
  openExternal: (url: string) => Promise<void>;
  timeoutMs?: number;
  preferredPorts?: number[];
}): Promise<{ code: string; verifier: string; redirectUri: string }> {
  const authUrl = new URL(options.authEndpoint);
  const { verifier, challenge, state } = createPkcePair();
  const timeoutMs = options.timeoutMs ?? 120_000;
  const preferredPorts = options.preferredPorts ?? [0];

  let settled = false;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let resolveFlow!: (value: { code: string; verifier: string; redirectUri: string }) => void;
  let rejectFlow!: (reason: unknown) => void;
  const flowPromise = new Promise<{ code: string; verifier: string; redirectUri: string }>(
    (resolve, reject) => {
      resolveFlow = resolve;
      rejectFlow = reject;
    },
  );

  const server = http.createServer((req, res) => {
    if (!req.url) {
      res.writeHead(400);
      res.end();
      return;
    }

    const address = server.address();
    const port = typeof address === 'object' && address ? address.port : 0;
    let reqUrl: URL;
    try {
      reqUrl = new URL(req.url, `http://127.0.0.1:${port}`);
    } catch {
      res.writeHead(400);
      res.end('Bad request');
      return;
    }
    if (reqUrl.pathname !== '/callback') {
      res.writeHead(404);
      res.end('Not found');
      return;
    }

    const returnedState = reqUrl.searchParams.get('state');
    const error = reqUrl.searchParams.get('error');
    const code = reqUrl.searchParams.get('code');
    const valid = !error && Boolean(code) && returnedState === state;

    res.writeHead(valid ? 200 : 400, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(valid ? SUCCESS_HTML : ERROR_HTML);

    if (settled) return;
    settled = true;
    if (timer) clearTimeout(timer);
    server.close();

    if (error) {
      rejectFlow(new Error("Sign-in didn't finish"));
      return;
    }
    if (!code || returnedState !== state) {
      rejectFlow(new Error("Sign-in didn't finish"));
      return;
    }
    resolveFlow({
      code,
      verifier,
      redirectUri: `http://127.0.0.1:${port}/callback`,
    });
  });

  let port: number;
  try {
    port = await listenOnPreferredPort(server, preferredPorts);
  } catch (err) {
    server.close();
    throw err;
  }

  server.on('error', (err) => {
    if (settled) return;
    settled = true;
    if (timer) clearTimeout(timer);
    server.close();
    rejectFlow(err);
  });

  const redirectUri = `http://127.0.0.1:${port}/callback`;

  const url = new URL(authUrl.toString());
  url.searchParams.set('client_id', options.clientId);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('scope', options.scopes.join(' '));
  url.searchParams.set('code_challenge', challenge);
  url.searchParams.set('code_challenge_method', 'S256');
  url.searchParams.set('state', state);
  if (options.extraAuthParams) {
    for (const [k, v] of Object.entries(options.extraAuthParams)) {
      url.searchParams.set(k, v);
    }
  }

  timer = setTimeout(() => {
    if (settled) return;
    settled = true;
    server.close();
    rejectFlow(new Error('Sign-in timed out'));
  }, timeoutMs);
  timer.unref();

  void Promise.resolve()
    .then(() => options.openExternal(url.toString()))
    .catch(() => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      server.close();
      rejectFlow(new Error('Could not open browser for sign-in'));
    });

  return flowPromise;
}

export interface StoredOAuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresAtMs: number;
}

export class OAuthGrantRejectedError extends Error {
  constructor() {
    super("Sign-in didn't finish");
    this.name = 'OAuthGrantRejectedError';
  }
}

/** Converts an OAuth/network error into a brief user-facing message. */
export function toOAuthErrorMessage(error: unknown, fallback: string): string {
  const msg = error instanceof Error ? error.message.trim() : '';
  return msg && !/fetch|enotfound|econn/i.test(msg) ? msg : fallback;
}

export async function exchangeTokenForm(
  tokenEndpoint: string,
  params: Record<string, string>,
): Promise<StoredOAuthTokens> {
  const body = new URLSearchParams(params);
  const resp = await fetch(tokenEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  if (!resp.ok) {
    const body: unknown = await resp.json().catch(() => null);
    if (resp.status === 400 && typeof body === 'object' && body !== null && 'error' in body && body.error === 'invalid_grant') {
      throw new OAuthGrantRejectedError();
    }
    throw new Error("Sign-in didn't finish");
  }
  const data = (await resp.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
  };
  if (!data.access_token) {
    throw new Error("Sign-in didn't finish");
  }
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAtMs: Date.now() + Math.max(60, (data.expires_in ?? 3600) - 60) * 1000,
  };
}
