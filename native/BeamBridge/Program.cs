using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace BeamBridge;

internal static class Program
{
    private const string Version = "0.2.0";

    private static int Main()
    {
        Console.SetIn(new StreamReader(Console.OpenStandardInput(), new UTF8Encoding(false)));
        Console.SetOut(new StreamWriter(Console.OpenStandardOutput(), new UTF8Encoding(false)) { AutoFlush = true });
        Console.SetError(new StreamWriter(Console.OpenStandardError(), new UTF8Encoding(false)) { AutoFlush = true });

        FullscreenWatcher.EnableDpiAwareness();

        using var fullscreen = new FullscreenWatcher();
        try
        {
            fullscreen.Start();
        }
        catch (Exception ex)
        {
            Protocol.Log($"fullscreen unavailable: {ex.Message}");
        }

        using var clipboard = new ClipboardWatcher();
        try
        {
            clipboard.Start();
        }
        catch (Exception ex)
        {
            Protocol.Log($"clipboard unavailable: {ex.Message}");
        }

        using var music = new MusicWatcher();
        try
        {
            music.StartAsync().GetAwaiter().GetResult();
        }
        catch (Exception ex)
        {
            Protocol.Log($"music watcher unavailable: {ex.Message}");
        }

        try
        {
            while (Console.In.ReadLine() is { } line)
            {
                if (string.IsNullOrWhiteSpace(line))
                {
                    continue;
                }

                JsonObject? request;
                try
                {
                    request = JsonNode.Parse(line) as JsonObject;
                }
                catch (JsonException)
                {
                    Protocol.Log("dropped malformed line");
                    continue;
                }

                if (request is null)
                {
                    Protocol.Log("dropped non-object line");
                    continue;
                }

                if (request["cmd"] is not JsonValue cmdValue || !cmdValue.TryGetValue<string>(out var cmd))
                {
                    Protocol.Log("dropped request without cmd");
                    continue;
                }

                var id = request["id"]?.DeepClone();

                switch (cmd)
                {
                    case "ping":
                        Protocol.Emit(new JsonObject
                        {
                            ["id"] = id,
                            ["ok"] = true,
                            ["pong"] = true,
                            ["version"] = Version,
                        });
                        break;
                    case "fullscreen.check":
                        ReplyFullscreen(id, fullscreen);
                        break;
                    case "display.geometry":
                        ReplyDisplayGeometry(id, request);
                        break;
                    case "files.copy":
                        CopyFiles(id, request);
                        break;
                    case "files.paste":
                        PasteFiles(id);
                        break;
                    case "clipboard.copy":
                        WriteClipboard(id, request, clipboard, pasteAfter: false);
                        break;
                    case "clipboard.paste":
                        WriteClipboard(id, request, clipboard, pasteAfter: true);
                        break;
                    case "downloads.path":
                        Protocol.Emit(new JsonObject
                        {
                            ["id"] = id,
                            ["ok"] = true,
                            ["path"] = ZoneReader.GetDownloadsPath(),
                        });
                        break;
                    case "zone.read":
                        ReadZones(id, request);
                        break;
                    case "music.toggle":
                    case "music.pause":
                    case "music.next":
                    case "music.prev":
                        CommandMusic(id, cmd, music);
                        break;
                    case "music.cycle":
                        CycleMusic(id, music);
                        break;
                    case "music.seek":
                        SeekMusic(id, request, music);
                        break;
                    case "music.snapshot":
                        music.ForcePublishAsync().GetAwaiter().GetResult();
                        Protocol.Emit(new JsonObject { ["id"] = id, ["ok"] = true });
                        break;
                    default:
                        Protocol.Emit(new JsonObject
                        {
                            ["id"] = id,
                            ["ok"] = false,
                            ["error"] = $"unknown cmd: {cmd}",
                        });
                        break;
                }
            }
        }
        catch (Exception ex)
        {
            Protocol.Log($"stdin loop error: {ex.Message}");
            return 1;
        }

        return 0;
    }

    private static void ReplyFullscreen(JsonNode? id, FullscreenWatcher fullscreen)
    {
        var (active, rect) = fullscreen.Snapshot();
        Protocol.Emit(new JsonObject
        {
            ["id"] = id,
            ["ok"] = true,
            ["active"] = active,
            ["rect"] = rect is { } r
                ? new JsonObject
                {
                    ["left"] = r.Left,
                    ["top"] = r.Top,
                    ["right"] = r.Right,
                    ["bottom"] = r.Bottom,
                }
                : null,
        });
    }

    private static void ReplyDisplayGeometry(JsonNode? id, JsonObject request)
    {
        int? x = request["x"] is JsonValue xv && xv.TryGetValue<int>(out var xInt) ? xInt : null;
        int? y = request["y"] is JsonValue yv && yv.TryGetValue<int>(out var yInt) ? yInt : null;
        var reply = MonitorGeometry.GetSnapshot(x, y);
        reply["id"] = id;
        Protocol.Emit(reply);
    }

    private static void CopyFiles(JsonNode? id, JsonObject request)
    {
        var paths = ReadPaths(request);
        if (paths is null)
        {
            Protocol.Emit(new JsonObject
            {
                ["id"] = id,
                ["ok"] = false,
                ["error"] = "paths must be a non-empty string array",
            });
            return;
        }

        if (FileClipboard.Copy(paths, out var error))
        {
            Protocol.Emit(new JsonObject { ["id"] = id, ["ok"] = true });
        }
        else
        {
            Protocol.Emit(new JsonObject { ["id"] = id, ["ok"] = false, ["error"] = error });
        }
    }

    private static void PasteFiles(JsonNode? id)
    {
        if (FileClipboard.Paste(out var paths, out var error))
        {
            var array = new JsonArray();
            foreach (var path in paths) array.Add(path);
            Protocol.Emit(new JsonObject { ["id"] = id, ["ok"] = true, ["paths"] = array });
        }
        else
        {
            Protocol.Emit(new JsonObject { ["id"] = id, ["ok"] = false, ["error"] = error });
        }
    }

    private static void WriteClipboard(JsonNode? id, JsonObject request, ClipboardWatcher clipboard, bool pasteAfter)
    {
        var kind = request["kind"] is JsonValue kv && kv.TryGetValue<string>(out var k) ? k : "text";
        var textContent = request["textContent"] is JsonValue tv && tv.TryGetValue<string>(out var t) ? t : null;
        var imagePath = request["imagePath"] is JsonValue iv && iv.TryGetValue<string>(out var img) ? img : null;
        var filePaths = ReadPaths(request, "filePaths") ?? ReadPaths(request, "paths");

        var ok = pasteAfter
            ? clipboard.PastePayload(kind, textContent, filePaths, imagePath, out var error)
            : clipboard.CopyPayload(kind, textContent, filePaths, imagePath, out error);

        Protocol.Emit(ok
            ? new JsonObject { ["id"] = id, ["ok"] = true }
            : new JsonObject { ["id"] = id, ["ok"] = false, ["error"] = error });
    }

    private static void ReadZones(JsonNode? id, JsonObject request)
    {
        var paths = ReadPaths(request);
        var zones = new JsonObject();
        if (paths is not null)
        {
            foreach (var path in paths)
            {
                zones[path] = ZoneReader.ReadZoneIdentifier(path);
            }
        }

        Protocol.Emit(new JsonObject
        {
            ["id"] = id,
            ["ok"] = true,
            ["zones"] = zones,
        });
    }

    private static void CommandMusic(JsonNode? id, string cmd, MusicWatcher music)
    {
        var (ok, error) = music.CommandAsync(cmd).GetAwaiter().GetResult();
        var reply = new JsonObject { ["id"] = id, ["ok"] = ok };
        if (!ok && error is not null) reply["error"] = error;
        Protocol.Emit(reply);
    }

    private static void CycleMusic(JsonNode? id, MusicWatcher music)
    {
        var (ok, error) = music.CycleSessionAsync().GetAwaiter().GetResult();
        var reply = new JsonObject { ["id"] = id, ["ok"] = ok };
        if (!ok && error is not null) reply["error"] = error;
        Protocol.Emit(reply);
    }

    private static void SeekMusic(JsonNode? id, JsonObject request, MusicWatcher music)
    {
        if (request["positionMs"] is not JsonValue value ||
            !value.TryGetValue<long>(out var positionMs) ||
            positionMs < 0)
        {
            Protocol.Emit(new JsonObject
            {
                ["id"] = id,
                ["ok"] = false,
                ["error"] = "positionMs must be a non-negative integer",
            });
            return;
        }
        var (ok, error) = music.SeekAsync(positionMs).GetAwaiter().GetResult();
        var reply = new JsonObject { ["id"] = id, ["ok"] = ok };
        if (!ok && error is not null) reply["error"] = error;
        Protocol.Emit(reply);
    }

    private static List<string>? ReadPaths(JsonObject request, string property = "paths")
    {
        if (request[property] is not JsonArray array || array.Count == 0)
        {
            return null;
        }

        var paths = new List<string>(array.Count);
        foreach (var item in array)
        {
            if (item is not JsonValue value ||
                !value.TryGetValue<string>(out var path) ||
                string.IsNullOrWhiteSpace(path) ||
                path.Contains('\0'))
            {
                return null;
            }
            paths.Add(path);
        }
        return paths;
    }
}
