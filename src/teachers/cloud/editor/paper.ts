import { useEffect, useLayoutEffect, useMemo, useReducer, useRef } from 'react';
import {
  CLOUD_EDIT_BYTES_V1,
  type CloudEditV1,
  type CloudItemV1,
  type CloudTrailV1,
  type CloudVersionV1,
} from '../../../../shared/teachers/cloud-v1';
import {
  above,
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
import { arrangedIn, isAsItWas, type Arranged } from '../robot/arranging';
import { questionsOfExam, type Question } from '../robot/in-document';
import type { Line } from '../robot/pages';
import { linesOfText, plainTextOf } from '../robot/plain-text';
import type { Changed, Exam } from '../robot/word';
import {
  CANNOT,
  canWrite,
  CELLS,
  editWords,
  isWord,
  NotReadable,
  ONLY_ITS_OWN,
  WORDS,
} from '../robot/words';
import { dropTexts, keepPast, textsNow, textsSaved, type TextWas } from '../past';
import { keepLeft, leftOf, textOfLeft, type Edit, type Edits } from './left';
import type { Sheet } from './sheets';

/*
 * A document of the teacher that is open over the page: what is written in it, what was changed and was not saved
 * yet, and how to save it over the one that was read. The hand and the robot change it by the same way. Each one is
 * by itself, and not of the page: it goes on being saved, and keeps what was not, while the teacher is somewhere else.
 */
export type Written =
  | {
      readonly kind: 'pages';
      readonly lines: readonly Line[];
      /** What is at the top and at the foot of every page: it is not touched on them. */
      readonly heads: readonly Line[];
      readonly exam: Exam | null;
    }
  | { readonly kind: 'cells'; readonly sheets: readonly Sheet[] }
  | { readonly kind: 'text'; readonly lines: readonly Line[] };
/** The versions of a file that was just saved here as this one, from the newest. None when somebody else saved it since:
 * what is theirs is not taken for ours. */
async function versionsOf(
  trail: CloudTrailV1,
  { id, version }: Pick<CloudItemV1, 'id' | 'version'>,
): Promise<readonly CloudVersionV1[]> {
  const all = await readVersions(trail);
  return (await itemNow(trail, id))?.version === version ? all : [];
}
/** What the school has of it now. */
async function itemNow(trail: CloudTrailV1, id: string): Promise<CloudItemV1 | undefined> {
  const folder = await readFolder(above(trail));
  return folder.state === 'folder' ? folder.items.find((one) => one.id === id) : undefined;
}
/** Where what is written may be read here line by line, and where something of it may be changed. */
export const canReadHere = (item: CloudItemV1) =>
  item.kind === 'file' && canWrite(item) && item.size <= CLOUD_EDIT_BYTES_V1;
export const canEditHere = (item: CloudItemV1) => item.canChange && canReadHere(item);

async function read(item: CloudItemV1, bytes: ArrayBuffer): Promise<Written> {
  const end = endOf(item.name);
  try {
    if (WORDS.has(end)) {
      const [{ linesOfPages, linesOfHeads }, exam] = await Promise.all([
        import('../robot/pages'),
        isWord(item) ? import('../robot/word').then((word) => word.examOfWord(bytes)) : null,
      ]);
      return {
        kind: 'pages',
        lines: await linesOfPages(bytes),
        heads: await linesOfHeads(bytes),
        exam,
      };
    }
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
  if (written.kind !== 'cells') {
    const heads = written.kind === 'pages' ? written.heads : [];
    return [...written.lines, ...heads].find(([place]) => place === at)?.[1];
  }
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
/** Some lines with what was changed in them: what has nothing in it is left out. */
const withThem = (lines: readonly Line[], edits: Edits): Line[] =>
  lines
    .flatMap((one): Line[] => {
      const [at, , ...mark] = one;
      const edit = edits.get(at);
      if (!edit) return [one];
      return [
        ...(edit.text === null ? [] : [[at, edit.text, ...mark] as const]),
        ...edit.below.map((one, index) => [`${at}+${index + 1}`, one] as const),
      ];
    })
    .filter(([, line]) => line.trim());
/** All there is in it by now, without what is at the top and at the foot of its pages. */
export function linesNow(written: Written, edits: Edits): Line[] {
  if (written.kind !== 'cells') return withThem(written.lines, edits);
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

const STALE = 'O arquivo foi salvo enquanto eu pensava. Peça de novo';
const NONE: Edits = new Map();
/** A larger one is only brought when it is to be changed: a phone may be out of its own network. */
const SOON_BYTES = 4 * 1024 * 1024;
/** A Word document with what was changed in it and not saved. */
type Now = { readonly written: Written; readonly edits: Edits; readonly exam: Exam | null };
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
  /** It is open to be changed, and not only to be seen; `isLarge`, by hand, for a finger to find a line. */
  isOpen = false;
  isLarge = false;
  isSaving = false;
  why: string | null = null;
  /** Why it cannot be saved over the one in the school: what was changed may go to another file. */
  isLost = false;
  /** How many times the robot changed it: what was being typed is let go of. */
  turn = 0;
  /** The first place of what it last changed. */
  sight: string | undefined;
  /** It is saved by itself in a moment: what the robot does is not asked about. */
  isSoon = false;
  /** How many times it was saved here. */
  times = 0;
  around: Around | null = null;
  private isGone = false;
  private bytes: ArrayBuffer | null = null;
  private reading: Promise<Written> | null = null;
  private saving: Promise<unknown> = Promise.resolve();
  /** As it was when something was last written down to be undone: what is not in it was changed by hand. */
  private told: Edits = NONE;
  private timer = 0;
  private now: Now | null = null;
  /** How many are thinking of what is in it, and whether its lines went to other places meanwhile. */
  private held = 0;
  private isStale = false;

  constructor(
    public trail: CloudTrailV1,
    public item: CloudItemV1,
  ) {}

  private put(next: Partial<Pick<Paper, 'written' | 'edits' | 'drawn' | 'why' | 'isLost'>>): void {
    Object.assign(this, next);
    if (next.edits) {
      keepLeft(this.trail, this.item, this.edits, this.isSoon);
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
    const now = await itemNow(this.trail, this.item.id);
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
  textAt = (at: string) => wasAt(this.written, at) ?? '';
  /** All there is in it by now, when it was read already. */
  get seen(): readonly Line[] {
    return this.written ? linesNow(this.written, this.edits) : [];
  }
  /** Reads it before anything is asked of it, for the first change not to wait. */
  prepare = (): void => {
    if (canEditHere(this.item) && this.item.size <= SOON_BYTES) this.words().catch(() => undefined);
  };

  /** Reads it only to be seen. */
  looks = (): void => {
    this.words().catch(() => undefined);
  };
  /** As it is in the school. */
  file = async (): Promise<ArrayBuffer> => {
    await this.saving;
    await this.words();
    return this.bytes!;
  };

  open = async (isByHand = false): Promise<void> => {
    this.isOpen = true;
    this.isLarge = isByHand;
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
    if (this.written && left.item.version === this.item.version) {
      this.put({ edits: new Map(left.edits) });
      if (left.isSoon) this.saveSoon();
      return;
    }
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
  /** What there is in it for Claude and, of a Word document, its questions. */
  reads = async (): Promise<{ lines: readonly Line[]; questions?: readonly Question[] }> => {
    await this.saving;
    this.isStale = false;
    const { written, edits, exam } = await this.asItIs();
    if (!exam || written.kind !== 'pages') return { lines: linesNow(written, edits) };
    return {
      lines: [...withThem(written.heads, edits), ...exam.lines],
      questions: questionsOfExam(exam.questions),
    };
  };
  private async asItIs(): Promise<Now> {
    const written = await this.words();
    const { edits, now } = this;
    if (now?.written === written && now.edits === edits) return now;
    const was = written.kind === 'pages' ? written.exam : null;
    const { examOfWord } = await import('../robot/word');
    const exam = was && edits.size ? await examOfWord(this.bytes!, editsOf(edits, written)) : was;
    // What cannot be changed so is told when it is to be saved.
    this.now = { written, edits, exam: exam ?? was };
    return this.now;
  }
  /** The questions of a Word document, when they were read already. */
  get questions(): readonly Question[] | undefined {
    const { now, written } = this;
    const isNow = now?.written === written && now?.edits === this.edits;
    const exam = isNow ? now?.exam : written?.kind === 'pages' && written.exam;
    return exam ? questionsOfExam(exam.questions) : undefined;
  }
  /** While somebody thinks of what is in it, nothing is saved by itself: the lines would be in other places when the
   * answer comes. The teacher may still save it, or leave: what is thought of by then is of no use. */
  holds = (isHeld: boolean): void => {
    this.held += isHeld ? 1 : -1;
    if (!this.held) this.isStale = false;
  };
  /** One after the other: what is done goes on from what the one before it left. */
  private queued<Made>(work: () => Promise<Made>): Promise<Made> {
    const made = this.saving.then(work);
    this.saving = made.catch(() => undefined);
    return made;
  }
  /** What the hand wrote in a place. */
  edit = (at: string, next: Edit): void => {
    const some = new Map(this.edits);
    if (next.text === wasAt(this.written, at) && !next.below.length) some.delete(at);
    else some.set(at, next);
    this.put({ edits: some });
    // What is being written is not taken from under the hand.
    if (this.isSoon) this.saveSoon();
  };
  /** Some changes at once, seen on the page and then saved by themselves; how it was before them, or null when none of
   * them changes something. */
  changes = (some: readonly CloudEditV1[]): Promise<TextWas | null> =>
    this.queued(() => this.changesNow(some));
  private async changesNow(some: readonly CloudEditV1[]): Promise<TextWas | null> {
    const written = await this.words();
    if (this.isStale) throw new NotReadable(STALE);
    const before = this.edits;
    const edits = withEdits(written, before, some);
    if (typeof edits === 'string') throw new NotReadable(edits);
    const first = [...new Set([...before.keys(), ...edits.keys()])].find(
      (at) => JSON.stringify(before.get(at)) !== JSON.stringify(edits.get(at)),
    );
    if (first === undefined) return null;
    this.isOpen = true;
    this.turn += 1;
    this.sight = first;
    this.told = edits;
    this.isSoon = true;
    this.put({ edits });
    this.saveSoon();
    return { at: this.trail, item: this.item, edits: [...before] };
  }
  /** The file with more than words changed in it, and not saved: a question with its figure, the heading, a table. */
  arranged = async (what: Arranged): Promise<Changed> => {
    const written = await this.words();
    if (this.isStale) throw new NotReadable(STALE);
    return arrangedIn(this.bytes!, what, editsOf(this.edits, written));
  };
  /** The same, saved at once, for the pages to come as they are by then; null when there was nothing to change. */
  shape = (what: Arranged): Promise<{ readonly changed: Changed; readonly was: TextWas } | null> =>
    this.queued(async () => {
      // Nothing is touched from here on.
      this.isSaving = true;
      this.around?.onChange();
      try {
        const changed = await this.arranged(what);
        if (isAsItWas(what, changed)) return null;
        const { trail, item, edits } = this;
        const { exam } = await this.asItIs();
        const taken = new Set(
          what.orders.flatMap((one) => (one.do === 'take' ? one.questions : [])),
        );
        const gone = (exam?.questions ?? [])
          .filter(({ lines }) => lines.some(([at]) => taken.has(at)))
          .flatMap(({ lines }) => lines.map(([at]) => [at, { text: null, below: [] }] as const));
        this.isOpen = true;
        this.rests();
        const shown = new Map([...edits, ...gone]);
        const saved = await this.writes(true, async () => changed.file, shown);
        return { changed, was: { at: trail, item, edits: [...edits], saved } };
      } finally {
        this.isSaving = false;
        this.around?.onChange();
      }
    });
  /** With nothing else asked for a moment: what is asked meanwhile does not wait for the school. */
  private saveSoon(wait = SAVES_MS): void {
    clearTimeout(this.timer);
    this.isSoon = true;
    this.timer = window.setTimeout(() => (this.held ? this.saveSoon() : this.saveNow()), wait);
  }
  /** What was to be saved by itself goes now. Why not, when it could not, is on the page. */
  saveNow = (): void => {
    if (!this.isSoon) return;
    this.save(true).catch((cause: unknown) => {
      // Without internet it is tried again by itself: the teacher may not be seeing it any more.
      const isAway = cause instanceof CloudError && cause.reason === 'away';
      if (isAway && this.isPending) this.saveSoon(RETRY_MS);
    });
  };
  /** As it was before some change that was not saved yet. */
  goTo = (edits: Edits): void => {
    this.turn += 1;
    this.sight = [...this.edits.keys()].find((at) => !edits.has(at));
    this.told = edits;
    this.put({ edits });
    if (edits.size) this.saveSoon();
    else this.rests();
  };
  private rests(): void {
    clearTimeout(this.timer);
    this.isSoon = false;
  }
  /** What is being saved is saved by now. */
  quiet = (): Promise<unknown> => this.saving;
  /** It is another one in the school: it is read again. */
  again = async (): Promise<void> => {
    this.reading = null;
    this.turn += 1;
    this.sight = undefined;
    await this.words();
  };
  /** Lets go of what was not saved. */
  drop = (): void => {
    this.rests();
    this.told = NONE;
    dropTexts(this.item.id);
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
  /** Saves what was changed over the file; whether there was something. How to go back on it is written down. */
  save = (isRobot = false): Promise<boolean> =>
    this.queued(async () => {
      this.rests();
      if (!this.isPending) return false;
      await this.writes(isRobot);
      return true;
    });
  /** `shown`: what is seen on the pages of before until the new ones come. */
  private async writes(
    isRobot: boolean,
    make = this.made,
    shown: Edits | null = null,
  ): Promise<NonNullable<TextWas['saved']>> {
    const { trail, item, edits, told, drawn } = this;
    this.isSaving = true;
    this.put({
      why: null,
      isLost: false,
      ...(shown && { drawn: { written: this.written!, edits: shown } }),
    });
    try {
      const body = await make();
      const before = this.written!;
      const saved = await writeOver(trail, item.version, body, isRobot);
      // The one just written, and the one before it: what somebody else saves after it is not for this to undo.
      const [last, previous] = await versionsOf(trail, saved).catch(() => []);
      const versions = { base: previous?.id ?? '', over: last?.id ?? '' };
      textsSaved(item.id, versions);
      // What the hand changed after that goes back by itself.
      if (edits !== told)
        keepPast(
          {
            line: `${item.name}: salvo.`,
            undone: `${item.name} voltou ao que era`,
            ways: [{ text: { at: trail, item, edits: [...told], saved: versions } }],
          },
          `o que você mudou em ${item.name}`,
        );
      this.bytes = await body.arrayBuffer();
      const written = await read(item, this.bytes);
      this.reading = Promise.resolve(written);
      this.told = NONE;
      this.isSaving = false;
      this.times += 1;
      const hasMoved = [...edits.values()].some(({ text, below }) => text === null || below.length);
      if (this.held && (shown || hasMoved)) this.isStale = true;
      if (shown) {
        this.turn += 1;
        this.sight = firstNew(before, written);
      }
      this.put({ written, edits: NONE, drawn: { written: before, edits: shown ?? edits } });
      this.setItem({ ...this.item, ...saved });
      return versions;
    } catch (cause) {
      this.isSaving = false;
      const reason = cause instanceof CloudError ? cause.reason : null;
      // With nothing of the teacher in it, it is only read again.
      const isLost = this.isPending && (reason === 'changed' || reason === 'gone');
      if (!this.isPending) this.reading = null;
      this.put({ isLost, why: whyNotSaved(cause), ...(shown && { drawn }) });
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
/** The first line that is not what it was. */
function firstNew(before: Written, written: Written): string | undefined {
  if (before.kind !== 'pages' || written.kind !== 'pages') return undefined;
  return written.lines.find(([, text], index) => text !== before.lines[index]?.[1])?.[0];
}
function whyNotSaved(cause: unknown): string {
  if (cause instanceof NotReadable) return `Não deu: ${cause.message}.`;
  const reason = cause instanceof CloudError ? cause.reason : null;
  if (reason === 'changed')
    return 'Outra pessoa salvou este arquivo enquanto isso. Nada foi passado por cima.';
  if (reason === 'gone') return 'Este arquivo não está mais aqui. O que você mudou não foi salvo.';
  return whyOf(cause);
}
/** The ones with something that was not saved, also while the teacher is in another page, and the one that is open. */
const pending = new Map<string, Paper>();
let open: Paper | null = null;
/** The internet is back: what the robot changed does not wait. */
globalThis.addEventListener?.('online', () => {
  for (const paper of pending.values()) paper.saveNow();
});
const paperOf = (id: string) => pending.get(id) ?? (open?.item.id === id ? open : undefined);
/** What is being saved of a file is saved by now. */
export const quiet = async (id: string): Promise<unknown> => paperOf(id)?.quiet();
/** Goes back on a change of a text: only on the page while it was not saved or, by then, over the one that has it. */
export async function backTo({ at, item, edits, saved }: TextWas): Promise<void> {
  const paper = paperOf(item.id);
  const was: Edits = new Map(edits);
  if (!saved) {
    if (paper) paper.goTo(was);
    else keepLeft(at, item, was, true);
    return;
  }
  // Also of before the page was read again: it has a place only in the version it was written over.
  if (paper?.isPending || leftOf(item.id))
    throw new NotReadable('Há mudança por salvar neste arquivo');
  // Its version comes first: saved by somebody in between, what is written here is refused.
  const now = await itemNow(at, item.id);
  if (!now) throw new CloudError('gone');
  if ((await readVersions(at))[0]?.id !== saved.over) throw new CloudError('changed');
  const bytes = await readContent(at, 'file', undefined, saved.base);
  const body = was.size
    ? await editWords(item, bytes, editsOf(was, await read(item, bytes)))
    : new Blob([bytes]);
  const back = await writeOver(at, now.version, body, true);
  const [last] = await versionsOf(at, back).catch(() => []);
  textsNow(item.id, saved, last?.id ?? '');
  await paper?.again();
}

/** Longer than there is between two requests one after the other. */
const SAVES_MS = 6000;
/** Without internet. */
const RETRY_MS = 20_000;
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
    open = paper;
    void paper.putBack();
    // What is seen comes first.
    const timer = setTimeout(paper.prepare, PREPARES_MS);
    // Out of sight the page may be closed at any time.
    const hidden = () => document.hidden && paper.saveNow();
    document.addEventListener('visibilitychange', hidden);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', hidden);
      paper.around = null;
      if (open === paper) open = null;
      paper.saveNow();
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
