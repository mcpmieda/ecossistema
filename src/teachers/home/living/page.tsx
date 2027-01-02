import { Button } from '@heroui/react';
import { Armchair, Table2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { lightAt } from '../../entrance';
import type { Light } from '../../school-picture';
import { classOf, SCHOOL, type Term } from '../../school';
import { readFinals } from '../../server';
import { classesTold, studentsTold, studentTold, Unanswered, Unread, type Known } from '../answers';
import { withNames } from '../asked';
import type { TermPicked } from '../class-bar';
import { termsOf, type Period } from '../measures';
import type { Tab } from '../pages';
import type { Mood } from '../robot/moods';
import { keyOf } from './board';
import { shownIn } from './called';
import { drawn, onlyOf, type Draws } from './drawn';
import { Living, type Act } from './living';
import { guideOf, NO_GUIDE } from './guide';
import { actOfMany } from './many';
import { subjectsOf } from './one';
import { actOfOne, OF_ONE } from './one-page';
import { piecesOf, shownOf } from './pieces';
import { askAnew, showsThem, useAnswer, type Besides } from './steps';

/** Opens the class of an answer, on the student it is about. */
type OnOpen = (
  group: string,
  page: 'notas' | 'sala',
  student: string | null,
  /** The trimester it is of. */
  term: number | null,
) => void;
/** From an answer to the pages it is of. */
const Ways = ({ onOpen }: Readonly<{ onOpen: (page: 'notas' | 'sala') => void }>) => (
  <div className="la-ways">
    <Button variant="secondary" size="sm" onPress={() => onOpen('notas')}>
      <Table2 size={15} aria-hidden="true" />
      Abrir nas Notas
    </Button>
    <Button variant="secondary" size="sm" onPress={() => onOpen('sala')}>
      <Armchair size={15} aria-hidden="true" />
      Ver na Sala
    </Button>
  </div>
);

type Action = Draws['action'];
/** The school in the trimester an answer is of. The portal stays on its own, for no grade to go to another one. */
function within({ when }: Action, known: Known): Known {
  const of = Number(when) ? (when as Period) : null;
  const termOf = of ? (id: string) => termsOf(classOf(id), of)[0]! : known.termOf;
  return { ...known, termOf, isYear: when === 'year' || (!of && known.isYear), isDrawn: true };
}
/** What a request is drawn from, counted now; `gone` when it can no longer be. How the year ended may have to be read
 * first. */
function countedNow(action: Action, known: Known): Draws | 'gone' | 'unread' {
  const now = within(action, known);
  const draws = () => {
    if (action.do === 'students') return studentsTold(action, now).draws;
    return action.do === 'classes'
      ? classesTold(action, now).draws
      : studentTold(action, now).draws;
  };
  try {
    return draws() ?? 'gone';
  } catch (cause) {
    if (cause instanceof Unanswered) return 'gone';
    if (cause instanceof Unread) return 'unread';
    throw cause;
  }
}
/** Whether it is the same question in any trimester. */
export const isOfTerm = ({ do: what, when }: Action) => what === 'student' || when !== '';
/** The answer in sight in another trimester, or in the year; false when there is nothing in it. */
export function askIn(action: Action, term: number | 'year', known: Known): boolean {
  const other = { ...action, when: String(term) as Period };
  const isThere = countedNow(other, known) !== 'gone';
  if (isThere) askAnew(other);
  return isThere;
}
type TermsOf = { term: Term; isYear: boolean; pickTerm: (next: TermPicked) => void };
/** The trimester at the top: of the answer in sight, when it is of one, and of the portal in any other page. */
export function useTermAsked(
  tab: Tab,
  portal: TermsOf,
  { known, note }: { known: Known; note: (line: string, mood: Mood) => void },
): TermsOf {
  const { action } = useAnswer();
  if (tab !== 'resposta' || !action || !isOfTerm(action)) return portal;
  return {
    term: SCHOOL.terms.find(({ id }) => String(id) === action.when) ?? portal.term,
    isYear: action.when === 'year',
    pickTerm: (next) => {
      const [when, name] = next === 'year' ? [next, 'ano'] : [next?.id, next?.name];
      if (when && !askIn(action, when, known)) note(`Ainda não há nota no ${name}.`, 'sorry');
    },
  };
}
type Shown = { act: Act; people: string[]; choices: Parameters<typeof showsThem>[1] };
/** What is on the page, who is drawn in it and who may be seen alone. */
function shownOfDraws(
  draws: Draws,
  {
    id,
    more,
    known,
    light,
    onOpen,
  }: { id: string; more: Besides; known: Known; light: Light; onOpen: OnOpen },
): Shown {
  const term = Number(draws.kind === 'students' ? draws.counted.period : draws.action.when) || null;
  const guide = (shown: Parameters<typeof guideOf>[1]) =>
    more.line ? guideOf(more.line, shown, (text) => withNames(text, known.grades)) : NO_GUIDE;
  if (draws.kind !== 'student') {
    const answer = drawn(draws);
    const groups = (draws.kind === 'classes' ? draws.rows : draws.counted.seen).map(
      ({ group }) => group,
    );
    // A class with two subjects of the teacher is one class.
    const isOne = new Set(groups.map(({ label }) => label)).size === 1;
    const pieces = piecesOf(draws, known);
    // The pieces tell the rest of a class.
    const line = draws.kind === 'classes' && isOne ? answer.line.split('. ')[0]! : answer.line;
    const told = guide({
      people: answer.blocks.flatMap(({ people }) => people.map((one) => one.id)),
      pieces: pieces.map((one) => one.id),
    });
    const choices = pieces.flatMap((one) =>
      (one.choices ?? []).map((choice) => ({ ...choice, key: keyOf(one.id, choice.id) })),
    );
    // In another trimester there may be nobody like them: then it is of everybody.
    const choice = choices.find(({ key }) => key === more.only);
    const only = choice ? { key: choice.key, choice, blocks: onlyOf(draws, answer, choice) } : null;
    const act = actOfMany({ ...answer, line: withNames(line, known.grades) }, id, light, {
      pieces: shownOf(pieces, told.pieces),
      only,
      guide: told,
      isWhole: more.isWhole,
      period: (draws.kind === 'classes' ? draws : draws.counted).period,
      ways: isOne ? <Ways onOpen={(page) => onOpen(groups[0]!.id, page, null, term)} /> : undefined,
    });
    const people = (only?.blocks ?? answer.blocks).flatMap((block) => block.people);
    return { act, people: shownIn(people), choices };
  }
  const { group, student } = draws;
  const ways = <Ways onOpen={(page) => onOpen(group.id, page, student.id, term)} />;
  const act = actOfOne(
    subjectsOf(group, student, known),
    id,
    ways,
    guide({ people: [], pieces: OF_ONE }),
  );
  return { act, people: shownIn([draws]), choices: [] };
}

/** The answer in the address. It is counted again at each time it is seen: whoever comes back to it has the grades as
 * they are, and not as they were. */
export function LivingPage({ known, onOpen }: Readonly<{ known: Known; onOpen: OnOpen }>) {
  const { step, action, more } = useAnswer();
  const light = lightAt(known.now);
  const { grades, termOf } = known;
  /** How the year ended, with the grades as they were when it was read. */
  const [ended, setEnded] = useState<Pick<Known, 'grades' | 'finals'>>();
  const finals = ended?.grades === grades ? ended.finals : undefined;
  // Counted once, whatever is asked besides of it.
  const draws = useMemo(
    () => (action ? countedNow(action, { ...known, finals }) : null),
    [action, grades, termOf, finals],
  );
  const found = useMemo(() => {
    // On its way to another page.
    if (!action || !draws) return null;
    if (typeof draws === 'string') return draws;
    return shownOfDraws(draws, {
      id: `resposta ${step}`,
      more,
      known: within(action, { ...known, finals }),
      light,
      onOpen,
    });
  }, [action, draws, step, more, light]);
  useEffect(() => {
    if (found && typeof found !== 'string') showsThem(found.people, found.choices);
    // In its place, for back not to come here again.
    if (found === 'gone') location.replace('#hoje');
    if (found !== 'unread') return;
    let isHere = true;
    void readFinals().then((read) => isHere && setEnded({ grades, finals: read }));
    return () => {
      isHere = false;
    };
  }, [found, grades]);
  /** What was there stays until there is something else to show. */
  const last = useRef<Act>(null);
  if (found && typeof found !== 'string') last.current = found.act;
  return last.current ? <Living act={last.current} light={light} /> : null;
}
