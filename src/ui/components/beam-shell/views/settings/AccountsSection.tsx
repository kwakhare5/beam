'use client';

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { BeamSettings, CalendarAccountInfo } from '@core/index.ts';
import { GoogleCalendarMark, SpotifyMark } from '@ui/components/icons';
import { Button, RowItem, SurfaceList } from '@ui/components/ui';

export function AccountsSection({
  settings,
  calendarAccounts,
  spotifyConnected,
  simulatedActions,
  supportsOAuthClientConfig,
  onUpdateSettings,
  onConnectCalendar,
  onDisconnectCalendar,
  onSetCalendarTag,
  onConnectSpotify,
  onDisconnectSpotify,
}: {
  settings: BeamSettings;
  calendarAccounts: CalendarAccountInfo[];
  spotifyConnected: boolean;
  simulatedActions: boolean;
  supportsOAuthClientConfig: boolean;
  onUpdateSettings: React.Dispatch<React.SetStateAction<BeamSettings>>;
  onConnectCalendar: (tag: 'work' | 'personal') => void;
  onDisconnectCalendar: (accountId: string) => void;
  onSetCalendarTag: (accountId: string, tag: 'work' | 'personal') => void;
  onConnectSpotify: () => void;
  onDisconnectSpotify: () => void;
}) {
  const [googleIdDraft, setGoogleIdDraft] = useState(settings.googleClientId ?? '');
  const [googleSecretDraft, setGoogleSecretDraft] = useState(settings.googleClientSecret ?? '');
  const [spotifyIdDraft, setSpotifyIdDraft] = useState(settings.spotifyClientId ?? '');
  const [showAppCredentials, setShowAppCredentials] = useState(false);

  useEffect(() => {
    setGoogleIdDraft(settings.googleClientId ?? '');
  }, [settings.googleClientId]);

  useEffect(() => {
    setGoogleSecretDraft(settings.googleClientSecret ?? '');
  }, [settings.googleClientSecret]);

  useEffect(() => {
    setSpotifyIdDraft(settings.spotifyClientId ?? '');
  }, [settings.spotifyClientId]);

  const commitGoogleId = () => {
    const next = googleIdDraft.trim();
    if (next !== (settings.googleClientId ?? '')) {
      onUpdateSettings((prev) => ({ ...prev, googleClientId: next }));
    }
  };

  const commitGoogleSecret = () => {
    const next = googleSecretDraft.trim();
    if (next !== (settings.googleClientSecret ?? '')) {
      onUpdateSettings((prev) => ({ ...prev, googleClientSecret: next }));
    }
  };

  const commitSpotifyId = () => {
    const next = spotifyIdDraft.trim();
    if (next !== (settings.spotifyClientId ?? '')) {
      onUpdateSettings((prev) => ({ ...prev, spotifyClientId: next }));
    }
  };

  return (
    <section data-settings-section="accounts" className="space-y-1">
      <div className="flex items-center justify-between px-0.5">
        <h3 className="text-[12px] font-semibold text-ink">Accounts</h3>
        {supportsOAuthClientConfig && (
          <button
            type="button"
            aria-expanded={showAppCredentials}
            onClick={() => setShowAppCredentials((s) => !s)}
            className="text-[11px] font-medium text-muted hover:text-ink"
          >
            {showAppCredentials ? 'Hide advanced' : 'Advanced'}
          </button>
        )}
      </div>

      <SurfaceList>
        {calendarAccounts.length === 0 ? (
          <RowItem
            leading={<GoogleCalendarMark size={16} />}
            primary="Google Calendar"
            secondary="Not connected"
            actions={
              <Button
                variant="primary"
                tone="cobalt"
                size="sm"
                onClick={() => onConnectCalendar('work')}
              >
                Connect
              </Button>
            }
          />
        ) : (
          <>
            {calendarAccounts.map((acc) => (
              <RowItem
                key={acc.id}
                leading={<GoogleCalendarMark size={16} />}
                primary={acc.email}
                secondary={acc.displayName || 'Google Calendar'}
                actions={
                  <div className="flex items-center gap-1">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        onSetCalendarTag(acc.id, acc.tag === 'work' ? 'personal' : 'work')
                      }
                    >
                      {acc.tag === 'work' ? 'Work' : 'Personal'}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Disconnect ${acc.email}`}
                      onClick={() => onDisconnectCalendar(acc.id)}
                    >
                      <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </Button>
                  </div>
                }
              />
            ))}
            <RowItem
              primary="Add another Google account"
              actions={
                <div className="flex items-center gap-1">
                  <Button variant="secondary" size="sm" onClick={() => onConnectCalendar('work')}>
                    + Work
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onConnectCalendar('personal')}
                  >
                    + Personal
                  </Button>
                </div>
              }
            />
          </>
        )}

        <RowItem
          leading={<SpotifyMark size={16} />}
          primary="Spotify"
          secondary={
            spotifyConnected ? (
              <span className="inline-flex rounded-full bg-feature-music-bg px-2 py-0.5 text-[11px] font-semibold text-feature-music">
                {simulatedActions ? 'Connected · sample' : 'Connected'}
              </span>
            ) : (
              <span>{simulatedActions ? 'Not connected · sample demo' : 'Not connected · system media controls still work'}</span>
            )
          }
          actions={
            spotifyConnected ? (
              <Button variant="secondary" size="sm" onClick={onDisconnectSpotify}>
                {simulatedActions ? 'Disconnect sample' : 'Disconnect'}
              </Button>
            ) : (
              <Button variant="primary" tone="cobalt" size="sm" onClick={onConnectSpotify}>
                {simulatedActions ? 'Connect sample' : 'Connect'}
              </Button>
            )
          }
        />

        {supportsOAuthClientConfig && showAppCredentials && (
          <div className="space-y-1.5 bg-surface px-2.5 py-2 text-[11px]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-muted">Google client ID</span>
              <input
                type="text"
                value={googleIdDraft}
                onChange={(e) => setGoogleIdDraft(e.target.value)}
                onBlur={commitGoogleId}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitGoogleId();
                }}
                placeholder="Client ID"
                className="h-7 w-52 rounded-lg bg-black/[0.04] px-2.5 text-[11.5px] text-ink focus:bg-surface focus:outline-none focus:ring-1 focus:ring-ink/25"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-muted">Google client secret</span>
              <input
                type="password"
                value={googleSecretDraft}
                onChange={(e) => setGoogleSecretDraft(e.target.value)}
                onBlur={commitGoogleSecret}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitGoogleSecret();
                }}
                placeholder="Client secret"
                className="h-7 w-52 rounded-lg bg-black/[0.04] px-2.5 text-[11.5px] text-ink focus:bg-surface focus:outline-none focus:ring-1 focus:ring-ink/25"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-muted">Spotify client ID</span>
              <input
                type="text"
                value={spotifyIdDraft}
                onChange={(e) => setSpotifyIdDraft(e.target.value)}
                onBlur={commitSpotifyId}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitSpotifyId();
                }}
                placeholder="Spotify client ID"
                className="h-7 w-52 rounded-lg bg-black/[0.04] px-2.5 text-[11.5px] text-ink focus:bg-surface focus:outline-none focus:ring-1 focus:ring-ink/25"
              />
            </div>
            <p className="text-[11px] text-muted">
              Redirect URI: <span className="font-medium text-ink">http://127.0.0.1:43821/callback</span>
            </p>
          </div>
        )}
      </SurfaceList>
    </section>
  );
}
