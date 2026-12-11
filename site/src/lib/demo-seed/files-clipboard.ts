import type { ClipboardItem, DownloadItem, ShelfItem } from '@core/index.ts';

const DEMO_ANCHOR_MS = Date.UTC(2026, 11, 17, 11, 30, 0);

export const DEMO_SHELF_ITEMS: ShelfItem[] = [
  {
    id: 'shelf-deck',
    path: 'C:\\Users\\alex\\Documents\\launch-deck.pdf',
    name: 'launch-deck.pdf',
    sizeBytes: 2_516_582,
    isDir: false,
    missing: false,
    addedAtMs: DEMO_ANCHOR_MS - 1_200_000,
  },
  {
    id: 'shelf-notes',
    path: 'C:\\Users\\alex\\Documents\\project-brief.docx',
    name: 'project-brief.docx',
    sizeBytes: 428_032,
    isDir: false,
    missing: false,
    addedAtMs: DEMO_ANCHOR_MS - 900_000,
  },
  {
    id: 'shelf-archive',
    path: 'C:\\Users\\alex\\Downloads\\archive-backup.zip',
    name: 'archive-backup.zip',
    sizeBytes: 14_820_112,
    isDir: false,
    missing: true,
    addedAtMs: DEMO_ANCHOR_MS - 3_600_000,
  },
];

export function buildDemoClipboardItems(nowMs: number = Date.now()): ClipboardItem[] {
  return [
    {
      id: 'clip-1',
      kind: 'link',
      content: 'https://meet.google.com/abc-defg-hij',
      sourceApp: 'Chrome',
      pinned: true,
      createdAtMs: nowMs - 2 * 60_000,
    },
    {
      id: 'clip-2',
      kind: 'text',
      content: 'Updated deck link and Q4 timeline ready for tomorrow’s review',
      sourceApp: 'Slack',
      pinned: false,
      createdAtMs: nowMs - 14 * 60_000,
    },
    {
      id: 'clip-3',
      kind: 'text',
      content: 'Brand palette · #F5F5F7 / #FFFFFF / #1D1D1F',
      sourceApp: 'Figma',
      pinned: false,
      createdAtMs: nowMs - 65 * 60_000,
    },
    {
      id: 'clip-4',
      kind: 'text',
      content: '425 Market St, Suite 400, San Francisco, CA',
      sourceApp: 'Edge',
      pinned: false,
      createdAtMs: nowMs - 26 * 3_600_000,
    },
  ];
}

export function buildDemoDownloads(nowMs: number = Date.now()): DownloadItem[] {
  return [
    {
      id: 'dl-1',
      fileName: 'design-system-v3.zip',
      path: 'C:\\Users\\alex\\Downloads\\design-system-v3.zip',
      sizeBytes: 18_420_480,
      downloadedAtMs: nowMs - 4 * 60_000,
      zoneIdentifierRaw:
        '[ZoneTransfer]\nZoneId=3\nHostUrl=https://github.com/acme-studio/brand-kit/releases/latest/download/design-system-v3.zip',
      sourceDomain: 'github.com',
    },
    {
      id: 'dl-2',
      fileName: 'invoice-november.pdf',
      path: 'C:\\Users\\alex\\Downloads\\invoice-november.pdf',
      sizeBytes: 1_245_184,
      downloadedAtMs: nowMs - 18 * 60_000,
      zoneIdentifierRaw:
        '[ZoneTransfer]\nZoneId=3\nReferrerUrl=https://drive.google.com/drive/my-drive',
      sourceDomain: 'drive.google.com',
    },
    {
      id: 'dl-3',
      fileName: 'q4-roadmap.pdf',
      path: 'C:\\Users\\alex\\Downloads\\q4-roadmap.pdf',
      sizeBytes: 4_300_800,
      downloadedAtMs: nowMs - 55 * 60_000,
      zoneIdentifierRaw:
        '[ZoneTransfer]\nZoneId=3\nHostUrl=https://drive.google.com/uc?id=1AbC&export=download',
      sourceDomain: 'drive.google.com',
    },
    {
      id: 'dl-4',
      fileName: 'hero-mockup.png',
      path: 'C:\\Users\\alex\\Downloads\\hero-mockup.png',
      sizeBytes: 1_887_436,
      downloadedAtMs: nowMs - 3 * 3_600_000,
      zoneIdentifierRaw:
        '[ZoneTransfer]\nZoneId=3\nHostUrl=https://cdn.discord.com/attachments/100/hero-mockup.png',
      sourceDomain: 'discord.com',
    },
  ];
}

export function filesToDemoShelfItems(files: FileList, idPrefix = 'drop'): ShelfItem[] {
  const now = Date.now();
  return Array.from(files).map((file, idx) => ({
    id: `${idPrefix}-${now}-${idx}`,
    path: `C:\\Users\\alex\\Desktop\\${file.name}`,
    name: file.name,
    sizeBytes: file.size || 1024,
    isDir: false,
    missing: false,
    addedAtMs: now,
  }));
}
