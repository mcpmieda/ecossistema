import { useRef, useState } from 'react';
import {
  withChangeV1,
  type LessonPieceV1,
  type LessonSheetV1,
} from '../../../../shared/teachers/lesson-sheet-v1';
import { SCHOOL } from '../../school';
import { writeLesson, type LessonEnd } from '../../server';
import { deviceOwner, deviceStore, keepIn } from '../device';
import { USUAL, type Look } from './paper';

/** What is on the page, and the class it is for. */
type Kept = {
  sheet: LessonSheetV1;
  about: string | null;
  /** How it goes on paper. */
  look: Look;
};
const NOTHING: Kept = { sheet: [], about: null, look: USUAL };
const keptName = () => `folha ${deviceOwner()}`;
/** What was there when the page closed. The class may be of nobody by now: the sheet stays, without it. */
function keptBefore(): Kept {
  try {
    const kept = JSON.parse(deviceStore()?.getItem(keptName()) ?? 'null') as Kept | null;
    if (!kept?.sheet.length) return NOTHING;
    const isHere = SCHOOL.classes.some(({ id }) => id === kept.about);
    return { ...kept, look: kept.look ?? USUAL, about: isHere ? kept.about : null };
  } catch {
    return NOTHING;
  }
}
const UNDONE_MOST = 30;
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
/** What came of a request: what the robot says of it, and what it cost. */
export type Wrote = { line: string; isDone: boolean; cost: number };

/** The sheet the robot writes for a lesson, and what the teacher does to it. It stays on this device until they close
 * it. */
export function useLesson() {
  const [kept, setKept] = useState(keptBefore);
  const [isWriting, setIsWriting] = useState(false);
  /** The answers show. */
  const [hasKey, setHasKey] = useState(true);
  /** The first piece that the last request changed, among the ones that were there. */
  const [changed, setChanged] = useState<number | null>(null);
  /** As it is now, for what comes before the page is drawn again. */
  const latest = useRef(kept);
  /** As it was before each change, the last of them at the end. */
  const before = useRef<Kept[]>([]);
  const call = useRef<AbortController | null>(null);
  /** What was there when something was asked, until the first of it comes. */
  const waiting = useRef<Kept | null>(null);
  const put = (next: Kept) => {
    latest.current = next;
    setKept(next);
    keepIn(deviceStore(), keptName(), JSON.stringify(next));
  };
  const remember = (was: Kept) => {
    before.current = [...before.current, was].slice(-UNDONE_MOST);
  };
  /** Nothing that was asked comes any more. */
  const leave = () => {
    call.current?.abort();
    call.current = null;
    waiting.current = null;
    setIsWriting(false);
  };
  const change = (to: (sheet: LessonSheetV1) => LessonSheetV1) => {
    remember(latest.current);
    put({ ...latest.current, sheet: to(latest.current.sheet) });
  };
  return {
    ...kept,
    isWriting,
    hasKey,
    changed,
    showKey: setHasKey,
    canUndo: isWriting || before.current.length > 0,
    isOpen: () => latest.current.sheet.length > 0,
    /** As it is now, for what comes before the page is drawn again. */
    now: () => latest.current,
    /** Asks for a new one, for the class `about`, or for a change in what is there. Another request takes the place of
     * the one that was being written. */
    async ask(
      text: string,
      {
        isSpoken,
        about,
        isNew,
        title = null,
      }: {
        isSpoken: boolean;
        about: string | null;
        isNew: boolean;
        /** As it is to be, whatever Claude would call it. */
        title?: string | null;
      },
    ): Promise<Wrote> {
      const was = waiting.current ?? latest.current;
      leave();
      const own = new AbortController();
      call.current = own;
      waiting.current = was;
      const start = isNew ? { ...NOTHING, about } : was;
      put(start);
      setChanged(null);
      setIsWriting(true);
      let line = '';
      const end = await writeLesson(
        { text, isSpoken, about: start.about, sheet: start.sheet },
        (event) => {
          if (call.current !== own) return;
          if (event.do === 'say') {
            line = event.line;
            return;
          }
          if (waiting.current) {
            remember(waiting.current);
            if (event.do === 'put' && start.sheet.length) setChanged(event.id);
          }
          waiting.current = null;
          const isNamed = title && event.do === 'put' && event.piece.is === 'title';
          const change = isNamed ? { ...event, piece: { ...event.piece, text: title } } : event;
          put({
            ...latest.current,
            sheet: withChangeV1(latest.current.sheet, change as typeof event),
          });
        },
        own.signal,
      );
      const isOwn = call.current === own;
      const isAnything = isOwn && !waiting.current;
      const said = [line, whyNot(end, isAnything)].filter(Boolean).join(' ');
      if (isOwn) {
        // With nothing of the new one, what was there comes back.
        if (waiting.current) put(waiting.current);
        leave();
      }
      return {
        line: said,
        isDone: end.state === 'written',
        cost: 'cost' in end ? end.cost : 0,
      };
    },
    stop: () => call.current?.abort(),
    /** On paper as it was asked for; what was not said stays. Gives how it is now. */
    lay(look: Partial<Look>): Look {
      remember(latest.current);
      put({ ...latest.current, look: { ...latest.current.look, ...look } });
      return latest.current.look;
    },
    write: (id: number, piece: LessonPieceV1) =>
      change((sheet) => withChangeV1(sheet, { do: 'put', id, after: null, piece })),
    drop: (id: number) => change((sheet) => withChangeV1(sheet, { do: 'drop', id })),
    /** Changes places with the question before it, or after it. */
    move: (id: number, by: -1 | 1) =>
      change((sheet) => {
        const at = sheet.findIndex((one) => one.id === id);
        let to = at + by;
        while (sheet[to] && sheet[to]!.piece.is !== 'question') to += by;
        if (!sheet[to]) return sheet;
        const next = [...sheet];
        [next[at], next[to]] = [sheet[to]!, sheet[at]!];
        return next;
      }),
    /** Takes back the last change or, while nothing of what was asked came, the request. */
    undo() {
      const last = waiting.current ?? before.current.pop();
      if (!last) return false;
      leave();
      put(last);
      return true;
    },
    close() {
      leave();
      before.current = [];
      put(NOTHING);
    },
  };
}
export type Lesson = ReturnType<typeof useLesson>;
