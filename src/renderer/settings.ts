import type { SettingsPatch, SettingsSnapshot, UpdateSnapshot } from '../shared/ipc';
import type { SettingsData } from './ui/panel/tabs/settings';

export interface SettingsApi {
  setSettings(patch: SettingsPatch): Promise<{ ok: boolean; settings: SettingsSnapshot }>;
  resetPosition(): Promise<{ ok: boolean; settings: SettingsSnapshot }>;
  checkForUpdates?(): Promise<UpdateSnapshot>;
  installUpdate?(): Promise<boolean>;
}

export interface SettingsHost {
  setVolume: (volume: number) => void;
  setCustomMinutes?: (minutes: number) => void;
  apply: (data: SettingsData) => void;
  render: () => void;
}

export class SettingsController {
  private current: SettingsSnapshot | null = null;
  private updateState: UpdateSnapshot | null = null;
  private active = false;

  constructor(
    private readonly api: () => SettingsApi | undefined,
    private readonly host: SettingsHost
  ) {}

  get rebinding(): boolean {
    return this.active;
  }

  apply(next: SettingsSnapshot): void {
    this.current = next;
    document.documentElement.dataset.theme = next.theme;
    this.host.setVolume(next.volume / 100);
    if (typeof next.customMinutes === 'number') {
      this.host.setCustomMinutes?.(next.customMinutes);
    }
    this.paint();
  }

  applyUpdate(next: UpdateSnapshot): void {
    this.updateState = next;
    this.paint();
  }

  checkUpdates(): void {
    const api = this.api();
    if (!api?.checkForUpdates) return;
    void api
      .checkForUpdates()
      .then((next) => this.applyUpdate(next))
      .catch((error: unknown) => console.error('[updater] check failed', error));
  }

  installUpdate(): void {
    const api = this.api();
    if (!api?.installUpdate) return;
    void api.installUpdate().catch((error: unknown) => console.error('[updater] install failed', error));
  }

  patch(patch: SettingsPatch): void {
    const api = this.api();
    if (!api) return;
    void api
      .setSettings(patch)
      .then((result) => this.apply(result.settings))
      .catch((error: unknown) => console.error('[settings] update failed', error));
  }

  reset(): void {
    const api = this.api();
    if (!api) return;
    void api
      .resetPosition()
      .then((result) => this.apply(result.settings))
      .catch((error: unknown) => console.error('[settings] reset failed', error));
  }

  beginRebind(): void {
    this.active = true;
    this.paint();
  }

  cancelRebind(): void {
    this.active = false;
    this.paint();
  }

  submit(chord: string | null): void {
    if (!chord) return;
    this.active = false;
    const api = this.api();
    if (!api) {
      this.paint();
      return;
    }
    void api
      .setSettings({ shortcut: chord })
      .then((result) => this.apply(result.settings))
      .catch((error: unknown) => {
        this.active = false;
        this.paint();
        console.error('[settings] shortcut failed', error);
      });
  }

  private paint(): void {
    if (this.current) this.host.apply(this.view(this.current));
    this.host.render();
  }

  private view(next: SettingsSnapshot): SettingsData {
    return {
      startup: next.startup,
      shortcut: next.shortcut.replace(/\+/g, ' + '),
      volume: next.volume,
      theme: next.theme,
      rebinding: this.active,
      ...(next.error ? { error: next.error } : {}),
      ...(this.updateState ? { update: this.updateState } : {})
    };
  }
}
