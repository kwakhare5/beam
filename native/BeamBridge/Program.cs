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
}
