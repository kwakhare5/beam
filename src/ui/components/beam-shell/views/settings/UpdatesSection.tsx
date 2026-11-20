'use client';

import type { UpdateSnapshot } from '@core/index.ts';
import { Button, RowItem, SurfaceList } from '@ui/components/ui';

export function UpdatesSection({
  updateState,
  onCheckForUpdates,
  onInstallUpdate,
}: {
  updateState: UpdateSnapshot;
  onCheckForUpdates: () => void;
  onInstallUpdate: () => void;
}) {
  return (
    <section data-settings-section="updates" className="space-y-1">
      <h3 className="px-1 py-1 text-[12px] font-semibold text-ink">Updates</h3>
      <SurfaceList>
        <RowItem
          primary={`Beam v${updateState.version}`}
          secondary={
            updateState.phase === 'ready'
              ? `v${updateState.availableVersion} ready to install`
              : updateState.phase === 'downloading'
                ? `Downloading ${updateState.percent ?? 0}%`
                : updateState.phase === 'checking'
                  ? 'Checking for updates...'
                  : updateState.phase === 'error'
                    ? updateState.error || 'Could not check for updates'
                    : updateState.packaged
                      ? 'Up to date'
                      : 'Automatic updates run in the installed app'
          }
          actions={
            updateState.phase === 'ready' ? (
              <Button variant="primary" tone="cobalt" size="sm" onClick={onInstallUpdate}>
                Restart to update
              </Button>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                disabled={!updateState.packaged || updateState.phase === 'checking'}
                onClick={onCheckForUpdates}
              >
                Check
              </Button>
            )
          }
        />
      </SurfaceList>
    </section>
  );
}
