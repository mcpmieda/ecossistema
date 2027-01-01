import { useEffect, useMemo } from 'react';
import { lightAt } from '../../entrance';
import type { Light } from '../../school-picture';
import { classesTold, studentsTold, studentTold, Unanswered, Unread, type Known } from '../answers';
import { drawn, type Draws } from './drawn';
import { Living, type Act } from './living';
import { actOfMany } from './many';
import { subjectsOf } from './one';
import { actOfOne } from './one-page';
import { useAnswer } from './steps';

/** Where a student is opened from their own page. */
type OnStudent = (group: string, student: string, page: 'notas' | 'sala') => void;

/** What a request is drawn from, counted now; nothing when it can no longer be. */
function countedNow(action: Draws['action'], known: Known): Draws | undefined {
  try {
    if (action.do === 'students') return studentsTold(action, known).draws;
    return action.do === 'classes'
      ? classesTold(action, known).draws
      : studentTold(action, known).draws;
  } catch (cause) {
    if (cause instanceof Unanswered || cause instanceof Unread) return undefined;
    throw cause;
  }
}
/** The same in the trimester chosen since it was asked, if there is anything in it. */
function drawsOf(action: Draws['action'], since: number | null, known: Known) {
  const other = since && countedNow({ ...action, when: String(since) as '1' | '2' | '3' }, known);
  return other || countedNow(action, known);
}
function actOf(draws: Draws, id: string, known: Known, light: Light, onStudent: OnStudent): Act {
  if (draws.kind !== 'student') return actOfMany(drawn(draws), id, light);
  const { group, student } = draws;
  return actOfOne(subjectsOf(group, student, known), id, {
    onSheet: () => onStudent(group.id, student.id, 'notas'),
    onRoom: () => onStudent(group.id, student.id, 'sala'),
  });
}

/** The answer in the address. It is counted again at each time it is seen: whoever comes back to it has the grades as
 * they are, and not as they were. */
export function LivingPage({ known, onStudent }: Readonly<{ known: Known; onStudent: OnStudent }>) {
  const { step, asked } = useAnswer();
  const light = lightAt(known.now);
  const { grades, termOf, finals, group } = known;
  const term = termOf(group.id).id;
  const act = useMemo(() => {
    const draws = asked && drawsOf(asked.action, term === asked.term ? null : term, known);
    return draws && actOf(draws, `resposta ${step}`, known, light, onStudent);
  }, [asked, step, grades, termOf, finals, light]);
  const isGone = !act;
  useEffect(() => {
    // In its place, for back not to come here again.
    if (isGone) location.replace('#hoje');
  }, [isGone]);
  return act ? <Living act={act} light={light} /> : null;
}
