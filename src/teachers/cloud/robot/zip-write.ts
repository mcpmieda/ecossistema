/*
 * A Word, Excel or PowerPoint file with some of what is inside it changed. Everything else goes as it was, byte by
 * byte: how it looks, the macros and the pictures stay as the teacher left them.
 */
const [LOCAL, ENTRY, END] = [0x04034b50, 0x02014b50, 0x06054b50];
const [LOCAL_SIZE, ENTRY_SIZE, END_SIZE] = [30, 46, 22];
/** The names are in UTF-8, and nothing else of the flags: the sizes are always before the content here. */
const UTF8 = 0x0800;
const PACKED = 8;

const TABLE = Uint32Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? (value >>> 1) ^ 0xedb88320 : value >>> 1;
  return value;
});
function checkOf(bytes: Uint8Array): number {
  let check = 0xffffffff;
  for (const byte of bytes) check = TABLE[(check ^ byte) & 0xff]! ^ (check >>> 8);
  return (check ^ 0xffffffff) >>> 0;
}
export type Bytes = Uint8Array<ArrayBuffer>;
const packed = async (bytes: Bytes): Promise<Bytes> =>
  new Uint8Array(
    await new Response(
      new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw')),
    ).arrayBuffer(),
  );

export type Part = {
  name: Bytes;
  way: number;
  time: number;
  check: number;
  size: number;
  body: Bytes;
};
export function partsIn(file: ArrayBuffer): Part[] {
  const view = new DataView(file);
  let end = file.byteLength - END_SIZE;
  while (view.getUint32(end, true) !== END) end -= 1;
  let at = view.getUint32(end + 16, true);
  return Array.from({ length: view.getUint16(end + 10, true) }, () => {
    const [named, more, said] = [28, 30, 32].map((place) => view.getUint16(at + place, true)) as [
      number,
      number,
      number,
    ];
    const own = view.getUint32(at + 42, true);
    const from = own + LOCAL_SIZE + view.getUint16(own + 26, true) + view.getUint16(own + 28, true);
    const part = {
      name: new Uint8Array(file, at + ENTRY_SIZE, named),
      way: view.getUint16(at + 10, true),
      time: view.getUint32(at + 12, true),
      check: view.getUint32(at + 16, true),
      size: view.getUint32(at + 24, true),
      body: new Uint8Array(file, from, view.getUint32(at + 20, true)),
    };
    at += ENTRY_SIZE + named + more + said;
    return part;
  });
}

export const nameOf = ({ name }: Part) => new TextDecoder().decode(name);
/** What is in a part, once it is open. */
export const openedPart = ({ way, body }: Part): Promise<ArrayBuffer> => {
  const packed = new Blob([body]);
  const open = new DecompressionStream('deflate-raw');
  return new Response(way ? packed.stream().pipeThrough(open) : packed).arrayBuffer();
};

/** How to go back on a change: each part of the file that it changed, packed as it was, and how it left it. One of them is
 * null when it put the part in, or took it out. */
export type Back = readonly {
  readonly name: string;
  readonly was: Part | null;
  readonly now: number | null;
}[];
const checksIn = (file: ArrayBuffer) =>
  new Map(partsIn(file).map((part) => [nameOf(part), part.check]));
export function backOf(before: ArrayBuffer, after: ArrayBuffer): Back {
  const old = new Map(partsIn(before).map((part) => [nameOf(part), part]));
  const now = checksIn(after);
  const changed = [...new Set([...old.keys(), ...now.keys()])].filter(
    (name) => old.get(name)?.check !== now.get(name),
  );
  return changed.map((name) => {
    const was = old.get(name);
    return {
      name,
      // By themselves, for the whole file not to be kept with them.
      was: was ? { ...was, name: was.name.slice(), body: was.body.slice() } : null,
      now: now.get(name) ?? null,
    };
  });
}
/** The file without that change, byte by byte; null when something else changed the same parts after it. */
export async function goBack(file: ArrayBuffer, back: Back): Promise<Blob | null> {
  const now = checksIn(file);
  if (back.some((one) => (now.get(one.name) ?? null) !== one.now)) return null;
  return withParts(file, new Map(back.map(({ name, was }) => [name, was])));
}

/** The first day a file of these can be of. */
const DAY_ONE = 0x210000;
const partOf = async (
  part: Pick<Part, 'name' | 'time'>,
  content: string | Bytes,
): Promise<Part> => {
  const isText = typeof content === 'string';
  const bytes = isText ? new TextEncoder().encode(content) : content;
  // A picture is packed already.
  const how = isText ? { way: PACKED, body: await packed(bytes) } : { way: 0, body: bytes };
  return { ...part, ...how, check: checkOf(bytes), size: bytes.length };
};
/** The same file with these contents in the place of theirs, by their names inside it, and without the ones that are
 * null. A part that is not there is put in it. */
export async function withParts(
  file: ArrayBuffer,
  changed: ReadonlyMap<string, string | Bytes | Part | null>,
): Promise<Blob> {
  const before = new Map(partsIn(file).map((part) => [nameOf(part), part]));
  const names = [...new Set([...before.keys(), ...changed.keys()])];
  const some = await Promise.all(
    names.map(async (name) => {
      const next = changed.get(name);
      const old = before.get(name);
      if (next === undefined) return old!;
      const fresh = { name: new TextEncoder().encode(name), time: DAY_ONE };
      return typeof next === 'string' || next instanceof Uint8Array
        ? partOf(old ?? fresh, next)
        : next;
    }),
  );
  const parts = some.filter((part) => part !== null);
  const pieces: Bytes[] = [];
  const list: Bytes[] = [];
  let at = 0;
  for (const { name, way, time, check, size, body } of parts) {
    const about = (view: DataView, from: number) => {
      view.setUint16(from, 20, true);
      view.setUint16(from + 2, UTF8, true);
      view.setUint16(from + 4, way, true);
      view.setUint32(from + 6, time, true);
      view.setUint32(from + 10, check, true);
      view.setUint32(from + 14, body.length, true);
      view.setUint32(from + 18, size, true);
      view.setUint16(from + 22, name.length, true);
    };
    const local = new DataView(new ArrayBuffer(LOCAL_SIZE));
    local.setUint32(0, LOCAL, true);
    about(local, 4);
    const entry = new DataView(new ArrayBuffer(ENTRY_SIZE));
    entry.setUint32(0, ENTRY, true);
    entry.setUint16(4, 20, true);
    about(entry, 6);
    entry.setUint32(42, at, true);
    pieces.push(new Uint8Array(local.buffer), name, body);
    list.push(new Uint8Array(entry.buffer), name);
    at += LOCAL_SIZE + name.length + body.length;
  }
  const listed = list.reduce((sum, { length }) => sum + length, 0);
  const end = new DataView(new ArrayBuffer(END_SIZE));
  end.setUint32(0, END, true);
  end.setUint16(8, parts.length, true);
  end.setUint16(10, parts.length, true);
  end.setUint32(12, listed, true);
  end.setUint32(16, at, true);
  return new Blob([...pieces, ...list, new Uint8Array(end.buffer)]);
}
