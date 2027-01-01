import type { TermIdV1 } from '../../../shared/teachers/panel-v1';
import type {
  ActivityWasV1,
  ClassChangeV1,
  ClassHistoryV1,
  TeachersPortalChangeV1,
} from '../../../shared/teachers/portal-v1';
import {
  isLate,
  recoversIn,
  SCHOOL,
  takesGrades,
  type ClassTerm,
  type Part,
  type SchoolClass,
} from '../school';
import type { MarkChange } from './history-lines';
import { recoveryPart, type Place, type Value } from './keeper';
import { arranges, type Seating } from './seating';

/*
 * Going back on one change of the history. It is one more change, never a line that disappears, and
 * only while what that change left is still there: over what somebody did after it there is no going back.
 */
/** What it takes: a grade typed again, the places as they were, or something asked of the school. */
export type Undo =
  | { kind: 'mark'; place: Place; to: Value }
  | { kind: 'seats'; seats: Seating }
  | { kind: 'ask'; change: TeachersPortalChangeV1 };
/** The class as it is now. */
export type Here = {
  group: SchoolClass;
  term: ClassTerm;
  /** The grade of a place; nothing when it is not on the page any more. */
  valueAt: (place: Place) => Value | undefined;
};

/** A version of a grade in the place of the one of now; null when it is that one, or cannot be typed. */
export function backTo(
  { student, part, term }: MarkChange,
  to: Value,
  { group, term: here, valueAt }: Here,
): Undo | null {
  const place = { group: group.id, part: part ?? recoveryPart(term as TermIdV1), student };
  const now = valueAt(place);
  if (now === undefined || now === to) return null;
  const who = group.students.find(({ id }) => id === student);
  const takes =
    part === null
      ? recoversIn(group)
      : takesGrades(here, group) || (who !== undefined && isLate(who, here));
  const most =
    part === null
      ? SCHOOL.terms[term! - 1]!.max
      : [...here.parts, here.parallel].find((own) => own?.id === part)?.max;
  const fits = typeof to !== 'number' || (typeof most === 'number' && to <= most);
  return takes && fits ? { kind: 'mark', place, to } : null;
}

/** An activity can be as it was when the teacher could have typed it so: with a name, points and days. */
const typable = (was: ActivityWasV1 | null) =>
  was?.name && was.max && was.from && was.to
    ? { name: was.name, max: was.max, from: was.from, to: was.to }
    : null;
const isStill = (part: Part, was: ActivityWasV1) =>
  part.name === (was.name ?? part.name) &&
  part.max === was.max &&
  part.from === was.from &&
  part.to === was.to;
function activityBack(
  { part, before, after }: Extract<ClassChangeV1, { kind: 'activity' }>,
  { group, term }: Here,
): TeachersPortalChangeV1 | null {
  const own = term.parts.find(({ id }) => id === part);
  if (after && !(own && isStill(own, after))) return null;
  if (after && !before) return { operation: 'drop-activity', id: group.id, part };
  const old = typable(before);
  // One deleted that is there again was already given back.
  const isThere = !after && term.parts.some(({ name }) => name === old?.name);
  if (!old || isThere) return null;
  return {
    operation: 'activity',
    id: group.id,
    also: [],
    term: term.id,
    part: after ? part : null,
    ...old,
  };
}

/** Only a godparent of the class puts the students back where they were. */
const seatsBack = (
  { before }: Extract<ClassChangeV1, { kind: 'seats' }>,
  group: SchoolClass,
): Undo | null => (arranges(group) ? { kind: 'seats', seats: before ?? [] } : null);

/** How to go back on a change; null when there is no going back on it. */
export function undoOf(change: ClassChangeV1, here: Here, history: ClassHistoryV1): Undo | null {
  const { group, term } = here;
  const isNewest = (isSame: (other: ClassChangeV1) => boolean) =>
    history.find(isSame)?.id === change.id;
  const ask = (asked: TeachersPortalChangeV1 | null): Undo | null =>
    asked && { kind: 'ask', change: asked };
  switch (change.kind) {
    case 'mark': {
      const undo = backTo(change, change.before, here);
      return undo?.kind === 'mark' && here.valueAt(undo.place) === change.after ? undo : null;
    }
    case 'activity':
      return takesGrades(term, group) ? ask(activityBack(change, here)) : null;
    case 'assessments': {
      const { before, after } = change;
      const isStillSo = term.parts.some(
        ({ kind, max }) => kind === 'primeira' && max === after.first,
      );
      if (SCHOOL.assessmentsBySchool || !takesGrades(term, group) || !before.first || !isStillSo)
        return null;
      return ask({
        operation: 'assessments',
        id: group.id,
        also: [],
        term: term.id,
        first: before.first,
      });
    }
    case 'settled': {
      const { student, isBack } = change;
      return isNewest((other) => other.kind === 'settled' && other.student === student)
        ? ask({ operation: isBack ? 'settle' : 'unsettle', id: group.id, student })
        : null;
    }
    case 'seats':
      return isNewest(({ kind }) => kind === 'seats') ? seatsBack(change, group) : null;
    // Those are the office's.
    case 'release':
    case 'room':
    case 'godparents':
      return null;
  }
}
