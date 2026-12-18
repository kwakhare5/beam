import { ipcMain } from 'electron';
import { IPC } from '../../shared/ipc.ts';
import type { MusicService } from '../services/music-service.ts';

export function registerMediaIpc(musicService: MusicService): void {
  ipcMain.handle(IPC.mediaGetState, () => musicService.getState());
  ipcMain.handle(IPC.mediaTogglePlay, () => musicService.togglePlay());
  ipcMain.handle(IPC.mediaNext, () => musicService.nextTrack());
  ipcMain.handle(IPC.mediaPrev, () => musicService.prevTrack());
  ipcMain.handle(IPC.mediaStop, () => musicService.stopMedia());
  ipcMain.handle(IPC.mediaSeek, (_event, sec: number) => musicService.seek(sec));
  ipcMain.handle(IPC.mediaSelectTrack, (_event, trackId: string) =>
    musicService.selectTrack(trackId),
  );
  ipcMain.handle(IPC.mediaSwitchSession, () => musicService.switchSession());
  ipcMain.handle(IPC.mediaSpotifyConnect, () => musicService.connectSpotify());
  ipcMain.handle(IPC.mediaSpotifyDisconnect, () => musicService.disconnectSpotify());
  ipcMain.handle(IPC.mediaSpotifySearch, (_event, query: string) =>
    musicService.searchSpotify(query),
  );
}
