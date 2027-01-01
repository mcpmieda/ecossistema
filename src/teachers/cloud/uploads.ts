import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { CloudClashV1, CloudItemV1, CloudTrailV1 } from '../../../shared/teachers/cloud-v1';
import { change, CloudError, readFolder, sendFile, under, whyOf } from './cloud-server';

/** A file on its way to the cloud, or that did not get there. */
export type Upload = {
  readonly id: number;
  readonly name: string;
  readonly size: number;
  readonly into: CloudTrailV1;
  readonly share: number;
  readonly state: 'waiting' | 'sending' | 'done' | 'clash' | 'failed';
  readonly why?: string;
  readonly item?: CloudItemV1;
};
/** A file chosen or dropped, and the folders it came in. */
export type Chosen = { readonly file: File; readonly folders: readonly string[] };

/** As many as go at once: each one goes part after part. */
const AT_ONCE = 2;
const THUMBS = /^(?:thumbs\.db|desktop\.ini|\.ds_store)$/iu;

/** Everything in what was dropped, going into its folders. */
export async function chosenIn(data: DataTransfer): Promise<Chosen[]> {
  const entries = [...data.items].flatMap((item) => item.webkitGetAsEntry() ?? []);
  const chosen: Chosen[] = [];
  const visit = async (entry: FileSystemEntry, folders: readonly string[]): Promise<void> => {
    if (entry.isFile) {
      const file = await new Promise<File>((done, failed) =>
        (entry as FileSystemFileEntry).file(done, failed),
      );
      if (!THUMBS.test(file.name)) chosen.push({ file, folders });
      return;
    }
    const reader = (entry as FileSystemDirectoryEntry).createReader();
    // It brings some at a time, until it brings none.
    for (;;) {
      const some = await new Promise<FileSystemEntry[]>((done, failed) =>
        reader.readEntries(done, failed),
      );
      if (!some.length) return;
      for (const one of some) await visit(one, [...folders, entry.name]);
    }
  };
  if (!entries.length) return [...data.files].map((file) => ({ file, folders: [] }));
  for (const entry of entries) await visit(entry, []);
  return chosen;
}
/** The files of a field, which says the folders of a whole folder that was chosen. */
export const chosenOf = (files: FileList): Chosen[] =>
  [...files]
    .filter(({ name }) => !THUMBS.test(name))
    .map((file) => ({ file, folders: (file.webkitRelativePath || '').split('/').slice(0, -1) }));

/** A folder with this name there: the one there is, or a new one. */
async function folderIn(into: CloudTrailV1, name: string): Promise<CloudTrailV1> {
  const [made] = await change({ operation: 'folder', into, name });
  if (made?.done && made.item) return under(into, made.item.id);
  if (made?.done === false && made.reason !== 'taken') throw new CloudError(made.reason);
  const there = await readFolder(into);
  const found =
    there.state === 'folder' &&
    there.items.find(
      (item) => item.kind === 'folder' && item.name.toLowerCase() === name.toLowerCase(),
    );
  if (!found) throw new CloudError('taken');
  return under(into, found.id);
}

type Sending = Upload & { readonly file: Blob };
/*
 * What is on its way, one line for each file. It is of the whole portal: what was being sent goes on while the
 * teacher is in another page.
 */
const all = new Map<number, Sending>();
const going = new Map<number, AbortController>();
let queue: { id: number; clash: CloudClashV1 }[] = [];
let last = 0;
let seen: readonly Upload[] = [];
const watchers = new Set<() => void>();
const arrivals = new Set<(into: CloudTrailV1, item: CloudItemV1) => void>();
/** The browser asks before the page closes with something still on its way. */
const ask = (event: BeforeUnloadEvent) => event.preventDefault();
function tell(): void {
  seen = [...all.values()];
  const isGoing = seen.some(({ state }) => state === 'waiting' || state === 'sending');
  if (isGoing) addEventListener('beforeunload', ask);
  else removeEventListener('beforeunload', ask);
  for (const changed of watchers) changed();
}
function mark(id: number, now: Partial<Upload>): void {
  const was = all.get(id);
  if (!was) return;
  all.set(id, { ...was, ...now });
  tell();
}
async function next(): Promise<void> {
  const one = going.size < AT_ONCE ? queue.shift() : undefined;
  const upload = one && all.get(one.id);
  if (!one || !upload) return;
  const { id, clash } = one;
  const { name, into, file } = upload;
  const control = new AbortController();
  going.set(id, control);
  mark(id, { state: 'sending', share: 0 });
  void next();
  try {
    const item = await sendFile(
      into,
      { name, body: file, clash },
      { signal: control.signal, onProgress: (share) => mark(id, { share }) },
    );
    mark(id, { state: 'done', share: 1, item });
    for (const arrived of arrivals) arrived(into, item);
  } catch (cause) {
    const isTaken = cause instanceof CloudError && cause.reason === 'taken';
    if (!control.signal.aborted)
      mark(id, isTaken ? { state: 'clash' } : { state: 'failed', why: whyOf(cause) });
  } finally {
    going.delete(id);
    void next();
  }
}
async function send(into: CloudTrailV1, chosen: readonly Chosen[]): Promise<void> {
  const folders = new Map<string, Promise<CloudTrailV1>>([['', Promise.resolve(into)]]);
  const folderOf = (names: readonly string[]): Promise<CloudTrailV1> => {
    const key = names.join('/');
    const known = folders.get(key);
    if (known) return known;
    const made = folderOf(names.slice(0, -1)).then((above) => folderIn(above, names.at(-1)!));
    folders.set(key, made);
    return made;
  };
  for (const { file, folders: names } of chosen) {
    last += 1;
    const line = { id: last, name: file.name, size: file.size, share: 0, file };
    try {
      const folder = await folderOf(names);
      all.set(line.id, { ...line, into: folder, state: 'waiting' });
      queue.push({ id: line.id, clash: 'fail' });
    } catch (cause) {
      all.set(line.id, { ...line, into, state: 'failed', why: whyOf(cause) });
    }
    tell();
    void next();
  }
}
/** Sends again what met another with its name, or did not get there. */
function again(ids: readonly number[], clash: CloudClashV1): void {
  for (const id of ids) {
    if (!all.has(id)) continue;
    queue.push({ id, clash });
    mark(id, { state: 'waiting', why: undefined });
  }
  for (let free = AT_ONCE; free > 0; free -= 1) void next();
}
/** Stops them, or takes them out of sight. */
function drop(ids: readonly number[]): void {
  for (const id of ids) {
    queue = queue.filter((one) => one.id !== id);
    going.get(id)?.abort();
    all.delete(id);
  }
  tell();
}
const watch = (changed: () => void) => {
  watchers.add(changed);
  return () => watchers.delete(changed);
};
/** The list, and what to do with it; `onArrived` is told of each one that gets to its folder. */
export function useUploads(onArrived: (into: CloudTrailV1, item: CloudItemV1) => void) {
  const uploads = useSyncExternalStore(watch, () => seen);
  const arrived = useRef(onArrived);
  arrived.current = onArrived;
  useEffect(() => {
    const told = (into: CloudTrailV1, item: CloudItemV1) => arrived.current(into, item);
    arrivals.add(told);
    return () => {
      arrivals.delete(told);
    };
  }, []);
  return { uploads, send, again, drop };
}
export type Uploads = ReturnType<typeof useUploads>;
