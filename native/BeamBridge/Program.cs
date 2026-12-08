using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace BeamBridge;

internal static class Program
{
    private const string Version = "0.1.1";

    private static int Main()
    {
        Console.SetIn(new StreamReader(Console.OpenStandardInput(), new UTF8Encoding(false)));
        Console.SetOut(new StreamWriter(Console.OpenStandardOutput(), new UTF8Encoding(false)) { AutoFlush = true });
        Console.SetError(new StreamWriter(Console.OpenStandardError(), new UTF8Encoding(false)) { AutoFlush = true });

        FullscreenWatcher.EnableDpiAwareness();

        var watcher = new MusicWatcher();
        try
        {
            watcher.StartAsync().GetAwaiter().GetResult();
        }
        catch (Exception ex)
        {
            Protocol.Log($"smtc unavailable: {ex.Message}");
        }

        var fullscreen = new FullscreenWatcher();
        try
        {
            fullscreen.Start();
        }
        catch (Exception ex)
        {
            Protocol.Log($"fullscreen unavailable: {ex.Message}");
        }

        var search = new SearchIndex();
        search.Start();
        using var icons = new IconExtractor();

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

                switch (cmd)
                {
                    case "ping":
                        Protocol.Emit(new JsonObject
                        {
                            ["id"] = request["id"]?.DeepClone(),
                            ["pong"] = true,
                            ["version"] = Version
                        });
                        break;
                    case "files.copy":
                        CopyFiles(request);
                        break;
                    case "files.paste":
                        PasteFiles(request);
                        break;
                    case "music.toggle":
                    case "music.next":
                    case "music.prev":
                        CommandMusic(request, cmd, watcher);
                        break;
                    case "music.cycle":
                        CycleMusic(request, watcher);
                        break;
                    case "music.seek":
                        SeekMusic(request, watcher);
                        break;
                    case "search.query":
                        ReplySearch(request, search);
                        break;
                    case "icons.get":
                        ReplyIcons(request, icons, search);
                        break;
                    case "search.refresh":
                        _ = search.RebuildAsync();
                        Protocol.Emit(new JsonObject { ["id"] = request["id"]?.DeepClone(), ["ok"] = true });
                        break;
                    case "fullscreen.get":
                        ReplyFullscreen(request, fullscreen);
                        break;
                    default:
                        Protocol.Log($"dropped unknown cmd {cmd}");
                        break;
                }
            }
        }
        finally
        {
            fullscreen.Dispose();
            watcher.Dispose();
        }

        return 0;
    }

    private static void CopyFiles(JsonObject request)
    {
        var id = request["id"]?.DeepClone();
        var paths = ReadPaths(request);
        if (paths is null)
        {
            Protocol.Emit(new JsonObject
            {
                ["id"] = id,
                ["ok"] = false,
                ["error"] = "paths must be a non-empty string array"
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

    private static void PasteFiles(JsonObject request)
    {
        var id = request["id"]?.DeepClone();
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

    private static void CommandMusic(JsonObject request, string cmd, MusicWatcher watcher)
    {
        var id = request["id"]?.DeepClone();
        var (ok, error) = watcher.CommandAsync(cmd).GetAwaiter().GetResult();
        if (!ok)
        {
            Protocol.Log($"{cmd} failed: {error}");
        }
        var reply = new JsonObject { ["id"] = id, ["ok"] = ok };
        if (!ok && error is not null)
        {
            reply["error"] = error;
        }
        Protocol.Emit(reply);
    }

    private static void CycleMusic(JsonObject request, MusicWatcher watcher)
    {
        var id = request["id"]?.DeepClone();
        var (ok, error) = watcher.CycleSessionAsync().GetAwaiter().GetResult();
        if (!ok)
        {
            Protocol.Log($"music.cycle failed: {error}");
        }
        var reply = new JsonObject { ["id"] = id, ["ok"] = ok };
        if (!ok && error is not null)
        {
            reply["error"] = error;
        }
        Protocol.Emit(reply);
    }

    private static void SeekMusic(JsonObject request, MusicWatcher watcher)
    {
        var id = request["id"]?.DeepClone();
        if (request["positionMs"] is not JsonValue value ||
            !value.TryGetValue<long>(out var positionMs) ||
            positionMs < 0)
        {
            Protocol.Emit(new JsonObject
            {
                ["id"] = id,
                ["ok"] = false,
                ["error"] = "positionMs must be a non-negative number"
            });
            return;
        }

        var (ok, error) = watcher.SeekAsync(positionMs).GetAwaiter().GetResult();
        if (!ok)
        {
            Protocol.Log($"music.seek failed: {error}");
        }
        var reply = new JsonObject { ["id"] = id, ["ok"] = ok };
        if (!ok && error is not null)
        {
            reply["error"] = error;
        }
        Protocol.Emit(reply);
    }

    private static void ReplyFullscreen(JsonObject request, FullscreenWatcher fullscreen)
    {
        var (active, rect) = fullscreen.Snapshot();
        Protocol.Emit(new JsonObject
        {
            ["id"] = request["id"]?.DeepClone(),
            ["active"] = active,
            ["rect"] = rect is { } r
                ? new JsonObject
                {
                    ["left"] = r.Left,
                    ["top"] = r.Top,
                    ["right"] = r.Right,
                    ["bottom"] = r.Bottom
                }
                : null
        });
    }

    private static void ReplySearch(JsonObject request, SearchIndex index)
    {
        var query = string.Empty;
        if (request["query"] is JsonValue value && value.TryGetValue<string>(out var text))
        {
            query = text ?? string.Empty;
        }
        List<string>? mru = null;
        if (request["mru"] is JsonArray mruArray)
        {
            mru = new List<string>(mruArray.Count);
            foreach (var item in mruArray)
            {
                if (item is JsonValue mv && mv.TryGetValue<string>(out var s) && !string.IsNullOrWhiteSpace(s))
                {
                    mru.Add(s);
                }
            }
        }
        Protocol.Emit(index.Query(request["id"]?.DeepClone(), query, mru));
    }

    private static void ReplyIcons(JsonObject request, IconExtractor icons, SearchIndex search)
    {
        var id = request["id"]?.DeepClone();
        var items = request["items"]?.DeepClone() as JsonArray;
        _ = Task.Run(async () =>
        {
            try
            {
                var reply = await icons.GetIconsAsync(id?.DeepClone(), items, search);
                Protocol.Emit(reply);
            }
            catch (Exception ex)
            {
                Protocol.Log($"icons.get failed: {ex.Message}");
                Protocol.Emit(new JsonObject
                {
                    ["id"] = id?.DeepClone(),
                    ["ok"] = false,
                    ["error"] = ex.Message
                });
            }
        });
    }

    private static List<string>? ReadPaths(JsonObject request)
    {
        if (request["paths"] is not JsonArray array || array.Count == 0)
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
