import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import type { CloudFolderV1, CloudItemV1, CloudTrailV1 } from '../../../shared/teachers/cloud-v1';
import { goToHashV1 } from '../../platform/back-closes-overlay-v1';
import {
  CloudError,
  isMine,
  keyOf,
  readFolder,
  readPictures,
  TOP,
  under,
  type Why,
} from './cloud-server';
import { hasPicture } from './kinds';

/** Where the teacher is in the cloud. It is in the address, so that the phone's own back goes up a folder. */
export type Place =
  { readonly at: 'folder'; readonly trail: CloudTrailV1 } | { readonly at: 'shared' | 'bin' };
const HASH = '#nuvem';
const placeNow = (): Place => {
  const [, first, ...ids] = location.hash.split('/');
  if (first === 'compartilhados') return { at: 'shared' };
  if (first === 'lixeira') return { at: 'bin' };
  if (first?.startsWith('de:')) return { at: 'folder', trail: { from: first.slice(3), ids } };
  return { at: 'folder', trail: { ...TOP, ids: first ? [first, ...ids] : [] } };
};
const hashOf = (place: Place) => {
  if (place.at !== 'folder') return `${HASH}/${place.at === 'bin' ? 'lixeira' : 'compartilhados'}`;
  const { trail } = place;
  return [HASH, ...(isMine(trail) ? [] : [`de:${trail.from}`]), ...trail.ids].join('/');
};
export const goTo = (place: Place) => {
  const hash = hashOf(place);
  if (hash !== location.hash) goToHashV1(hash);
};
export const goInto = (trail: CloudTrailV1) => goTo({ at: 'folder', trail });
export function usePlace(): Place {
  const [place, setPlace] = useState(placeNow);
  useEffect(() => {
    const change = () => location.hash.startsWith(HASH) && setPlace(placeNow());
    addEventListener('hashchange', change);
    return () => removeEventListener('hashchange', change);
  }, []);
  return place;
}

type Opened =
  | { readonly state: 'folder'; readonly folder: CloudFolderV1 }
  | { readonly state: 'closed'; readonly reason: 'off' | 'no-folder' }
  | { readonly state: 'failed'; readonly reason: Why };
/** What was last read of each folder: it opens at once, and is read again meanwhile. */
const known = new Map<string, CloudFolderV1>();
const reading = new Map<string, Promise<Opened>>();
function ask(trail: CloudTrailV1): Promise<Opened> {
  const key = keyOf(trail);
  const going = reading.get(key);
  if (going) return going;
  const asked = readFolder(trail)
    .then((answer): Opened => {
      if (answer.state === 'closed') return answer;
      known.set(key, answer);
      return { state: 'folder', folder: answer };
    })
    .catch((cause: unknown): Opened => {
      const reason = cause instanceof CloudError ? cause.reason : 'away';
      if (reason === 'gone') known.delete(key);
      return { state: 'failed', reason };
    })
    .finally(() => reading.delete(key));
  reading.set(key, asked);
  return asked;
}
/** Reads a folder the teacher is about to open. */
export function expect(trail: CloudTrailV1): void {
  if (!known.has(keyOf(trail))) void ask(trail);
}
/** What is in a folder: what was last read of it, or read now (`isAgain`). */
export async function bringFolder(trail: CloudTrailV1, isAgain = false): Promise<CloudFolderV1> {
  const before = known.get(keyOf(trail));
  if (before && !isAgain) return before;
  const now = await ask(trail);
  if (now.state === 'folder') return now.folder;
  throw new CloudError(now.state === 'failed' ? now.reason : 'closed');
}
export const knownFolder = (trail: CloudTrailV1) => known.get(keyOf(trail));

const ORDER = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' });
export type Sort = 'name' | 'new' | 'size';
/** Folders first, and then as asked. */
export const sorted = (items: readonly CloudItemV1[], by: Sort) =>
  [...items].sort((a, b) => {
    const folders = Number(b.kind === 'folder') - Number(a.kind === 'folder');
    if (folders) return folders;
    if (by === 'new') return b.changedAt.localeCompare(a.changedAt);
    if (by === 'size') return b.size - a.size;
    return ORDER.compare(a.name, b.name);
  });

/** Back on the page after this long, the folder is read again: what was opened in Office came back changed. */
const AGAIN_MS = 4_000;
export function useFolder(trail: CloudTrailV1 | null) {
  const key = trail && keyOf(trail);
  const [opened, setOpened] = useState<{ key: string; now: Opened } | null>(null);
  const [isReading, setReading] = useState(false);
  const wanted = useRef(key);
  wanted.current = key;
  const read = useCallback(async () => {
    if (!trail || !key) return;
    setReading(true);
    const now = await ask(trail);
    if (wanted.current !== key) return;
    setReading(false);
    // What was already on the page stays there while the school does not answer.
    setOpened((was) =>
      now.state === 'failed' &&
      now.reason === 'away' &&
      was?.key === key &&
      was.now.state === 'folder'
        ? was
        : { key, now },
    );
  }, [key]);
  useEffect(() => {
    const before = key ? known.get(key) : undefined;
    setOpened(key && before ? { key, now: { state: 'folder', folder: before } } : null);
    void read();
  }, [key, read]);
  useEffect(() => {
    let left = 0;
    const seen = () => {
      if (document.visibilityState === 'hidden') left = Date.now();
      else if (left && Date.now() - left > AGAIN_MS) void read();
    };
    document.addEventListener('visibilitychange', seen);
    return () => document.removeEventListener('visibilitychange', seen);
  }, [read]);
  /** Shows at once what was just done, before the folder is read again. */
  const patch = useCallback(
    (work: (items: readonly CloudItemV1[]) => readonly CloudItemV1[], of = trail) => {
      if (!of) return;
      const was = known.get(keyOf(of));
      if (!was) return;
      const folder = { ...was, items: work(was.items) };
      known.set(keyOf(of), folder);
      if (keyOf(of) === wanted.current)
        setOpened({ key: keyOf(of), now: { state: 'folder', folder } });
    },
    [key],
  );
  return { opened: opened?.key === key ? opened.now : null, isReading, read, patch };
}
export type FolderState = ReturnType<typeof useFolder>;

/** The small pictures, by the file and its content: one that changed has another. */
const pictures = new Map<string, string | null>();
const pictureKey = ({ id, version }: CloudItemV1) => `${id} ${version}`;
export const pictureOf = (item: CloudItemV1) => pictures.get(pictureKey(item)) ?? null;
/** As many as come together, and how long the ones that come into sight wait for each other. */
const TOGETHER = 18;
const GATHER_MS = 90;
/** Asks for the pictures of what comes into sight. */
export function usePictures(trail: CloudTrailV1 | null) {
  const [, redraw] = useReducer((count: number) => count + 1, 0);
  const waiting = useRef(new Map<string, CloudItemV1>());
  const timer = useRef(0);
  const at = useRef(trail);
  at.current = trail;
  const go = useCallback(async () => {
    const here = at.current;
    const some = [...waiting.current.values()].slice(0, TOGETHER);
    if (!here || !some.length) return;
    for (const item of some) {
      waiting.current.delete(item.id);
      pictures.set(pictureKey(item), null);
    }
    if (waiting.current.size) timer.current = window.setTimeout(go, GATHER_MS);
    try {
      const found = await readPictures(
        here,
        some.map(({ id }) => id),
      );
      for (const item of some) {
        const picture = found[item.id];
        if (picture) pictures.set(pictureKey(item), picture);
      }
      redraw();
    } catch {
      // Each one keeps the drawing of what it is.
    }
  }, []);
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      waiting.current.clear();
    },
    [trail && keyOf(trail)],
  );
  return useCallback(
    (item: CloudItemV1) => {
      if (!hasPicture(item) || pictures.has(pictureKey(item))) return;
      waiting.current.set(item.id, item);
      clearTimeout(timer.current);
      timer.current = window.setTimeout(go, GATHER_MS);
    },
    [go],
  );
}

/** What is chosen on the page, with the keys of every file manager. */
export function useChosen(items: readonly CloudItemV1[], key: string | null) {
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set());
  const from = useRef<string | null>(null);
  useEffect(() => {
    setChosen(new Set());
    from.current = null;
  }, [key]);
  const pick = (id: string, { all = false }: { all?: boolean } = {}) => {
    const start = items.findIndex((item) => item.id === from.current);
    const end = items.findIndex((item) => item.id === id);
    if (all && start >= 0) {
      const [first, last] = [Math.min(start, end), Math.max(start, end)];
      setChosen(new Set(items.slice(first, last + 1).map((item) => item.id)));
      return;
    }
    from.current = id;
    setChosen((was) => {
      const next = new Set(was);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  };
  return {
    chosen: items.filter(({ id }) => chosen.has(id)),
    has: (id: string) => chosen.has(id),
    pick,
    all: () => setChosen(new Set(items.map(({ id }) => id))),
    none: () => setChosen(new Set()),
  };
}
export type Chosen = ReturnType<typeof useChosen>;
export const trailOf = (trail: CloudTrailV1, { id }: Pick<CloudItemV1, 'id'>) => under(trail, id);
