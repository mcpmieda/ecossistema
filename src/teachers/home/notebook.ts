import { useRef, useState } from 'react';
import type { Part } from '../school';

/*
 * What was done in the page, by the robot or by hand, in one list. "Desfaz" goes back on the last of them, whatever it is
 * and wherever the teacher is by now, and says which it was.
 */
/** What came of going back on it, and how to do it again when that can be. What the school did not take stays in the list
 * (`isKept`), to be tried again. */
export type Back = { line: string; again?: () => void; isKept?: boolean };
export type Done = {
  /** Of something that is written down somewhere else too, which one it is. */
  id?: string;
  /** As it is told: "a nota de Breno em Prova, do 6A". */
  what: string;
  /** Of a grade, where it is: there it has a button of its own. */
  group?: string;
  part?: string;
  /** Not once it was undone in another way: then there is nothing of it to go back on. */
  isThere?: () => boolean;
  /** Somebody else put another thing there since: it is told, and what was done before it is not taken for it. */
  isOver?: () => boolean;
  back: () => Back | Promise<Back>;
};
export type Entry = Done & { at: number };
/** As many as the teacher can go back on. */
const KEPT = 30;

export function useNotebook(before: () => readonly Entry[] = () => []) {
  const [done, setDone] = useState(before);
  /** As it is now, for what answers between two drawings of the page. */
  const latest = useRef(done);
  /** Does again what was just undone. */
  const again = useRef<(() => void) | null>(null);
  const put = (next: readonly Entry[]) => {
    latest.current = next;
    setDone(next);
  };
  const close = (entry: Entry, { isKept, again: redo }: Back) => {
    if (isKept) return;
    put(latest.current.filter((one) => one !== entry));
    again.current = redo ?? null;
  };
  const last = (isWanted: (one: Entry) => boolean = () => true): Entry | undefined =>
    [...latest.current].reverse().find((one) => (one.isThere?.() ?? true) && isWanted(one));
  return {
    /** Something else done, or the same one going on: the digits of one grade. */
    add: (one: Done, instead?: Entry): Entry => {
      const entry = { ...one, at: performance.now() };
      again.current = null;
      put([...latest.current.filter((old) => old !== instead).slice(1 - KEPT), entry]);
      return entry;
    },
    last,
    /** The last grades changed in one of these assessments of a class, if nobody else changed them since. */
    lastGrades: (group: string, parts: readonly (Pick<Part, 'id'> | null | undefined)[]) => {
      const own = last((one) => one.group === group && parts.some((part) => part?.id === one.part));
      return own?.isOver?.() ? undefined : own;
    },
    undo: (entry: Entry): Back | Promise<Back> => {
      const came = entry.back();
      if (came instanceof Promise)
        return came.then((back) => {
          close(entry, back);
          return back;
        });
      close(entry, came);
      return came;
    },
    /** Whether there was something to be done again. */
    redo: (): boolean => {
      const { current } = again;
      again.current = null;
      current?.();
      return current !== null;
    },
  };
}
export type Notebook = ReturnType<typeof useNotebook>;

const MINUTE = 60_000;
/** For this long after it was done, what is to be undone is not asked. */
export const isLately = ({ at }: Entry): boolean => performance.now() - at < 2 * MINUTE;
/** "Há 20 minutos", "há 2 horas". */
export function agoOf({ at }: Entry): string {
  const minutes = Math.floor((performance.now() - at) / MINUTE);
  if (minutes < 60) return `há ${minutes} minutos`;
  const hours = Math.floor(minutes / 60);
  return `há ${hours} hora${hours === 1 ? '' : 's'}`;
}
