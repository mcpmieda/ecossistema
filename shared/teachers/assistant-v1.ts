import type { PartV1 } from './portal-v1';

/*
 * What the robot of the teachers' portal asks of Claude when it does not understand a request by itself
 * (BN-DEC-159). No name of a student goes: the server changes each one for the class and the number in the
 * call, and the page puts the names back in what is said.
 */
/** The models of Claude the school may choose for it. */
export const ASSISTANT_MODELS_V1 = {
  opus: 'Opus 5.6',
  sonnet: 'Sonnet 5.6',
  haiku: 'Haiku 5.5',
} as const;
export type AssistantModelV1 = keyof typeof ASSISTANT_MODELS_V1;

/** A student as Claude sees them. */
export type AskedStudentV1 = {
  number: number;
  /** What each trimester adds up to until now; null while nothing of it is graded. */
  terms: readonly (number | null)[];
  /** The points to the least to pass in the trimester of the page. */
  missing: number;
  absences: number | null;
  /** By the part's id, in the trimester of the page; a blank one is not here. */
  marks: Readonly<Record<string, number | 'NF'>>;
};
export type AskedClassV1 = {
  /** Of the subject in the class. */
  id: string;
  /** "6A Português". */
  name: string;
  parts: readonly Pick<PartV1, 'id' | 'name' | 'max'>[];
  students: readonly AskedStudentV1[];
};
export type AssistantRequestV1 = {
  /** As the teacher said it, with the names. */
  text: string;
  /** Out loud: how a name is written is the browser's guess. */
  isSpoken: boolean;
  /** What was asked and answered just before, the oldest first. */
  before: readonly { asked: string; said: string }[];
  /** The day and the hour, as they are said. */
  now: string;
  /** The year, the trimesters, the lessons and how each class of the teacher is, a line each. */
  facts: readonly string[];
  /** The class it is about and, when Claude asked to see them, others. */
  classes: readonly AskedClassV1[];
  /** The assessment the teacher is at. */
  part: string | null;
  resources: readonly { id: string; name: string }[];
};
/** What was understood, before the page checks it against the class and the teacher says yes. */
export type AssistantReadingV1 = {
  page: 'hoje' | 'sala' | 'mapa' | 'notas' | 'semana' | 'escola' | null;
  lens: 'ajuda' | 'falta' | 'regua' | null;
  /** What opens on the page: a class, by its id, a student of it and the trimester. */
  open: { class: string | null; student: number | null; term: number | null } | null;
  /** The assessment the grades are of; null for the one the teacher is at. */
  part: string | null;
  /** Each grade and whom it may be of: more than one when the name is of several. */
  marks: { students: number[]; value: number | 'NF' | 'apagar' }[];
  /** Of the class that opens or, without one, of the first. */
  found: { number: number; text: string }[];
  /** What is wanted for a lesson of a class, or given back: null is any day, and any class of theirs. */
  booking: {
    wish: string;
    weekday: number | null;
    class: string | null;
    gives: boolean;
  } | null;
  /** The answer. A student is "{6A:4}": the page writes the name. */
  line: string;
  /** What was said of a grade and is not understood: then nothing of the request is taken. */
  unread: string | null;
  /** The classes whose students Claude has to see before it answers, by their ids. */
  look: string[];
};
/** How many more requests there are, and when they come back: the person's own at midnight, the
 * school's with the month. They are `ending` from nine in ten on: before it nobody is told. */
export type AsksLeftV1 = { many: number; until: 'day' | 'month'; ending: boolean };
export type AssistantAnswerV1 =
  | { state: 'read'; reading: AssistantReadingV1; left: AsksLeftV1 }
  | { state: 'over'; left: AsksLeftV1 }
  /** Claude did not answer, or not in a way that can be used. */
  | { state: 'away' }
  /** Without the key, or switched off in the Painel: the robot goes on with what it understands alone. */
  | { state: 'off' };
