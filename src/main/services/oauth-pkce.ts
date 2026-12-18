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

export interface LoopbackAuthCodeResult {
  code: string;
  redirectUri: string;
}

const SUCCESS_HTML = `<!doctype html>
<html><head><meta charset="utf-8"><title>Beam Sign-In</title>
<style>body{font-family:system-ui,-apple-system,sans-serif;background:#f2f2f7;color:#1d1d1f;display:grid;place-items:center;height:100vh;margin:0}
.card{background:#fff;border:1px solid #d2d2d7;border-radius:12px;padding:24px 28px;text-align:center;max-width:340px}
h1{font-size:17px;margin:0 0 6px}p{font-size:13px;color:#6e6e73;margin:0}</style></head>
<body><div class="card"><h1>Signed in to Beam</h1><p>You can close this tab and return to Beam.</p></div></body></html>`;

const ERROR_HTML = `<!doctype html>
<html><head><meta charset="utf-8"><title>Beam Sign-In</title>
<style>body{font-family:system-ui,-apple-system,sans-serif;background:#f2f2f7;color:#1d1d1f;display:grid;place-items:center;height:100vh;margin:0}
.card{background:#fff;border:1px solid #d2d2d7;border-radius:12px;padding:24px 28px;text-align:center;max-width:340px}
h1{font-size:17px;margin:0 0 6px}p{font-size:13px;color:#6e6e73;margin:0}</style></head>
<body><div class="card"><h1>Sign-in didn't finish</h1><p>You can close this tab and try again in Beam.</p></div></body></html>`;

export async function runLoopbackPkceFlow(options: {
  authEndpoint: string;
  clientId: string;
  scopes: string[];
  extraAuthParams?: Record<string, string>;
  openExternal: (url: string) => Promise<void>;
  timeoutMs?: number;
}): Promise<{ code: string; verifier: string; redirectUri: string }> {
  const { verifier, challenge, state } = createPkcePair();
  const timeoutMs = options.timeoutMs ?? 120_000;

  return new Promise((resolve, reject) => {
    let settled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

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
        reject(new Error("Sign-in didn't finish"));
        return;
      }
      if (!code || returnedState !== state) {
        reject(new Error("Sign-in didn't finish"));
        return;
      }
      resolve({
        code,
        verifier,
        redirectUri: `http://127.0.0.1:${port}/callback`,
      });
    });

    server.on('error', (err) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      reject(err);
    });

    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      const port = typeof address === 'object' && address ? address.port : 0;
      const redirectUri = `http://127.0.0.1:${port}/callback`;

      const url = new URL(options.authEndpoint);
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
        reject(new Error('Sign-in timed out'));
      }, timeoutMs);
      timer.unref();

      void options.openExternal(url.toString()).catch(() => {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        server.close();
        reject(new Error('Could not open browser for sign-in'));
      });
    });
  });
}

export interface StoredOAuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresAtMs: number;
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
