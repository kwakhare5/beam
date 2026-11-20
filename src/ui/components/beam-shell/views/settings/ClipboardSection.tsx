'use client';

import React, { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import {
  clipboardSnapshot,
  clipboardSnapshotMatches,
  type BeamSettings,
  type ClipboardItem,
} from '@core/index.ts';
import { Button, RowItem, SurfaceList } from '@ui/components/ui';

export function ClipboardSection({
  settings,
  clipboardItems,
  onUpdateSettings,
  onClearClipboard,
  onClearAllClipboard,
}: {
  settings: BeamSettings;
  clipboardItems: ClipboardItem[];
  onUpdateSettings: React.Dispatch<React.SetStateAction<BeamSettings>>;
  onClearClipboard: () => void;
  onClearAllClipboard: (expected: string[]) => void;
}) {
  const [newBlockedApp, setNewBlockedApp] = useState('');
  const [clearArmed, setClearArmed] = useState(false);
  const [clearAllSnapshot, setClearAllSnapshot] = useState<{ keys: string[] } | null>(null);

  useEffect(() => {
    if (!clearAllSnapshot) return;
    if (!clipboardSnapshotMatches(clipboardItems, clearAllSnapshot.keys)) setClearAllSnapshot(null);
  }, [clipboardItems, clearAllSnapshot]);

  const addBlockedApp = (e: React.FormEvent) => {
    e.preventDefault();
    const token = newBlockedApp.trim();
    if (!token) return;
    if (!settings.blockedClipboardApps.some((a) => a.toLowerCase() === token.toLowerCase())) {
      onUpdateSettings((prev) => ({
        ...prev,
        blockedClipboardApps: [...prev.blockedClipboardApps, token],
      }));
    }
    setNewBlockedApp('');
  };

  return (
    <section data-settings-section="clipboard" className="space-y-1.5">
      <h3 className="px-1 py-1 text-[12px] font-semibold text-ink">Clipboard & Files</h3>
      <p className="rounded-2xl bg-surface px-3 py-2 text-[11px] leading-snug text-muted ring-1 ring-black/[0.04]">
        Beam automatically watches your clipboard and Downloads folder while running. Everything stays locally on your PC.
      </p>
      <SurfaceList>
        <div className="space-y-1.5 bg-surface px-2.5 py-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-ink">Ignored clipboard apps</span>
            <form onSubmit={addBlockedApp} className="flex items-center gap-1">
              <input
                type="text"
                value={newBlockedApp}
                onChange={(e) => setNewBlockedApp(e.target.value)}
                placeholder="Add app name..."
                aria-label="Add ignored app"
                className="h-7 w-32 rounded-lg bg-black/[0.04] px-2.5 text-[11.5px] text-ink focus:bg-surface focus:outline-none focus:ring-1 focus:ring-ink/25"
              />
              <Button
                type="submit"
                variant="secondary"
                size="xs-icon"
                disabled={!newBlockedApp.trim()}
                aria-label="Add ignored app"
              >
                <Plus className="h-3 w-3" strokeWidth={2} />
              </Button>
            </form>
          </div>
          <p className="text-[11px] leading-snug text-muted">Clipboard captures from these apps are ignored.</p>
          <div className="flex flex-wrap gap-1">
            {settings.blockedClipboardApps.map((appName) => (
              <span
                key={appName}
                className="inline-flex items-center gap-1 rounded-full bg-paper px-2 py-0.5 text-[11px] font-medium text-ink"
              >
                <span>{appName}</span>
                <button
                  type="button"
                  aria-label={`Remove ${appName}`}
                  onClick={() =>
                    onUpdateSettings((prev) => ({
                      ...prev,
                      blockedClipboardApps: prev.blockedClipboardApps.filter(
                        (a) => a !== appName,
                      ),
                    }))
                  }
                  className="text-muted hover:text-ink"
                >
                  <X className="h-2.5 w-2.5" strokeWidth={2} />
                </button>
              </span>
            ))}
          </div>
        </div>

        <RowItem
          primary="Clipboard history"
          secondary="Clears history while keeping pinned clips"
          actions={
            <Button
              variant={clearArmed ? 'primary' : 'secondary'}
              tone="ink"
              size="sm"
              onClick={() => {
                if (!clearArmed) {
                  setClearArmed(true);
                  return;
                }
                setClearArmed(false);
                onClearClipboard();
              }}
            >
              {clearArmed ? 'Confirm clear?' : 'Clear history'}
            </Button>
          }
        />
        <RowItem
          primary="Clear all clipboard items"
          secondary={`Including ${clipboardItems.filter((item) => item.pinned).length} pinned clips`}
          actions={
            <Button
              variant={clearAllSnapshot ? 'primary' : 'secondary'}
              tone="ink"
              size="sm"
              onClick={() => {
                if (!clearAllSnapshot) {
                  setClearAllSnapshot({ keys: clipboardSnapshot(clipboardItems) });
                  return;
                }
                onClearAllClipboard(clearAllSnapshot.keys);
                setClearAllSnapshot(null);
              }}
            >
              {clearAllSnapshot ? 'Confirm clear all?' : 'Clear all'}
            </Button>
          }
        />
      </SurfaceList>
    </section>
  );
}
