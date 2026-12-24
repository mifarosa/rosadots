import { loadJson, saveJson } from '../storage';
import { RoomStorage, SavedRoom } from './session';

const KEY = 'rosadots.room';

export const roomStorage: RoomStorage = {
  async load() {
    const x = (await loadJson(KEY)) as Partial<SavedRoom> | null;
    return x && typeof x.code === 'string' && typeof x.token === 'string' ? { code: x.code, token: x.token } : null;
  },
  save: (room) => saveJson(KEY, room),
};
