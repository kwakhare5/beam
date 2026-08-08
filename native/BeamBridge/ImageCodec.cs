using System.Runtime.InteropServices.WindowsRuntime;
using Windows.Graphics.Imaging;
using Windows.Storage.Streams;

namespace BeamBridge;

internal static class ImageCodec
{
    public static async Task<string?> ToPngBase64Async(IRandomAccessStreamReference streamRef)
    {
        try
        {
            using var source = await streamRef.OpenReadAsync();
            using var raw = new InMemoryRandomAccessStream();
            await RandomAccessStream.CopyAsync(source, raw);
            raw.Seek(0);

            var decoder = await BitmapDecoder.CreateAsync(raw);
            using var bitmap = await decoder.GetSoftwareBitmapAsync();
            return await EncodeBitmapAsync(bitmap);
        }
        catch (Exception ex)
        {
            Protocol.Log($"image encode failed: {ex.Message}");
            return null;
        }
    }

    public static async Task<string?> BgraToPngBase64Async(byte[] bgraPixels, int width, int height)
    {
        if (width <= 0 || height <= 0 || bgraPixels.Length < width * height * 4)
        {
            return null;
        }

        try
        {
            using var bitmap = SoftwareBitmap.CreateCopyFromBuffer(
                bgraPixels.AsBuffer(),
                BitmapPixelFormat.Bgra8,
                width,
                height,
                BitmapAlphaMode.Straight);
            return await EncodeBitmapAsync(bitmap);
        }
        catch (Exception ex)
        {
            Protocol.Log($"bgra encode failed: {ex.Message}");
            return null;
        }
    }

    public static async Task<byte[]?> DecodePngToBgraAsync(string pngPath)
    {
        try
        {
            await using var fs = File.OpenRead(pngPath);
            using var ras = fs.AsRandomAccessStream();
            var decoder = await BitmapDecoder.CreateAsync(ras);
            using var bitmap = await decoder.GetSoftwareBitmapAsync(
                BitmapPixelFormat.Bgra8,
                BitmapAlphaMode.Straight);
            var width = bitmap.PixelWidth;
            var height = bitmap.PixelHeight;
            var pixels = new byte[width * height * 4];
            bitmap.CopyToBuffer(pixels.AsBuffer());
            return BuildDibFromBgra(pixels, width, height);
        }
        catch (Exception ex)
        {
            Protocol.Log($"png decode failed: {ex.Message}");
            return null;
        }
    }

    private static byte[] BuildDibFromBgra(byte[] bgra, int width, int height)
    {
        const int headerSize = 40;
        var stride = width * 4;
        var dib = new byte[headerSize + bgra.Length];
        using var ms = new MemoryStream(dib);
        using var bw = new BinaryWriter(ms);
        bw.Write(headerSize);
        bw.Write(width);
        bw.Write(-height); // top-down DIB
        bw.Write((ushort)1);
        bw.Write((ushort)32);
        bw.Write(0); // BI_RGB
        bw.Write(bgra.Length);
        bw.Write(0);
        bw.Write(0);
        bw.Write(0);
        bw.Write(0);
        bw.Write(bgra, 0, stride * height);
        return dib;
    }

    private static async Task<string?> EncodeBitmapAsync(SoftwareBitmap bitmap)
    {
        using var png = new InMemoryRandomAccessStream();
        var encoder = await BitmapEncoder.CreateAsync(BitmapEncoder.PngEncoderId, png);
        encoder.SetSoftwareBitmap(bitmap);
        await encoder.FlushAsync();

        png.Seek(0);
        var bytes = new byte[(int)png.Size];
        using (var reader = new DataReader(png.GetInputStreamAt(0)))
        {
            await reader.LoadAsync((uint)png.Size);
            reader.ReadBytes(bytes);
        }

        return Convert.ToBase64String(bytes);
    }
}
