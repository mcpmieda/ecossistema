import type { AloudOwnV1 } from './aloud-v1';
import type { CloudReadV1, FilesOrderV1 } from './cloud-v1';
import type { ChartV1 } from './charts-v1';
import type { LessonKindV1 } from './lesson-sheet-v1';
import type { MapV1 } from './maps-v1';
import type { MomentV1 } from './moment-v1';
import type { PaperEndV1 } from './paper-v1';
import type { ShowV1 } from './shown-v1';

/*
 * What the robot of the teachers' portal asks of Claude when it is not sure of a request by itself (BN-DEC-159, 161
 * and 213). Claude does it with tools, which are the actions below: it says which, the page does them, in the
 * teacher's own name, and tells it what came of each, until the request is done. The page does the counting, and asks
 * the teacher before a grade goes in. No name of a student goes: each one is the class and the number in the call
 * ("8A:4"), and the page puts the names back.
 */
/** The models of Claude the school may choose for it. */
export const ASSISTANT_MODELS_V1 = {
  opus: 'Opus 5.6',
  sonnet: 'Sonnet 5.6',
  haiku: 'Haiku 5.5',
} as const;
export type AssistantModelV1 = keyof typeof ASSISTANT_MODELS_V1;
/** Who writes down what is said to it: the browser's own maker, or Whisper on Cloudflare. */
export const ASSISTANT_EARS_V1 = { browser: 'Navegador', cloudflare: 'Cloudflare' } as const;
export type AssistantEarsV1 = keyof typeof ASSISTANT_EARS_V1;
/** The most the school writes to teach it, in letters. */
export const LESSONS_MOST_V1 = 3000;

/** A trimester or the whole year; nothing when it was not said. */
export type WhenV1 = '' | '1' | '2' | '3' | 'year';
/** What students and classes are compared by: the points and what is missing to the least of them, whether
 * who has them is below it for what was graded so far (1), the share of what was graded, how much it
 * changed since the trimester before, the grade of one assessment, what was not done, what is still to be
 * typed and the absences of the month; and classes by how many students they have (`size`). Once the final
 * recovery begins there is also how the year ended in the subject: the points after it and, as 1 or 0,
 * whether they took it, passed the year, failed it, still wait for a grade in it or did not come to it.
 * `part` is an assessment as the teacher calls it, or nothing. */
export const MEASURES_V1 = [
  'sum',
  'missing',
  'below',
  'share',
  'change',
  'mark',
  'undone',
  'blank',
  'absences',
  'size',
  'final',
  'recovery',
  'passed',
  'failed',
  'pending',
  'missed',
] as const;
export type MeasureV1 = { of: (typeof MEASURES_V1)[number]; part: string };
export const SEAT_WAYS_V1 = [
  'swap',
  'beside',
  'ahead',
  'behind',
  'desk',
  'front',
  'back',
  'alphabetical',
  'free',
] as const;
export type SeatMoveV1 = {
  who: string;
  to: (typeof SEAT_WAYS_V1)[number];
  of: string;
  /** From 1, the one by the door; and from the front, the first is 1. */
  line: number;
  desk: number;
};
/** Of the school's rooms, the ones above and the ones below, which there they call "porão". */
export type FloorV1 = 'cima' | 'baixo';
/** What the teacher wants, before the page checks it against the classes. A class is as the page called it,
 * and a student "8A:4" or, when the name is of more than one, "8A:1|8A:2". Whatever was not said is empty
 * or zero. */
export type AssistantActionV1 =
  | (MeasureV1 & {
      do: 'students';
      /** None: the one in sight or, with none in sight, all. "todas" are all, whatever is in sight. */
      classes: string[];
      when: WhenV1;
      first: 'most' | 'least';
      /** As many as were asked for. */
      top: number;
      where: (MeasureV1 & { is: '>' | '>=' | '<' | '<=' | '='; value: number })[];
      open: boolean;
    })
  /** `of` is what alone was asked of them: the absences. */
  | {
      do: 'student';
      who: string[];
      when: WhenV1;
      part: string;
      of: '' | 'absences';
      open: boolean;
    }
  | (MeasureV1 & {
      do: 'classes';
      classes: string[];
      when: WhenV1;
      first: 'most' | 'least';
      why: boolean;
      open: boolean;
    })
  /** From 1, a Monday, to 7; without a day it is the week, with the next lesson. With `rooms`, where they are, and with
   * a `floor` only the ones there. */
  | { do: 'lessons'; day: number; class: string; rooms: boolean; floor?: FloorV1 | '' }
  /** The school's room each class is in; with a `floor`, which of them are there. */
  | { do: 'rooms'; classes: string[]; floor?: FloorV1 | '' }
  /** `rest` is the grade of whoever was not named and has none or, with `all`, of the whole class but for
   * the `except`. "tirar" is of a grade that waits for the yes, or was just saved, and is not of them any more. With a `doubt` none is taken: half of the request could be the grade of somebody else. */
  | {
      do: 'grade';
      class: string;
      part: string;
      when: WhenV1;
      marks: { who: string; value: number | 'NF' | 'apagar' | 'tirar' }[];
      rest: number | 'NF' | null;
      all: boolean;
      except: string[];
      doubt: string;
      /** The same grade (`rest`) in several classes at once: which of them, or "todas" for all of the teacher's. */
      classes?: string[];
      /** Only by its whole name: the teacher said which of two it is. */
      exact?: boolean;
    }
  /** A new activity, or what changes in the one that waits on the page for the teacher's yes. The days are
   * 'AAAA-MM-DD', and one alone is the whole period. The name "apagar" takes the one there is out, and the `ideas`
   * are names for the teacher to choose from. */
  | {
      do: 'activity';
      classes: string[];
      when: WhenV1;
      name: string;
      ideas: string[];
      max: number;
      from: string;
      to: string;
    }
  /** Who sits where in a class. Each of the `moves`, one after the other, puts `who` in the place of `of`, beside them,
   * ahead of them or behind them, at a `desk` of a `line` (0 is any), in the first or the last row, at the nearest one
   * with nobody, or everybody in alphabetical order. With `asks` nobody goes anywhere: it says where `who` sits or,
   * without them, who sits there; and, with `free`, which ones have nobody. */
  | { do: 'seat'; class: string; moves: SeatMoveV1[]; asks: boolean }
  /** The `date`, when it was said, is 'AAAA-MM-DD', and says which of the weeks it is. */
  | { do: 'book'; wish: string; day: number; date?: string; class: string; gives: boolean }
  | {
      do: 'open';
      page:
        | ''
        | 'hoje'
        | 'sala'
        | 'mapa'
        | 'notas'
        | 'semana'
        | 'calendario'
        | 'nuvem'
        | 'escola'
        | 'folha';
      class: string;
      /** The final recovery is the fourth, and the whole year the fifth. */
      term: number;
      lens: '' | 'ajuda' | 'falta' | 'regua';
      /** A day of the agenda, as 2027-03-12. */
      day: string;
    }
  /** The page itself, as with a finger on it. */
  | { do: 'move'; to: 'down' | 'up' | 'start' | 'end' | 'back' | 'close'; little: boolean }
  /** A button that only opens or shows something, by its name. */
  | { do: 'press'; button: 'historico' | 'sorteio' | 'umporum' | 'avisos' }
  /** What was asked is to be written for a lesson, of this kind; without one, it changes the sheet that is there. The
   * `wish` is all that is to be written, when it takes more than the last words to know it, the `title` the one it is to
   * have, and the `classes` whom it is for. With `empty` only the paper is wanted, for the teacher to write on. */
  | {
      do: 'lesson';
      of: '' | LessonKindV1;
      title?: string;
      wish?: string;
      classes?: string[];
      empty?: boolean;
    }
  /** What was dictated to go in the sheet, or changes in it: each piece by its place, from 1. And how it is to be on paper,
   * and whether the answers show. */
  | {
      do: 'sheet';
      title: string;
      put: readonly SheetPieceV1[];
      drop: readonly number[];
      columns?: number;
      space?: '' | 'tight' | 'usual' | 'wide';
      key?: '' | 'show' | 'hide';
      /** What all of it is worth, in points; under zero takes it off. */
      worth?: number;
      /** Back to how it was right after this point of its story, from 1. */
      back?: number;
    }
  /** What is done with the teacher's files, one step after the other: each thing by its place in the list that was told
   * last (BN-DEC-229). */
  | { do: 'files'; steps: FilesOrderV1[] }
  /** One of the ways that the robot is offering, by its place, from 1. */
  | { do: 'choose'; n: number }
  /** The yes to what waits for it on the page, and the no. */
  | { do: 'save' }
  | { do: 'drop' }
  /** Back on the last thing that was done, which can be done again. */
  | { do: 'undo' }
  /** One of the things that the page said there are to be touched, by its number; with `text`, a field to write in. */
  | { do: 'touch'; n: number; text: string }
  /** What is written on the page right now, for Claude to read. */
  | { do: 'look' }
  /** Something to tell whoever takes care of the portal: it is kept with the request, and read first (BN-DEC-213). */
  | { do: 'note'; text: string }
  /** To answer out loud from now on, or only on the page. */
  | { do: 'aloud'; on: boolean }
  /** The grades of some classes, or of some students, for Claude to read. */
  | { do: 'study'; classes: string[]; who: string[]; when: WhenV1 }
  /** A page of its own for the answer (BN-DEC-228). */
  | ({ do: 'show' } & ShowV1)
  | { do: 'ask'; line: string; choices: string[] }
  | { do: 'say'; line: string };
/** A piece that goes in the place `n` or, without it, a new one: after another or at the end. What is left empty stays as it
 * was. */
export type SheetPieceV1 = {
  n: number;
  after: number;
  is: 'section' | 'text' | 'item' | 'question' | 'figure';
  /** Of a figure, what is written under it. */
  text: string;
  options: readonly string[];
  lines: number;
  answer: string;
  /** Of a question, in points; under zero takes it off. */
  worth?: number;
  /** Where it goes at the piece it is `after`, how wide it is, in centimetres, what is seen in it and which picture it is:
   * a `file`, by its number in the list of the teacher's, the `same` as another figure of the sheet, by its place, one
   * that the teacher chooses among what the internet has for some words (`find`), or what Claude is to draw, or to change in
   * the drawing that is there (`draw`); or a chart, or a map. And whether where it came from shows. */
  figure?: {
    at?: '' | 'before' | 'inside' | 'after';
    wide?: number;
    alt?: string;
    file?: number;
    same?: number;
    find?: string;
    draw?: string;
    /** Of one that is there, only what changes: its rows by their names, and the names that go `out`. */
    chart?: Partial<ChartV1> & { out?: readonly string[] };
    map?: Partial<MapV1>;
    source?: '' | 'show' | 'hide';
  };
};
export type ActionV1<Do extends AssistantActionV1['do']> = Extract<AssistantActionV1, { do: Do }>;

export type AssistantRequestV1 = {
  /** As the teacher said it, with the names. */
  text: string;
  /** Out loud: how a name is written is the browser's guess. */
  isSpoken: boolean;
  /** What else may have been said, by the sound: the microphone's other guesses, and what of the school
   * sounds like a piece of it. */
  maybe: readonly string[];
  /** What was asked before, what was done for it, what was answered and the ways that were offered, the oldest first. */
  before: readonly {
    asked: string;
    did: AssistantActionV1 | null;
    said: string;
    ways?: readonly string[];
  }[];
  /** The same for every teacher in the day, a line each: the year, its trimesters and the days off. */
  school: readonly string[];
  /** The teacher's classes and bookings, what is in sight and the hour. */
  now: readonly string[];
  /** The class it is about, by its id: the one that was named or, without it, the one in sight; none on a
   * page of all of them. A name is first of a student of it. */
  about: string | null;
  /** What there is to be touched, each piece of the page in a line, with its number. */
  touch: readonly string[];
  /** All that is written there, the sheet of a lesson, piece by piece, and the files there are to choose from. */
  seen: readonly string[];
};
/** As much as it is told of what came of one thing, in letters: the grades of some classes, or a page. */
export const TOLD_MOST_V1 = 20_000;
/** What came of what Claude asked for, for it to go on. */
export type AssistantStepV1 = {
  /** As it came with the calls: the school signed it, and takes no other. */
  thread: string;
  /** In words, one for each call that was done or could not be, with what is written in the `files` that it read. With
   * none, its answer sent the teacher to touch the page himself, which is not taken. */
  came: readonly { id: string; told: string; isDone: boolean; files?: readonly CloudReadV1[] }[];
  /** What there is to be touched now, the sheet and the files; none when they are as they were. */
  touch: readonly string[];
  seen: readonly string[];
  /** Numbers of its answer that are in nothing it was told: it is not taken before they are looked at again. */
  unread?: readonly string[];
};
/** One of its tools, called. Once an action that `ends` is done, and the page saw that it is, so is the request. */
/** The `line` is what to say of it then, in the place of what the page would. */
export type AssistantCallV1 = {
  id: string;
  action: AssistantActionV1;
  ends: boolean;
  line: string;
};
/** How many more requests there are, and when they come back: the person's own at midnight, the
 * school's with the month. They are `ending` from nine in ten on: before it nobody is told. */
export type AsksLeftV1 = { many: number; until: 'day' | 'month'; ending: boolean };
export type AssistantAnswerV1 =
  /** What is to be done, one after the other, or its last `line`. What it `cost` is in millionths of a dollar, and `aloud`
   * what may be said of the line, or of the last of the calls. */
  | {
      state: 'read';
      calls: readonly AssistantCallV1[];
      line: string;
      aloud?: AloudOwnV1;
      thread: string;
      left: AsksLeftV1;
      cost: number;
    }
  | { state: 'over'; left: AsksLeftV1 }
  /** Claude did not answer, or not in a way that can be used. */
  | { state: 'away' }
  /** Without the key, or switched off in the Painel: the robot goes on with what it understands alone. */
  | { state: 'off' };

/** What a teacher said, to be written down (BN-DEC-170): the recording, in base64, and words that may be in
 * it, as the page understands them best. */
export const SPOKEN_PATH_V1 = '/api/gradebook/teachers-voice';
export type SpokenV1 = { audio: string; words: string };
export type WrittenV1 =
  /** Nothing when nobody spoke. What it `cost` is in millionths of a dollar. */
  | { state: 'written'; text: string; cost: number }
  /** No more today, or this month. */
  | { state: 'over' }
  | { state: 'away' };

/** A request as the school keeps it for a while, to train the robot with: what was asked, what came of it
 * and who understood it. */
export type AskedV1 = {
  /** Out loud, written, touched in a card or a file, which is called as the text says. */
  from: 'voice' | 'typed' | 'card' | 'paper';
  /** Who wrote down what was said. */
  ears: AssistantEarsV1 | null;
  text: string;
  /** What the robot answered, as the teacher read it. */
  said: string;
  /** The page by itself, for nothing, Claude, or neither of them. */
  by: 'page' | 'claude' | 'nobody';
  did: AssistantActionV1 | null;
  /** The class and the page in sight. */
  where: string;
  /** In millionths of a dollar. */
  cost: number;
  /** In milliseconds: until the microphone was open, while somebody spoke, until the words came and, for
   * every request, until the answer. */
  opened: number | null;
  spoken: number | null;
  written: number | null;
  answered: number;
  /** What there was around it. */
  moment: MomentV1 | null;
};
/** How each of them did with what was said out loud: how many requests and, in milliseconds, until the microphone was open
 * and until the words came. */
export type EarsTriedV1 = {
  ears: AssistantEarsV1;
  many: number;
  opened: number;
  written: number;
};
/** `at` is ISO, and `file` is how the name of what was sent ends, when it is kept. */
export type AskedLineV1 = Omit<AskedV1, 'did' | 'moment'> & {
  id: string;
  at: string;
  file: PaperEndV1 | null;
};
/** As many as come at once, from the newest, and for how many days each is kept. */
export const ASKED_PAGE_V1 = 50;
export const ASKED_DAYS_V1 = 90;
