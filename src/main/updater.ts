import { autoUpdater } from 'electron-updater';
import type { UpdateSnapshot } from '../shared/ipc';

const INITIAL_CHECK_MS = 30_000;
const REPEAT_CHECK_MS = 4 * 60 * 60 * 1000;

export interface UpdaterDeps {
  version: string;
  packaged: boolean;
  onChange: (snapshot: UpdateSnapshot) => void;
  onReady: (nextVersion: string) => void;
  onBeforeInstall: () => Promise<void>;
}

/** Owns packaged GitHub Releases background update checks, delta downloads, and clean restart install. */
export class BeamUpdater {
  private state: UpdateSnapshot;
  private manualCheck = false;
  private installing = false;
  private lastPercent = -1;
  private initialTimer: ReturnType<typeof setTimeout> | undefined;
  private repeatTimer: ReturnType<typeof setInterval> | undefined;

  constructor(private readonly deps: UpdaterDeps) {
    this.state = { version: deps.version, phase: 'idle', packaged: deps.packaged };
  }

  get isReady(): boolean {
    return this.state.phase === 'ready';
  }

  snapshot(): UpdateSnapshot {
    return { ...this.state };
  }

  start(): void {
    if (!this.deps.packaged) return;
    autoUpdater.autoDownload = true;
    autoUpdater.autoInstallOnAppQuit = false;

    autoUpdater.on('checking-for-update', () => {
      if (this.state.phase === 'ready' || this.state.phase === 'downloading') return;
      this.setState({ version: this.deps.version, phase: 'checking', packaged: true });
    });

    autoUpdater.on('update-available', (info) => {
      console.log(`[updater] available=${info.version}`);
      this.lastPercent = -1;
      this.setState({
        version: this.deps.version,
        phase: 'downloading',
        availableVersion: info.version,
        percent: 0,
        packaged: true
      });
    });

    autoUpdater.on('update-not-available', () => {
      console.log(`[updater] current=${this.deps.version} up-to-date`);
      this.manualCheck = false;
      this.setState({ version: this.deps.version, phase: 'idle', packaged: true });
    });

    autoUpdater.on('download-progress', (progress) => {
      const percent = Math.min(100, Math.max(0, Math.round(progress.percent)));
      if (percent < 100 && this.lastPercent >= 0 && percent - this.lastPercent < 5) return;
      this.lastPercent = percent;
      this.setState({
        version: this.deps.version,
        phase: 'downloading',
        ...(this.state.availableVersion ? { availableVersion: this.state.availableVersion } : {}),
        percent,
        packaged: true
      });
    });

    autoUpdater.on('update-downloaded', (event) => {
      console.log(`[updater] downloaded=${event.version}`);
      this.manualCheck = false;
      this.setState({
        version: this.deps.version,
        phase: 'ready',
        availableVersion: event.version,
        percent: 100,
        packaged: true
      });
      this.deps.onReady(event.version);
    });

    autoUpdater.on('error', (error) => {
      const message = error instanceof Error ? error.message : String(error);
      this.handleFailure(message);
    });

    this.initialTimer = setTimeout(() => {
      this.initialTimer = undefined;
      void this.check(false);
    }, INITIAL_CHECK_MS);
    this.initialTimer.unref();

    this.repeatTimer = setInterval(() => {
      void this.check(false);
    }, REPEAT_CHECK_MS);
    this.repeatTimer.unref();
  }

  async check(manual = false): Promise<UpdateSnapshot> {
    if (!this.deps.packaged) return this.snapshot();
    if (this.state.phase === 'checking' || this.state.phase === 'downloading' || this.state.phase === 'ready') {
      return this.snapshot();
    }
    this.manualCheck = manual;
    try {
      await autoUpdater.checkForUpdates();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.handleFailure(message);
    }
    return this.snapshot();
  }

  async install(): Promise<boolean> {
    if (!this.deps.packaged || this.state.phase !== 'ready' || this.installing) return false;
    this.installing = true;
    console.log(`[updater] installing=${this.state.availableVersion ?? 'update'}`);
    await this.deps.onBeforeInstall();
    autoUpdater.quitAndInstall(true, true);
    return true;
  }

  dispose(): void {
    if (this.initialTimer !== undefined) {
      clearTimeout(this.initialTimer);
      this.initialTimer = undefined;
    }
    if (this.repeatTimer !== undefined) {
      clearInterval(this.repeatTimer);
      this.repeatTimer = undefined;
    }
  }

  private handleFailure(message: string): void {
    console.error(`[updater] check failed: ${message}`);
    if (this.state.phase === 'ready') return;
    if (this.manualCheck) {
      this.manualCheck = false;
      this.setState({
        version: this.deps.version,
        phase: 'error',
        error: 'Update check failed',
        packaged: true
      });
      return;
    }
    this.setState({ version: this.deps.version, phase: 'idle', packaged: true });
  }

  private setState(next: UpdateSnapshot): void {
    this.state = next;
    this.deps.onChange(this.snapshot());
  }
}
