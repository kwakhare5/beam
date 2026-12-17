import type { DownloadItem } from './types.ts';

export const UNKNOWN_DOWNLOAD_SOURCE = 'Direct / Unknown';

export interface ZoneIdentifierInfo {
  zoneId?: number;
  hostUrl?: string;
  referrerUrl?: string;
}

/**
 * Parses a Windows Zone.Identifier Alternate Data Stream INI payload.
 */
export function parseZoneIdentifier(rawIni: string): ZoneIdentifierInfo {
  const result: ZoneIdentifierInfo = {};
  if (!rawIni) {
    return result;
  }

  const lines = rawIni.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('[') || trimmed.startsWith('#') || trimmed.startsWith(';')) {
      continue;
    }
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex <= 0) {
      continue;
    }

    const key = trimmed.slice(0, eqIndex).trim().toLowerCase();
    const value = trimmed.slice(eqIndex + 1).trim();
    if (!value) {
      continue;
    }

    if (key === 'zoneid') {
      const parsed = Number.parseInt(value, 10);
      if (Number.isFinite(parsed)) {
        result.zoneId = parsed;
      }
    } else if (key === 'hosturl') {
      result.hostUrl = value;
    } else if (key === 'referrerurl') {
      result.referrerUrl = value;
    }
  }

  return result;
}

function normalizeHost(rawUrl: string): string | null {
  const cleaned = rawUrl.trim().replace(/^blob:/i, '');
  if (!/^https?:\/\//i.test(cleaned)) {
    return null;
  }

  try {
    const parsed = new URL(cleaned);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    if (!host) {
      return null;
    }

    if (
      host === 'github.com' ||
      host.endsWith('.github.com') ||
      host.endsWith('.githubusercontent.com')
    ) {
      return 'github.com';
    }

    if (
      host === 'discord.com' ||
      host === 'discord.gg' ||
      host.endsWith('.discordapp.com') ||
      host.endsWith('.discordapp.net')
    ) {
      return 'discord.com';
    }

    if (
      host === 'drive.usercontent.google.com' ||
      host.endsWith('.googleusercontent.com')
    ) {
      return 'drive.google.com';
    }

    if (host === 'files.slack.com' || host === 'slack-files.com') {
      return 'slack.com';
    }

    return host;
  } catch {
    return null;
  }
}

/**
 * Extracts and normalizes the originating domain from a Zone.Identifier INI or URL string.
 */
export function extractSourceDomain(rawIniOrUrl?: string): string {
  if (!rawIniOrUrl || !rawIniOrUrl.trim()) {
    return UNKNOWN_DOWNLOAD_SOURCE;
  }

  const trimmed = rawIniOrUrl.trim();
  const looksLikeIni =
    /^\[ZoneTransfer\]/im.test(trimmed) ||
    /^(?:HostUrl|ReferrerUrl|ZoneId)\s*=/im.test(trimmed);

  if (looksLikeIni) {
    const parsed = parseZoneIdentifier(trimmed);
    const candidates = [parsed.hostUrl, parsed.referrerUrl];
    for (const candidate of candidates) {
      if (!candidate) continue;
      const host = normalizeHost(candidate);
      if (host) {
        return host;
      }
    }
    return UNKNOWN_DOWNLOAD_SOURCE;
  }

  return normalizeHost(trimmed) ?? UNKNOWN_DOWNLOAD_SOURCE;
}

/**
 * Groups downloads by sourceDomain and orders both items and groups by newest download first.
 */
export function groupDownloadsBySource(
  items: DownloadItem[]
): Array<{ domain: string; items: DownloadItem[] }> {
  const buckets = new Map<string, DownloadItem[]>();

  for (const item of items) {
    const domain = item.sourceDomain?.trim() || UNKNOWN_DOWNLOAD_SOURCE;
    const list = buckets.get(domain);
    if (list) {
      list.push(item);
    } else {
      buckets.set(domain, [item]);
    }
  }

  const groups: Array<{ domain: string; items: DownloadItem[] }> = [];
  for (const [domain, groupItems] of buckets.entries()) {
    const sortedItems = [...groupItems].sort(
      (a, b) => b.downloadedAtMs - a.downloadedAtMs
    );
    groups.push({ domain, items: sortedItems });
  }

  groups.sort(
    (a, b) =>
      (b.items[0]?.downloadedAtMs ?? 0) - (a.items[0]?.downloadedAtMs ?? 0)
  );

  return groups;
}
