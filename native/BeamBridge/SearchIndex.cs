using System.Runtime.InteropServices;
using System.Text.Json.Nodes;
using Windows.ApplicationModel;
using Windows.ApplicationModel.Core;
using Windows.Management.Deployment;

namespace BeamBridge;

internal sealed class SearchIndex
{
    private readonly object gate = new();
    private List<Entry> entries = new();
    private Dictionary<string, AppListEntry> appEntries = new(StringComparer.OrdinalIgnoreCase);
    private bool indexing;

    private sealed record Entry(string Name, string Detail, string Launch, bool IsApp);

    private static readonly Guid FolderIdDownloads = new("374DE290-123F-4565-9164-39C4925E467B");

    private static readonly (string Label, Environment.SpecialFolder Folder)[] UserFolders =
    {
        ("Desktop", Environment.SpecialFolder.DesktopDirectory),
        ("Documents", Environment.SpecialFolder.MyDocuments),
        ("Pictures", Environment.SpecialFolder.MyPictures),
        ("Videos", Environment.SpecialFolder.MyVideos),
        ("Music", Environment.SpecialFolder.MyMusic)
    };

    private static readonly HashSet<string> SkippedDirectories = new(StringComparer.OrdinalIgnoreCase)
    {
        "node_modules",
        ".git",
        "bin",
        "obj",
        ".venv",
        "__pycache__",
        ".vs",
        ".next",
        "dist"
    };

    private static readonly EnumerationOptions FlatOptions = new()
    {
        RecurseSubdirectories = false,
        IgnoreInaccessible = true,
        AttributesToSkip = FileAttributes.Hidden | FileAttributes.System | FileAttributes.ReparsePoint,
        ReturnSpecialDirectories = false
    };

    public void Start()
    {
        _ = RebuildAsync();
    }

    public Task RebuildAsync()
    {
        lock (gate) indexing = true;
        return Task.Run(() =>
        {
            var next = new List<Entry>();
            var apps = new Dictionary<string, AppListEntry>(StringComparer.OrdinalIgnoreCase);
            CollectApps(next, apps);
            CollectFiles(next);
            next.Sort((a, b) => string.Compare(a.Name, b.Name, StringComparison.OrdinalIgnoreCase));
            lock (gate)
            {
                entries = next;
                appEntries = apps;
                indexing = false;
            }
        });
    }

    public AppListEntry? FindAppEntry(string aumid)
    {
        lock (gate)
        {
            return appEntries.TryGetValue(aumid, out var entry) ? entry : null;
        }
    }

    public JsonObject Query(JsonNode? id, string? raw, IReadOnlyList<string>? mru = null)
    {
        var query = (raw ?? string.Empty).Trim();
        List<Entry> snapshot;
        bool building;
        lock (gate)
        {
            snapshot = entries;
            building = indexing;
        }

        var mruOrder = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
        if (mru is not null)
        {
            for (var i = 0; i < mru.Count; i++)
            {
                if (!string.IsNullOrWhiteSpace(mru[i]) && !mruOrder.ContainsKey(mru[i]))
                {
                    mruOrder[mru[i]] = i;
                }
            }
        }

        var results = new JsonArray();
        if (query.Length > 0)
        {
            var scored = new List<(int Score, int MruIndex, Entry Entry)>();
            foreach (var entry in snapshot)
            {
                var rank = Rank(entry, query);
                if (rank < 0) continue;
                var mruIndex = mruOrder.TryGetValue(entry.Launch, out var idx) ? idx : int.MaxValue;
                var score = rank * 2 - (mruIndex < int.MaxValue ? 1 : 0);
                scored.Add((score, mruIndex, entry));
            }
            scored.Sort((a, b) =>
            {
                if (a.Score != b.Score) return a.Score.CompareTo(b.Score);
                if (a.MruIndex != b.MruIndex) return a.MruIndex.CompareTo(b.MruIndex);
                if (a.Entry.IsApp != b.Entry.IsApp) return a.Entry.IsApp ? -1 : 1;
                var byLength = a.Entry.Name.Length.CompareTo(b.Entry.Name.Length);
                if (byLength != 0) return byLength;
                return string.Compare(a.Entry.Name, b.Entry.Name, StringComparison.OrdinalIgnoreCase);
            });
            foreach (var item in scored)
            {
                results.Add(new JsonObject
                {
                    ["kind"] = item.Entry.IsApp ? "app" : KindOf(item.Entry.Launch),
                    ["name"] = item.Entry.Name,
                    ["detail"] = item.Entry.Detail,
                    ["launch"] = item.Entry.Launch
                });
                if (results.Count == 8) break;
            }
        }

        return new JsonObject
        {
            ["id"] = id,
            ["results"] = results,
            ["indexing"] = building,
            ["count"] = snapshot.Count
        };
    }

    private static int Rank(Entry entry, string query)
    {
        var name = entry.Name.ToLowerInvariant();
        var q = query.ToLowerInvariant();
        if (name == q) return 0;
        if (name.StartsWith(q, StringComparison.Ordinal)) return 1;
        foreach (var word in name.Split(new[] { ' ', '-', '_', '.', '(', ')', '[', ']' }, StringSplitOptions.RemoveEmptyEntries))
        {
            if (word.StartsWith(q, StringComparison.Ordinal)) return 2;
        }
        if (name.Contains(q, StringComparison.Ordinal)) return 3;
        if (entry.Detail.ToLowerInvariant().Contains(q, StringComparison.Ordinal)) return 4;
        return -1;
    }

    private static string KindOf(string launch)
    {
        try
        {
            return Directory.Exists(launch) ? "folder" : "file";
        }
        catch (Exception ex)
        {
            Protocol.Log($"kind check failed for {launch}: {ex.Message}");
            return "file";
        }
    }

    private static void CollectApps(List<Entry> into, Dictionary<string, AppListEntry> appsByAumid)
    {
        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        try
        {
            var manager = new PackageManager();
            foreach (var package in manager.FindPackagesForUser(string.Empty))
            {
                try
                {
                    if (package.IsFramework || package.IsResourcePackage) continue;
                    var apps = package.GetAppListEntriesAsync().GetAwaiter().GetResult();
                    foreach (var app in apps)
                    {
                        var name = app.DisplayInfo.DisplayName;
                        var aumid = app.AppUserModelId;
                        if (string.IsNullOrWhiteSpace(name) || string.IsNullOrWhiteSpace(aumid)) continue;
                        appsByAumid.TryAdd(aumid, app);
                        if (!seen.Add(name)) continue;
                        into.Add(new Entry(name, "App", aumid, true));
                    }
                }
                catch (Exception ex)
                {
                    Protocol.Log($"app list failed: {ex.Message}");
                }
            }
        }
        catch (Exception ex)
        {
            Protocol.Log($"package manager unavailable: {ex.Message}");
        }

        foreach (var root in new[]
                 {
                     Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.StartMenu), "Programs"),
                     Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.CommonStartMenu), "Programs")
                 })
        {
            try
            {
                if (!Directory.Exists(root)) continue;
                WalkDirectory(root, "*.lnk", null, file =>
                {
                    var name = Path.GetFileNameWithoutExtension(file);
                    if (string.IsNullOrWhiteSpace(name)) return;
                    if (!seen.Add(name)) return;
                    into.Add(new Entry(name, "App", file, true));
                });
            }
            catch (Exception ex)
            {
                Protocol.Log($"start menu scan failed: {ex.Message}");
            }
        }
    }

    private static void CollectFiles(List<Entry> into)
    {
        var roots = new List<string>();
        foreach (var (_, folder) in UserFolders)
        {
            var path = Environment.GetFolderPath(folder);
            if (!string.IsNullOrEmpty(path)) roots.Add(path);
        }
        var downloads = ResolveDownloadsFolder();
        if (!string.IsNullOrEmpty(downloads)) roots.Add(downloads);

        foreach (var root in roots.Distinct(StringComparer.OrdinalIgnoreCase))
        {
            try
            {
                if (!Directory.Exists(root)) continue;
                Action<string> addEntry = entryPath =>
                {
                    var name = Path.GetFileName(entryPath);
                    if (string.IsNullOrWhiteSpace(name)) return;
                    var detail = Path.GetDirectoryName(entryPath) ?? string.Empty;
                    into.Add(new Entry(name, detail, entryPath, false));
                };
                WalkDirectory(root, "*", addEntry, addEntry);
            }
            catch (Exception ex)
            {
                Protocol.Log($"folder scan failed: {ex.Message}");
            }
        }
    }

    private static void WalkDirectory(string root, string filePattern, Action<string>? onDir, Action<string> onFile)
    {
        var stack = new Stack<string>();
        stack.Push(root);
        while (stack.Count > 0)
        {
            var dir = stack.Pop();
            try
            {
                foreach (var file in Directory.EnumerateFiles(dir, filePattern, FlatOptions))
                {
                    onFile(file);
                }
            }
            catch (Exception ex)
            {
                Protocol.Log($"file enumeration failed in {dir}: {ex.Message}");
            }

            IEnumerable<string> subdirs;
            try
            {
                subdirs = Directory.EnumerateDirectories(dir, "*", FlatOptions);
            }
            catch (Exception ex)
            {
                Protocol.Log($"directory enumeration failed in {dir}: {ex.Message}");
                continue;
            }
            foreach (var sub in subdirs)
            {
                var name = Path.GetFileName(sub);
                if (SkippedDirectories.Contains(name)) continue;
                onDir?.Invoke(sub);
                stack.Push(sub);
            }
        }
    }

    private static string ResolveDownloadsFolder()
    {
        if (SHGetKnownFolderPath(FolderIdDownloads, 0, IntPtr.Zero, out var ptr) == 0 && ptr != IntPtr.Zero)
        {
            try
            {
                var path = Marshal.PtrToStringUni(ptr);
                if (!string.IsNullOrWhiteSpace(path)) return path;
            }
            finally
            {
                Marshal.FreeCoTaskMem(ptr);
            }
        }
        return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), "Downloads");
    }

    [DllImport("shell32.dll")]
    private static extern int SHGetKnownFolderPath([MarshalAs(UnmanagedType.LPStruct)] Guid rfid, uint dwFlags, IntPtr hToken, out IntPtr ppszPath);
}
