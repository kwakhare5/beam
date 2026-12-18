using System.Runtime.InteropServices;
using System.Text.Json.Nodes;

namespace BeamBridge;

internal static class MonitorGeometry
{
    private const uint ABM_GETTASKBARPOS = 0x00000005;
    private const uint MONITOR_DEFAULTTOPRIMARY = 1;
    private const uint MONITOR_DEFAULTTONEAREST = 2;

    public static JsonObject GetSnapshot(int? x = null, int? y = null)
    {
        var monitor = x.HasValue && y.HasValue
            ? MonitorFromPoint(new POINT { X = x.Value, Y = y.Value }, MONITOR_DEFAULTTONEAREST)
            : MonitorFromPoint(new POINT { X = 0, Y = 0 }, MONITOR_DEFAULTTOPRIMARY);

        var info = new MONITORINFO { cbSize = (uint)Marshal.SizeOf<MONITORINFO>() };
        if (monitor == IntPtr.Zero || !GetMonitorInfo(monitor, ref info))
        {
            return new JsonObject { ["ok"] = false, ["error"] = "Monitor info unavailable" };
        }

        var taskbar = new APPBARDATA { cbSize = (uint)Marshal.SizeOf<APPBARDATA>() };
        var hasTaskbar = SHAppBarMessage(ABM_GETTASKBARPOS, ref taskbar) != IntPtr.Zero;

        var result = new JsonObject
        {
            ["ok"] = true,
            ["monitor"] = RectToJson(info.rcMonitor),
            ["workArea"] = RectToJson(info.rcWork),
            ["primary"] = (info.dwFlags & 1) != 0,
        };

        if (hasTaskbar)
        {
            result["taskbar"] = new JsonObject
            {
                ["edge"] = EdgeName(taskbar.uEdge),
                ["rect"] = RectToJson(taskbar.rc),
            };
        }

        return result;
    }

    private static string EdgeName(uint edge) => edge switch
    {
        0 => "left",
        1 => "top",
        2 => "right",
        3 => "bottom",
        _ => "bottom",
    };

    private static JsonObject RectToJson(FullscreenWatcher.RECT rect) => new()
    {
        ["left"] = rect.Left,
        ["top"] = rect.Top,
        ["right"] = rect.Right,
        ["bottom"] = rect.Bottom,
        ["width"] = rect.Right - rect.Left,
        ["height"] = rect.Bottom - rect.Top,
    };

    [StructLayout(LayoutKind.Sequential)]
    private struct POINT
    {
        public int X;
        public int Y;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct MONITORINFO
    {
        public uint cbSize;
        public FullscreenWatcher.RECT rcMonitor;
        public FullscreenWatcher.RECT rcWork;
        public uint dwFlags;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct APPBARDATA
    {
        public uint cbSize;
        public IntPtr hWnd;
        public uint uCallbackMessage;
        public uint uEdge;
        public FullscreenWatcher.RECT rc;
        public IntPtr lParam;
    }

    [DllImport("user32.dll")]
    private static extern IntPtr MonitorFromPoint(POINT pt, uint flags);

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    private static extern bool GetMonitorInfo(IntPtr monitor, ref MONITORINFO info);

    [DllImport("shell32.dll")]
    private static extern IntPtr SHAppBarMessage(uint dwMessage, ref APPBARDATA pData);
}
