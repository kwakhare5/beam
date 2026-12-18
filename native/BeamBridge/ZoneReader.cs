using System.Runtime.InteropServices;
using System.Text;
using Microsoft.Win32.SafeHandles;

namespace BeamBridge;

internal static class ZoneReader
{
    private static readonly Guid FolderIdDownloads = new("374DE290-123F-4565-9164-39C4925E467B");
    private const uint GENERIC_READ = 0x80000000;
    private const uint FILE_SHARE_READ = 0x00000001;
    private const uint FILE_SHARE_WRITE = 0x00000002;
    private const uint FILE_SHARE_DELETE = 0x00000004;
    private const uint OPEN_EXISTING = 3;
    private const uint FILE_ATTRIBUTE_NORMAL = 0x00000080;
    private const int MaxZoneBytes = 32 * 1024;

    public static string GetDownloadsPath()
    {
        var hr = SHGetKnownFolderPath(FolderIdDownloads, 0, IntPtr.Zero, out var pszPath);
        if (hr == 0 && pszPath != IntPtr.Zero)
        {
            try
            {
                var path = Marshal.PtrToStringUni(pszPath);
                if (!string.IsNullOrWhiteSpace(path))
                {
                    return path;
                }
            }
            finally
            {
                Marshal.FreeCoTaskMem(pszPath);
            }
        }

        return Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.UserProfile),
            "Downloads");
    }

    public static string? ReadZoneIdentifier(string filePath)
    {
        if (string.IsNullOrWhiteSpace(filePath) || filePath.Contains('\0'))
        {
            return null;
        }

        var adsPath = $"{filePath}:Zone.Identifier";
        using SafeFileHandle handle = CreateFileW(
            adsPath,
            GENERIC_READ,
            FILE_SHARE_READ | FILE_SHARE_WRITE | FILE_SHARE_DELETE,
            IntPtr.Zero,
            OPEN_EXISTING,
            FILE_ATTRIBUTE_NORMAL,
            IntPtr.Zero);

        if (handle.IsInvalid)
        {
            return null;
        }

        try
        {
            using var stream = new FileStream(handle, FileAccess.Read, 4096, isAsync: false);
            var buffer = new byte[MaxZoneBytes];
            var total = 0;
            while (total < buffer.Length)
            {
                var read = stream.Read(buffer, total, buffer.Length - total);
                if (read == 0) break;
                total += read;
            }
            return total > 0 ? Encoding.UTF8.GetString(buffer, 0, total) : null;
        }
        catch
        {
            return null;
        }
    }

    [DllImport("shell32.dll")]
    private static extern int SHGetKnownFolderPath(
        [MarshalAs(UnmanagedType.LPStruct)] Guid rfid,
        uint dwFlags,
        IntPtr hToken,
        out IntPtr ppszPath);

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern SafeFileHandle CreateFileW(
        string lpFileName,
        uint dwDesiredAccess,
        uint dwShareMode,
        IntPtr lpSecurityAttributes,
        uint dwCreationDisposition,
        uint dwFlagsAndAttributes,
        IntPtr hTemplateFile);
}
