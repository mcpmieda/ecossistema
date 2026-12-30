import { Check, X } from 'lucide-react';
import { createContext, use } from 'react';
import type { Student } from '../school';
import { keyOf, type KeeperState, type Place, type Value } from './keeper';
import { firstName } from './standing';

/** What the school answered of the grades typed on the page. */
export const Answers = createContext<Pick<KeeperState, 'saved' | 'failed' | 'stuck'>>({
  saved: new Map(),
  failed: new Set(),
  stuck: [],
});
/** What the teacher typed in a place where it did not go in, until they say which grade stays. */
export function useAsked(place: Place | undefined): Value | undefined {
  const { stuck } = use(Answers);
  const key = place && keyOf(place);
  return stuck.find((item) => keyOf(item) === key)?.to;
}
/** How long the tick is seen: it goes away by itself, as it is drawn (`tp-answer`). */
const SEEN_MS = 3000;
const isSeen = (at: number) => Date.now() - at < SEEN_MS;

/** In the corner of a grade: for a moment, a tick once the school's database has it; and, for as long as
 * it does not, a cross. It takes neither room nor touch, and "Salvo" says the same out loud. */
export function Answered({ place }: Readonly<{ place: Place }>) {
  const { saved, failed } = use(Answers);
  const key = keyOf(place);
  const at = saved.get(key) ?? 0;
  if (failed.has(key)) return <Sign kind="failed" />;
  return isSeen(at) ? <Sign key={at} kind="saved" /> : null;
}
/** With one student at a time, a grade may only get there with the next student already on the card: the
 * tick then says whose it is. */
export function AnsweredOnCard({
  place,
  students,
}: Readonly<{ place: Place; students: readonly Student[] }>) {
  const { saved, failed } = use(Answers);
  const atOf = (student: string) => saved.get(keyOf({ ...place, student })) ?? 0;
  const last = students.reduce((one, other) => (atOf(other.id) > atOf(one.id) ? other : one));
  const isBefore = last.id !== place.student && isSeen(atOf(last.id));
  if (failed.has(keyOf(place)) || !isBefore) return <Answered place={place} />;
  return (
    <Sign key={atOf(last.id)} kind="saved">
      {firstName(last)}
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
