using System.Collections.Concurrent;
using System.Diagnostics;
using System.Runtime.InteropServices;

namespace BeamBridge;

internal sealed class AppIconExtractor
{
    private const int MaxCacheEntries = 100;
    private const uint SHGFI_ICON = 0x000000100;
    private const uint SHGFI_SMALLICON = 0x000000001;
    private const uint DIB_RGB_COLORS = 0;
    private const int BI_RGB = 0;

    private readonly ConcurrentDictionary<string, string?> cache = new(StringComparer.OrdinalIgnoreCase);

    public string? ExtractExeIconBase64(string exePath)
    {
        if (string.IsNullOrWhiteSpace(exePath)) return null;
        if (cache.TryGetValue(exePath, out var cached)) return cached;

        string? result = null;
        try
        {
            var pixels = ExtractSmallIconBgra(exePath);
            if (pixels is { } bmp)
            {
                var base64 = ImageCodec.BgraToPngBase64Async(bmp.Pixels, bmp.Width, bmp.Height)
                    .GetAwaiter()
                    .GetResult();
                if (!string.IsNullOrEmpty(base64))
                {
                    result = $"data:image/png;base64,{base64}";
                }
            }
        }
        catch (Exception ex)
        {
            Protocol.Log($"app icon extract failed: {ex.Message}");
        }

        if (cache.Count >= MaxCacheEntries)
        {
            cache.Clear();
        }
        cache[exePath] = result;
        return result;
    }

    public static string ResolveFriendlyAppName(string exePath)
    {
        try
        {
            var info = FileVersionInfo.GetVersionInfo(exePath);
            if (!string.IsNullOrWhiteSpace(info.FileDescription))
            {
                return info.FileDescription.Trim();
            }
            if (!string.IsNullOrWhiteSpace(info.ProductName))
            {
                return info.ProductName.Trim();
            }
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or System.ComponentModel.Win32Exception or ArgumentException)
        {
            return Path.GetFileNameWithoutExtension(exePath);
        }
        return Path.GetFileNameWithoutExtension(exePath);
    }

    private static (byte[] Pixels, int Width, int Height)? ExtractSmallIconBgra(string exePath)
    {
        var shfi = new SHFILEINFO();
        var handle = SHGetFileInfoW(exePath, 0, ref shfi, (uint)Marshal.SizeOf<SHFILEINFO>(), SHGFI_ICON | SHGFI_SMALLICON);
        if (handle == IntPtr.Zero || shfi.hIcon == IntPtr.Zero) return null;

        try
        {
            return IconHandleToBgra(shfi.hIcon);
        }
        finally
        {
            DestroyIcon(shfi.hIcon);
        }
    }

    private static (byte[] Pixels, int Width, int Height)? IconHandleToBgra(IntPtr hIcon)
    {
        if (!GetIconInfo(hIcon, out var iconInfo)) return null;
        try
        {
            var bitmapHandle = iconInfo.hbmColor != IntPtr.Zero ? iconInfo.hbmColor : iconInfo.hbmMask;
            if (bitmapHandle == IntPtr.Zero || GetObject(bitmapHandle, Marshal.SizeOf<BITMAP>(), out var bmp) == 0)
            {
                return null;
            }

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
        biCompression = BI_RGB,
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
