using System.Text.Json.Nodes;
using Windows.Media.Control;

namespace BeamBridge;

internal sealed class MusicWatcher : IDisposable
{
    private readonly object gate = new();
    private readonly SemaphoreSlim publishGate = new(1, 1);
    private GlobalSystemMediaTransportControlsSessionManager? manager;
    private GlobalSystemMediaTransportControlsSession? session;
    private string? selectedAppId;
    private int selectedSessionIndex = -1;
    private string lastLine = string.Empty;
    private bool disposed;

    public async Task StartAsync()
    {
        manager = await GlobalSystemMediaTransportControlsSessionManager.RequestAsync();
        manager.CurrentSessionChanged += OnManagerChanged;
        manager.SessionsChanged += OnSessionsChanged;
        Attach(Resolve());
        await PublishAsync();
    }

    public async Task<(bool Ok, string? Error)> CommandAsync(string cmd)
    {
        try
        {
            var current = Resolve();
            if (current is null)
            {
                return (false, "no active media session");
            }

            var ok = cmd switch
            {
                "music.toggle" => await current.TryTogglePlayPauseAsync(),
                "music.pause" => await current.TryPauseAsync(),
                "music.next" => await current.TrySkipNextAsync(),
                "music.prev" => await current.TrySkipPreviousAsync(),
                _ => false
            };
            return ok ? (true, null) : (false, "the player refused the command");
        }
        catch (Exception ex)
        {
            return (false, ex.Message);
        }
    }

    public async Task<(bool Ok, string? Error)> SeekAsync(long positionMs)
    {
        try
        {
            var current = Resolve();
            if (current is null)
            {
                return (false, "no active media session");
            }

            var timeline = current.GetTimelineProperties();
            var start = (long)timeline.StartTime.TotalMilliseconds;
            var end = (long)timeline.EndTime.TotalMilliseconds;
            var target = Math.Clamp(positionMs, Math.Max(0, start), Math.Max(start, end));
            var ok = await current.TryChangePlaybackPositionAsync(TimeSpan.FromMilliseconds(target).Ticks);
            return ok ? (true, null) : (false, "the player refused the seek");
        }
        catch (Exception ex)
        {
            return (false, ex.Message);
        }
    }

    public async Task<(bool Ok, string? Error)> CycleSessionAsync()
    {
        try
        {
            var mgr = manager;
            if (mgr is null)
            {
                return (false, "no media manager");
            }

            var sessions = mgr.GetSessions();
            if (sessions.Count < 2)
            {
                return (false, "only one session active");
            }

            var current = Resolve();
            var currentIndex = -1;
            if (current is not null)
            {
                var currentApp = current.SourceAppUserModelId ?? string.Empty;
                var currentTitle = await ReadTitleSafeAsync(current);
                for (var i = 0; i < sessions.Count; i++)
                {
                    var candidateApp = sessions[i].SourceAppUserModelId ?? string.Empty;
                    if (!string.Equals(candidateApp, currentApp, StringComparison.OrdinalIgnoreCase)) continue;
                    var candidateTitle = await ReadTitleSafeAsync(sessions[i]);
                    if (string.Equals(candidateTitle, currentTitle, StringComparison.Ordinal))
                    {
                        currentIndex = i;
                        break;
                    }
                    if (currentIndex < 0) currentIndex = i;
                }
            }

            var nextIndex = (currentIndex + 1) % sessions.Count;
            var next = sessions[nextIndex];
            selectedAppId = next.SourceAppUserModelId ?? string.Empty;
            selectedSessionIndex = nextIndex;
            Attach(next);
            await PublishAsync();
            return (true, null);
        }
        catch (Exception ex)
        {
            return (false, ex.Message);
        }
    }

    private static async Task<string> ReadTitleSafeAsync(GlobalSystemMediaTransportControlsSession s)
    {
        try
        {
            var props = await s.TryGetMediaPropertiesAsync();
            return props?.Title ?? string.Empty;
        }
        catch (Exception ex)
        {
            Protocol.Log($"media title read failed: {ex.Message}");
            return string.Empty;
        }
    }

    public Task ForcePublishAsync()
    {
        lock (gate)
        {
            lastLine = string.Empty;
        }
        return PublishAsync();
    }

    public void Dispose()
    {
        disposed = true;
        if (manager is not null)
        {
            manager.CurrentSessionChanged -= OnManagerChanged;
            manager.SessionsChanged -= OnSessionsChanged;
            manager = null;
        }
        Detach();
    }

    private void OnManagerChanged(GlobalSystemMediaTransportControlsSessionManager sender, CurrentSessionChangedEventArgs args)
    {
        if (disposed) return;
        Reattach();
        _ = PublishAsync();
    }

    private void OnSessionsChanged(GlobalSystemMediaTransportControlsSessionManager sender, SessionsChangedEventArgs args)
    {
        if (disposed) return;
        Reattach();
        _ = PublishAsync();
    }

    private void Reattach()
    {
        try
        {
            Attach(Resolve());
        }
        catch (Exception ex)
        {
            Protocol.Log($"session attach failed: {ex.Message}");
        }
    }

    private void OnSessionChanged(GlobalSystemMediaTransportControlsSession sender, object args)
    {
        if (disposed) return;
        _ = PublishAsync();
    }

    // Windows marks a session current when the user touches its player, and the media flyout
    // switches it the same way. When no session is current the pill would go blank even though
    // another player is still running, so the newest playing session stands in.
    private GlobalSystemMediaTransportControlsSession? Resolve()
    {
        var mgr = manager;
        if (mgr is null) return session;

        if (selectedAppId is not null)
        {
            try
            {
                var sessions = mgr.GetSessions();
                if (selectedSessionIndex >= 0 &&
                    selectedSessionIndex < sessions.Count &&
                    string.Equals(sessions[selectedSessionIndex].SourceAppUserModelId ?? string.Empty, selectedAppId, StringComparison.OrdinalIgnoreCase))
                {
                    return sessions[selectedSessionIndex];
                }
                for (var i = 0; i < sessions.Count; i++)
                {
                    if (string.Equals(sessions[i].SourceAppUserModelId ?? string.Empty, selectedAppId, StringComparison.OrdinalIgnoreCase))
                    {
                        selectedSessionIndex = i;
                        return sessions[i];
                    }
                }
            }
            catch (Exception ex)
            {
                Protocol.Log($"session resolve failed: {ex.Message}");
            }
            selectedAppId = null;
            selectedSessionIndex = -1;
        }

        var current = mgr.GetCurrentSession();
        if (current is not null) return current;

        return MostRecentPlaying(mgr);
    }

    private static GlobalSystemMediaTransportControlsSession? MostRecentPlaying(GlobalSystemMediaTransportControlsSessionManager mgr)
    {
        GlobalSystemMediaTransportControlsSession? best = null;
        var newest = DateTimeOffset.MinValue;

        foreach (var candidate in mgr.GetSessions())
        {
            try
            {
                if (candidate.GetPlaybackInfo()?.PlaybackStatus != GlobalSystemMediaTransportControlsSessionPlaybackStatus.Playing)
                {
                    continue;
                }

                var stamp = candidate.GetTimelineProperties().LastUpdatedTime;
                if (best is null || stamp > newest)
                {
                    best = candidate;
                    newest = stamp;
                }
            }
            catch (Exception ex)
            {
                Protocol.Log($"session probe failed: {ex.Message}");
            }
        }

        return best;
    }

    private void Attach(GlobalSystemMediaTransportControlsSession? next)
    {
        Detach();
        session = next;
        if (session is not null)
        {
            session.MediaPropertiesChanged += OnSessionChanged;
            session.PlaybackInfoChanged += OnSessionChanged;
        }
    }

    private void Detach()
    {
        if (session is null) return;
        try
        {
            session.MediaPropertiesChanged -= OnSessionChanged;
            session.PlaybackInfoChanged -= OnSessionChanged;
        }
        catch (Exception ex)
        {
            Protocol.Log($"unsubscribe failed: {ex.Message}");
        }
        session = null;
    }

    private async Task PublishAsync()
    {
        await publishGate.WaitAsync();
        try
        {
            var current = Resolve();
            JsonObject line;

            if (current is null)
            {
                line = new JsonObject { ["evt"] = "music.changed", ["payload"] = null };
            }
            else
            {
                var props = await current.TryGetMediaPropertiesAsync();
                var playback = current.GetPlaybackInfo();
                GlobalSystemMediaTransportControlsSessionTimelineProperties? timeline = null;
                try
                {
                    timeline = current.GetTimelineProperties();
                }
                catch (Exception ex)
                {
                    Protocol.Log($"timeline unavailable: {ex.Message}");
                }

                string? art = null;
                if (props?.Thumbnail is not null)
                {
                    art = await ImageCodec.ToPngBase64Async(props.Thumbnail);
                }

                var sessions = manager?.GetSessions();
                var sessionCount = sessions?.Count ?? 1;
                var sessionArray = new JsonArray();
                if (sessions is not null)
                {
                    var currentApp = current.SourceAppUserModelId ?? string.Empty;
                    var currentTitle = props?.Title ?? string.Empty;
                    var matchedCurrent = false;
                    for (var i = 0; i < sessions.Count; i++)
                    {
                        var appId = sessions[i].SourceAppUserModelId ?? string.Empty;
                        var isCurrent = false;
                        if (!matchedCurrent && string.Equals(appId, currentApp, StringComparison.OrdinalIgnoreCase))
                        {
                            var candTitle = selectedSessionIndex == i
                                ? currentTitle
                                : await ReadTitleSafeAsync(sessions[i]);
                            if (selectedSessionIndex == i || string.Equals(candTitle, currentTitle, StringComparison.Ordinal))
                            {
                                isCurrent = true;
                                matchedCurrent = true;
                            }
                        }
                        sessionArray.Add((JsonNode)new JsonObject
                        {
                            ["id"] = $"{i}:{appId}",
                            ["appId"] = appId,
                            ["isCurrent"] = isCurrent,
                        });
                    }
                }

                line = new JsonObject
                {
                    ["evt"] = "music.changed",
                    ["payload"] = new JsonObject
                    {
                        ["app"] = current.SourceAppUserModelId ?? string.Empty,
                        ["title"] = props?.Title ?? string.Empty,
                        ["artist"] = props?.Artist ?? string.Empty,
                        ["album"] = props?.AlbumTitle ?? string.Empty,
                        ["art"] = art,
                        ["playing"] = playback?.PlaybackStatus == GlobalSystemMediaTransportControlsSessionPlaybackStatus.Playing,
                        ["positionMs"] = timeline is null ? 0 : (long)timeline.Position.TotalMilliseconds,
                        ["durationMs"] = timeline is null ? 0 : (long)timeline.EndTime.TotalMilliseconds,
                        ["sessionCount"] = sessionCount,
                        ["sessions"] = sessionArray
                    }
                };
            }

            var json = line.ToJsonString();
            lock (gate)
            {
                if (disposed || json == lastLine) return;
                lastLine = json;
            }
            Protocol.Emit(line);
        }
        catch (Exception ex)
        {
            Protocol.Log($"music read failed: {ex.Message}");
        }
        finally
        {
            publishGate.Release();
        }
    }
}
