import type { PartV1 } from './portal-v1';

/*
 * What the robot of the teachers' portal asks of Claude when it does not understand a request by itself
 * (BN-DEC-159). No name of a student goes: the server changes each one for the number in the call.
 */
/** The models of Claude the school may choose for it. */
export const ASSISTANT_MODELS_V1 = {
  opus: 'Opus 5.6',
  sonnet: 'Sonnet 5.6',
  haiku: 'Haiku 5.5',
} as const;
export type AssistantModelV1 = keyof typeof ASSISTANT_MODELS_V1;

/** A student as Claude sees them: the number, and how they are in the trimester of the page. */
export type AskedStudentV1 = {
  number: number;
  sum: number | null;
  /** The points to the least to pass. */
  missing: number;
  absences: number | null;
  /** By the part's id; a blank one is not here. */
  marks: Readonly<Record<string, number | 'NF'>>;
};
export type AssistantRequestV1 = {
  /** The class's subject. */
  id: string;
  /** As the teacher said it, with the names. */
  text: string;
  /** What the trimester of the page is worth, and the least to pass. */
  max: number;
  min: number;
  parts: readonly Pick<PartV1, 'id' | 'name' | 'max'>[];
  /** The assessment the teacher is at. */
  part: string | null;
  students: readonly AskedStudentV1[];
  resources: readonly { id: string; name: string }[];
  /** 0 is Sunday. */
  weekday: number;
};
/** What was understood, before the page checks it against the class and the teacher says yes. */
export type AssistantReadingV1 = {
  page: 'hoje' | 'sala' | 'mapa' | 'notas' | 'semana' | null;
  lens: 'ajuda' | 'falta' | 'regua' | null;
  /** The assessment the grades are of; null for the one the teacher is at. */
  part: string | null;
  /** Each grade and whom it may be of: more than one when the name is of several. */
  marks: { students: number[]; value: number | 'NF' }[];
  found: { number: number; text: string }[];
  booking: { wish: string; weekday: number | null } | null;
  /** The answer, in a sentence. */
  line: string;
  /** What was said and is not understood: then nothing of the request is taken. */
  unread: string | null;
};
export type AssistantAnswerV1 =
  | { state: 'read'; reading: AssistantReadingV1 }
  /** This person's requests of the day, or the school's money of the month, are over. */
  | { state: 'day-over' | 'month-over' }
  /** Claude did not answer, or not in a way that can be used. */
  | { state: 'away' }
  /** Without the key, or switched off in the Painel: the robot goes on with what it understands alone. */
  | { state: 'off' };
