import { spawn, type ChildProcessWithoutNullStreams } from 'node:child_process';
import { existsSync } from 'node:fs';
import { LineDecoder, parseBridgeLine, type BridgeEvent, type BridgeReply } from './bridge-protocol.ts';
import { helperPath } from './paths.ts';

interface PendingRequest {
  resolve: (reply: BridgeReply) => void;
  reject: (error: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

const REQUEST_TIMEOUT_MS = 4000;
const RESTART_DELAY_MS = 1500;
const RESTART_WINDOW_MS = 60_000;
const MAX_RESTARTS = 5;

export class Bridge {
  private child: ChildProcessWithoutNullStreams | null = null;
  private readonly decoder = new LineDecoder();
  private readonly pending = new Map<number, PendingRequest>();
  private nextId = 1;
  private stopping = false;
  private restartTimer: ReturnType<typeof setTimeout> | null = null;
  private restartTimes: number[] = [];

  constructor(
    private readonly onEvent: (event: BridgeEvent) => void,
    private readonly onStatus: (ok: boolean) => void,
    private readonly onRestart: () => void = () => {},
  ) {}

  start(): void {
    if (this.child || this.stopping) return;

    const exe = helperPath();
    if (!existsSync(exe)) {
      console.error(`[bridge] missing helper: ${exe}`);
      this.onStatus(false);
      return;
    }

    this.decoder.reset();
    const proc = spawn(exe, [], {
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    });
    this.child = proc;

    proc.stdout.setEncoding('utf8');
    proc.stdout.on('data', (chunk: string) => {
      for (const line of this.decoder.push(chunk)) {
        const parsed = parseBridgeLine(line);
        if (parsed.kind === 'invalid') {
          console.error(`[bridge] dropped ${parsed.reason} line`);
          continue;
        }
        if (parsed.kind === 'event') {
          this.onEvent({ evt: parsed.evt, payload: parsed.payload });
          continue;
        }
        const pending = this.pending.get(parsed.id);
        if (!pending) continue;
        this.pending.delete(parsed.id);
        clearTimeout(pending.timer);
        pending.resolve(parsed.payload);
      }
    });

    proc.stderr.setEncoding('utf8');
    proc.stderr.on('data', (chunk: string) => {
      const text = chunk.trim();
      if (text) console.error(`[bridge:err] ${text}`);
    });

    proc.on('error', (error) => {
      console.error(`[bridge] process error: ${error.message}`);
      this.onStatus(false);
    });

    proc.on('exit', (code, signal) => {
      if (this.child === proc) {
        this.child = null;
      }
      this.rejectAll(new Error(`BeamBridge exited (code=${code ?? 'null'}, signal=${signal ?? 'none'})`));
      if (!this.stopping) {
        this.onStatus(false);
        this.scheduleRestart();
      }
    });
  }

  async ping(): Promise<{ ok: boolean; version?: string; error?: string }> {
    try {
      const reply = await this.request('ping');
      const ok = Boolean(reply.pong);
      const version = typeof reply.version === 'string' ? reply.version : undefined;
      if (ok) {
        console.log(`[bridge] pong ${version ?? 'unknown'}`);
        this.onStatus(true);
      }
      return { ok, version };
    } catch (error) {
      this.onStatus(false);
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  }

  async checkFullscreen(): Promise<boolean> {
    try {
      const reply = await this.request('fullscreen.check');
      return Boolean(reply.active);
    } catch {
      return false;
    }
  }

  async getDisplayGeometry(x?: number, y?: number): Promise<BridgeReply> {
    return this.request('display.geometry', x !== undefined && y !== undefined ? { x, y } : {});
  }

  async copyFiles(paths: string[]): Promise<{ ok: boolean; error?: string }> {
    try {
      const reply = await this.request('files.copy', { paths });
      return {
        ok: Boolean(reply.ok),
        error: typeof reply.error === 'string' ? reply.error : undefined,
      };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  }

  async pasteFiles(): Promise<{ ok: boolean; paths: string[]; error?: string }> {
    try {
      const reply = await this.request('files.paste');
      const paths = Array.isArray(reply.paths)
        ? reply.paths.filter((item): item is string => typeof item === 'string')
        : [];
      return {
        ok: Boolean(reply.ok),
        paths,
        error: typeof reply.error === 'string' ? reply.error : undefined,
      };
    } catch (error) {
      return { ok: false, paths: [], error: error instanceof Error ? error.message : String(error) };
    }
  }

  async copyClipboard(payload: {
    kind: string;
    textContent?: string;
    filePaths?: string[];
    imagePath?: string;
  }): Promise<{ ok: boolean; error?: string }> {
    try {
      const reply = await this.request('clipboard.copy', payload);
      return {
        ok: Boolean(reply.ok),
        error: typeof reply.error === 'string' ? reply.error : undefined,
      };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  }

  async pasteClipboard(payload: {
    kind: string;
    textContent?: string;
    filePaths?: string[];
    imagePath?: string;
  }): Promise<{ ok: boolean; error?: string }> {
    try {
      const reply = await this.request('clipboard.paste', payload);
      return {
        ok: Boolean(reply.ok),
        error: typeof reply.error === 'string' ? reply.error : undefined,
      };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  }

  async getDownloadsPath(): Promise<string | null> {
    try {
      const reply = await this.request('downloads.path');
      return reply.ok && typeof reply.path === 'string' && reply.path.trim().length > 0
        ? reply.path
        : null;
    } catch {
      return null;
    }
  }

  async readZones(paths: string[]): Promise<Record<string, string | null>> {
    if (paths.length === 0) return {};
    try {
      const reply = await this.request('zone.read', { paths });
      const zones = reply.zones;
      if (!zones || typeof zones !== 'object' || Array.isArray(zones)) return {};
      const out: Record<string, string | null> = {};
      for (const [key, val] of Object.entries(zones as Record<string, unknown>)) {
        out[key] = typeof val === 'string' ? val : null;
      }
      return out;
    } catch {
      return {};
    }
  }

  async musicCommand(
    cmd: 'music.toggle' | 'music.pause' | 'music.next' | 'music.prev' | 'music.cycle' | 'music.snapshot',
  ): Promise<{ ok: boolean; error?: string }> {
    try {
      const reply = await this.request(cmd);
      return {
        ok: Boolean(reply.ok),
        error: typeof reply.error === 'string' ? reply.error : undefined,
      };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  }

  async musicSeek(positionMs: number): Promise<{ ok: boolean; error?: string }> {
    try {
      const reply = await this.request('music.seek', { positionMs: Math.max(0, Math.round(positionMs)) });
      return {
        ok: Boolean(reply.ok),
        error: typeof reply.error === 'string' ? reply.error : undefined,
      };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  }

  stop(): void {
    this.stopping = true;
    if (this.restartTimer) {
      clearTimeout(this.restartTimer);
      this.restartTimer = null;
    }
    this.rejectAll(new Error('Bridge stopping'));
    if (this.child) {
      try {
        this.child.stdin.end();
        this.child.kill();
      } catch {
        // ignore shutdown errors
      }
      this.child = null;
    }
  }

  private request(cmd: string, payload: Record<string, unknown> = {}): Promise<BridgeReply> {
    return new Promise((resolve, reject) => {
      if (!this.child || !this.child.stdin.writable) {
        reject(new Error('BeamBridge is not running'));
        return;
      }

      const id = this.nextId++;
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`BeamBridge timeout for ${cmd}`));
      }, REQUEST_TIMEOUT_MS);
      timer.unref();

      this.pending.set(id, { resolve, reject, timer });
      try {
        this.child.stdin.write(`${JSON.stringify({ id, cmd, ...payload })}\n`);
      } catch (error) {
        this.pending.delete(id);
        clearTimeout(timer);
        reject(error instanceof Error ? error : new Error(String(error)));
      }
    });
  }

  private rejectAll(error: Error): void {
    for (const pending of this.pending.values()) {
      clearTimeout(pending.timer);
      pending.reject(error);
    }
    this.pending.clear();
  }

  private scheduleRestart(): void {
    if (this.restartTimer || this.stopping) return;

    const now = Date.now();
    this.restartTimes = this.restartTimes.filter((time) => now - time < RESTART_WINDOW_MS);
    if (this.restartTimes.length >= MAX_RESTARTS) {
      console.error(`[bridge] restart limit reached (${MAX_RESTARTS} in ${RESTART_WINDOW_MS / 1000}s)`);
      return;
    }

    this.restartTimes.push(now);
    console.error(`[bridge] restarting helper (${this.restartTimes.length}/${MAX_RESTARTS})`);
    this.restartTimer = setTimeout(() => {
      this.restartTimer = null;
      if (this.stopping) return;
      this.start();
      this.onRestart();
    }, RESTART_DELAY_MS);
    this.restartTimer.unref();
  }
}
