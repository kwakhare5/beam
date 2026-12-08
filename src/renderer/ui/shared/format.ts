const segmenter =
  typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null;

function graphemes(str: string): string[] {
  return segmenter ? [...segmenter.segment(str)].map((part) => part.segment) : [...str];
}

/**
 * Middle-truncates a string (typically a filename or path) preserving the start and file extension.
 * Splits on grapheme clusters so emoji and surrogate pairs never corrupt.
 * e.g., "quarterly-financial-report-final.xlsx" -> "quarterly-fin…report.xlsx"
 */
export function middleTruncate(str: string, maxLength: number): string {
  if (!str) return str;
  const chars = graphemes(str);
  if (chars.length <= maxLength) return str;
  if (maxLength <= 4) return chars.slice(0, maxLength).join('');

  const lastDot = chars.lastIndexOf('.');
  const hasExt = lastDot > 0 && chars.length - lastDot <= 7; // extension within 6 chars

  if (hasExt) {
    const ext = chars.slice(lastDot);
    const available = maxLength - ext.length - 1; // 1 for ellipsis
    if (available >= 4) {
      const front = Math.ceil(available * 0.6);
      const back = Math.floor(available * 0.4);
      const stem = chars.slice(0, lastDot);
      return stem.slice(0, front).join('') + '…' + (back > 0 ? stem.slice(-back).join('') : '') + ext.join('');
    }
  }

  const front = Math.ceil((maxLength - 1) / 2);
  const back = Math.floor((maxLength - 1) / 2);
  return chars.slice(0, front).join('') + '…' + chars.slice(-back).join('');
}

export function formatSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb < 10 ? Math.round(mb * 10) / 10 : Math.round(mb)} MB`;
  const gb = mb / 1024;
  return `${gb < 10 ? Math.round(gb * 10) / 10 : Math.round(gb)} GB`;
}
