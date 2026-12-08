import type { AddResult, FileChange, ShelfFile } from '../shared/ipc';
import { UndoSlot } from './core/undo';
import { FilesStatus } from './ui';

export interface FilesApi {
  getPathForFile(file: File): string;
  addFiles(paths: string[]): Promise<AddResult>;
  pickFiles(): Promise<AddResult | null>;
  pasteFiles(): Promise<AddResult>;
  openFile(path: string): Promise<{ ok: boolean; error?: string }>;
  removeFile(path: string): Promise<FileChange>;
  clearFiles(): Promise<FileChange>;
}

export interface FilesHost {
  stamp: () => void;
  root: () => HTMLElement | null;
  rows: (files: ShelfFile[]) => void;
  setPill: (state: string, label: string) => void;
  showShelf: () => void;
}

export function fileLabel(count: number): string {
  return count === 1 ? '1 file' : `${count} files`;
}

export class FileShelf {
  private notice: number | undefined;
  private readonly undo: UndoSlot;
  private readonly filesStatus: FilesStatus;

  constructor(
    private readonly api: () => FilesApi | undefined,
    private readonly host: FilesHost
  ) {
    this.undo = new UndoSlot(() => this.renderUndo());
    this.filesStatus = new FilesStatus(() => this.host.root(), () => this.undo.value !== null);
  }

  apply(files: ShelfFile[]): void {
    this.host.rows(files);
  }

  applyAdd(result: AddResult): void {
    this.host.stamp();
    this.apply(result.files);
    if (this.notice !== undefined) window.clearTimeout(this.notice);
    if (result.truncated) {
      this.host.setPill('files', `Max ${result.limit}`);
      this.notice = window.setTimeout(() => {
        this.notice = undefined;
        this.host.showShelf();
      }, 2400);
    } else {
      this.notice = undefined;
    }
  }

  add(paths: string[]): void {
    const api = this.api();
    if (!api) return;
    void api
      .addFiles(paths)
      .then((result) => this.applyAdd(result))
      .catch((error: unknown) => {
        console.error('[files] add failed', error);
        this.status('Add failed');
        this.host.showShelf();
      });
  }

  drop(files: File[]): void {
    const api = this.api();
    if (!api) return;
    let paths: string[] = [];
    try {
      paths = files.map((file) => api.getPathForFile(file)).filter((path) => path.length > 0);
    } catch (error) {
      console.error('[files] path read failed', error);
    }
    if (!paths.length) {
      this.status('Add failed');
      return;
    }
    this.add(paths);
  }

  pick(): void {
    const api = this.api();
    if (!api) return;
    void api
      .pickFiles()
      .then((result) => {
        if (result) this.applyAdd(result);
      })
      .catch((error: unknown) => {
        console.error('[files] pick failed', error);
        this.status('Add failed');
      });
  }

  paste(): void {
    const api = this.api();
    if (!api) return;
    void api
      .pasteFiles()
      .then((result) => {
        if (result.accepted > 0) {
          this.applyAdd(result);
          this.status(result.accepted === 1 ? '1 file pasted' : `${result.accepted} files pasted`);
        } else {
          this.status('No files on clipboard');
        }
      })
      .catch((error: unknown) => {
        console.error('[files] paste failed', error);
        this.status('Paste failed');
      });
  }

  open(path: string): void {
    const api = this.api();
    if (!api) return;
    void api
      .openFile(path)
      .then((result) => {
        if (!result.ok) this.status('Could not open');
      })
      .catch((error: unknown) => {
        console.error('[files] open failed', error);
        this.status('Could not open');
      });
  }

  restore(): void {
    const api = this.api();
    const path = this.undo.value;
    if (!api || !path) return;
    this.undo.clear();
    void api
      .addFiles([path])
      .then((result) => {
        this.applyAdd(result);
        this.status('Restored');
      })
      .catch(() => this.status('Undo failed'));
  }

  async remove(path: string): Promise<void> {
    const api = this.api();
    if (!api) return;
    try {
      const result = await api.removeFile(path);
      if (!result.ok) {
        this.status('Remove failed');
        return;
      }
      this.apply(result.files);
      this.undo.arm(path);
    } catch (error) {
      console.error('[files] remove failed', error);
      this.status('Remove failed');
    }
  }

  async clear(): Promise<void> {
    const api = this.api();
    if (!api) return;
    try {
      const result = await api.clearFiles();
      if (!result.ok) {
        this.status('Clear failed');
        return;
      }
      this.undo.clear();
      this.filesStatus.clear();
      this.apply(result.files);
    } catch (error) {
      console.error('[files] clear failed', error);
      this.status('Clear failed');
    }
  }

  status(text: string): void {
    this.filesStatus.show(text);
  }

  renderUndo(): void {
    this.filesStatus.sync();
  }
}

export function bindDropTarget(
  shelf: FileShelf,
  setPill: (state: string, label: string) => void,
  showShelf: () => void
): void {
  let depth = 0;
  const hasFiles = (event: DragEvent): boolean => event.dataTransfer?.types.includes('Files') === true;
  const label = (count: number): string => `+${fileLabel(Math.max(1, count))}`;

  window.addEventListener('dragenter', (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    depth += 1;
    setPill('drag', label(event.dataTransfer?.items.length ?? 1));
  });

  window.addEventListener('dragover', (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
    setPill('drag', label(event.dataTransfer?.items.length ?? 1));
  });

  window.addEventListener('dragleave', (event) => {
    if (!hasFiles(event)) return;
    depth = event.relatedTarget === null ? 0 : Math.max(0, depth - 1);
    if (depth === 0) showShelf();
  });

  window.addEventListener('dragend', () => {
    depth = 0;
    showShelf();
  });

  window.addEventListener('drop', (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    depth = 0;
    showShelf();
    shelf.drop(Array.from(event.dataTransfer?.files ?? []));
  });
}
