import type { AloudV1 } from '../../../shared/teachers/aloud-v1';
import type { ActionV1, AskedV1, AssistantActionV1 } from '../../../shared/teachers/assistant-v1';
import type { Mark, Part, SchoolClass } from '../school';
import type { Draws } from './living/drawn';
import type { Plan } from './many/plan';
import type { Arrangement } from './seating';
import type { Lens } from './standing';

/*
 * What Claude asked for, as the page does it: where to go, what to light, the grades and who they are of, and what the robot
 * says of it (`actions.ts`).
 */
export type Page =
  | 'hoje'
  | 'sala'
  | 'mapa'
  | 'notas'
  | 'semana'
  | 'calendario'
  | 'nuvem'
  | 'escola'
  | 'folha'
  | 'resposta';
/** The year opens over the three trimesters, and over the final recovery. */
export const YEAR_TERM = 5;
/** What came of a request, as the school is told of it; with nothing `said` it was only a yes, a no or a thank you. */
export type Came = Pick<AskedV1, 'said' | 'by' | 'did' | 'cost'> & {
  isDone: boolean;
  /** What was sent for it. It does not leave the device while it may be private (`isForeign`). */
  file?: File;
  isForeign?: boolean;
};
/** Another way to go on, to be touched: something else to do or, without it, a request to make, which is the label or what it
 * `says`. */
export type Card = {
  /** When what it is called may change while a finger is on it. */
  id?: string;
  label: string;
  action: AssistantActionV1 | null;
  says?: string;
  /** What is done before it with the grades that wait. */
  first?: 'save' | 'drop';
  /** Whom it is of, as "{6A:4}". */
  who?: string;
  /** Does it, when it is no request. */
  act?: () => Promise<Came>;
};
/** What was understood of a request, before the page checks it against the class. */
export type Reading = {
  /** The class it is about, when it is not the one the request was made to, and the assessment. */
  target?: SchoolClass;
  part?: Part;
  page: Page | null;
  lens: Lens | null;
  /** A class of the teacher, a student of it and a trimester, to be opened. */
  open: { class: string | null; student: number | null; term: number | null } | null;
  marks: { number: number; value: Mark }[];
  /** The names that are of more than one student, and the grade waiting for one of them. */
  doubts: { numbers: number[]; value: Mark }[];
  /** Who waits for a grade no more, each by the numbers the name may be of. */
  outs?: readonly (readonly number[])[];
  found: { number: number; text: string }[];
  /** Where in the grades of whoever answers that is: an assessment, by its id, `total` or `absences`. Nothing
   * when it is of another trimester than the one in sight. */
  column?: string;
  /** The lessons it is about: of a day, or one of them. */
  lessons?: { day: string; id?: string };
  /** The classes whose rooms are lit in the school. */
  rooms?: readonly string[];
  /** A projector or the video room asked for a lesson, on a day or on the next one there is, or given
   * back (`gives`): then without the day, or the class, it is any of theirs. */
  booking: {
    wish: string;
    weekday: number | null;
    /** Of the month, when that is what was said. */
    date?: string;
    class: string | null;
    gives: boolean;
  } | null;
  /** What is asked is only for the teacher to say, and a touch says it: which of two students, or of two activities. */
  isOfOne?: boolean;
  /** A new activity, or what changes in the one that waits in its card. */
  work?: ActionV1<'activity'>;
  /** To answer out loud from now on, or only here. */
  aloud?: boolean;
  /** The same as the `line`, as the robot says it out loud; without it, it is only read. */
  says?: AloudV1;
  line: string;
  cards: readonly Card[];
  /** What the answer is drawn from, when it has no page of its own (`living/`). */
  draws?: Draws;
  /** One grade for several classes at once, for the teacher to say yes to. */
  many?: Plan;
  /** The class as it sits and as it would sit, for the teacher to say yes to. */
  plan?: { from: Arrangement; to: Arrangement };
  /** What was said and is not understood. Then nothing of the request is taken: half of it could be the
   * grade of somebody else. */
  unread: string | null;
};
export const NOTHING: Reading = {
  page: null,
  lens: null,
  open: null,
  marks: [],
  doubts: [],
  found: [],
  booking: null,
  line: '',
  cards: [],
  unread: null,
};
