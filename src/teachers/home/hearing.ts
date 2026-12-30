import type { AssistantActionV1 } from '../../../shared/teachers/assistant-v1';
import { maskerV1 } from '../../../shared/teachers/names-v1';
import { SCHOOL, type ClassTerm, type Part, type SchoolClass, type Student } from '../school';
import { readAction } from './actions';
import type { Known } from './answers';
import { capital, nameOf } from './measures';
import { questionIn } from './questions';
import {
  HALF_SAID,
  lessonOf,
  mixesOf,
  swapsIn,
  thingsOf,
  type Lesson,
  type Swap,
} from './soundalikes';
import { wordsIn } from './sounds';
import { fluent } from './speech';
import { classIn, isOnTheWay, partIn, understand, type Reading } from './understand';

/*
 * What the robot makes of a request alone: at once, and for nothing. The microphone often writes other
 * words that sound the same. Then a piece of what it wrote is the thing of the school that sounds like it,
 * as long as the whole request makes sense that way.
 */
/** What a request is about: the class and the assessment, with whoever is in it. */
export type Aim = {
  target: SchoolClass;
  term: ClassTerm;
  part: Part | undefined;
  students: readonly Student[];
};
export const aimAt = (target: SchoolClass, { grades, termOf, partOf }: Known): Aim => ({
  target,
  term: termOf(target.id),
  part: partOf(target),
  students: grades[target.id]!,
});
/** A request as it was said, and what of it is known before it is read. */
export type Said = {
  text: string;
  isSpoken: boolean;
  /** The same without the class, and that class. */
  request: string;
  named: SchoolClass | null;
  /** The same, unless the teacher has other subjects there and it is not known which one it is of. */
  exact: SchoolClass | null;
  /** With each name as "{6A:4}": first of the class it is about, then of any of the teacher's. */
  masked: string;
  /** Those it names, or may name, are of more than one class, or it is not known of what subject. */
  isApart: boolean;
};
export type Heard = {
  /** Without what is said while thinking, and the same with blanks in the place of the class. */
  clean: string;
  rest: string;
  /** The class it names is not one of theirs. */
  isLost: boolean;
  /** Somebody it names is of another class, and not of the one in sight. */
  isElsewhere: boolean;
  label: string;
  target: SchoolClass;
  about: SchoolClass | null;
  said: Said;
};
/** A name, with everybody it may be of. */
const NAMED = /\{\w+:\d+\}(?:\|\{\w+:\d+\})*/gu;
/** Everybody in the teacher's classes, each class once: the same until a grade changes. */
type Somebody = { code: string; number: number; name: string };
const EVERYBODY = new WeakMap<Known['grades'], readonly Somebody[]>();
function everybodyIn(grades: Known['grades']): readonly Somebody[] {
  const all =
    EVERYBODY.get(grades) ??
    [...new Map(SCHOOL.classes.map(({ label, id }) => [label, id]))].flatMap(([code, id]) =>
      grades[id]!.map(({ number, name }) => ({ code, number, name })),
    );
  EVERYBODY.set(grades, all);
  return all;
}
/** Reads each request with its names as "{6A:4}", and the class it is of: the one it names, the one of
 * whoever it names or the one the pages are on. None is chosen between two. */
function listener({ grades, group, inSight }: Known, isSpoken: boolean) {
  const everyone = everybodyIn(grades);
  const maskers = new Map<string | undefined, (said: string) => string>();
  const maskerOf = (label: string | undefined) => {
    const own =
      maskers.get(label) ??
      maskerV1([everyone.filter(({ code }) => code === label), everyone], {
        refOf: ({ code, number }) => `{${code}:${number}}`,
        heard: isSpoken,
      });
    maskers.set(label, own);
    return own;
  };
  const listen = (text: string): Heard => {
    const clean = fluent(text);
    const found = classIn(clean, group);
    // The subject alone is of the class in sight. On a page of every class it says none.
    const isNamed = found.isSaid || (inSight && found.rest !== clean);
    const isOfAll = new Set(SCHOOL.classes.map(({ subject }) => subject)).size === 1;
    const named = isNamed ? (found.group ?? null) : null;
    const request = isNamed || isOfAll ? found.rest : clean;
    const about = named ?? (inSight ? group : null);
    const masked = maskerOf(about?.label)(request);
    const codes = new Set([...masked.matchAll(/\{(\w+):/gu)].map(([, code]) => code!));
    const theirs = codes.size === 1 ? classIn([...codes][0]!, group).group! : null;
    const target = named ?? theirs ?? group;
    // The class was said, or is of who was, on a page of all of them: with two subjects there, it is not
    // known of which one.
    const isOne =
      inSight ||
      found.isOfSubject ||
      (!named && !theirs) ||
      SCHOOL.classes.filter(({ label }) => label === target.label).length === 1;
    return {
      clean,
      rest: found.isSaid ? found.rest : clean,
      isLost: isNamed && !named,
      isElsewhere:
        !named &&
        inSight &&
        (masked.match(NAMED) ?? []).some((who) => !who.includes(`{${group.label}:`)),
      label: found.label,
      target,
      about: about ?? theirs,
      said: {
        text,
        isSpoken,
        request,
        named,
        exact: isOne ? named : null,
        masked,
        isApart: codes.size > 1 || !isOne,
      },
    };
  };
  /** Whether some words are of a student already: of the class it is about, where it is of one. */
  const isSomebody = (words: string, label: string | undefined) => {
    const who = maskerOf(label)(words);
    return who !== words && (!label || who.includes(`{${label}:`));
  };
  return { listen, isSomebody };
}

/** What was understood of a request, or why it cannot be done, and the action it came from. Without
 * `isRead` it is not all of it, and somebody else has to read it. */
type Alone = { isRead: boolean; reading: Reading | string | null; did: AssistantActionV1 | null };
function aloneIn(
  { isSpoken, request, named, exact, masked, isApart }: Said,
  { students, term, part }: Aim,
  known: Known,
  last: AssistantActionV1 | null,
): Alone {
  const question = questionIn(masked, {
    named: exact ? nameOf(exact) : (named?.label ?? ''),
    shown: term,
    last,
  });
  if (question) return { isRead: true, reading: readAction(question, known, exact), did: question };
  if (isApart) return { isRead: isOnTheWay(request), reading: null, did: null };
  const own = understand(request, students, term, part, isSpoken);
  // Only the class to open was said, or all of it was understood.
  return {
    isRead: own.reading ? own.reading.unread === null : isOnTheWay(request),
    reading: own.reading && { ...own.reading, part: own.part },
    did: null,
  };
}

/** Nothing but a page to open. */
const isPage = ({ page, open, lens, marks, doubts, booking }: Reading) =>
  (page ?? open ?? lens) !== null && !booking && marks.length + doubts.length === 0;

/** One way a request may have been heard, read. */
type Read = { heard: Heard; aim: Aim; alone: Alone };
const isUnderstood = ({ heard, alone: { isRead, reading } }: Read) =>
  !heard.isLost &&
  isRead &&
  typeof reading !== 'string' &&
  (reading !== null || heard.said.named !== null);
/** What it may be with some pieces of it changed for what they sound like, and how far that is. */
type Meant = Read & { mix: readonly Swap[]; far: number };
/** What a grade may be far from what was said, and still be of who sounds like it. */
const OF_GRADE = 1.7;
/** A grade is the number that was said, and of somebody who sounds much like it. */
const isLoose = ({ alone: { reading }, mix }: Meant) =>
  typeof reading === 'object' &&
  (reading?.marks.length ?? 0) > 0 &&
  mix.some(({ hasNumber, far }) => hasNumber || far > OF_GRADE);
/** Only a class or a page opens. */
const isOpening = ({ alone: { did, reading }, mix }: Meant) =>
  !did &&
  (reading === null || (typeof reading === 'object' && isPage(reading))) &&
  mix.every(({ far }) => far !== HALF_SAID);

/** One is it for sure when no other is this near. */
const MARGIN = 0.2;
const CHOICES = 4;
/** What makes sense of a request, the nearest to what was heard first: as few as tell which one it is. */
function meantOf(
  { heard: { clean, isElsewhere } }: Read,
  swaps: readonly Swap[],
  read: (text: string) => Read,
  isSure: (one: Meant) => boolean,
): Meant[] {
  const words = wordsIn(clean);
  const changed = (mix: readonly Swap[]) =>
    mix.reduceRight(
      (said, { from, to, name }) =>
        said.slice(0, words[from]!.index) + name + said.slice(words[to]!.end),
      clean,
    );
  const meant = new Map<string, Meant>();
  for (const mix of mixesOf(swaps)) {
    const far = mix.reduce((sum, one) => sum + one.far, 0);
    const [best] = meant.values();
    if (meant.size === CHOICES || (best && isSure(best) && far > best.far + MARGIN)) break;
    const now = { ...read(changed(mix)), mix, far };
    const { did, reading } = now.alone;
    const what = JSON.stringify([now.heard.target.id, did ?? reading]);
    const isOut = isLoose(now) || meant.has(what) || (isElsewhere && now.heard.isElsewhere);
    if (isUnderstood(now) && !isOut) meant.set(what, now);
  }
  return [...meant.values()];
}

/** What a request may have been: what is different in it, how it would be asked and, once it is touched,
 * whom it teaches. */
type Choice = { label: string; says: string; teaches?: Lesson };
/** Each way of it, by what is different where that tells one from the other. */
function choicesOf(meant: readonly Meant[], { about, clean, isElsewhere }: Heard): Choice[] {
  const choices = meant.map(({ mix, heard }): Choice => {
    const says = capital(heard.clean);
    const [thing, ...more] = mix.filter(({ kind }) => kind !== 'saying');
    if (!thing || more.length) return { label: says, says };
    const label = thing.name.replace(/ tirou$/u, '');
    const teaches: Lesson = [lessonOf(about, thing.piece), label];
    return { label, says, ...(thing.kind === 'student' && { teaches }) };
  });
  if (new Set(choices.map(({ label }) => label)).size < choices.length)
    return choices.map((one) => ({ ...one, label: one.says }));
  const who = isElsewhere && meant[0]!.mix.find(({ kind }) => kind === 'student');
  return who
    ? [...choices, { label: `${capital(who.piece)} de outra turma`, says: capital(clean) }]
    : choices;
}

export type Hearing = Read & {
  /** What it is, for sure, or as a guess, that is done and may be put right, or none of it before the
   * teacher says which. */
  is: 'sure' | 'guess' | 'doubt';
  /** What else it may have been. */
  choices: readonly Choice[];
  /** What it sounds like, for whoever reads it next. */
  near: readonly string[];
};
/** With somebody of that name in another class, who sounds like it here has to be nearly the same. */
const NEARLY = 0.5;
/** What a request is, from each way it may have been heard: the first that the robot understands alone or,
 * with none, what it understands with a piece of it changed for what sounds like it. A class only opens:
 * between two it is the nearest, and the other is a touch away. */
export function hear(
  texts: readonly string[],
  how: 'typed' | 'spoken' | 'else',
  known: Known,
  last: AssistantActionV1 | null,
): Hearing {
  const { listen, isSomebody } = listener(known, how !== 'typed');
  const read = (text: string): Read => {
    const heard = listen(text);
    const aim = aimAt(heard.target, known);
    return { heard, aim, alone: aloneIn(heard.said, aim, known, last) };
  };
  const all = texts.map(read);
  // Whoever is of the class in sight comes before somebody of the same name elsewhere.
  const clear =
    all.find((one) => isUnderstood(one) && !one.heard.isElsewhere) ?? all.find(isUnderstood);
  const first = clear ?? all[0]!;
  const { about, isLost, isElsewhere } = first.heard;
  const plain: Hearing = { ...first, is: 'sure', choices: [], near: [] };
  if (how === 'typed' || (clear && !isElsewhere)) return plain;

  const here = about ? aimAt(about, known) : first.aim;
  const isKnown = (words: string) =>
    partIn(words, here.term) !== undefined || isSomebody(words, about?.label);
  const swaps = swapsIn(first.heard, thingsOf(here, about, known), isKnown);
  const near = [...new Set(swaps.map(({ name }) => name))].slice(0, CHOICES);
  // The teacher said already that it is none of these.
  if (how === 'else') return { ...plain, near };
  const isSure = ({ mix }: Meant) =>
    !isLost && mix.every(({ far }) => far <= (isElsewhere ? NEARLY : 1));
  const meant = meantOf(first, swaps, read, isSure);
  const [best, next] = meant;
  if (!best) return { ...plain, near };
  const isApart = !next || next.far > best.far + MARGIN;
  if (isApart && isSure(best)) return { ...best, is: 'sure', choices: [], near };
  const choices = choicesOf(meant, first.heard);
  return isApart && !clear && !isLost && isOpening(best)
    ? { ...best, is: 'guess', choices: choices.slice(1), near }
    : { ...first, is: 'doubt', choices, near };
}
