import { useCallback, useRef, useState } from 'react';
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

/** What is on its way, one line for each file, and how it goes on. */
export function useUploads(onArrived: (into: CloudTrailV1, item: CloudItemV1) => void) {
  const [uploads, setUploads] = useState<readonly Upload[]>([]);
  const queue = useRef<{ id: number; file: Blob; clash: CloudClashV1 }[]>([]);
  const all = useRef(new Map<number, Upload & { file: Blob }>());
  const going = useRef(new Map<number, AbortController>());
  const last = useRef(0);
  const arrived = useRef(onArrived);
  arrived.current = onArrived;

  const mark = useCallback((id: number, now: Partial<Upload>) => {
    const was = all.current.get(id);
    if (!was) return;
    all.current.set(id, { ...was, ...now });
    setUploads([...all.current.values()]);
  }, []);
  const next = useCallback(async (): Promise<void> => {
    if (going.current.size >= AT_ONCE) return;
    const one = queue.current.shift();
    if (!one) return;
    const control = new AbortController();
    going.current.set(one.id, control);
    const { name, into } = all.current.get(one.id)!;
    mark(one.id, { state: 'sending', share: 0 });
    void next();
    try {
      const item = await sendFile(
        into,
        { name, body: one.file, clash: one.clash },
        { signal: control.signal, onProgress: (share) => mark(one.id, { share }) },
      );
      mark(one.id, { state: 'done', share: 1, item });
      arrived.current(into, item);
    } catch (cause) {
      const isTaken = cause instanceof CloudError && cause.reason === 'taken';
      if (!control.signal.aborted)
        mark(one.id, isTaken ? { state: 'clash' } : { state: 'failed', why: whyOf(cause) });
    } finally {
      going.current.delete(one.id);
      void next();
    }
  }, [mark]);

  const send = useCallback(
    async (into: CloudTrailV1, chosen: readonly Chosen[]) => {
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
        last.current += 1;
        const id = last.current;
        const line = { id, name: file.name, size: file.size, share: 0, file };
        try {
          all.current.set(id, { ...line, into: await folderOf(names), state: 'waiting' });
          queue.current.push({ id, file, clash: 'fail' });
        } catch (cause) {
          all.current.set(id, { ...line, into, state: 'failed', why: whyOf(cause) });
        }
        setUploads([...all.current.values()]);
        void next();
      }
    },
    [next],
  );
  /** Sends again one that met another with its name, or that did not get there. */
  const again = useCallback(
    (ids: readonly number[], clash: CloudClashV1) => {
      for (const id of ids) {
        const was = all.current.get(id);
        if (!was) continue;
        queue.current.push({ id, file: was.file, clash });
        mark(id, { state: 'waiting', why: undefined });
      }
      void next();
    },
    [mark, next],
  );
  /** Stops them, or takes them out of sight. */
  const drop = useCallback((ids: readonly number[]) => {
    for (const id of ids) {
      queue.current = queue.current.filter((one) => one.id !== id);
      going.current.get(id)?.abort();
      all.current.delete(id);
    }
    setUploads([...all.current.values()]);
  }, []);
  return { uploads, send, again, drop };
}
export type Uploads = ReturnType<typeof useUploads>;
