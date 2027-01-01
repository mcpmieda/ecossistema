import { CLOUD_ZIP_BYTES_V1, CLOUD_ZIP_FILES_V1 } from '../../../../../shared/teachers/cloud-v1';
import { crc32V1 } from '../../../onedrive-sync/links/zip-package-v1';
import type { DriveItemV1, TeachersDriveV1 } from './drive-v1';
import { CloudRefusedV1 } from './trail-v1';

/* A folder with all there is in it, however deep: what is asked before it leaves its place, and the .zip of it. */

/** What Office leaves beside an open file, and Windows in a folder. */
export const isShownV1 = ({ name }: Pick<DriveItemV1, 'name'>) =>
  !name.startsWith('~$') && !/^(?:desktop\.ini|thumbs\.db)$/iu.test(name);

export type InTreeV1 = { readonly item: DriveItemV1; readonly path: string };
/** More than this is not gone through. It is less than a folder brings at once, so that nothing of one is left out. */
const MOST = 900;
/** Everything in a folder but what it hides, each with its way in names from there; null when there is too much. */
export async function treeV1(
  drive: TeachersDriveV1,
  folder: string,
  hides: string | null = null,
): Promise<InTreeV1[] | null> {
  const all: InTreeV1[] = [];
  let level = [{ id: folder, path: '' }];
  while (level.length) {
    const inside = await drive.insideOf(level.map(({ id }) => id));
    const found = inside.flatMap((items, index) =>
      items
        .filter(({ id, parent }) => parent === level[index]!.id && id !== hides)
        .map((item) => ({ item, path: level[index]!.path + item.name })),
    );
    all.push(...found);
    if (all.length > MOST) return null;
    level = found
      .filter(({ item }) => item.kind === 'folder')
      .map(({ item, path }) => ({ id: item.id, path: `${path}/` }));
  }
  return all;
}

/** What goes in the .zip of a folder; no `things` when it is too much. */
export async function wholeV1(drive: TeachersDriveV1, folder: DriveItemV1, hides: string | null) {
  const all =
    (await treeV1(drive, folder.id, hides))?.filter(({ item }) => isShownV1(item)) ?? null;
  const files = all?.filter(({ item }) => item.kind === 'file') ?? [];
  const bytes = all ? files.reduce((sum, { item }) => sum + item.size, 0) : folder.size;
  const fits = all !== null && files.length <= CLOUD_ZIP_FILES_V1;
  return {
    bytes,
    files: fits ? files.length : null,
    notebooks: all?.filter(({ item }) => item.kind === 'notebook').length ?? 0,
    things:
      fits && bytes <= CLOUD_ZIP_BYTES_V1
        ? all.filter(({ item }) => item.kind !== 'notebook')
        : null,
  };
}

const [LOCAL, AFTER, ENTRY, END] = [0x04034b50, 0x08074b50, 0x02014b50, 0x06054b50];
const [LOCAL_SIZE, AFTER_SIZE, ENTRY_SIZE, END_SIZE] = [30, 16, 46, 22];
/** The names are in UTF-8, and the size of a file is told after it: only then it is known. */
const FLAGS = 0x0808;
type Bytes = Uint8Array<ArrayBuffer>;
const written = (size: number, work: (view: DataView) => void, name?: Bytes): Bytes => {
  const bytes = new Uint8Array(size + (name?.length ?? 0));
  work(new DataView(bytes.buffer));
  if (name) bytes.set(name, size);
  return bytes;
};
/** When it was last changed, by the clock of the school, as a .zip says it. */
function stampV1(changedAt: string): number {
  const at = new Date((Date.parse(changedAt) || Date.now()) - 3 * 60 * 60_000);
  const day = ((at.getUTCFullYear() - 1980) << 9) | ((at.getUTCMonth() + 1) << 5) | at.getUTCDate();
  const time = (at.getUTCHours() << 11) | (at.getUTCMinutes() << 5) | (at.getUTCSeconds() >> 1);
  return ((day << 16) | time) >>> 0;
}

/** A file this small comes whole, while the ones before it go out: one by one, a folder of many would take minutes. */
const SMALL = 1024 * 1024;
const AHEAD = 4;
async function openedV1(drive: TeachersDriveV1, item: DriveItemV1): Promise<Response> {
  // Once more: with one file missing all of it is lost.
  return drive.open(item, null).catch(() => drive.open(item, null));
}
/** The content of each file in its turn, asked for a little before. */
function contentsV1(drive: TeachersDriveV1, things: readonly InTreeV1[]) {
  const early = new Map<string, Promise<Bytes>>();
  return async function* contentV1(index: number): AsyncGenerator<Bytes> {
    for (const { item } of things.slice(index, index + 1 + AHEAD)) {
      if (item.kind !== 'file' || item.size > SMALL || early.has(item.id)) continue;
      const whole = openedV1(drive, item).then(
        async (file) => new Uint8Array(await file.arrayBuffer()),
      );
      // It is only known to have failed when its turn comes.
      whole.catch(() => undefined);
      early.set(item.id, whole);
    }
    const { item } = things[index]!;
    const whole = early.get(item.id);
    early.delete(item.id);
    if (whole) yield whole;
    if (whole || item.kind !== 'file') return;
    const reader = (await openedV1(drive, item)).body!.getReader();
    try {
      for (let part = await reader.read(); !part.done; part = await reader.read()) yield part.value;
    } finally {
      await reader.cancel().catch(() => undefined);
    }
  };
}
async function* partsV1(
  drive: TeachersDriveV1,
  things: readonly InTreeV1[],
): AsyncGenerator<Bytes> {
  const contentV1 = contentsV1(drive, things);
  const list: Bytes[] = [];
  let at = 0;
  for (const [index, { item, path }] of things.entries()) {
    const name = new TextEncoder().encode(item.kind === 'file' ? path : `${path}/`);
    const stamp = stampV1(item.changedAt);
    const about = (view: DataView, from: number) => {
      view.setUint16(from, 20, true);
      view.setUint16(from + 2, FLAGS, true);
      view.setUint32(from + 6, stamp, true);
      view.setUint16(from + 22, name.length, true);
    };
    const start = at;
    yield written(
      LOCAL_SIZE,
      (view) => {
        view.setUint32(0, LOCAL, true);
        about(view, 4);
      },
      name,
    );
    let [check, size] = [0, 0];
    for await (const bytes of contentV1(index)) {
      check = crc32V1(bytes, check);
      size += bytes.length;
      if (bytes.length) yield bytes;
    }
    const sizes = (view: DataView, from: number) => {
      view.setUint32(from, check, true);
      view.setUint32(from + 4, size, true);
      view.setUint32(from + 8, size, true);
    };
    yield written(AFTER_SIZE, (view) => {
      view.setUint32(0, AFTER, true);
      sizes(view, 4);
    });
    at += LOCAL_SIZE + name.length + size + AFTER_SIZE;
    list.push(
      written(
        ENTRY_SIZE,
        (view) => {
          view.setUint32(0, ENTRY, true);
          view.setUint16(4, 20, true);
          about(view, 6);
          sizes(view, 16);
          view.setUint32(42, start, true);
        },
        name,
      ),
    );
  }
  yield* list;
  yield written(END_SIZE, (view) => {
    view.setUint32(0, END, true);
    view.setUint16(8, list.length, true);
    view.setUint16(10, list.length, true);
    view.setUint32(
      12,
      list.reduce((sum, { length }) => sum + length, 0),
      true,
    );
    view.setUint32(16, at, true);
  });
}
/** All of a folder in one .zip, file after file as they come: no more than some small ones are in the memory. */
export async function zippedV1(
  drive: TeachersDriveV1,
  folder: DriveItemV1,
  hides: string | null,
): Promise<ReadableStream<Bytes>> {
  const { things } = await wholeV1(drive, folder, hides);
  if (!things) throw new CloudRefusedV1('too-large');
  if (!things.length) throw new CloudRefusedV1('empty');
  const parts = partsV1(drive, things);
  return new ReadableStream({
    async pull(control) {
      const { done, value } = await parts.next();
      if (done) control.close();
      else control.enqueue(value);
    },
    async cancel() {
      await parts.return(undefined);
    },
  });
}
