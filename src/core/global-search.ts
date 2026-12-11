import type {
  CalendarEvent,
  ClipboardItem,
  DownloadItem,
  ShelfItem,
} from './types.ts';

interface SearchableTrack {
  id: string;
  title: string;
  artist: string;
  sourceApp: string;
}

export type GlobalSearchCategory =
  | 'calendar'
  | 'clipboard'
  | 'shelf'
  | 'download'
  | 'music';

export interface GlobalSearchHit {
  category: GlobalSearchCategory;
  id: string;
  title: string;
  subtitle: string;
  payloadId: string;
}

/** Searches globally across Calendar, Shelf, Downloads, Clipboard, and Music. */
export function searchAllBeamItems(
  rawQuery: string,
  sources: {
    events: CalendarEvent[];
    shelfItems: ShelfItem[];
    downloads: DownloadItem[];
    clipboardItems: ClipboardItem[];
    tracks: SearchableTrack[];
  },
): GlobalSearchHit[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q || q.startsWith('>')) return [];

  const hits: GlobalSearchHit[] = [];

  for (const evt of sources.events) {
    if (
      evt.title.toLowerCase().includes(q) ||
      (evt.location && evt.location.toLowerCase().includes(q)) ||
      evt.calendarName.toLowerCase().includes(q)
    ) {
      hits.push({
        category: 'calendar',
        id: `cal-${evt.id}`,
        title: evt.title,
        subtitle: evt.location || evt.accountEmail,
        payloadId: evt.id,
      });
    }
  }

  for (const clip of sources.clipboardItems) {
    if (
      clip.content.toLowerCase().includes(q) ||
      clip.sourceApp.toLowerCase().includes(q)
    ) {
      hits.push({
        category: 'clipboard',
        id: `clip-${clip.id}`,
        title: clip.content,
        subtitle: clip.sourceApp,
        payloadId: clip.id,
      });
    }
  }

  for (const item of sources.shelfItems) {
    if (item.name.toLowerCase().includes(q) || item.path.toLowerCase().includes(q)) {
      hits.push({
        category: 'shelf',
        id: `shelf-${item.id}`,
        title: item.name,
        subtitle: item.path,
        payloadId: item.id,
      });
    }
  }

  for (const dl of sources.downloads) {
    if (
      dl.fileName.toLowerCase().includes(q) ||
      dl.sourceDomain.toLowerCase().includes(q)
    ) {
      hits.push({
        category: 'download',
        id: `dl-${dl.id}`,
        title: dl.fileName,
        subtitle: dl.sourceDomain,
        payloadId: dl.id,
      });
    }
  }

  for (const track of sources.tracks) {
    if (
      track.title.toLowerCase().includes(q) ||
      track.artist.toLowerCase().includes(q) ||
      track.sourceApp.toLowerCase().includes(q)
    ) {
      hits.push({
        category: 'music',
        id: `trk-${track.id}`,
        title: track.title,
        subtitle: `${track.artist} · ${track.sourceApp}`,
        payloadId: track.id,
      });
    }
  }

  return hits;
}
