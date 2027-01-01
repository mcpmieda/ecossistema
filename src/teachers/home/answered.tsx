import { Check, X } from 'lucide-react';
import { createContext, use, useSyncExternalStore, type ReactNode } from 'react';
import type { Student } from '../school';
import { keyOf, type KeeperState, type Place, type Value } from './keeper';
import { firstName } from './standing';

/** Where the keeper of the grades says what the school answered. There is an answer at each key and a hundred grades on
 * the page: each part of it only hears what is of it, and is drawn again alone. */
export function answersOf(first: KeeperState) {
  let now = first;
  const heard = new Set<() => void>();
  return {
    now: () => now,
    hear: (changed: () => void) => {
      heard.add(changed);
      return () => {
        heard.delete(changed);
      };
    },
    post: (next: KeeperState) => {
      now = next;
      for (const changed of heard) changed();
    },
  };
}
export const NOTHING_TYPED: KeeperState = {
  kind: 'saved',
  waiting: 0,
  isKept: true,
  stuck: [],
  saved: new Map(),
  failed: new Set(),
};
export const Answers = createContext(answersOf(NOTHING_TYPED));
/** One thing of what was answered: a word or a number, for it to be known when it is the same. */
function useAnswered<Thing extends string | number | boolean | null | undefined>(
  read: (now: KeeperState) => Thing,
): Thing {
  const { now, hear } = use(Answers);
  return useSyncExternalStore(hear, () => read(now()));
}
/** Whether the school has every grade that was typed. */
export const useAllSaved = () => useAnswered(({ kind }) => kind === 'saved');
/** What is drawn with something of the answers (`read`), and again only when that changes. */
export function WithAnswers<Thing>({
  read,
  children,
}: Readonly<{ read: (now: KeeperState) => Thing; children: (thing: Thing) => ReactNode }>) {
  const { now, hear } = use(Answers);
  return children(useSyncExternalStore(hear, () => read(now())));
}
/** What the teacher typed in a place where it did not go in, until they say which grade stays. */
export function useAsked(place: Place | undefined): Value | undefined {
  const key = place && keyOf(place);
  return useAnswered(({ stuck }) => stuck.find((item) => keyOf(item) === key)?.to);
}
/** When the school took the grade of a place, and whether it did not. */
function useSigns(place: Place): { at: number; isFailed: boolean } {
  const key = keyOf(place);
  const at = useAnswered(({ saved, failed }) => (failed.has(key) ? -1 : (saved.get(key) ?? 0)));
  return { at, isFailed: at === -1 };
}
/** How long the tick is seen: it goes away by itself, as it is drawn (`tp-answer`). */
const SEEN_MS = 3000;
const isSeen = (at: number) => Date.now() - at < SEEN_MS;

/** In the corner of a grade: for a moment, a tick once the school's database has it; and, for as long as
 * it does not, a cross. It takes neither room nor touch, and "Salvo" says the same out loud. */
export function Answered({ place }: Readonly<{ place: Place }>) {
  const { at, isFailed } = useSigns(place);
  if (isFailed) return <Sign kind="failed" />;
  return isSeen(at) ? <Sign key={at} kind="saved" /> : null;
}
/** With one student at a time, a grade may only get there with the next student already on the card: the
 * tick then says whose it is. */
export function AnsweredOnCard({
  place,
  students,
}: Readonly<{ place: Place; students: readonly Student[] }>) {
  const { isFailed } = useSigns(place);
  /** The last one the school took, and when. */
  const last = useAnswered(({ saved }) => {
    const atOf = (student: string) => saved.get(keyOf({ ...place, student })) ?? 0;
    const { id } = students.reduce((one, other) => (atOf(other.id) > atOf(one.id) ? other : one));
    return `${atOf(id)} ${id}`;
  });
  const [time, id] = last.split(' ') as [string, string];
  const at = Number(time);
  if (isFailed || id === place.student || !isSeen(at)) return <Answered place={place} />;
  return (
    <Sign key={at} kind="saved">
      {firstName(students.find((student) => student.id === id)!)}
    </Sign>
  );
}
function Sign({ kind, children }: Readonly<{ kind: 'saved' | 'failed'; children?: string }>) {
  const Icon = kind === 'saved' ? Check : X;
  return (
    <span className="tp-answer" data-kind={kind} aria-hidden="true">
      {children}
      <i>
        <Icon />
      </i>
    </span>
  );
}
