import { Button } from '@heroui/react';
import { Armchair, Table2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { lightAt } from '../../entrance';
import type { Light } from '../../school-picture';
import { readFinals } from '../../server';
import { classesTold, studentsTold, studentTold, Unanswered, Unread, type Known } from '../answers';
import { withNames } from '../asked';
import { drawn, type Draws } from './drawn';
import { Living, type Act } from './living';
import { actOfMany } from './many';
import { subjectsOf } from './one';
import { actOfOne } from './one-page';
import { useAnswer } from './steps';

/** Opens the class of an answer, on the student it is about. */
type OnOpen = (group: string, page: 'notas' | 'sala', student: string | null) => void;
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

/** What a request is drawn from, counted now; nothing when it can no longer be. How the year ended may have to be
 * read first (`Unread`). */
function countedNow(action: Draws['action'], known: Known): Draws | undefined {
  try {
    if (action.do === 'students') return studentsTold(action, { ...known, inSight: true }).draws;
    return action.do === 'classes'
      ? classesTold(action, known).draws
      : studentTold(action, known).draws;
  } catch (cause) {
    if (cause instanceof Unanswered) return undefined;
    throw cause;
  }
}
/** The same in the trimester chosen since it was asked, if there is anything in it. What was asked of no trimester is
 * the same in all of them. */
function drawsOf(action: Draws['action'], since: number | null, known: Known) {
  const other =
    since &&
    action.when &&
    countedNow({ ...action, when: String(since) as '1' | '2' | '3' }, known);
  return other || countedNow(action, known);
}
function actOf(draws: Draws, id: string, known: Known, light: Light, onOpen: OnOpen): Act {
  if (draws.kind !== 'student') {
    const answer = drawn(draws);
    const only = draws.kind === 'classes' && draws.rows.length === 1 ? draws.rows[0]!.group : null;
    return actOfMany(
      { ...answer, line: withNames(answer.line, known.grades) },
      id,
      light,
      only ? <Ways onOpen={(page) => onOpen(only.id, page, null)} /> : null,
    );
  }
  const { group, student } = draws;
  const ways = <Ways onOpen={(page) => onOpen(group.id, page, student.id)} />;
  return actOfOne(subjectsOf(group, student, known), id, ways);
}

/** The answer in the address. It is counted again at each time it is seen: whoever comes back to it has the grades as
 * they are, and not as they were. */
export function LivingPage({ known, onOpen }: Readonly<{ known: Known; onOpen: OnOpen }>) {
  const { step, asked } = useAnswer();
  const light = lightAt(known.now);
  const { grades, termOf, group } = known;
  const term = termOf(group.id).id;
  /** How the year ended, with the grades as they were when it was read. */
  const [ended, setEnded] = useState<Pick<Known, 'grades' | 'finals'>>();
  const finals = ended?.grades === grades ? ended.finals : undefined;
  const found = useMemo(() => {
    // On its way to another page.
    if (!asked) return null;
    const now = { ...known, finals, inSight: false, inSheet: false };
    try {
      const draws = drawsOf(asked.action, term === asked.term ? null : term, now);
      return draws ? actOf(draws, `resposta ${step}`, now, light, onOpen) : 'gone';
    } catch (cause) {
      if (cause instanceof Unread) return 'unread';
      throw cause;
    }
  }, [asked, step, grades, termOf, finals, light]);
  useEffect(() => {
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
  if (found && typeof found !== 'string') last.current = found;
  return last.current ? <Living act={last.current} light={light} /> : null;
}
