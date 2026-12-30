import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DEFAULT_THUMB_MAX_BYTES = 16 * 1024;
const FALLBACK_PREVIEW_MAX_BYTES = 64 * 1024;
const MAX_THUMB_READ_BYTES = 2 * 1024 * 1024;

export function thumbnailPathFor(imagePath: string): string {
  return /\.png$/i.test(imagePath)
    ? imagePath.replace(/\.png$/i, '.thumb.png')
    : `${imagePath}.thumb.png`;
}

export function defaultCreateThumbnail(pngBuffer: Buffer): Buffer | null {
  return pngBuffer.length <= DEFAULT_THUMB_MAX_BYTES ? pngBuffer : null;
}

function readPngDataUrl(filePath: string, maxBytes: number): string | undefined {
  if (!existsSync(filePath)) return undefined;
  try {
    const stat = statSync(filePath);
    if (stat.size <= 0 || stat.size > maxBytes) return undefined;
    return `data:image/png;base64,${readFileSync(filePath).toString('base64')}`;
  } catch {
    return undefined;
  }
}

export class ClipboardImageStore {
  private readonly previewCache = new Map<string, string>();

  constructor(
    private readonly imageDir: string,
    private readonly createThumbnail: (pngBuffer: Buffer) => Buffer | null = defaultCreateThumbnail,
  ) {}

  loadPreview(id: string, imagePath: string | null): string | undefined {
    if (!imagePath) return undefined;
    const cached = this.previewCache.get(id);
    if (cached !== undefined) return cached;
    const dataUrl =
      readPngDataUrl(thumbnailPathFor(imagePath), MAX_THUMB_READ_BYTES) ??
      readPngDataUrl(imagePath, FALLBACK_PREVIEW_MAX_BYTES);
    if (dataUrl) this.previewCache.set(id, dataUrl);
    return dataUrl;
  }

  saveImage(id: string, base64: string): string {
    mkdirSync(this.imageDir, { recursive: true });
    const imagePath = join(this.imageDir, `${id}.png`);
    const pngBuffer = Buffer.from(base64, 'base64');
    writeFileSync(imagePath, pngBuffer);
    try {
      const thumbBuffer = this.createThumbnail(pngBuffer);
      if (thumbBuffer && thumbBuffer.length > 0) {
        writeFileSync(thumbnailPathFor(imagePath), thumbBuffer);
        this.previewCache.set(id, `data:image/png;base64,${thumbBuffer.toString('base64')}`);
      }
    } catch (err) {
      console.warn('[clipboard] thumbnail generation failed:', id, err);
    }
    return imagePath;
  }

  removeFiles(imagePath: string): boolean {
    for (const target of [thumbnailPathFor(imagePath), imagePath]) {
      try {
        rmSync(target, { force: true });
      } catch {
        return false;
      }
    }
    return true;
  }

  deleteCached(id: string): void {
    this.previewCache.delete(id);
  }
}
