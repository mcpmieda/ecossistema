import type { AskedV1 } from './assistant-v1';
import type { MomentV1 } from './moment-v1';

/*
 * What to make better in the robot of the teachers' portal (BN-DEC-210): the requests that did not go well, each with
 * the one reason that explains it the most, and the ones that are the same together.
 */
/** Why a request did not go well, the one that explains it the most first: what the cause is comes before what the
 * teacher did about it. */
export const REASONS_V1 = [
  /** Nothing went wrong: it is for who takes care of the portal to read. */
  'note',
  /** Claude said that it cannot be done: it may have nothing to do it with. */
  'denied',
  'corrected',
  'undone',
  'repeated',
  'nobody',
  'slow',
] as const;
export type ReasonV1 = (typeof REASONS_V1)[number];

/** What was said in a request and around it. */
export type CaseWordsV1 = {
  text: string;
  /** The answer. */
  said: string;
  /** What the same person asked before it and after it. */
  before: string | null;
  next: string | null;
  others: string[];
  /** What was done for it, as it was kept. */
  did: string | null;
};
export type CaseV1 = Pick<AskedV1, 'from' | 'by' | 'where' | 'cost' | 'answered'> & {
  id: string;
  oid: string;
  /** ISO. */
  at: string;
  words: CaseWordsV1;
  /** The same with every student as the class and the number, and what may be another name as "(palavra)". */
  safe: CaseWordsV1;
  /** How long before it the one before was, and how long after its answer the next one began, in seconds. */
  sinceBefore: number | null;
  untilNext: number | null;
  moment: MomentV1 | null;
};
export type CaseGroupV1 = {
  reason: ReasonV1;
  /** How many times, by how many people and for how much, in millionths of a dollar. */
  many: number;
  people: number;
  cost: number;
  /** Since when the school takes it as solved, and whether it came back after that. ISO. */
  solvedAt: string | null;
  isBack: boolean;
  /** Every one of them, to be taken as solved. */
  ids: string[];
  /** The last ones. */
  cases: CaseV1[];
};
/** As many of each group as are read one by one, and as many requests as are looked into. */
export const CASES_SHOWN_V1 = 8;
export const CASES_MOST_V1 = 1000;
/** In the place of what may be a name that nobody in the school has. */
export const HIDDEN_WORD_V1 = '(palavra)';
