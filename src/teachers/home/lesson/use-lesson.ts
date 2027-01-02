import { useEffect, useRef, useState } from 'react';
import {
  besideV1,
  repicturedV1,
  withChangeV1,
  type FigurePlaceV1,
  type FigureV1,
  type LessonAskV1,
  type LessonKindV1,
  type LessonPieceV1,
  type LessonSheetV1,
  type MadeV1,
} from '../../../../shared/teachers/lesson-sheet-v1';
import { SCHOOL } from '../../school';
import { writeLesson, type LessonEnd } from '../../server';
import { hearDrops } from '../../cloud/cloud-server';
import { deviceOwner, deviceStore, keepIn } from '../device';
import { forgetFigures, isUnseen } from './figure-store';
import {
  file,
  picturesOf,
  takeOut,
  whyNotFiled,
  type Filed,
  type Lost,
  type Sheet,
} from './filing';
import { moved } from './moved';
import { USUAL, type Look } from './paper';
import { storyOf } from './story';
import { titled } from './titles';

/** What is on the page. */
type Kept = Sheet & {
  /** Which one it is: with each new one that is asked it is another. */
  id: number;
  /** It was taken out of the Nuvem, here or there, or its file has what somebody else wrote: it goes back only when the teacher says so. */
  isOut: boolean;
};
const NOTHING: Kept = {
  sheet: [],
  about: null,
  year: 0,
  term: 1,
  look: USUAL,
  room: null,
  into: null,
  id: 0,
  isOut: false,
};
/** Who changed it: the teacher by hand, or the robot because it was asked. */
export type By = 'hand' | 'robot';
/** As it was before something was done to it. */
type Was = { readonly kept: Kept; readonly at: number; readonly by: By };
/** On this device, with where it is in the Nuvem, whether that is how it is now, and what was done to it. */
type OnDevice = Kept & { filed?: Filed | null; isBehind?: boolean; past?: readonly Was[] };
/** Something that was done to it, in plain words, and where to go back to how it was right after. */
export type Done = {
  readonly id: number;
  readonly at: number;
  /** Nobody: it is how it began. */
  readonly by: By | null;
  readonly line: string;
};
/** Whether it is in the Nuvem; `why` it is not, or not as it is now. `lost`: it was there, and the file is not of it any
 * more. */
export type Filing = {
  state: 'none' | 'going' | 'there';
  why: string | null;
  lost?: Lost | null;
};
const NOT_THERE: Filing = { state: 'none', why: null };
const THERE: Filing = { state: 'there', why: null };
/** After the last of what is changed by hand, for all of it to go at once. */
const SETTLES_MS = 2500;
const keptName = () => `folha ${deviceOwner()}`;
/** What was there when the page closed, when it is only on this device or was open on the page that is read again: one
 * that is in the Nuvem is opened there. The class may be of nobody by now: the sheet stays, without it. */
function keptBefore(): OnDevice {
  try {
    const kept = JSON.parse(deviceStore()?.getItem(keptName()) ?? 'null') as OnDevice | null;
    if (!kept?.sheet.length) return NOTHING;
    if (kept.filed && !kept.isBehind && location.hash !== '#folha') return NOTHING;
    const isHere = SCHOOL.classes.some(({ id }) => id === kept.about);
    return { ...NOTHING, ...kept, about: isHere ? kept.about : null };
  } catch {
    return NOTHING;
  }
}
const UNDONE_MOST = 30;
/** In letters, of all that is kept of it on the device. */
const PAST_MOST = 400_000;
const isSame = (one: Kept, other: Kept) =>
  JSON.stringify([one.sheet, one.look]) === JSON.stringify([other.sheet, other.look]);
/** Why it did not come, or not all of it. */
function whyNot(end: LessonEnd, isAnything: boolean): string {
  if (end.state === 'written')
    return end.isWhole ? '' : 'Não veio tudo o que você pediu. Peça o que falta.';
  if (end.state === 'stopped') return '';
  if (end.state === 'off') return 'A escola desligou a inteligência artificial por aqui.';
  if (end.state === 'over')
    return end.left.until === 'day'
      ? 'Os pedidos de hoje acabaram. Amanhã tem mais.'
      : 'Os pedidos da escola acabaram neste mês.';
  if (isAnything) return 'Parou no meio. O que já veio está aqui: peça o que falta.';
  return end.state === 'offline'
    ? 'Sem conexão. Tente de novo.'
    : 'Não consegui escrever agora. Tente de novo.';
}
/** What came of a request: what the robot says of it, and what it cost. `going` is while it goes to the Nuvem for the
 * first time: why it did not, or null once it is there. */
export type Wrote = {
  line: string;
  isDone: boolean;
  cost: number;
  going: Promise<string | null> | null;
  /** What came of the sheet that was there before a new one; null when there is nothing to say of it. */
  aside: Promise<string> | null;
};

/** Whose a new one is, and where it goes. */
export type Asked = Pick<Sheet, 'about' | 'term' | 'room' | 'into'>;
/** A new one, or a change in what is there. The title is as it is to be, whatever Claude would call it. */
export type Ask = {
  isSpoken: boolean;
  title?: string | null;
  before?: LessonAskV1['before'];
} & ({ isNew: false } | { isNew: true; its: Asked });
type Blank = Asked & { text: string; of: LessonKindV1; pieces?: readonly LessonPieceV1[] };
/** Where the figure that the teacher chooses goes, or the one in whose place it goes. */
export type Picking = {
  readonly beside: number | null;
  readonly at?: FigurePlaceV1;
  readonly instead?: number;
  /** What to look for on the internet, to begin with. */
  readonly find?: string;
  /** What to draw, to begin with. */
  readonly draw?: string;
  /** The chart, or the map, for the teacher to look at first. */
  readonly made?: MadeV1;
  /** The drawing that is there is changed, and not another one put in its place. */
  readonly isRedrawn?: boolean;
  /** With what else was said of it. */
  readonly as?: (figure: FigureV1) => FigureV1;
};
/** Each one that is asked for is another, however alike. */
type Asking = Picking & { readonly id: number };
/** The sheet the robot writes for a lesson, and what the teacher does to it. It stays on this device until they close
 * it. */
export function useLesson() {
  const [onDevice] = useState(keptBefore);
  const [kept, setKept] = useState<Kept>(onDevice);
  const [filing, setFiling] = useState<Filing>(onDevice.filed ? THERE : NOT_THERE);
  const [isWriting, setIsWriting] = useState(false);
  /** The answers show. */
  const [hasKey, setHasKey] = useState(true);
  /** The figures that wait to be chosen, one at a time. */
  const [picks, setPicks] = useState<readonly Asking[]>([]);
  const asks = useRef(0);
  const pick = (some: readonly Picking[]) => {
    const from = asks.current;
    asks.current += some.length;
    setPicks(some.map((one, at) => ({ ...one, id: from + at })));
  };
  /** The first piece that the last request changed, among the ones that were there. */
  const [changed, setChanged] = useState<number | null>(null);
  /** As it is now, for what comes before the page is drawn again. */
  const latest = useRef(kept);
  /** As it was before each change, the last of them at the end. */
  const before = useRef<readonly Was[]>(onDevice.past ?? []);
  const call = useRef<AbortController | null>(null);
  /** What was there when something was asked, until the first of it comes. */
  const waiting = useRef<Kept | null>(null);
  /** Where each of the sheets is in the Nuvem, by its id: the ones of before come back too. */
  const filed = useRef(new Map(onDevice.filed ? [[onDevice.id, onDevice.filed]] : []));
  /** The ones that are not there as they are here. */
  const behind = useRef(new Set(onDevice.isBehind ? [onDevice.id] : []));
  /** The ones that were deleted there while they were open here. */
  const dropped = useRef(new Set<number>());
  const keep = () => {
    const { current } = latest;
    const whole = (past: readonly Was[]) =>
      JSON.stringify({
        ...current,
        filed: filed.current.get(current.id),
        isBehind: behind.current.has(current.id),
        past,
      } satisfies OnDevice);
    // Of this sheet alone, and the oldest go first when there is no room.
    let past = before.current.filter(({ kept: one }) => one.id === current.id);
    while (past.length && JSON.stringify(past).length > PAST_MOST) past = past.slice(1);
    keepIn(deviceStore(), keptName(), whole(past));
  };
  const put = (next: Kept) => {
    latest.current = next;
    setKept(next);
    keep();
  };
  /** What goes to the Nuvem, one after the other. */
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const settles = useRef(0);
  /** Puts it in the Nuvem as it is now, whatever comes to the page meanwhile. Gives why it could not. */
  const save = (): Promise<string | null> => {
    clearTimeout(settles.current);
    const now = latest.current;
    setFiling({ state: 'going', why: null });
    /** Only of the one that is on the page, and with no other on the way. */
    const tell = (why: string | null, lost: Lost | null = null) => {
      const isHere = latest.current.id === now.id;
      if (why !== null || (isHere && latest.current !== now)) behind.current.add(now.id);
      else behind.current.delete(now.id);
      if (!isHere) return;
      if (lost) put({ ...latest.current, isOut: true });
      keep();
      if (queue.current !== going) return;
      setFiling({ state: filed.current.has(now.id) ? 'there' : 'none', why, lost });
    };
    const going = queue.current.then(async () => {
      if (dropped.current.has(now.id)) return null;
      const wasThere = filed.current.has(now.id);
      try {
        await file(now, filed.current.get(now.id) ?? null, (its) => {
          filed.current.set(now.id, its);
          keep();
        });
        tell(null);
        return null;
      } catch (cause) {
        const { line, lost } = whyNotFiled(cause);
        if (lost) filed.current.delete(now.id);
        // Nor is it made again by itself.
        tell(line, wasThere ? lost : null);
        return line;
      }
    });
    queue.current = going;
    return going;
  };
  /** What changed goes there too, when it is there. */
  const settle = () => {
    if (!filed.current.has(latest.current.id)) return;
    behind.current.add(latest.current.id);
    keep();
    clearTimeout(settles.current);
    settles.current = window.setTimeout(() => void save(), SETTLES_MS);
  };
  /** Takes the files of a sheet out of there, for the bin; why it could not. */
  const unfile = async (id: number): Promise<string | null> => {
    clearTimeout(settles.current);
    await queue.current;
    const its = filed.current.get(id);
    if (!its) return null;
    // It stays on the page: it is not as when its file is deleted in the Nuvem.
    filed.current.delete(id);
    try {
      await takeOut(its);
    } catch (cause) {
      filed.current.set(id, its);
      return whyNotFiled(cause).line;
    }
    keep();
    return null;
  };
  /** The files that went to the bin take their sheets with them. */
  const forget = (ids: ReadonlySet<string>) => {
    for (const [id, { at, papers }] of filed.current) {
      if (!ids.has(papers[0]?.item.id ?? '') && !at.ids.some((one) => ids.has(one))) continue;
      filed.current.delete(id);
      dropped.current.add(id);
      before.current = before.current.filter((one) => one.kept.id !== id);
      if (latest.current.id !== id) continue;
      clearTimeout(settles.current);
      leave();
      turn(NOTHING);
    }
  };
  // What was changed just before the page closed.
  useEffect(() => {
    if (onDevice.filed && onDevice.isBehind) settle();
    // What did not come back is not on this device any more.
    if (!onDevice.sheet.length) keep();
    hearDrops(forget);
    const sheets = [onDevice, ...before.current.map((was) => was.kept)].map(({ sheet }) => sheet);
    void forgetFigures(sheets).catch(() => undefined);
    return () => {
      clearTimeout(settles.current);
      hearDrops(null);
    };
  }, []);
  // For the page to show them, also the ones of a sheet that came back.
  useEffect(() => {
    if (!isUnseen(kept.sheet)) return;
    void picturesOf(kept.sheet, filed.current.get(kept.id) ?? null).catch(() => undefined);
  }, [kept.sheet]);
  const remember = (was: Kept, by: By) => {
    before.current = [...before.current, { kept: was, at: Date.now(), by }].slice(-UNDONE_MOST);
  };
  /** Another sheet is on the page. */
  const turn = (next: Kept) => {
    put(next);
    setPicks([]);
    setFiling(filed.current.has(next.id) ? THERE : NOT_THERE);
  };
  /** Nothing that was asked comes any more. */
  const leave = () => {
    call.current?.abort();
    call.current = null;
    waiting.current = null;
    setIsWriting(false);
  };
  /** Whether something of it is only on this device, and is to go to the Nuvem. */
  const isOnlyHere = () => {
    const { id, sheet, isOut } = latest.current;
    const isThere = filed.current.has(id) && !behind.current.has(id);
    return SCHOOL.cloud && sheet.length > 0 && !isOut && !isThere;
  };
  /** Before a new one takes its place. What was still being written gives way, as it always did. */
  const setAside = (): Promise<string> | null => {
    if (!latest.current.sheet.length || call.current) return null;
    if (isOnlyHere())
      return save().then((why) =>
        why
          ? `A anterior não foi para a Nuvem. ${why} A seta de desfazer da folha traz ela de volta.`
          : 'Salvei a anterior na Nuvem.',
      );
    return filed.current.has(latest.current.id)
      ? null
      : Promise.resolve('A anterior volta na seta de desfazer da folha.');
  };
  const change = (to: (sheet: LessonSheetV1) => LessonSheetV1, by: By = 'hand') => {
    remember(latest.current, by);
    put({ ...latest.current, sheet: to(latest.current.sheet) });
    settle();
  };
  const ownPast = () => before.current.filter(({ kept: one }) => one.id === latest.current.id);
  /** What was done to this one, from how it began to how it is now. */
  const done = (): Done[] => {
    const own = ownPast();
    return own.flatMap(({ kept: was, at, by }, index) => {
      const next = own[index + 1]?.kept ?? latest.current;
      const line = storyOf(was, next);
      const began: Done[] = index ? [] : [{ id: 0, at, by: null, line: 'Como começou' }];
      return [...began, ...(line ? [{ id: index + 1, at, by, line }] : [])];
    });
  };
  /** Something more beside a piece or, without it, at the end; gives the number of the first of it. */
  const add = (beside: number | null, ...pieces: readonly LessonPieceV1[]): number => {
    const next = Math.max(0, ...latest.current.sheet.map(({ id }) => id)) + 1;
    const some = pieces.map((piece, at) => ({ id: next + at, piece }));
    change((sheet) => besideV1(sheet, beside, some));
    return next;
  };
  const write = (id: number, piece: LessonPieceV1, by: By = 'hand') =>
    change((sheet) => withChangeV1(sheet, { do: 'put', id, after: null, piece }), by);
  return {
    ...kept,
    /** A figure is being chosen, and for where. */
    picking: picks[0] ?? null,
    pick,
    /** The one that was chosen goes there, and the next one is asked for; gives its number. */
    putPicked(figure: FigureV1, { beside, at, instead, as = (one) => one }: Picking): number {
      const old = latest.current.sheet.find(({ id }) => id === instead)?.piece;
      if (old?.is === 'figure') {
        setPicks(picks.slice(1));
        write(instead!, as(repicturedV1(old, figure)));
        return instead!;
      }
      const id = add(beside, as({ ...figure, at }));
      // What goes to the same place goes after it.
      const isNext = (one: Picking) => !at && !one.at && one.beside === beside;
      setPicks(picks.slice(1).map((one) => (isNext(one) ? { ...one, beside: id } : one)));
      return id;
    },
    isWriting,
    hasKey,
    changed,
    filing,
    /** Where it is in the Nuvem. */
    filed: filed.current.get(kept.id) ?? null,
    showKey: setHasKey,
    canUndo: isWriting || before.current.length > 0,
    /** As it was before each change that may be taken back, the last of them at the end. */
    past: (): readonly LessonSheetV1[] => before.current.map(({ kept: { sheet } }) => sheet),
    done,
    /** As it was right after that: what came since may come back too. */
    backTo(id: number, by: By = 'hand'): boolean {
      const own = ownPast();
      const to = own[id]?.kept;
      if (!to || isSame(to, latest.current)) return false;
      leave();
      remember(latest.current, by);
      put({ ...latest.current, sheet: to.sheet, look: to.look });
      settle();
      return true;
    },
    isOpen: () => latest.current.sheet.length > 0,
    /** As it is now, for what comes before the page is drawn again. */
    now: () => ({ ...latest.current, filed: filed.current.get(latest.current.id) ?? null }),
    /** Asks for a new one, for the class `about`, or for a change in what is there. Another request takes the place of
     * the one that was being written. */
    async ask(
      text: string,
      { isSpoken, title = null, before: earlier = [], ...how }: Ask,
    ): Promise<Wrote> {
      const { isNew } = how;
      const was = waiting.current ?? latest.current;
      const aside = isNew ? setAside() : null;
      leave();
      clearTimeout(settles.current);
      const own = new AbortController();
      call.current = own;
      waiting.current = was;
      const { year } = SCHOOL;
      const start = how.isNew ? { ...NOTHING, ...how.its, year, id: Date.now() } : was;
      turn(start);
      setChanged(null);
      setIsWriting(true);
      let line = '';
      const finds: Picking[] = [];
      const end = await writeLesson(
        { text, isSpoken, about: start.about, sheet: start.sheet, before: earlier },
        (event) => {
          if (call.current !== own) return;
          if (event.do === 'say') {
            line = event.line;
            return;
          }
          if (event.do === 'find') {
            const { text, isDrawn, made, beside, at } = event;
            const what = isDrawn ? { draw: text } : { find: text };
            finds.push({ beside, at, ...(made ? { made } : what) });
            return;
          }
          if (waiting.current) {
            remember(waiting.current, 'robot');
            if (event.do === 'put' && start.sheet.length) setChanged(event.id);
          }
          waiting.current = null;
          const change =
            title && event.do === 'put' && event.piece.is === 'title'
              ? { ...event, piece: titled(event.piece, title) }
              : event;
          put({ ...latest.current, sheet: withChangeV1(latest.current.sheet, change) });
        },
        own.signal,
      );
      const isOwn = call.current === own;
      const isAnything = isOwn && !waiting.current;
      const said = [line, whyNot(end, isAnything)].filter(Boolean).join(' ');
      if (isOwn) {
        // With nothing of the new one, what was there comes back.
        if (waiting.current) turn(waiting.current);
        leave();
        // Who stopped it asks for nothing more.
        if (end.state === 'written') pick(finds);
      }
      const isDone = end.state === 'written';
      const { id, isOut } = latest.current;
      const isFiled = filed.current.has(id);
      const goes = SCHOOL.cloud && isOwn && isAnything && isDone && !isOut;
      if (isOwn && isFiled) settle();
      return {
        line: said,
        isDone,
        cost: 'cost' in end ? end.cost : 0,
        going: goes && !isFiled ? save() : null,
        aside,
      };
    },
    /** A new one with its title alone, for the teacher to write in, or with what they dictated, with nothing asked of
     * Claude. */
    begin({ text, of, pieces = [], ...asked }: Blank): Wrote {
      const was = waiting.current ?? latest.current;
      const aside = setAside();
      leave();
      clearTimeout(settles.current);
      if (was.sheet.length) remember(was, 'robot');
      const title = { id: 1, piece: { is: 'title', text, of } } as const;
      const sheet = [title, ...pieces.map((piece, at) => ({ id: at + 2, piece }))];
      turn({ ...NOTHING, ...asked, year: SCHOOL.year, id: Date.now(), sheet });
      const going = SCHOOL.cloud ? save() : null;
      const line = 'Só o cabeçalho, com a folha em branco.';
      return { line, isDone: true, cost: 0, going, aside };
    },
    /** Puts it in the Nuvem, because the teacher says so. */
    save() {
      put({ ...latest.current, isOut: false });
      return save();
    },
    /** Takes this one out of the Nuvem, and it stays here. */
    async takeOut(id: number): Promise<string | null> {
      const why = await unfile(id);
      if (why || latest.current.id !== id) return why;
      put({ ...latest.current, isOut: true });
      setFiling(NOT_THERE);
      return null;
    },
    isFiled: (id: number) => filed.current.has(id),
    stop: () => call.current?.abort(),
    /** On paper as it was asked for; what was not said stays. Gives how it is now. */
    lay(look: Partial<Look>, by: By = 'hand'): Look {
      remember(latest.current, by);
      put({ ...latest.current, look: { ...latest.current.look, ...look } });
      settle();
      return latest.current.look;
    },
    /** Several pieces at once, as one change. */
    edit: (sheet: LessonSheetV1, by: By = 'hand') => change(() => sheet, by),
    write,
    drop: (id: number) => change((sheet) => withChangeV1(sheet, { do: 'drop', id })),
    add,
    /** One place up, or down. */
    move: (id: number, by: -1 | 1) => change((sheet) => moved(sheet, id, by)),
    /** Takes back the last change or, while nothing of what was asked came, the request. A sheet that goes takes its files
     * out of the Nuvem: gives why they stayed there. */
    async undo(): Promise<string | null> {
      const last = waiting.current ?? before.current.at(-1)?.kept;
      if (!last) return null;
      if (!waiting.current) before.current = before.current.slice(0, -1);
      const { id } = latest.current;
      leave();
      if (last.id !== id) {
        turn(last);
        return unfile(id);
      }
      put(last);
      settle();
      return null;
    },
    isOnlyHere,
    /** Closes it, once it is in the Nuvem as it is here: `why` it stays. `isLeft`: it is nowhere else, and comes back only
     * with `undo`. Its files stay where they are. */
    async close(): Promise<{ why: string | null; isLeft: boolean }> {
      const was = waiting.current;
      leave();
      if (was) turn(was);
      const { id } = latest.current;
      while (latest.current.id === id && isOnlyHere()) {
        const why = await save();
        if (why) return { why, isLeft: false };
      }
      const last = latest.current;
      if (last.id !== id) return { why: null, isLeft: false };
      const isLeft = last.sheet.length > 0 && !filed.current.has(id);
      before.current = isLeft ? [{ kept: last, at: Date.now(), by: 'hand' }] : [];
      turn(NOTHING);
      return { why: null, isLeft };
    },
  };
}
export type Lesson = ReturnType<typeof useLesson>;
