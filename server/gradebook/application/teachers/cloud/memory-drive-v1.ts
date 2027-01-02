import { splitNameV1, type CloudRefusalV1 } from '../../../../../shared/teachers/cloud-v1';
import type { DriveItemV1, DriveResultV1, PicturedV1, TeachersDriveV1 } from './drive-v1';

/** An invented OneDrive, in memory, that answers as the real one: for the preview and for the tests. */
type Bytes = Uint8Array<ArrayBuffer>;
type ThingV1 = {
  id: string;
  name: string;
  parent: string | null;
  /** Null: a folder. */
  bytes: Bytes | null;
  changedAt: string;
  changedBy: string;
  tag: number;
  version: number;
  /** What it was, from the newest. */
  before: { id: string; at: string; by: string; bytes: Bytes }[];
  /** Somebody has it open. */
  isLocked: boolean;
  /** Who it is shared with, by e-mail. */
  people: string[] | null;
};
export type MemoryDriveV1 = TeachersDriveV1 & {
  readonly things: ReadonlyMap<string, ThingV1>;
  /** Puts something there, from outside the portal; its id. */
  add(
    parent: string | null,
    name: string,
    about?: Partial<Pick<ThingV1, 'bytes' | 'changedAt' | 'changedBy' | 'isLocked' | 'people'>>,
  ): string;
  move(id: string, parent: string): void;
  by: string;
};

const ROOT = 'RAIZ00000000';
const PROGRAMS = /\.(?:docx?|xls[xmb]?|pptx?)$/iu;

export function memoryDriveV1(
  options: {
    picture?: (name: string, bytes: Bytes) => PicturedV1 | null;
    pdf?: (bytes: Bytes) => Promise<Bytes>;
  } = {},
): MemoryDriveV1 {
  const things = new Map<string, ThingV1>();
  const uploads = new Map<
    string,
    { into: string; name: string; id: string | null; parts: Bytes[]; clash: string }
  >();
  let made = 0;
  const key = () => {
    made += 1;
    return `INVENTADO${String(made).padStart(6, '0')}`;
  };
  const now = () => new Date().toISOString();
  const inside = (id: string | null) => [...things.values()].filter(({ parent }) => parent === id);
  const same = (parent: string | null, name: string, but?: string) =>
    inside(parent).find((one) => one.id !== but && one.name.toLowerCase() === name.toLowerCase());
  const sizeOf = (one: ThingV1): number =>
    one.bytes?.length ?? inside(one.id).reduce((sum, child) => sum + sizeOf(child), 0);
  const itemOf = (one: ThingV1): DriveItemV1 => ({
    id: one.id,
    name: one.name,
    kind: one.bytes ? 'file' : 'folder',
    children: one.bytes ? null : inside(one.id).length,
    size: sizeOf(one),
    changedAt: one.changedAt,
    changedBy: one.changedBy,
    version: `v${one.version}`,
    web: `https://onedrive.example.invalid/${one.id}`,
    program: PROGRAMS.test(one.name) ? `https://onedrive.example.invalid/dav/${one.id}` : null,
    parent: one.parent ?? ROOT,
    tag: `${one.id},${one.tag}`,
  });
  const no = (reason: CloudRefusalV1): DriveResultV1 => ({ done: false, reason });
  const yes = (one: ThingV1 | null): DriveResultV1 => ({ done: true, item: one && itemOf(one) });
  const free = (parent: string | null, name: string) => {
    const [first, end] = splitNameV1(name);
    for (let count = 1; ; count += 1) {
      const next = count === 1 ? name : `${first} ${count - 1}${end}`;
      if (!same(parent, next)) return next;
    }
  };
  const removeAll = (id: string) => {
    for (const child of inside(id)) removeAll(child.id);
    things.delete(id);
  };
  const copyOf = (one: ThingV1, parent: string, name = one.name): ThingV1 => {
    const id = key();
    const copy = { ...one, id, parent, name, before: [], changedAt: now(), isLocked: false };
    const children = inside(one.id);
    things.set(id, copy);
    for (const child of children) copyOf(child, id);
    return copy;
  };
  /** Checks what a change saw. */
  const seen = (id: string, tag: string): ThingV1 | DriveResultV1 => {
    const one = things.get(id);
    if (!one) return no('gone');
    if (one.isLocked) return no('locked');
    return itemOf(one).tag === tag ? one : no('changed');
  };
  const write = (one: ThingV1, bytes: Bytes) => {
    if (one.bytes)
      one.before.unshift({
        id: `${one.version}.0`,
        at: one.changedAt,
        by: one.changedBy,
        bytes: one.bytes,
      });
    Object.assign(one, {
      bytes,
      version: one.version + 1,
      tag: one.tag + 1,
      changedAt: now(),
      changedBy: drive.by,
    });
  };

  const backTo = (id: string, version: string): DriveResultV1 => {
    const one = things.get(id);
    const was = one?.before.find((old) => old.id === version);
    if (!one || !was) return no('gone');
    write(one, was.bytes);
    return yes(null);
  };
  const drive: MemoryDriveV1 = {
    things,
    by: 'Portal do Professor',
    add(parent, name, about = {}) {
      const id = key();
      things.set(id, {
        id,
        name,
        parent,
        bytes: null,
        changedAt: now(),
        changedBy: 'Secretaria',
        tag: 1,
        version: 1,
        before: [],
        isLocked: false,
        people: null,
        ...about,
      });
      return id;
    },
    move(id, parent) {
      const one = things.get(id)!;
      one.parent = parent;
      one.tag += 1;
    },
    async look(ids, folder) {
      const seen = (id: string) => {
        const one = things.get(id);
        return one ? itemOf(one) : null;
      };
      return {
        items: ids.map(seen),
        inside: folder ? inside(folder).map(itemOf) : [],
        isCut: false,
      };
    },
    insideOf: async (ids) => ids.map((id) => inside(id === 'root' ? null : id).map(itemOf)),
    async named(into, name) {
      const one = same(into, name);
      return one ? itemOf(one) : null;
    },
    async ensure(into, name) {
      return itemOf(same(into, name) ?? things.get(drive.add(into, name))!);
    },
    async change(changes) {
      return changes.map((change): DriveResultV1 => {
        switch (change.kind) {
          case 'folder': {
            if (change.clash === 'fail' && same(change.into, change.name)) return no('taken');
            const id = drive.add(change.into, free(change.into, change.name), {
              changedBy: drive.by,
            });
            return yes(things.get(id)!);
          }
          case 'change': {
            const one = seen(change.id, change.tag);
            if ('done' in one) return one;
            const parent = change.into ?? one.parent;
            const name = change.name ?? one.name;
            if (same(parent, name, one.id)) return no('taken');
            Object.assign(one, { parent, name, tag: one.tag + 1 });
            return yes(one);
          }
          case 'copy': {
            const one = things.get(change.id);
            if (!one) return no('gone');
            const { id } = copyOf(one, change.into, free(change.into, one.name));
            return { done: true, item: null, copying: id };
          }
          case 'remove': {
            const one = seen(change.id, change.tag);
            if ('done' in one) return one;
            removeAll(one.id);
            return yes(null);
          }
          case 'erase':
            if (!things.has(change.id)) return no('gone');
            removeAll(change.id);
            return yes(null);
          case 'version':
            return backTo(change.id, change.version);
        }
      });
    },
    copied: async (id) => id,
    async startUpload(of) {
      const to = `https://envio.example.invalid/${key()}`;
      if ('id' in of) {
        const one = seen(of.id, of.tag);
        if ('done' in one) return { reason: one.done ? 'away' : one.reason };
        uploads.set(to, { into: '', name: '', id: of.id, parts: [], clash: 'replace' });
        return { to };
      }
      if (of.clash === 'fail' && same(of.into, of.name)) return { reason: 'taken' };
      uploads.set(to, { ...of, id: null, parts: [] });
      return { to };
    },
    async sendPart(to, from, total, bytes) {
      const upload = uploads.get(to);
      if (!upload) return no('gone');
      const before = upload.parts.reduce((sum, part) => sum + part.length, 0);
      if (from !== before) return no('away');
      upload.parts.push(bytes);
      if (before + bytes.length < total) return null;
      uploads.delete(to);
      const whole = new Uint8Array(total);
      let offset = 0;
      for (const part of upload.parts) {
        whole.set(part, offset);
        offset += part.length;
      }
      const there = upload.id ? things.get(upload.id) : same(upload.into, upload.name);
      if (there && (upload.id || upload.clash === 'replace')) {
        write(there, whole);
        return yes(there);
      }
      const id = drive.add(upload.into, free(upload.into, upload.name), {
        bytes: whole,
        changedBy: drive.by,
      });
      return yes(things.get(id)!);
    },
    async open({ id }, range) {
      const { bytes } = things.get(id)!;
      const asked = /^bytes=(\d+)-(\d*)$/u.exec(range ?? '');
      if (!asked) return new Response(bytes, { headers: { 'Content-Length': `${bytes!.length}` } });
      const from = Number(asked[1]);
      const to = Math.min(Number(asked[2] || Infinity), bytes!.length - 1);
      return new Response(bytes!.subarray(from, to + 1), {
        status: 206,
        headers: {
          'Content-Length': `${to - from + 1}`,
          'Content-Range': `bytes ${from}-${to}/${bytes!.length}`,
          'Accept-Ranges': 'bytes',
        },
      });
    },
    async openVersion(id, version) {
      const found = things.get(id)!.before.find((one) => one.id === version);
      if (!found) return new Response(null, { status: 404 });
      return new Response(found.bytes);
    },
    asPdf: async (id) =>
      new Response((await options.pdf?.(things.get(id)!.bytes!)) ?? new Uint8Array()),
    async pictures(ids) {
      const found = new Map<string, PicturedV1>();
      for (const id of ids) {
        const one = things.get(id);
        const picture = one?.bytes && options.picture?.(one.name, one.bytes);
        if (picture) found.set(id, picture);
      }
      return found;
    },
    async versions(id) {
      const one = things.get(id)!;
      return [
        {
          id: `${one.version}.0`,
          at: one.changedAt,
          by: one.changedBy,
          size: one.bytes!.length,
          isNow: true,
        },
        ...one.before.map(({ id: version, at, by, bytes }) => ({
          id: version,
          at,
          by,
          size: bytes.length,
          isNow: false,
        })),
      ];
    },
    changes: async () => ({
      items: [...things.values()].map(({ id, parent, bytes, people }) => ({
        id,
        parent: parent ?? ROOT,
        isFolder: !bytes,
        isShared: people !== null,
        isGone: false,
      })),
      next: 'https://onedrive.example.invalid/daqui',
      isLast: true,
    }),
    sharedWith: async (ids) =>
      ids.map((id) => ({ people: things.get(id)?.people ?? null, status: 200 })),
  };
  return drive;
}
