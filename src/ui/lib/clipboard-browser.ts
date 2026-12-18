/**
 * Safely writes text to the browser clipboard when running in an interactive context.
 */
export function copyToClipboard(text: string): void {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
  }
}
