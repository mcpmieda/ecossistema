import { useEffect, useReducer, useRef, useState } from 'react';
import type { CloudEditV1, CloudItemV1, CloudTrailV1 } from '../../../../shared/teachers/cloud-v1';
import {
  change,
  CloudError,
  readContent,
  readFolder,
  readVersions,
  sendFile,
  whyOf,
  writeOver,
} from '../cloud-server';
import { endOf } from '../kinds';
import type { Line } from '../robot/pages';
import { CANNOT, canWrite, CELLS, editWords, NotReadable, WORDS } from '../robot/words';
import type { Sheet } from './sheets';

/*
 * A document of the teacher that is open to be changed on the page: what is written in it, what was changed and was
 * not saved yet, and how to save it over the one that was read. The robot changes it by the same way.
 */
/** What a paragraph, or a cell, will be: another text, nothing (null) and new ones under it. */
export type Edit = { readonly text: string | null; readonly below: readonly string[] };
type Edits = ReadonlyMap<string, Edit>;
export type Written =
  | { readonly kind: 'pages'; readonly lines: readonly Line[] }
  | { readonly kind: 'cells'; readonly sheets: readonly Sheet[] }
  | { readonly kind: 'text'; readonly lines: readonly Line[] };
const MOST = 12 * 1024 * 1024;
/** Where something may be changed here. */
export const canEditHere = (item: CloudItemV1) =>
  item.kind === 'file' && item.canChange && canWrite(item) && item.size <= MOST;

async function read(item: CloudItemV1, bytes: ArrayBuffer): Promise<Written> {
  const end = endOf(item.name);
  try {
    if (WORDS.has(end))
      return { kind: 'pages', lines: await (await import('../robot/pages')).linesOfPages(bytes) };
    if (CELLS.has(end))
      return { kind: 'cells', sheets: (await import('./sheets')).sheetsOf(bytes) };
  } catch {
    throw new NotReadable('não abriu aqui: pode ter senha ou estar com defeito');
  }
  const lines = new TextDecoder().decode(bytes).split(/\r?\n/u);
  return { kind: 'text', lines: lines.map((line, index) => [String(index + 1), line] as const) };
}
const cellOf = (sheets: readonly Sheet[], at: string) => {
  const cut = at.lastIndexOf('!');
  const sheet = sheets.find(({ name }) => name === at.slice(0, cut));
  return { sheet, cell: sheet?.cells.get(at.slice(cut + 1)) };
};
/** What is written in that place, and undefined when there is no such place. */
const wasAt = (written: Written | null, at: string): string | undefined => {
  if (!written) return undefined;
  if (written.kind !== 'cells') return written.lines.find(([place]) => place === at)?.[1];
  const { sheet, cell } = cellOf(written.sheets, at);
  return sheet && (cell?.text ?? '');
};
const editsOf = (edits: Edits, written: Written): CloudEditV1[] =>
  [...edits].flatMap(([at, { text, below }]) => [
    ...(text === wasAt(written, at) ? [] : [{ at, text, after: false }]),
    ...below.map((line) => ({ at, text: line, after: true })),
  ]);
/** A line that is new and was not saved is called by the one over it: '12+1'. */
const ADDED = /^(.+)\+(\d+)$/u;
/** All there is in it by now, with what was changed: what has nothing in it is left out. */
export function linesNow(written: Written, edits: Edits): Line[] {
  const now = (one: Line): Line[] => {
    const [at, , ...mark] = one;
    const edit = edits.get(at);
    if (!edit) return [one];
    return [
      ...(edit.text === null ? [] : [[at, edit.text, ...mark] as const]),
      ...edit.below.map((one, index) => [`${at}+${index + 1}`, one] as const),
    ];
  };
  if (written.kind !== 'cells') return written.lines.flatMap(now).filter(([, line]) => line.trim());
  return written.sheets.flatMap(({ name, cells }) => {
    const places = new Set([...cells.keys()].map((cell) => `${name}!${cell}`));
    for (const at of edits.keys()) if (at.startsWith(`${name}!`)) places.add(at);
    return [...places].flatMap((at): Line[] => {
      const cell = cells.get(at.slice(name.length + 1));
      const text = edits.get(at)?.text ?? cell?.text ?? '';
      return text.trim() ? [[at, cell?.isFormula ? `${text} (fórmula)` : text]] : [];
    });
  });
}
/** What was changed, with some more of it; or why not. */
export function withEdits(
  written: Written,
  edits: Edits,
  some: readonly CloudEditV1[],
): Edits | string {
  const next = new Map(edits);
  for (const { at, text, after } of some) {
    const [, base = at, nth] = ADDED.exec(at) ?? [];
    const was = wasAt(written, base);
    if (was === undefined) return CANNOT.gone;
    if (written.kind === 'cells' && cellOf(written.sheets, base).cell?.isFormula)
      return CANNOT.formula;
    const now = next.get(base) ?? { text: was, below: [] };
    const below = [...now.below];
    if (after) below.splice(nth ? Number(nth) : below.length, 0, text ?? '');
    else if (nth) below.splice(Number(nth) - 1, 1, ...(text === null ? [] : [text]));
    const edit = { text: after || nth ? now.text : text, below };
    if (edit.text === was && !below.length) next.delete(base);
    else next.set(base, edit);
  }
  return next;
}

/** What was not saved of each document, while the teacher is in another page: it is there when they come back, if the
 * document is still the same. */
const kept = new Map<string, { version: string; edits: Edits }>();
const NONE: Edits = new Map();

export function useDocument(
  /** What is open over the page, if anything is. */
  viewed: { readonly trail: CloudTrailV1; readonly item: CloudItemV1 } | null,
  /** It was saved: what it is by now. */
  onSaved: (item: CloudItemV1, undo: (() => Promise<void>) | null) => void,
) {
  const id = viewed?.item.id;
  const [, redraw] = useReducer((count: number) => count + 1, 0);
  /** What is written and what was changed, also for who asks before it is drawn. */
  const now = useRef<{ written: Written | null; edits: Edits }>({ written: null, edits: NONE });
  const { written, edits } = now.current;
  const put = (next: Partial<typeof now.current>) => {
    now.current = { ...now.current, ...next };
    if (viewed && next.edits) {
      if (next.edits.size)
        kept.set(viewed.item.id, { version: viewed.item.version, edits: next.edits });
      else kept.delete(viewed.item.id);
    }
    redraw();
  };
  const [isOpen, setOpen] = useState(false);
  const [why, setWhy] = useState<string | null>(null);
  /** Somebody else saved it after it was read. */
  const [isBehind, setBehind] = useState(false);
  const [isSaving, setSaving] = useState(false);
  /** Saved, and its pages are still the ones of before. */
  const [isSettling, setSettling] = useState(false);
  const bytes = useRef<ArrayBuffer | null>(null);
  const reading = useRef<Promise<Written> | null>(null);
  /** The one that is about to be open, to be changed at once. */
  const toEdit = useRef<string | null>(null);
  /** As each place was before each thing the robot changed and did not save yet. */
  const eves = useRef<ReadonlyMap<string, Edit | undefined>[]>([]);
  useEffect(() => {
    now.current = { written: null, edits: NONE };
    setOpen(false);
    setWhy(null);
    setBehind(false);
    setSettling(false);
    [bytes.current, reading.current, eves.current] = [null, null, []];
    redraw();
    const isToEdit = toEdit.current === id;
    toEdit.current = null;
    if (isToEdit && id) void open();
    const own = viewed && kept.get(viewed.item.id);
    if (own?.version === viewed?.item.version && own)
      void open().then((is) => is && put({ edits: own.edits }));
  }, [id]);
  const isPending = edits.size > 0 && !isSettling;
  useEffect(() => {
    if (!isPending) return;
    // The browser asks before the page closes with something that was not saved.
    const ask = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener('beforeunload', ask);
    return () => removeEventListener('beforeunload', ask);
  }, [isPending]);
  /** What is written in it, read once. */
  const words = (): Promise<Written> => {
    if (!viewed) return Promise.reject(new CloudError('gone'));
    reading.current ??= (async () => {
      bytes.current = await readContent(viewed.trail, 'file');
      const found = await read(viewed.item, bytes.current);
      put({ written: found });
      return found;
    })();
    reading.current.catch(() => (reading.current = null));
    return reading.current;
  };
  const open = async (): Promise<boolean> => {
    setOpen(true);
    setWhy(null);
    try {
      await words();
      return true;
    } catch (cause) {
      setWhy(cause instanceof NotReadable ? `Este arquivo ${cause.message}.` : whyOf(cause));
      return false;
    }
  };
  const edit = (at: string, next: Edit) => {
    const some = new Map(now.current.edits);
    if (next.text === wasAt(written, at) && !next.below.length) some.delete(at);
    else some.set(at, next);
    put({ edits: some });
  };
  /** How many times the robot changed it: what was being typed is let go of. */
  const [turn, setTurn] = useState(0);
  /** Some changes at once, seen on the page before they are saved; whether there is anything to save. */
  const changes = async (some: readonly CloudEditV1[]): Promise<boolean> => {
    const found = await words();
    const before = now.current.edits;
    const next = withEdits(found, before, some);
    if (typeof next === 'string') throw new NotReadable(next);
    const touched = [...new Set([...before.keys(), ...next.keys()])].filter(
      (at) => before.get(at) !== next.get(at),
    );
    eves.current.push(new Map(touched.map((at) => [at, before.get(at)])));
    setOpen(true);
    setTurn((count) => count + 1);
    put({ edits: next });
    return next.size > 0;
  };
  /** Takes back the last of them: what was changed by hand in other places stays. */
  const takeBack = (): boolean => {
    const eve = eves.current.pop();
    if (!eve || !now.current.edits.size) return false;
    const next = new Map(now.current.edits);
    for (const [at, was] of eve) {
      if (was) next.set(at, was);
      else next.delete(at);
    }
    put({ edits: next });
    return true;
  };
  /** What was read of it again: the pages Microsoft draws come after. */
  const settle = async () => {
    if (!bytes.current || !viewed) return;
    const found = await read(viewed.item, bytes.current);
    reading.current = Promise.resolve(found);
    put({ written: found, edits: NONE });
    setSettling(false);
  };
  /** The file with what was changed in it. */
  const made = async (): Promise<Blob> => {
    const found = await words();
    return editWords(viewed!.item, bytes.current!, editsOf(now.current.edits, found));
  };
  /** Saves what was changed over the file, and gives how to go back on it; null when there was nothing. */
  const saves = async (isRobot: boolean): Promise<(() => Promise<void>) | null> => {
    if (!viewed || isSaving || !now.current.edits.size) return null;
    const { trail, item } = viewed;
    setSaving(true);
    setWhy(null);
    try {
      const body = await made();
      const saved = await writeOver(trail, item.version, body, isRobot);
      const versions = readVersions(trail);
      versions.catch(() => undefined);
      bytes.current = await body.arrayBuffer();
      eves.current = [];
      kept.delete(item.id);
      setSettling(true);
      const undo = async () => {
        // The one just written, and the one before it: what somebody else saves after it is not for this to undo.
        const [last, before] = await versions;
        if (!last || !before) throw new CloudError('gone');
        await change({ operation: 'version', at: trail, version: before.id, over: last.id });
        await again.current(trail, item.id);
      };
      // Of what the robot did, it is the robot that goes back.
      onSaved({ ...item, ...saved }, isRobot ? null : undo);
      return undo;
    } catch (cause) {
      const isChanged = cause instanceof CloudError && cause.reason === 'changed';
      setBehind(isChanged);
      if (isChanged)
        setWhy('Outra pessoa salvou este arquivo enquanto isso. Nada foi passado por cima.');
      else setWhy(cause instanceof NotReadable ? `Não deu: ${cause.message}.` : whyOf(cause));
      throw cause;
    } finally {
      setSaving(false);
    }
  };
  /** What was changed, in a file beside the one somebody else saved; its name. */
  const saveAside = async (): Promise<string | null> => {
    if (!viewed || isSaving) return null;
    const { trail, item } = viewed;
    setSaving(true);
    try {
      const into = { ...trail, ids: trail.ids.slice(0, -1) };
      const { name } = await sendFile(into, {
        name: item.name,
        body: await made(),
        clash: 'rename',
      });
      put({ edits: NONE });
      return name;
    } catch (cause) {
      setWhy(whyOf(cause));
      return null;
    } finally {
      setSaving(false);
    }
  };
  /** The document as it is in the school now, when it is still open. */
  const again = useRef<(trail: CloudTrailV1, id: string) => Promise<void>>(async () => undefined);
  again.current = async (trail, of) => {
    const folder = await readFolder({ ...trail, ids: trail.ids.slice(0, -1) });
    const item = folder.state === 'folder' && folder.items.find((one) => one.id === of);
    if (!item || id !== of) return;
    bytes.current = await readContent(trail, 'file');
    setSettling(true);
    onSaved(item, null);
  };
  return {
    isOpen,
    written,
    edits,
    why,
    isBehind,
    saveAside,
    isSaving,
    isSettling,
    /** Something was changed and not saved. */
    isPending,
    turn,
    open,
    /** As the one with this id opens, it is to be changed. */
    opensNext: (next: string) => {
      toEdit.current = next;
    },
    /** Lets go of what was not saved. */
    drop: () => {
      eves.current = [];
      put({ edits: NONE });
    },
    edit,
    changes,
    takeBack,
    mayTakeBack: () => eves.current.length > 0 && now.current.edits.size > 0,
    /** All there is in it by now, line by line. */
    lines: async () => {
      const found = await words();
      return linesNow(found, now.current.edits);
    },
    made,
    settle,
    save: () => saves(false).catch(() => undefined),
    /** The same, for who wants to know why not. */
    saves,
    textAt: (at: string) => wasAt(written, at) ?? '',
  };
}
export type OpenDocument = ReturnType<typeof useDocument>;
