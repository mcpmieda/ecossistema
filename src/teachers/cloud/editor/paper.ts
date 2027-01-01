import { useEffect, useLayoutEffect, useMemo, useReducer, useRef } from 'react';
import type { CloudEditV1, CloudItemV1, CloudTrailV1 } from '../../../../shared/teachers/cloud-v1';
import {
  above,
  change,
  CloudError,
  readContent,
  readFolder,
  readVersions,
  sendFile,
  TOP,
  whyOf,
  writeOver,
} from '../cloud-server';
import { endOf } from '../kinds';
import type { Line } from '../robot/pages';
import { linesOfText, plainTextOf } from '../robot/plain-text';
import {
  CANNOT,
  canWrite,
  CELLS,
  editWords,
  NotReadable,
  ONLY_ITS_OWN,
  WORDS,
} from '../robot/words';
import { keepLeft, leftOf, textOfLeft, type Edit, type Edits } from './left';
import type { Sheet } from './sheets';

/*
 * A document of the teacher that is open over the page: what is written in it, what was changed and was not saved
 * yet, and how to save it over the one that was read. The hand and the robot change it by the same way. Each one is
 * by itself, and not of the page: it goes on being saved, and keeps what was not, while the teacher is somewhere else.
 */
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
  const plain = plainTextOf(bytes);
  if (!plain) throw new NotReadable(ONLY_ITS_OWN);
  return { kind: 'text', lines: linesOfText(plain.text) };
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
/** One change to a line, or to one of the new ones under it (`nth`, from 1). */
type Change = { readonly nth: number; readonly text: string | null; readonly after: boolean };
/** A line with some changes at once, each in its place as it was before all of them; null when there is no such one. */
function lineWith(now: Edit, changes: readonly Change[]): Edit | null {
  /** The line itself and the new ones under it, each with what goes after it. */
  const rows = [now.text, ...now.below].map((text) => ({ text, after: [] as string[] }));
  for (const { nth, text, after } of changes) {
    const row = rows[nth];
    if (!row) return null;
    if (after) row.after.push(text ?? '');
    else row.text = text;
  }
  const [own, ...below] = rows;
  const left = below.flatMap(({ text, after }) => [...(text === null ? [] : [text]), ...after]);
  return { text: own!.text, below: [...own!.after, ...left] };
}
/** What was changed, with some more of it at once; or why not. */
export function withEdits(
  written: Written,
  edits: Edits,
  some: readonly CloudEditV1[],
): Edits | string {
  const byLine = new Map<string, Change[]>();
  for (const { at, text, after } of some) {
    const [, base = at, nth = '0'] = ADDED.exec(at) ?? [];
    byLine.set(base, [...(byLine.get(base) ?? []), { nth: Number(nth), text, after }]);
  }
  const next = new Map(edits);
  for (const [at, changes] of byLine) {
    const was = wasAt(written, at);
    if (was === undefined) return CANNOT.gone;
    if (isFormulaAt(written, at)) return CANNOT.formula;
    const edit = lineWith(next.get(at) ?? { text: was, below: [] }, changes);
    if (!edit) return CANNOT.gone;
    if (edit.text === was && !edit.below.length) next.delete(at);
    else next.set(at, edit);
  }
  return next;
}
const isFormulaAt = (written: Written, at: string) =>
  written.kind === 'cells' && cellOf(written.sheets, at).cell?.isFormula === true;

const NONE: Edits = new Map();
/** A larger one is only brought when it is to be changed: a phone may be out of its own network. */
const SOON_BYTES = 4 * 1024 * 1024;
/** What changes in the page because of a document. */
type Around = {
  /** It is drawn again. */
  readonly onChange: () => void;
  /** It is another one in the school by now: saved, or read again. */
  readonly onItem: (item: CloudItemV1) => void;
};
export class Paper {
  written: Written | null = null;
  edits: Edits = NONE;
  /** What the pages that are seen are of, from when it is saved until the new ones come. */
  drawn: { readonly written: Written; readonly edits: Edits } | null = null;
  /** It is open to be changed, and not only to be seen. */
  isOpen = false;
  isSaving = false;
  why: string | null = null;
  /** Why it cannot be saved over the one in the school: what was changed may go to another file. */
  isLost = false;
  /** How many times the robot changed it: what was being typed is let go of. */
  turn = 0;
  around: Around | null = null;
  private isGone = false;
  private bytes: ArrayBuffer | null = null;
  private reading: Promise<Written> | null = null;
  private saving: Promise<unknown> = Promise.resolve();
  /** As each place was before each thing the robot changed and did not save yet, and when. */
  private eves: { readonly at: number; readonly was: ReadonlyMap<string, Edit | undefined> }[] = [];

  constructor(
    public trail: CloudTrailV1,
    public item: CloudItemV1,
  ) {}

  private put(next: Partial<Pick<Paper, 'written' | 'edits' | 'drawn' | 'why' | 'isLost'>>): void {
    Object.assign(this, next);
    if (next.edits) {
      keepLeft(this.trail, this.item, this.edits);
      if (this.edits.size) pending.set(this.item.id, this);
      else pending.delete(this.item.id);
    }
    this.around?.onChange();
  }
  private setItem(item: CloudItemV1): void {
    this.item = item;
    this.around?.onItem(item);
  }
  /** As it is in the school now: what was seen before may be another one already. */
  private async bring(): Promise<Written> {
    const folder = await readFolder(above(this.trail));
    const now = folder.state === 'folder' && folder.items.find(({ id }) => id === this.item.id);
    if (!now) throw new CloudError('gone');
    // Its version comes first: saved by somebody in between, what is written here is refused.
    const item = { ...this.item, ...now };
    this.bytes = await readContent(this.trail, 'file');
    const written = await read(item, this.bytes);
    const isAnother = item.version !== this.item.version;
    const old = this.written;
    this.put({ written, ...(isAnother && old && { drawn: { written: old, edits: NONE } }) });
    if (isAnother) this.setItem(item);
    return written;
  }
  /** What is written in it, read once. */
  private words(): Promise<Written> {
    this.reading ??= this.bring().catch((cause: unknown) => {
      this.reading = null;
      throw cause;
    });
    return this.reading;
  }

  /** Something was changed and not saved. */
  get isPending() {
    return this.edits.size > 0;
  }
  /** Nothing is touched while it is saved and until its new pages come. */
  get isBusy() {
    return this.isSaving || this.drawn !== null;
  }
  /** When the robot last changed what was not saved yet; 0 when it did not. */
  get changedAt() {
    return this.isPending ? (this.eves.at(-1)?.at ?? 0) : 0;
  }
  /** The first place of what the robot last changed. */
  get lastAt(): string | undefined {
    return this.eves.at(-1)?.was.keys().next().value;
  }
  textAt = (at: string) => wasAt(this.written, at) ?? '';
  /** All there is in it by now, when it was read already. */
  get seen(): readonly Line[] {
    return this.written ? linesNow(this.written, this.edits) : [];
  }
  /** Reads it before anything is asked of it, for the first change not to wait. */
  prepare = (): void => {
    if (canEditHere(this.item) && this.item.size <= SOON_BYTES) this.words().catch(() => undefined);
  };

  open = async (): Promise<void> => {
    this.isOpen = true;
    this.put({ why: null });
    try {
      await this.words();
    } catch (cause) {
      this.isGone = cause instanceof CloudError && cause.reason === 'gone';
      this.put({
        why: cause instanceof NotReadable ? `Este arquivo ${cause.message}.` : whyOf(cause),
      });
    }
  };
  /** Puts back what was not saved before the page was closed, when the file is still as it was. */
  putBack = async (): Promise<void> => {
    const left = leftOf(this.item.id);
    if (!left || this.isPending || this.isOpen) return;
    await this.open();
    // Without an answer from the school, it goes on waiting.
    if (!this.written && !this.isGone) return;
    if (this.written && left.item.version === this.item.version)
      return this.put({ edits: new Map(left.edits) });
    const why = this.isGone ? 'não está mais aqui' : 'mudou desde que você parou';
    const text = textOfLeft(left);
    const told = text && `O que faltava salvar era: “${text}”`;
    this.put({ edits: NONE, why: [`Este arquivo ${why}.`, told].filter(Boolean).join(' ') });
  };
  /** All there is in it by now, line by line. */
  lines = async (): Promise<Line[]> => {
    await this.saving;
    return linesNow(await this.words(), this.edits);
  };
  /** What the hand wrote in a place. */
  edit = (at: string, next: Edit): void => {
    const some = new Map(this.edits);
    if (next.text === wasAt(this.written, at) && !next.below.length) some.delete(at);
    else some.set(at, next);
    this.put({ edits: some });
  };
  /** Some changes at once, seen on the page before they are saved; whether any of them changes something. */
  changes = async (some: readonly CloudEditV1[]): Promise<boolean> => {
    await this.saving;
    const written = await this.words();
    const before = this.edits;
    const edits = withEdits(written, before, some);
    if (typeof edits === 'string') throw new NotReadable(edits);
    const touched = [...new Set([...before.keys(), ...edits.keys()])].filter(
      (at) => JSON.stringify(before.get(at)) !== JSON.stringify(edits.get(at)),
    );
    if (!touched.length) return false;
    this.eves.push({
      at: performance.now(),
      was: new Map(touched.map((at) => [at, before.get(at)])),
    });
    this.isOpen = true;
    this.turn += 1;
    this.put({ edits });
    return true;
  };
  /** Takes back the last of them: what was changed by hand in other places stays. */
  takeBack = (): boolean => {
    const eve = this.eves.pop();
    if (!eve || !this.isPending) return false;
    const edits = new Map(this.edits);
    for (const [at, was] of eve.was) {
      if (was) edits.set(at, was);
      else edits.delete(at);
    }
    this.put({ edits });
    return true;
  };
  /** Lets go of what was not saved. */
  drop = (): void => {
    this.eves = [];
    this.put({ edits: NONE });
  };
  /** The pages that are seen are of what is written now. */
  settle = (): void => {
    if (this.drawn) this.put({ drawn: null });
  };
  /** The file with what was changed in it. */
  made = async (): Promise<Blob> => {
    const written = await this.words();
    return editWords(this.item, this.bytes!, editsOf(this.edits, written));
  };
  /** Saves what was changed over the file, and gives how to go back on it; null when there was nothing. */
  save = async (isRobot = false): Promise<(() => Promise<void>) | null> => {
    await this.saving;
    if (!this.isPending) return null;
    const work = this.writes(isRobot);
    this.saving = work.catch(() => undefined);
    return work;
  };
  private async writes(isRobot: boolean): Promise<() => Promise<void>> {
    const { trail, item, edits } = this;
    this.isSaving = true;
    this.put({ why: null, isLost: false });
    try {
      const body = await this.made();
      const before = this.written!;
      const saved = await writeOver(trail, item.version, body, isRobot);
      const versions = readVersions(trail);
      versions.catch(() => undefined);
      this.bytes = await body.arrayBuffer();
      const written = await read(item, this.bytes);
      this.reading = Promise.resolve(written);
      this.eves = [];
      this.isSaving = false;
      this.put({ written, edits: NONE, drawn: { written: before, edits } });
      this.setItem({ ...this.item, ...saved });
      return async () => {
        if (this.isPending) throw new NotReadable('há mudança por salvar neste arquivo');
        // The one just written, and the one before it: what somebody else saves after it is not for this to undo.
        const [last, previous] = await versions;
        if (!last || !previous) throw new CloudError('gone');
        await change({
          operation: 'version',
          at: this.trail,
          version: previous.id,
          over: last.id,
        });
        this.reading = null;
        await this.words();
      };
    } catch (cause) {
      this.isSaving = false;
      const reason = cause instanceof CloudError ? cause.reason : null;
      const isLost = reason === 'changed' || reason === 'gone';
      this.put({ isLost, why: whyNotSaved(cause) });
      throw cause;
    }
  }
  /** What was changed, in another file beside it, or in the teacher's own folder when it is not there; its name. */
  saveAside = async (): Promise<string | null> => {
    this.isSaving = true;
    this.put({});
    try {
      const body = await this.made();
      const file = { name: this.item.name, body, clash: 'rename' } as const;
      const { name } = await sendFile(above(this.trail), file).catch((cause: unknown) => {
        // Its folder is not there any more, or is not for the teacher to put things in.
        const isShut = cause instanceof CloudError && ['gone', 'read-only'].includes(cause.reason);
        if (isShut) return sendFile(TOP, file);
        throw cause;
      });
      this.isSaving = false;
      this.drop();
      return name;
    } catch (cause) {
      this.isSaving = false;
      this.put({ why: whyOf(cause) });
      return null;
    }
  };
}
function whyNotSaved(cause: unknown): string {
  if (cause instanceof NotReadable) return `Não deu: ${cause.message}.`;
  const reason = cause instanceof CloudError ? cause.reason : null;
  if (reason === 'changed')
    return 'Outra pessoa salvou este arquivo enquanto isso. Nada foi passado por cima.';
  if (reason === 'gone') return 'Este arquivo não está mais aqui. O que você mudou não foi salvo.';
  return whyOf(cause);
}
/** The ones with something that was not saved, also while the teacher is in another page. */
const pending = new Map<string, Paper>();

const PREPARES_MS = 1200;
/** What is open over the page, if anything is. */
export function usePaper(
  viewed: { readonly trail: CloudTrailV1; readonly item: CloudItemV1 } | null,
  onItem: (item: CloudItemV1) => void,
): Paper | null {
  const [, redraw] = useReducer((count: number) => count + 1, 0);
  const id = viewed?.item.id;
  const paper = useMemo(
    () => viewed && (pending.get(viewed.item.id) ?? new Paper(viewed.trail, viewed.item)),
    [id],
  );
  const latest = useRef(onItem);
  latest.current = onItem;
  useLayoutEffect(() => {
    if (!paper) return;
    paper.around = { onChange: redraw, onItem: (item) => latest.current(item) };
    void paper.putBack();
    // What is seen comes first.
    const timer = setTimeout(paper.prepare, PREPARES_MS);
    return () => {
      clearTimeout(timer);
      paper.around = null;
    };
  }, [paper]);
  useLayoutEffect(() => {
    if (!paper || !viewed) return;
    // It may have another name or be in another place. Its version is of what was read, and only of that.
    paper.trail = viewed.trail;
    paper.item = { ...viewed.item, version: paper.item.version };
  }, [paper, viewed]);
  const isPending = paper?.isPending === true;
  useEffect(() => {
    if (!isPending) return;
    // The browser asks before the page closes with something that was not saved.
    const ask = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener('beforeunload', ask);
    return () => removeEventListener('beforeunload', ask);
  }, [isPending]);
  return paper;
}
