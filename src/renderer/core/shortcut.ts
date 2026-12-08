/** Formats a KeyboardEvent with at least one modifier into an Electron accelerator chord. */
export function chordFromEvent(event: KeyboardEvent): string | null {
  const mods: string[] = [];
  if (event.ctrlKey) mods.push('Ctrl');
  if (event.altKey) mods.push('Alt');
  if (event.shiftKey) mods.push('Shift');
  if (event.metaKey) mods.push('Command');
  const key = event.key;
  const name = /^[a-zA-Z]$/.test(key)
    ? key.toUpperCase()
    : /^[0-9]$/.test(key)
      ? key
      : key === ' ' || key === 'Spacebar'
        ? 'Space'
        : /^F([1-9]|1[0-9]|2[0-4])$/.test(key)
          ? key
          : null;
  if (!name || mods.length === 0) return null;
  return [...mods, name].join('+');
}
