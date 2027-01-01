import { useEffect, useRef, useState } from 'react';
import type {
  CloudEditV1,
  CloudItemV1,
  CloudTrailV1,
  CloudVersionV1,
} from '../../../../shared/teachers/cloud-v1';
import { change, readContent, readVersions, whyOf, writeOver } from '../cloud-server';
import { endOf } from '../kinds';
import type { Line } from '../robot/pages';
import { canWrite, CELLS, editWords, NotReadable, WORDS } from '../robot/words';
import type { Sheet } from './sheets';

/*
 * A document of the teacher that is open to be changed on the page: what is written in it, what was changed and was
 * not saved yet, and how to save it over the one that was read. The robot changes it by the same way.
 */
/** What a paragraph, or a cell, will be: another text, nothing (null) and new ones under it. */
export type Edit = { readonly text: string | null; readonly below: readonly string[] };
export type Written =
  | { readonly kind: 'pages'; readonly lines: readonly Line[] }
  | { readonly kind: 'cells'; readonly sheets: readonly Sheet[] }
  | { readonly kind: 'text'; readonly lines: readonly Line[] };
/** Where something may be changed here. */
export const canEditHere = (item: CloudItemV1) =>
  item.kind === 'file' && item.canChange && canWrite(item) && item.size <= MOST;
const MOST = 12 * 1024 * 1024;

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
const editsOf = (edits: ReadonlyMap<string, Edit>, was: (at: string) => string): CloudEditV1[] =>
  [...edits].flatMap(([at, { text, below }]) => [
    ...(text === was(at) ? [] : [{ at, text, after: false }]),
    ...below.map((line) => ({ at, text: line, after: true })),
  ]);
const textAt = (written: Written | null, at: string): string => {
  if (!written) return '';
  if (written.kind !== 'cells') return written.lines.find(([place]) => place === at)?.[1] ?? '';
  const cut = at.lastIndexOf('!');
  const sheet = written.sheets.find(({ name }) => name === at.slice(0, cut));
  return sheet?.cells.get(at.slice(cut + 1))?.text ?? '';
};

/** What was not saved of each document, while the teacher is in another page: it is there when they come back, if the
 * document is still the same. */
const kept = new Map<string, { version: string; edits: ReadonlyMap<string, Edit> }>();

export function useDocument(
  /** What is open over the page, if anything is. */
  viewed: { readonly trail: CloudTrailV1; readonly item: CloudItemV1 } | null,
  /** It was saved: what it is by now. */
  onSaved: (item: CloudItemV1) => void,
) {
  const id = viewed?.item.id;
  const [isOpen, setOpen] = useState(false);
  const [written, setWritten] = useState<Written | null>(null);
  const [edits, setEdits] = useState<ReadonlyMap<string, Edit>>(new Map());
  const [why, setWhy] = useState<string | null>(null);
  const [isSaving, setSaving] = useState(false);
  /** Saved, and its pages are still the ones of before. */
  const [isSettling, setSettling] = useState(false);
  const bytes = useRef<ArrayBuffer | null>(null);
  const versions = useRef<Promise<readonly CloudVersionV1[]> | null>(null);
  useEffect(() => {
    setOpen(false);
    setWritten(null);
    setEdits(new Map());
    setWhy(null);
    setSettling(false);
    versions.current = null;
    if (!viewed) return;
    const own = kept.get(viewed.item.id);
    if (own?.version === viewed.item.version) void open().then(() => setEdits(own.edits));
  }, [id]);
  useEffect(() => {
    if (!viewed || !isOpen) return;
    if (edits.size && !isSettling)
      kept.set(viewed.item.id, { version: viewed.item.version, edits });
    else kept.delete(viewed.item.id);
  }, [edits, isSettling, isOpen]);
  useEffect(() => {
    if (!edits.size || isSettling) return;
    // The browser asks before the page closes with something that was not saved.
    const ask = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener('beforeunload', ask);
    return () => removeEventListener('beforeunload', ask);
  }, [edits.size > 0, isSettling]);
  const open = async () => {
    if (!viewed) return;
    setOpen(true);
    setWhy(null);
    try {
      bytes.current = await readContent(viewed.trail, 'file');
      setWritten(await read(viewed.item, bytes.current));
    } catch (cause) {
      setWhy(cause instanceof NotReadable ? `Este arquivo ${cause.message}.` : whyOf(cause));
    }
  };
  const edit = (at: string, now: Edit) =>
    setEdits((was) => {
      const next = new Map(was);
      if (now.text === textAt(written, at) && !now.below.length) next.delete(at);
      else next.set(at, now);
      return next;
    });
  /** What was read of it again: the pages Microsoft draws come after. */
  const settle = async () => {
    if (!bytes.current || !viewed) return;
    setWritten(await read(viewed.item, bytes.current));
    setEdits(new Map());
    setSettling(false);
  };
  const save = async (): Promise<boolean> => {
    if (!viewed || !written || !bytes.current || isSaving) return false;
    const { trail, item } = viewed;
    setSaving(true);
    setWhy(null);
    try {
      const all = editsOf(edits, (at) => textAt(written, at));
      const made = await editWords(item, bytes.current, all);
      const saved = await writeOver(trail, item.version, made);
      versions.current = readVersions(trail);
      versions.current.catch(() => undefined);
      bytes.current = await made.arrayBuffer();
      setSettling(true);
      onSaved({ ...item, ...saved });
      return true;
    } catch (cause) {
      setWhy(cause instanceof NotReadable ? `Não deu: ${cause.message}.` : whyOf(cause));
      return false;
    } finally {
      setSaving(false);
    }
  };
  /** Back to what it was before the last time it was saved here, unless somebody saved it after. */
  const undo = async () => {
    const [last, before] = (await versions.current) ?? [];
    if (!viewed || !last || !before) return;
    await change({
      operation: 'version',
      at: viewed.trail,
      version: before.id,
      over: last.id,
    });
  };
  return {
    isOpen,
    written,
    edits,
    why,
    isSaving,
    isSettling,
    /** Something was changed and not saved. */
    isPending: edits.size > 0 && !isSettling,
    open,
    /** Lets go of what was not saved. */
    drop: () => id && kept.delete(id),
    edit,
    settle,
    save,
    undo,
    textAt: (at: string) => textAt(written, at),
  };
}
export type OpenDocument = ReturnType<typeof useDocument>;
