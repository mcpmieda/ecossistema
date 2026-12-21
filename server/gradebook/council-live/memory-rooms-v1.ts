import { CouncilRoomHostV1, type RecentRoomV1 } from './room-host-v1';
import type { RoomV1, StudentV1 } from './room-state-v1';

/** The rooms kept in memory, for the local preview and the tests: the same host as the Durable
 * Object, without sockets (the screens ask for the room instead) and without its alarm. */
export function memoryCouncilRoomsV1() {
  const hosts = new Map<string, CouncilRoomHostV1>();
  const hostOf = (name: string) => {
    let host = hosts.get(name);
    if (!host) {
      let kept: RoomV1 | null = null;
      let pointer: string | null = null;
      let next: string | null = null;
      let spent = false;
      let recent: readonly RecentRoomV1[] = [];
      const students = new Map<string, StudentV1>();
      host = new CouncilRoomHostV1({
        load: async () => kept,
        store: async (room) => {
          kept = room;
        },
        loadStudents: async () => students,
        storeStudent: async (key, student) => {
          students.set(key, student);
        },
        clear: async () => {
          students.clear();
          kept = null;
          spent = true;
        },
        spent: async () => spent,
        loadPointer: async () => pointer,
        storePointer: async (code) => {
          pointer = code;
        },
        loadNext: async () => next,
        storeNext: async (code) => {
          next = code;
        },
        wakeAt: async () => undefined,
        loadRecent: async () => recent,
        storeRecent: async (rooms) => {
          recent = rooms;
        },
        sockets: () => [],
        accept: () => null,
      });
      hosts.set(name, host);
    }
    return host;
  };
  return {
    idFromName: (name: string) => name,
    get: (name: unknown) => ({
      fetch: (input: string, init?: RequestInit) =>
        hostOf(String(name)).fetch(new Request(input, init)),
    }),
  };
}
