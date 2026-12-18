using System.ComponentModel;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.Json.Nodes;

namespace BeamBridge;

internal sealed class ClipboardWatcher : IDisposable
{
    private const int WM_CLIPBOARDUPDATE = 0x031D;
    private const int WM_CLOSE = 0x0010;
    private const int WM_DESTROY = 0x0002;
    private const int WM_QUIT = 0x0012;
    private const uint EVENT_SYSTEM_FOREGROUND = 0x0003;
    private const uint WINEVENT_OUTOFCONTEXT = 0x0000;
    private const uint WINEVENT_SKIPOWNPROCESS = 0x0002;
    private const uint CF_DIB = 8;
    private const uint CF_UNICODETEXT = 13;
    private const uint CF_HDROP = 15;
    private const uint GMEM_MOVEABLE = 0x0002;
    private const uint PROCESS_QUERY_LIMITED_INFORMATION = 0x1000;
    private const uint TH32CS_SNAPPROCESS = 0x00000002;
    private const int MaxTextLength = 512 * 1024;
    private const int MaxImageDibBytes = 12 * 1024 * 1024;
    private const uint INPUT_KEYBOARD = 1;
    private const uint KEYEVENTF_KEYUP = 0x0002;
    private const ushort VK_CONTROL = 0x11;
    private const ushort VK_V = 0x56;
    private const string ClassName = "BeamClipboardWatcher";

    private static readonly IntPtr HwndMessage = new(-3);

    private readonly AppIconExtractor iconExtractor = new();
    private readonly ManualResetEventSlim ready = new(false);
    private readonly object gate = new();
    private readonly uint selfPid = (uint)Environment.ProcessId;
    private readonly uint parentPid;
    private readonly uint excludeFormat;
    private readonly uint canIncludeFormat;

    private Thread? thread;
    private uint threadId;
    private IntPtr window;
    private IntPtr foregroundHook;
    private WndProcDelegate? wndProcKeepAlive;
    private WinEventDelegate? winEventKeepAlive;
    private IntPtr lastExternalHwnd;
    private uint suppressedSequence;
    private bool disposed;

    public ClipboardWatcher()
    {
        parentPid = ResolveParentPid(selfPid);
        excludeFormat = RegisterClipboardFormatW("ExcludeClipboardContentFromMonitorProcessing");
        canIncludeFormat = RegisterClipboardFormatW("CanIncludeInClipboardHistory");
    }

    public void Start()
    {
        var currentFg = GetForegroundWindow();
        if (currentFg != IntPtr.Zero && !IsBeamWindow(currentFg))
        {
            lastExternalHwnd = currentFg;
        }

        thread = new Thread(Run)
        {
            IsBackground = true,
            Name = "clipboard",
        };
        thread.SetApartmentState(ApartmentState.STA);
        thread.Start();
        if (!ready.Wait(3000))
        {
            Protocol.Log("clipboard watcher did not start");
        }
    }

    public bool CopyPayload(string kind, string? textContent, IReadOnlyList<string>? filePaths, string? imagePath, out string error)
    {
        if (kind == "file" && filePaths is { Count: > 0 })
        {
            var ok = FileClipboard.Copy(filePaths, out error);
            if (ok)
            {
                lock (gate)
                {
                    suppressedSequence = GetClipboardSequenceNumber();
                }
            }
            return ok;
        }

        if (kind == "image" && !string.IsNullOrWhiteSpace(imagePath) && File.Exists(imagePath))
        {
            var dib = ImageCodec.DecodePngToBgraAsync(imagePath).GetAwaiter().GetResult();
            if (dib is null)
            {
                error = "failed to decode clipboard image";
                return false;
            }
            return WriteBytesToClipboard(CF_DIB, dib, out error);
        }

        if (textContent is null)
        {
            error = "textContent is required";
            return false;
        }

        var bytes = Encoding.Unicode.GetBytes(textContent + '\0');
        return WriteBytesToClipboard(CF_UNICODETEXT, bytes, out error);
    }

    public bool PastePayload(string kind, string? textContent, IReadOnlyList<string>? filePaths, string? imagePath, out string error)
    {
        if (!CopyPayload(kind, textContent, filePaths, imagePath, out error))
        {
            return false;
        }

        IntPtr target;
        lock (gate)
        {
            target = lastExternalHwnd;
        }

        if (target == IntPtr.Zero || !IsWindow(target))
        {
            var fg = GetForegroundWindow();
            if (fg != IntPtr.Zero && !IsBeamWindow(fg))
            {
                target = fg;
            }
        }

        if (target != IntPtr.Zero && IsWindow(target))
        {
            RestoreFocus(target);
            Thread.Sleep(60);
            SendCtrlV();
        }

        return true;
    }

    public void Dispose()
    {
        if (disposed) return;
        disposed = true;
        var worker = thread;
        if (worker is null || !worker.IsAlive)
        {
            ready.Dispose();
            return;
        }

        if (window != IntPtr.Zero)
        {
            PostMessage(window, WM_CLOSE, IntPtr.Zero, IntPtr.Zero);
        }
        else if (threadId != 0)
        {
            PostThreadMessage(threadId, WM_QUIT, IntPtr.Zero, IntPtr.Zero);
        }

        if (!worker.Join(1500))
        {
            Protocol.Log("clipboard thread did not exit");
            return;
        }
        ready.Dispose();
    }

    private void Run()
    {
        try
        {
            threadId = GetCurrentThreadId();
            wndProcKeepAlive = OnMessage;
            winEventKeepAlive = OnWinEvent;

            var wc = new WNDCLASSEX
            {
                cbSize = (uint)Marshal.SizeOf<WNDCLASSEX>(),
                lpfnWndProc = Marshal.GetFunctionPointerForDelegate(wndProcKeepAlive),
                hInstance = GetModuleHandle(null),
                lpszClassName = ClassName,
            };
            if (RegisterClassEx(ref wc) == 0)
            {
                Protocol.Log($"clipboard class failed: {Marshal.GetLastWin32Error()}");
                return;
            }

            window = CreateWindowEx(0, ClassName, string.Empty, 0, 0, 0, 0, 0, HwndMessage, IntPtr.Zero, wc.hInstance, IntPtr.Zero);
            if (window == IntPtr.Zero)
            {
                Protocol.Log($"clipboard window failed: {Marshal.GetLastWin32Error()}");
                return;
            }

            if (!AddClipboardFormatListener(window))
            {
                Protocol.Log($"clipboard listener failed: {Marshal.GetLastWin32Error()}");
            }

            foregroundHook = SetWinEventHook(
                EVENT_SYSTEM_FOREGROUND,
                EVENT_SYSTEM_FOREGROUND,
                IntPtr.Zero,
                winEventKeepAlive,
                0,
                0,
                WINEVENT_OUTOFCONTEXT | WINEVENT_SKIPOWNPROCESS);

            ready.Set();
            while (GetMessage(out var message, IntPtr.Zero, 0, 0) > 0)
            {
                TranslateMessage(ref message);
                DispatchMessage(ref message);
            }
        }
        catch (Exception ex)
        {
            Protocol.Log($"clipboard watcher failed: {ex.Message}");
        }
        finally
        {
            if (foregroundHook != IntPtr.Zero)
            {
                UnhookWinEvent(foregroundHook);
                foregroundHook = IntPtr.Zero;
            }
            if (window != IntPtr.Zero)
            {
                RemoveClipboardFormatListener(window);
                DestroyWindow(window);
                window = IntPtr.Zero;
            }
            ready.Set();
        }
    }

    private IntPtr OnMessage(IntPtr hwnd, uint message, IntPtr wParam, IntPtr lParam)
    {
        switch (message)
        {
            case WM_CLIPBOARDUPDATE:
                HandleClipboardUpdate();
                return IntPtr.Zero;
            case WM_CLOSE:
            case WM_DESTROY:
                PostQuitMessage(0);
                return IntPtr.Zero;
            default:
                return DefWindowProc(hwnd, message, wParam, lParam);
        }
    }

    private void OnWinEvent(IntPtr hook, uint eventType, IntPtr hwnd, int idObject, int idChild, uint thread, uint time)
    {
        if (disposed || hwnd == IntPtr.Zero) return;
        if (!IsBeamWindow(hwnd) && IsWindowVisible(hwnd))
        {
            lock (gate)
            {
                lastExternalHwnd = hwnd;
            }
        }
    }

    private void HandleClipboardUpdate()
    {
        var seq = GetClipboardSequenceNumber();
        lock (gate)
        {
            if (suppressedSequence != 0 && seq == suppressedSequence)
            {
                suppressedSequence = 0;
                return;
            }
        }

        var sourceHwnd = ResolveSourceHwnd();
        var (sourceApp, exeName, exePath) = ResolveAppIdentity(sourceHwnd);

        if (!OpenClipboardWithRetry(out _)) return;

        string? kind = null;
        string? textContent = null;
        List<string>? filePaths = null;
        string? imageBase64 = null;
        int imageWidth = 0;
        int imageHeight = 0;
        var windowsExcludeHint = false;

        try
        {
            if (IsExcludedByClipboardFlags())
            {
                windowsExcludeHint = true;
            }
            else if (IsClipboardFormatAvailable(CF_HDROP))
            {
                filePaths = ReadDropFiles();
                if (filePaths.Count > 0)
                {
                    kind = "file";
                }
            }
            else if (IsClipboardFormatAvailable(CF_UNICODETEXT))
            {
                textContent = ReadUnicodeText();
                if (!string.IsNullOrWhiteSpace(textContent))
                {
                    kind = "text";
                }
            }
            else if (IsClipboardFormatAvailable(CF_DIB))
            {
                var dibPng = ReadDibAsPng();
                if (dibPng is { } img)
                {
                    kind = "image";
                    imageBase64 = img.Base64;
                    imageWidth = img.Width;
                    imageHeight = img.Height;
                }
            }
        }
        finally
        {
            CloseClipboard();
        }

        if (!windowsExcludeHint && kind is null) return;

        var iconB64 = !string.IsNullOrWhiteSpace(exePath) ? iconExtractor.ExtractExeIconBase64(exePath) : null;
        var payload = new JsonObject
        {
            ["kind"] = windowsExcludeHint ? "excluded" : kind,
            ["sourceApp"] = sourceApp,
            ["exeName"] = exeName,
            ["sourceIconB64"] = iconB64,
            ["windowsExcludeHint"] = windowsExcludeHint,
        };

        if (!windowsExcludeHint)
        {
            if (textContent is not null) payload["textContent"] = textContent;
            if (filePaths is not null)
            {
                var arr = new JsonArray();
                foreach (var p in filePaths) arr.Add(p);
                payload["filePaths"] = arr;
            }
            if (imageBase64 is not null)
            {
                payload["imageBase64"] = imageBase64;
                payload["imageWidth"] = imageWidth;
                payload["imageHeight"] = imageHeight;
            }
        }

        Protocol.Emit(new JsonObject
        {
            ["evt"] = "clipboard.changed",
            ["payload"] = payload,
        });
    }

    private bool IsExcludedByClipboardFlags()
    {
        if (excludeFormat != 0 && IsClipboardFormatAvailable(excludeFormat))
        {
            return true;
        }

        if (canIncludeFormat != 0 && IsClipboardFormatAvailable(canIncludeFormat))
        {
            var handle = GetClipboardData(canIncludeFormat);
            if (handle != IntPtr.Zero)
            {
                var ptr = GlobalLock(handle);
                if (ptr != IntPtr.Zero)
                {
                    try
                    {
                        var size = (int)GlobalSize(handle);
                        if (size >= 4 && Marshal.ReadInt32(ptr) == 0)
                        {
                            return true;
                        }
                    }
                    finally
                    {
                        GlobalUnlock(handle);
                    }
                }
            }
        }

        return false;
    }

    private static string? ReadUnicodeText()
    {
        var handle = GetClipboardData(CF_UNICODETEXT);
        if (handle == IntPtr.Zero) return null;
        var ptr = GlobalLock(handle);
        if (ptr == IntPtr.Zero) return null;
        try
        {
            var text = Marshal.PtrToStringUni(ptr);
            if (string.IsNullOrEmpty(text)) return null;
            return text.Length > MaxTextLength ? text[..MaxTextLength] : text;
        }
        finally
        {
            GlobalUnlock(handle);
        }
    }

    private static List<string> ReadDropFiles()
    {
        var paths = new List<string>();
        var hDrop = GetClipboardData(CF_HDROP);
        if (hDrop == IntPtr.Zero) return paths;

        var count = DragQueryFileW(hDrop, 0xFFFFFFFF, null, 0);
        for (uint i = 0; i < count; i++)
        {
            var length = DragQueryFileW(hDrop, i, null, 0);
            if (length == 0) continue;
            var buffer = new StringBuilder((int)length + 1);
            if (DragQueryFileW(hDrop, i, buffer, (uint)buffer.Capacity) > 0)
            {
                var path = buffer.ToString();
                if (!string.IsNullOrWhiteSpace(path)) paths.Add(path);
            }
        }
        return paths;
    }

    private static (string Base64, int Width, int Height)? ReadDibAsPng()
    {
        var handle = GetClipboardData(CF_DIB);
        if (handle == IntPtr.Zero) return null;
        var size = (int)GlobalSize(handle);
        if (size < 40 || size > MaxImageDibBytes) return null;

        var ptr = GlobalLock(handle);
        if (ptr == IntPtr.Zero) return null;
        try
        {
            var headerSize = Marshal.ReadInt32(ptr, 0);
            var width = Marshal.ReadInt32(ptr, 4);
            var rawHeight = Marshal.ReadInt32(ptr, 8);
            var bitCount = Marshal.ReadInt16(ptr, 14);
            var compression = Marshal.ReadInt32(ptr, 16);
            var clrUsed = Marshal.ReadInt32(ptr, 32);

            if (headerSize < 40 || width <= 0 || rawHeight == 0 || width > 4096 || Math.Abs(rawHeight) > 4096)
            {
                return null;
            }
            if ((bitCount != 32 && bitCount != 24) || (compression != 0 && compression != 3))
            {
                return null;
            }

            var height = Math.Abs(rawHeight);
            var topDown = rawHeight < 0;
            var masksOffset = compression == 3 && headerSize == 40 ? 12 : 0;
            var paletteBytes = clrUsed > 0 ? clrUsed * 4 : 0;
            var pixelOffset = headerSize + masksOffset + paletteBytes;
            var srcStride = ((width * bitCount + 31) / 32) * 4;
            if (pixelOffset + srcStride * height > size) return null;

            var bgra = new byte[width * height * 4];
            var raw = new byte[size - pixelOffset];
            Marshal.Copy(IntPtr.Add(ptr, pixelOffset), raw, 0, raw.Length);

            for (var y = 0; y < height; y++)
            {
                var srcRow = (topDown ? y : height - 1 - y) * srcStride;
                var dstRow = y * width * 4;
                for (var x = 0; x < width; x++)
                {
                    if (bitCount == 32)
                    {
                        var si = srcRow + x * 4;
                        var di = dstRow + x * 4;
                        bgra[di] = raw[si];
                        bgra[di + 1] = raw[si + 1];
                        bgra[di + 2] = raw[si + 2];
                        bgra[di + 3] = raw[si + 3] == 0 ? (byte)255 : raw[si + 3];
                    }
                    else
                    {
                        var si = srcRow + x * 3;
                        var di = dstRow + x * 4;
                        bgra[di] = raw[si];
                        bgra[di + 1] = raw[si + 1];
                        bgra[di + 2] = raw[si + 2];
                        bgra[di + 3] = 255;
                    }
                }
            }

            var b64 = ImageCodec.BgraToPngBase64Async(bgra, width, height).GetAwaiter().GetResult();
            return string.IsNullOrEmpty(b64) ? null : (b64, width, height);
        }
        finally
        {
            GlobalUnlock(handle);
        }
    }

    private bool WriteBytesToClipboard(uint format, byte[] bytes, out string error)
    {
        var memory = GlobalAlloc(GMEM_MOVEABLE, (UIntPtr)bytes.Length);
        if (memory == IntPtr.Zero)
        {
            error = new Win32Exception(Marshal.GetLastWin32Error()).Message;
            return false;
        }

        var target = GlobalLock(memory);
        if (target == IntPtr.Zero)
        {
            error = new Win32Exception(Marshal.GetLastWin32Error()).Message;
            GlobalFree(memory);
            return false;
        }

        try
        {
            Marshal.Copy(bytes, 0, target, bytes.Length);
        }
        finally
        {
            GlobalUnlock(memory);
        }

        if (!OpenClipboardWithRetry(out error))
        {
            GlobalFree(memory);
            return false;
        }

        try
        {
            if (!EmptyClipboard())
            {
                error = new Win32Exception(Marshal.GetLastWin32Error()).Message;
                GlobalFree(memory);
                return false;
            }

            if (SetClipboardData(format, memory) == IntPtr.Zero)
            {
                error = new Win32Exception(Marshal.GetLastWin32Error()).Message;
                GlobalFree(memory);
                return false;
            }

            lock (gate)
            {
                suppressedSequence = GetClipboardSequenceNumber();
            }
        }
        finally
        {
            CloseClipboard();
        }

        error = string.Empty;
        return true;
    }

    private IntPtr ResolveSourceHwnd()
    {
        var owner = GetClipboardOwner();
        if (owner != IntPtr.Zero && !IsBeamWindow(owner))
        {
            return owner;
        }
        var fg = GetForegroundWindow();
        if (fg != IntPtr.Zero && !IsBeamWindow(fg))
        {
            return fg;
        }
        lock (gate)
        {
            return lastExternalHwnd;
        }
    }

    private (string SourceApp, string ExeName, string ExePath) ResolveAppIdentity(IntPtr hwnd)
    {
        if (hwnd == IntPtr.Zero)
        {
            return ("Windows", string.Empty, string.Empty);
        }

        GetWindowThreadProcessId(hwnd, out var pid);
        if (pid == 0)
        {
            return ("Windows", string.Empty, string.Empty);
        }

        var proc = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid);
        if (proc == IntPtr.Zero)
        {
            return ("Windows", string.Empty, string.Empty);
        }

        try
        {
            var sb = new StringBuilder(1024);
            var len = (uint)sb.Capacity;
            if (!QueryFullProcessImageNameW(proc, 0, sb, ref len))
            {
                return ("Windows", string.Empty, string.Empty);
            }

            var exePath = sb.ToString();
            var exeName = Path.GetFileName(exePath);
            var friendly = AppIconExtractor.ResolveFriendlyAppName(exePath);
            return (string.IsNullOrWhiteSpace(friendly) ? exeName : friendly, exeName, exePath);
        }
        finally
        {
            CloseHandle(proc);
        }
    }

    private bool IsBeamWindow(IntPtr hwnd)
    {
        GetWindowThreadProcessId(hwnd, out var pid);
        return pid == selfPid || (parentPid != 0 && pid == parentPid);
    }

    private static uint ResolveParentPid(uint childPid)
    {
        var snap = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0);
        if (snap == IntPtr.Zero || snap == new IntPtr(-1)) return 0;
        try
        {
            var entry = new PROCESSENTRY32 { dwSize = (uint)Marshal.SizeOf<PROCESSENTRY32>() };
            if (!Process32First(snap, ref entry)) return 0;
            do
            {
                if (entry.th32ProcessID == childPid)
                {
                    return entry.th32ParentProcessID;
                }
            }
            while (Process32Next(snap, ref entry));
        }
        finally
        {
            CloseHandle(snap);
        }
        return 0;
    }

    private static void RestoreFocus(IntPtr target)
    {
        var currentFg = GetForegroundWindow();
        if (currentFg == target) return;

        var fgThread = currentFg != IntPtr.Zero ? GetWindowThreadProcessId(currentFg, out _) : 0;
        var targetThread = GetWindowThreadProcessId(target, out _);
        var currentThread = GetCurrentThreadId();
        var attachedFg = false;
        var attachedTarget = false;

        try
        {
            if (fgThread != 0 && fgThread != currentThread)
            {
                attachedFg = AttachThreadInput(currentThread, fgThread, true);
            }
            if (targetThread != 0 && targetThread != currentThread && targetThread != fgThread)
            {
                attachedTarget = AttachThreadInput(currentThread, targetThread, true);
            }

            if (IsIconic(target))
            {
                ShowWindow(target, 9); // SW_RESTORE
            }
            BringWindowToTop(target);
            SetForegroundWindow(target);
        }
        finally
        {
            if (attachedTarget) AttachThreadInput(currentThread, targetThread, false);
            if (attachedFg) AttachThreadInput(currentThread, fgThread, false);
        }
    }

    private static void SendCtrlV()
    {
        var inputs = new INPUT[]
        {
            MakeKeyInput(VK_CONTROL, 0),
            MakeKeyInput(VK_V, 0),
            MakeKeyInput(VK_V, KEYEVENTF_KEYUP),
            MakeKeyInput(VK_CONTROL, KEYEVENTF_KEYUP),
        };
        SendInput((uint)inputs.Length, inputs, Marshal.SizeOf<INPUT>());
    }

    private static INPUT MakeKeyInput(ushort vk, uint flags) => new()
    {
        type = INPUT_KEYBOARD,
        u = new InputUnion
        {
            ki = new KEYBDINPUT
            {
                wVk = vk,
                dwFlags = flags,
            },
        },
    };

    private static bool OpenClipboardWithRetry(out string error)
    {
        for (var attempt = 0; attempt < 5; attempt++)
        {
            if (OpenClipboard(IntPtr.Zero))
            {
                error = string.Empty;
                return true;
            }
            Thread.Sleep(50);
        }
        error = new Win32Exception(Marshal.GetLastWin32Error()).Message;
        return false;
    }

    private delegate IntPtr WndProcDelegate(IntPtr hwnd, uint message, IntPtr wParam, IntPtr lParam);
    private delegate void WinEventDelegate(IntPtr hook, uint eventType, IntPtr hwnd, int idObject, int idChild, uint thread, uint time);

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    private struct WNDCLASSEX
    {
        public uint cbSize;
        public uint style;
        public IntPtr lpfnWndProc;
        public int cbClsExtra;
        public int cbWndExtra;
        public IntPtr hInstance;
        public IntPtr hIcon;
        public IntPtr hCursor;
        public IntPtr hbrBackground;
        public string? lpszMenuName;
        public string lpszClassName;
        public IntPtr hIconSm;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct MSG
    {
        public IntPtr hwnd;
        public uint message;
        public IntPtr wParam;
        public IntPtr lParam;
        public uint time;
        public POINT pt;
        public uint lPrivate;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct POINT
    {
        public int X;
        public int Y;
    }

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    private struct PROCESSENTRY32
    {
        public uint dwSize;
        public uint cntUsage;
        public uint th32ProcessID;
        public IntPtr th32DefaultHeapID;
        public uint th32ModuleID;
        public uint cntThreads;
        public uint th32ParentProcessID;
        public int pcPriClassBase;
        public uint dwFlags;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 260)]
        public string szExeFile;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct INPUT
    {
        public uint type;
        public InputUnion u;
    }

    [StructLayout(LayoutKind.Explicit)]
    private struct InputUnion
    {
        [FieldOffset(0)]
        public MOUSEINPUT mi;
        [FieldOffset(0)]
        public KEYBDINPUT ki;
        [FieldOffset(0)]
        public HARDWAREINPUT hi;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct MOUSEINPUT
    {
        public int dx;
        public int dy;
        public uint mouseData;
        public uint dwFlags;
        public uint time;
        public IntPtr dwExtraInfo;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct KEYBDINPUT
    {
        public ushort wVk;
        public ushort wScan;
        public uint dwFlags;
        public uint time;
        public IntPtr dwExtraInfo;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct HARDWAREINPUT
    {
        public uint uMsg;
        public ushort wParamL;
        public ushort wParamH;
    }

    [DllImport("user32.dll", CharSet = CharSet.Unicode)]
    private static extern uint RegisterClipboardFormatW(string lpszFormat);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool AddClipboardFormatListener(IntPtr hwnd);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool RemoveClipboardFormatListener(IntPtr hwnd);

    [DllImport("user32.dll")]
    private static extern uint GetClipboardSequenceNumber();

    [DllImport("user32.dll")]
    private static extern IntPtr GetClipboardOwner();

    [DllImport("user32.dll", SetLastError = true)]
    private static extern IntPtr GetForegroundWindow();

    [DllImport("user32.dll")]
    private static extern bool IsWindow(IntPtr hwnd);

    [DllImport("user32.dll")]
    private static extern bool IsWindowVisible(IntPtr hwnd);

    [DllImport("user32.dll")]
    private static extern bool IsIconic(IntPtr hwnd);

    [DllImport("user32.dll")]
    private static extern bool ShowWindow(IntPtr hwnd, int nCmdShow);

    [DllImport("user32.dll")]
    private static extern bool BringWindowToTop(IntPtr hwnd);

    [DllImport("user32.dll")]
    private static extern bool SetForegroundWindow(IntPtr hwnd);

    [DllImport("user32.dll")]
    private static extern bool AttachThreadInput(uint idAttach, uint idAttachTo, bool fAttach);

    [DllImport("user32.dll")]
    private static extern uint GetWindowThreadProcessId(IntPtr hwnd, out uint processId);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern uint SendInput(uint nInputs, INPUT[] pInputs, int cbSize);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool OpenClipboard(IntPtr owner);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool EmptyClipboard();

    [DllImport("user32.dll", SetLastError = true)]
    private static extern IntPtr SetClipboardData(uint format, IntPtr memory);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool CloseClipboard();

    [DllImport("user32.dll")]
    private static extern bool IsClipboardFormatAvailable(uint format);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern IntPtr GetClipboardData(uint format);

    [DllImport("shell32.dll", CharSet = CharSet.Unicode)]
    private static extern uint DragQueryFileW(IntPtr hDrop, uint iFile, StringBuilder? lpszFile, uint cch);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern IntPtr GlobalAlloc(uint flags, UIntPtr bytes);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern IntPtr GlobalLock(IntPtr memory);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool GlobalUnlock(IntPtr memory);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern UIntPtr GlobalSize(IntPtr memory);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern IntPtr GlobalFree(IntPtr memory);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern IntPtr OpenProcess(uint desiredAccess, bool inheritHandle, uint processId);

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern bool QueryFullProcessImageNameW(IntPtr process, uint flags, StringBuilder exeName, ref uint size);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool CloseHandle(IntPtr handle);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern IntPtr CreateToolhelp32Snapshot(uint flags, uint processId);

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)]
    private static extern bool Process32First(IntPtr snapshot, ref PROCESSENTRY32 lppe);

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)]
    private static extern bool Process32Next(IntPtr snapshot, ref PROCESSENTRY32 lppe);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern IntPtr SetWinEventHook(uint eventMin, uint eventMax, IntPtr hookModule, WinEventDelegate callback, uint processId, uint threadId, uint flags);

    [DllImport("user32.dll")]
    private static extern bool UnhookWinEvent(IntPtr hook);

    [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern ushort RegisterClassEx(ref WNDCLASSEX wc);

    [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern IntPtr CreateWindowEx(uint exStyle, string className, string windowName, uint style, int x, int y, int width, int height, IntPtr parent, IntPtr menu, IntPtr instance, IntPtr param);

    [DllImport("user32.dll")]
    private static extern bool DestroyWindow(IntPtr hwnd);

    [DllImport("user32.dll")]
    private static extern IntPtr DefWindowProc(IntPtr hwnd, uint message, IntPtr wParam, IntPtr lParam);

    [DllImport("user32.dll")]
    private static extern int GetMessage(out MSG message, IntPtr hwnd, uint min, uint max);

    [DllImport("user32.dll")]
    private static extern bool TranslateMessage(ref MSG message);

    [DllImport("user32.dll")]
    private static extern IntPtr DispatchMessage(ref MSG message);

    [DllImport("user32.dll")]
    private static extern bool PostMessage(IntPtr hwnd, int message, IntPtr wParam, IntPtr lParam);

    [DllImport("user32.dll")]
    private static extern void PostQuitMessage(int code);

    [DllImport("user32.dll", SetLastError = true)]
    private static extern bool PostThreadMessage(uint threadId, int message, IntPtr wParam, IntPtr lParam);

    [DllImport("kernel32.dll")]
    private static extern uint GetCurrentThreadId();

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode)]
    private static extern IntPtr GetModuleHandle(string? moduleName);
}
