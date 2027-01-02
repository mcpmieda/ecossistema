import type { AssistantActionV1 } from './assistant-v1';

/*
 * What there was around a request to the robot of the teachers' portal, kept with it for as long as it is (BN-DEC-210):
 * the page in sight, why the page did not understand it by itself, how it was said, from what device and what the
 * teacher did next. What the robot answered, what Claude chose and what it cost are beside it already, and what was
 * asked before and after it are the lines around it. None of it goes to Claude.
 */
/** What the page would do with a request by itself. */
export const ACTS_V1 = [
  'students',
  'student',
  'classes',
  'lessons',
  'rooms',
  'grade',
  'activity',
  'seat',
  'book',
  'open',
  'aloud',
  'study',
  'ask',
  'say',
  'move',
  'press',
  'lesson',
  'save',
  'drop',
  'undo',
  'touch',
  'sheet',
  'choose',
  'files',
  'show',
  'look',
  'note',
] as const satisfies readonly AssistantActionV1['do'][];
export type ActV1 = (typeof ACTS_V1)[number];
/** What waited for the teacher's yes. */
export const WAITS_V1 = ['grades', 'activity', 'seats', 'question'] as const;
/** What is open over the page. */
export const WINDOWS_V1 = ['file', 'history', 'activity', 'lesson', 'other'] as const;
export const AFTERS_V1 = ['undid', 'closed', 'went'] as const;

export type MomentV1 = {
  v: 1;
  at: {
    page: string;
    class: string | null;
    subject: string | null;
    /** From 1 to 3, or the whole year. */
    term: number | 'year';
    /** Who is open, as "7A:12". */
    student: string | null;
    window: (typeof WINDOWS_V1)[number] | null;
    /** Of a file, how its name ends. */
    file: string | null;
    /** Of the folder that is open in the Nuvem, how far down it is, from 0, and how much there is in it. Its name, and those
     * of what is in it, are nowhere here. */
    folder?: { deep: number; many: number } | null;
    waits: (typeof WAITS_V1)[number] | null;
  };
  /** Only of what the page did not understand. */
  read: {
    /** What it would do without the words that are too many, and those words. */
    as: ActV1 | null;
    extra: string | null;
    /** The words it does not know. */
    unknown: string[];
    /** It is of more than one class. */
    several: boolean;
  } | null;
  /** Of what was said out loud: what else the microphone wrote and, live, the silence until it was taken, in ms, and what
   * was heard before it and taken for the robot's own voice. */
  voice: { others: string[]; quiet: number | null; dropped?: string[] } | null;
  device: {
    kind: 'phone' | 'computer';
    system: string;
    browser: string;
    /** Of the site, as the name of its file says. */
    version: string;
  };
  after?: AfterV1;
};
/** What the teacher did right after the answer, by hand: undid it, closed it or went somewhere else. */
export type AfterV1 = {
  did: (typeof AFTERS_V1)[number];
  /** Where they went, and whether it was to see a student there. */
  to: { page: string; class: string | null; student: boolean } | null;
  /** In seconds. */
  in: number;
};
/** For how long it is looked at, in seconds. */
export const AFTER_SECONDS_V1 = 30;
/** The most there is of each text. */
export const MOMENT_MOST_V1 = { word: 30, words: 10, extra: 160, other: 200, others: 3 } as const;
