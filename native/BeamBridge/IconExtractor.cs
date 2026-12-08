using System.Collections.Concurrent;
using System.Runtime.InteropServices;
using System.Text.Json.Nodes;
using Windows.Foundation;

namespace BeamBridge;

internal sealed class IconExtractor : IDisposable
{
    private const int MaxCacheEntries = 300;
    private const uint SHGFI_ICON = 0x000000100;
    private const uint SHGFI_SMALLICON = 0x000000001;
    private const uint SHGFI_USEFILEATTRIBUTES = 0x000000010;
    private const uint FILE_ATTRIBUTE_NORMAL = 0x00000080;
    private const uint FILE_ATTRIBUTE_DIRECTORY = 0x00000010;
    private const uint DIB_RGB_COLORS = 0;
    private const int BI_RGB = 0;

    private readonly ConcurrentDictionary<string, string?> cache = new(StringComparer.Ordinal);
    private readonly BlockingCollection<Action> staQueue = new();
    private readonly Thread staThread;

    public IconExtractor()
    {
        staThread = new Thread(RunStaLoop)
        {
            IsBackground = true,
            Name = "BeamBridge.IconSTA"
        };
        staThread.SetApartmentState(ApartmentState.STA);
        staThread.Start();
    }

    public async Task<JsonObject> GetIconsAsync(JsonNode? id, JsonArray? items, SearchIndex search)
    {
        var icons = new JsonObject();
        if (items is not null)
        {
            foreach (var item in items)
            {
                if (item is not JsonObject obj) continue;
                var key = obj["key"]?.GetValue<string>();
                var kind = obj["kind"]?.GetValue<string>();
                var launch = obj["launch"]?.GetValue<string>();
                if (string.IsNullOrEmpty(key) || string.IsNullOrEmpty(kind) || string.IsNullOrEmpty(launch)) continue;

                var dataUrl = await ResolveAsync(key, kind, launch, search);
                if (dataUrl is not null)
                {
                    icons[key] = dataUrl;
                }
            }
        }

        return new JsonObject
        {
            ["id"] = id,
            ["ok"] = true,
            ["icons"] = icons
        };
    }

    public void Dispose()
    {
        staQueue.CompleteAdding();
    }

    private async Task<string?> ResolveAsync(string key, string kind, string launch, SearchIndex search)
    {
        if (cache.TryGetValue(key, out var cached))
        {
            return cached;
        }

        string? base64 = null;
        if (kind == "app" && !launch.EndsWith(".lnk", StringComparison.OrdinalIgnoreCase))
        {
            var entry = search.FindAppEntry(launch);
            if (entry is not null)
            {
                try
                {
                    var logo = entry.DisplayInfo.GetLogo(new Size(32, 32));
                    base64 = await ImageCodec.ToPngBase64Async(logo);
                }
                catch (Exception ex)
                {
                    Protocol.Log($"app logo failed for {launch}: {ex.Message}");
                }
            }
        }
        else if (kind == "folder")
        {
            var byAttrs = key == "folder" || !Directory.Exists(launch);
            var target = byAttrs ? "folder" : launch;
            base64 = await RunStaAsync(() => ExtractShellIconBgra(target, FILE_ATTRIBUTE_DIRECTORY, byAttrs));
        }
        else
        {
            var byAttrs = key.StartsWith("ext:", StringComparison.Ordinal);
            var target = byAttrs ? "file" + key[4..] : launch;
            base64 = await RunStaAsync(() => ExtractShellIconBgra(target, FILE_ATTRIBUTE_NORMAL, byAttrs));
        }

        var dataUrl = base64 is null ? null : $"data:image/png;base64,{base64}";
        if (cache.Count >= MaxCacheEntries)
        {
            cache.Clear();
        }
        cache[key] = dataUrl;
        return dataUrl;
    }

    private void RunStaLoop()
    {
        foreach (var work in staQueue.GetConsumingEnumerable())
        {
            try
            {
                work();
            }
            catch (Exception ex)
            {
                Protocol.Log($"icon sta failed: {ex.Message}");
            }
        }
    }

    private Task<string?> RunStaAsync(Func<(byte[] Pixels, int Width, int Height)?> extract)
    {
        var tcs = new TaskCompletionSource<(byte[] Pixels, int Width, int Height)?>(TaskCreationOptions.RunContinuationsAsynchronously);
        try
        {
            staQueue.Add(() =>
            {
                try
                {
                    tcs.TrySetResult(extract());
                }
                catch (Exception ex)
                {
                    Protocol.Log($"shell icon extract failed: {ex.Message}");
                    tcs.TrySetResult(null);
                }
            });
        }
        catch (Exception ex)
        {
            Protocol.Log($"icon sta enqueue failed: {ex.Message}");
            tcs.TrySetResult(null);
        }

        return tcs.Task.ContinueWith(
            t => t.Result is { } img ? ImageCodec.BgraToPngBase64Async(img.Pixels, img.Width, img.Height) : Task.FromResult<string?>(null),
            TaskScheduler.Default).Unwrap();
    }

    private static (byte[] Pixels, int Width, int Height)? ExtractShellIconBgra(string path, uint attributes, bool useAttributes)
    {
        var flags = SHGFI_ICON | SHGFI_SMALLICON | (useAttributes ? SHGFI_USEFILEATTRIBUTES : 0);
        var info = new SHFILEINFO();
        var result = SHGetFileInfoW(path, attributes, ref info, (uint)Marshal.SizeOf<SHFILEINFO>(), flags);
        if (result == IntPtr.Zero || info.hIcon == IntPtr.Zero)
        {
            return null;
        }

        try
        {
            return IconToBgra(info.hIcon);
        }
        finally
        {
            DestroyIcon(info.hIcon);
        }
    }

    private static (byte[] Pixels, int Width, int Height)? IconToBgra(IntPtr hIcon)
    {
        if (!GetIconInfo(hIcon, out var iconInfo))
        {
            return null;
        }

        try
        {
            var refBitmap = iconInfo.hbmColor != IntPtr.Zero ? iconInfo.hbmColor : iconInfo.hbmMask;
            if (refBitmap == IntPtr.Zero) return null;

            if (GetObject(refBitmap, Marshal.SizeOf<BITMAP>(), out var bmp) == 0) return null;
            var width = bmp.bmWidth;
            var height = iconInfo.hbmColor != IntPtr.Zero ? bmp.bmHeight : bmp.bmHeight / 2;
            if (width <= 0 || height <= 0 || width > 128 || height > 128) return null;

            var hdc = GetDC(IntPtr.Zero);
            if (hdc == IntPtr.Zero) return null;
            try
            {
                var pixels = new byte[width * height * 4];
                var bmi = CreateBgraBitmapInfo(width, height);

                if (iconInfo.hbmColor != IntPtr.Zero)
                {
                    if (GetDIBits(hdc, iconInfo.hbmColor, 0, (uint)height, pixels, ref bmi, DIB_RGB_COLORS) == 0)
                    {
                        return null;
                    }

                    var hasAlpha = false;
                    for (var i = 3; i < pixels.Length; i += 4)
                    {
                        if (pixels[i] != 0)
                        {
                            hasAlpha = true;
                            break;
                        }
                    }

                    if (!hasAlpha && iconInfo.hbmMask != IntPtr.Zero)
                    {
                        ApplyMaskAlpha(hdc, iconInfo.hbmMask, width, height, pixels);
                    }
                }
                else if (iconInfo.hbmMask != IntPtr.Zero)
                {
                    ApplyMaskAlpha(hdc, iconInfo.hbmMask, width, height, pixels);
                }

                return (pixels, width, height);
            }
            finally
            {
                ReleaseDC(IntPtr.Zero, hdc);
            }
        }
        finally
        {
            if (iconInfo.hbmColor != IntPtr.Zero) DeleteObject(iconInfo.hbmColor);
            if (iconInfo.hbmMask != IntPtr.Zero) DeleteObject(iconInfo.hbmMask);
        }
    }

    private static BITMAPINFOHEADER CreateBgraBitmapInfo(int width, int height) => new()
    {
        biSize = (uint)Marshal.SizeOf<BITMAPINFOHEADER>(),
        biWidth = width,
        biHeight = -height,
        biPlanes = 1,
        biBitCount = 32,
        biCompression = BI_RGB
    };

    private static void ApplyMaskAlpha(IntPtr hdc, IntPtr hbmMask, int width, int height, byte[] pixels)
    {
        var mask = new byte[width * height * 4];
        var bmi = CreateBgraBitmapInfo(width, height);

        if (GetDIBits(hdc, hbmMask, 0, (uint)height, mask, ref bmi, DIB_RGB_COLORS) == 0)
        {
            for (var i = 3; i < pixels.Length; i += 4) pixels[i] = 255;
            return;
        }

        for (var i = 0; i < pixels.Length; i += 4)
        {
            pixels[i + 3] = mask[i] == 0 ? (byte)255 : (byte)0;
        }
    }

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    private struct SHFILEINFO
    {
        public IntPtr hIcon;
        public int iIcon;
        public uint dwAttributes;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 260)]
        public string szDisplayName;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 80)]
        public string szTypeName;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct ICONINFO
    {
        public bool fIcon;
        public int xHotspot;
        public int yHotspot;
        public IntPtr hbmMask;
        public IntPtr hbmColor;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct BITMAP
    {
        public int bmType;
        public int bmWidth;
        public int bmHeight;
        public int bmWidthBytes;
        public ushort bmPlanes;
        public ushort bmBitsPixel;
        public IntPtr bmBits;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct BITMAPINFOHEADER
    {
        public uint biSize;
        public int biWidth;
        public int biHeight;
        public ushort biPlanes;
        public ushort biBitCount;
        public int biCompression;
        public uint biSizeImage;
        public int biXPelsPerMeter;
        public int biYPelsPerMeter;
        public uint biClrUsed;
        public uint biClrImportant;
    }

    [DllImport("shell32.dll", CharSet = CharSet.Unicode)]
    private static extern IntPtr SHGetFileInfoW(string pszPath, uint dwFileAttributes, ref SHFILEINFO psfi, uint cbFileInfo, uint uFlags);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool DestroyIcon(IntPtr hIcon);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool GetIconInfo(IntPtr hIcon, out ICONINFO piconinfo);

    [DllImport("gdi32.dll", CharSet = CharSet.Unicode)]
    private static extern int GetObject(IntPtr h, int c, out BITMAP pv);

    [DllImport("user32.dll")]
    private static extern IntPtr GetDC(IntPtr hWnd);

    [DllImport("user32.dll")]
    private static extern int ReleaseDC(IntPtr hWnd, IntPtr hDC);

    [DllImport("gdi32.dll")]
    private static extern int GetDIBits(IntPtr hdc, IntPtr hbm, uint start, uint cLines, [Out] byte[] lpvBits, ref BITMAPINFOHEADER lpbmi, uint usage);

    [DllImport("gdi32.dll")]
    private static extern bool DeleteObject(IntPtr ho);
}
