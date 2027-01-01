import type { AssistantActionV1 } from '../../../shared/teachers/assistant-v1';
import { maskerV1, plainV1 } from '../../../shared/teachers/names-v1';
import { SCHOOL, type ClassTerm, type Part, type SchoolClass, type Student } from '../school';
import { readAction } from './actions';
import { notTheirs, type Known } from './answers';
import { calledOnPage } from './living/called';
import { askedOfOne, isOfMany } from './many/plan';
import { manyIn } from './many/said';
import { capital, nameOf } from './measures';
import { besideIn } from './side-by-side';
import { severalOf, spokenOf, THIS_CLASS_SAID } from './question-text';
import { questionIn } from './questions';
import {
  HALF_SAID,
  lessonOf,
  mixesOf,
  spreadIn,
  swapsIn,
  thingsOf,
  type Lesson,
  type Swap,
} from './soundalikes';
import { wordsIn } from './sounds';
import { fluent } from './speech';
import {
  askYear,
  classIn,
  isOfSeveral,
  isOfYears,
  isOnTheWay,
  listIn,
  NOTHING,
  partIn,
  strangerIn,
  understand,
  type Card,
  type How,
  type Reading,
} from './understand';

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
type Said = {
  text: string;
  isSpoken: boolean;
  /** The same without the class, and that class. */
  request: string;
  named: SchoolClass | null;
  /** The class was said, and not only the subject. */
  isSaid: boolean;
  /** The same, unless the teacher has other subjects there and it is not known which one it is of. */
  exact: SchoolClass | null;
  /** With each name as "{6A:4}": first of the class it is about, then of any of the teacher's. */
  masked: string;
  /** Of several classes, "o 7A, o 7B e o 8C", with nobody named: all of them, and what is asked. */
  list: { labels: string[]; rest: string } | null;
  /** It names more than one class, in a list or not, or more than one year: only a question may be of them. */
  isOfSeveral: boolean;
  isOfYears: boolean;
  /** It names more than one class, or those it names, or may name, are of more than one, or it is not known of what
   * subject. */
  isApart: boolean;
};
export type Heard = {
  /** Without what is said while thinking, and the same with blanks in the place of the class. */
  clean: string;
  rest: string;
  /** A class it names is not one of theirs: its `label` is that one. */
  isLost: boolean;
  /** Somebody it names is of another class, and not of the one in sight. */
  isElsewhere: boolean;
  label: string;
  target: SchoolClass;
  about: SchoolClass | null;
  said: Said;
};
/** A name, with everybody it may be of. */
export const NAMED = /\{\w+:\d+\}(?:\|\{\w+:\d+\})*/gu;
/** Somebody by the number in the call: "o número 7", and "quantas faltas o 7 tem". */
const BY_NUMBER = [
  'n(?:[uú]mero|[º°.])?',
  'alun[oa](?: n[uú]mero)?',
  String.raw`(?<=\bfaltas )[oa](?= \d+ te(?:m|ve)\b)`,
];
const NUMBERED = new RegExp(
  String.raw`(?<!\p{L})(?:${BY_NUMBER.join('|')}) (\d{1,2})(?!\d)`,
  'giu',
);
/** Everybody in the teacher's classes, each class once, and who is in each: the same until a grade changes. */
type Somebody = { code: string; number: number; name: string };
type Everybody = { all: readonly Somebody[]; inClass: ReadonlyMap<string, readonly Somebody[]> };
const EVERYBODY = new WeakMap<Known['grades'], Everybody>();
function everybodyIn(grades: Known['grades']): Everybody {
  const known = EVERYBODY.get(grades);
  if (known) return known;
  const inClass = new Map(
    SCHOOL.classes.map(({ label, id }) => [
      label,
      grades[id]!.map(({ number, name }) => ({ code: label, number, name })),
    ]),
  );
  const everybody = { all: [...inClass.values()].flat(), inClass };
  EVERYBODY.set(grades, everybody);
  return everybody;
}
/** Reads each request with its names as "{6A:4}", and the class it is of: the one it names, the one of
 * whoever it names or the one the pages are on. None is chosen between two. A name is first of `first`: of whom the robot
 * asks about or, without them, of who is drawn in the answer in sight. */
export function listener(
  { grades, group, inSight, shown = [] }: Known,
  isSpoken: boolean,
  first: readonly string[] = shown,
) {
  const everyone = everybodyIn(grades);
  const refOf = ({ code, number }: Somebody) => `{${code}:${number}}`;
  const asked = first.length ? [everyone.all.filter((one) => first.includes(refOf(one)))] : [];
  const maskers = new Map<string | undefined, (said: string) => string>();
  const maskerOf = (label: string | undefined) => {
    const own =
      maskers.get(label) ??
      maskerV1([...asked, everyone.inClass.get(label ?? '') ?? [], everyone.all], {
        refOf,
        heard: isSpoken,
      });
    maskers.set(label, own);
    return own;
  };
  const listen = (text: string): Heard => {
    const clean = fluent(text);
    const all = listIn(clean);
    // In "no sétimo a e no b" the first one is no class by itself.
    const found = classIn(all ? `${all.labels[0]} ${clean}` : clean, group);
    // The subject alone is of the class in sight. On a page of every class it says none, but to open it.
    const isNamed = found.isSaid || (found.rest !== clean && (inSight || isOnTheWay(found.rest)));
    const isOfAll = new Set(SCHOOL.classes.map(({ subject }) => subject)).size === 1;
    const named = isNamed ? (found.group ?? null) : null;
    const stranger = isNamed && !named ? found.label : strangerIn(all, found, group);
    const request = isNamed || isOfAll ? found.rest : clean;
    const about = named ?? (inSight ? group : null);
    const isThere = (number: string) =>
      about !== null && grades[about.id]!.some((student) => student.number === Number(number));
    const masked = maskerOf(about?.label)(request).replace(NUMBERED, (who, number: string) =>
      isThere(number) ? `{${about!.label}:${number}}` : who,
    );
    const codes = new Set([...masked.matchAll(/\{(\w+):/gu)].map(([, code]) => code!));
    const theirs = codes.size === 1 ? classIn([...codes][0]!, group).group! : null;
    const target = named ?? theirs ?? group;
    // The class was said, or is of who was, on a page of all of them: with two subjects there, it is not
    // known of which one.
    const hasYears = isOfYears(clean);
    const isMany = all !== null || hasYears || isOfSeveral(clean);
    const isOne =
      inSight ||
      found.isOfSubject ||
      (!named && !theirs) ||
      SCHOOL.classes.filter(({ label }) => label === target.label).length === 1;
    return {
      clean,
      rest: found.isSaid && !all ? found.rest : clean,
      isLost: stranger !== undefined,
      isElsewhere:
        !named &&
        inSight &&
        (masked.match(NAMED) ?? []).some((who) => !who.includes(`{${group.label}:`)),
      label: stranger ?? found.label,
      target,
      about: about ?? theirs,
      said: {
        text,
        isSpoken,
        request,
        named,
        isSaid: found.isSaid,
        exact: isOne ? named : null,
        masked,
        list: masked.includes('{') ? null : all,
        isOfSeveral: isMany,
        isOfYears: hasYears,
        isApart: codes.size > 1 || !isOne || isMany,
      },
    };
  };
  /** Some words without the students in them: of the class it is about, where it is of one. */
  const withoutNames = (words: string, label: string | undefined) => {
    const who = maskerOf(label)(words);
    return !label || who.includes(`{${label}:`) ? who.replace(NAMED, ' ') : words;
  };
  return { listen, withoutNames };
}

/** What was understood of a request, or why it cannot be done, and the action it came from. Without
 * `isRead` it is not all of it, and somebody else has to read it. */
type Alone = { isRead: boolean; reading: Reading | string | null; did: AssistantActionV1 | null };
/** Nothing but a page to open. */
export const isPage = ({ page, open, lens, marks, doubts, booking }: Reading) =>
  (page ?? open ?? lens) !== null && !booking && marks.length + doubts.length === 0;
const SMALL = new Set('e a o as os da de do na no aqui'.split(' '));
/** "E hoje?", "e da semana?", "da escola?": with one word of its own, it goes on from the answer before. */
function isNext(request: string): boolean {
  const words = plainV1(request).match(/[a-z\d]+/gu) ?? [];
  return (
    /^(?:e|[dn][ao])$/u.test(words[0] ?? '') && words.slice(0, -1).every((one) => SMALL.has(one))
  );
}
const AND_IT = /^\s*e\s/iu;
/** "Entendeu, Davi?", "peraí, Davi": with nothing else said of them, it is said to them. */
const TO_THEM = /\b(?:hein|ne|entendeu|(?:es)?perai?)\b/u;
const isGrades = ({ marks, doubts }: Reading) => marks.length + doubts.length > 0;
/** Where the class was. */
const GAP = /\s{4,}/u;
const ALL_OF_THEM = /\b(?:todos|todo mundo|resto|outros|demais)\b/iu;
const THEN = /(?:^|\s)(?:agora|depois|tamb[eé]m)(?!\p{L})/iu;
/** What was done for the request before, whether its answer is still on the page, and if it had nobody. */
type Talk = { last: AssistantActionV1 | null; isGoingOn?: boolean; isNobody?: boolean };
const UNREAD: Alone = { isRead: false, reading: null, did: null };
/** With nothing else said of them. */
function isToThem(masked: string, text: string): boolean {
  const others = masked.replace(NAMED, ' ').replace(/(?<!\p{L})el[ea](?!\p{L})/giu, ' ');
  return others !== masked && !/\p{L}{2}/u.test(others) && TO_THEM.test(plainV1(text));
}
/** Whether nobody here knows whose it is: on a page of every class, "o 5 tirou 8" and "reserva o projetor"; after a
 * list, "zero pra todos"; and, with one class for two of them, "o 3 tirou 8 e no 7A o 5 tirou 9", "todos 10, no 7A
 * também". */
function isOfWhom(
  reading: Reading,
  { request, isSaid, named, masked }: Said,
  { inSight, group }: Known,
  { last, isGoingOn }: Talk,
  readOf: (words: string) => Reading | null,
): boolean {
  if (reading.booking) return !reading.booking.gives && !inSight && !named;
  if (!isGrades(reading)) return false;
  if (!inSight && !named && !masked.includes('{')) return true;
  // And so it is after another class than the one in sight: "falta nota no 8A?", "então zero pra todos".
  const isOfOther = !named && (spokenOf(last) ?? []).some((one) => !one.startsWith(group.label));
  const isOfList = last?.do === 'students' || severalOf(last) !== null || isOfOther;
  if (isGoingOn && isOfList && ALL_OF_THEM.test(request)) return true;
  const isGiven = (words: string) => isGrades(readOf(words) ?? NOTHING);
  const [before = '', ...after] = isSaid ? request.split(GAP) : [];
  return isGiven(before) && (after.some(isGiven) || THEN.test(request));
}
/** Only the class to open was said. A grade, a booking and a page are of one class: of several, nobody here knows
 * which. And "e pro 7B", after an answer, is the same of it. */
const isToOpen = ({ named, request, isOfSeveral }: Said, { isGoingOn }: Talk): boolean =>
  named !== null && !isOfSeveral && isOnTheWay(request) && !(isGoingOn && AND_IT.test(request));
/** "O Gabriel tirou 8", with a Gabriel in two classes, or in one where the teacher has two subjects: the grade is read
 * as of the first of them, and the teacher says which it is. Null when it is anything else. */
function gradeApart(
  { masked, isSpoken, named, isOfSeveral: isMany }: Said,
  known: Known,
): Alone | null {
  const [who, ...others] = masked.match(NAMED) ?? [];
  const [, label, number] = /\{(\w+):(\d+)\}/u.exec(who ?? '') ?? [];
  const first = SCHOOL.classes.find((group) => group.label === label);
  if (!who || others.length || !first || named || isMany) return null;
  const { students, term, part } = aimAt(first, known);
  const words = masked.replace(who, `número ${number}`);
  const { reading } = understand(words, students, term, part, isSpoken);
  const [mark, ...more] = reading?.marks ?? [];
  if (!mark || more.length || reading!.doubts.length || reading!.unread !== null) return null;
  const did: AssistantActionV1 = {
    do: 'grade',
    class: '',
    part: partIn(words, term)?.part.name ?? '',
    when: '',
    marks: [{ who, value: mark.value ?? 'apagar' }],
    rest: null,
    all: false,
    except: [],
    doubt: '',
  };
  return { isRead: true, reading: readAction(did, known), did };
}
/** "Na prova ela tirou 2", "coloca 2 na nota da prova", right after one of them was told: it is theirs, and the page
 * says whose it is before it is saved. */
const HIM = /(?<!\p{L})(d)?el[ea](?!\p{L})/iu;
const TO_PUT =
  /^\s*(?:(?:robô|robo|agora|então|entao|e|pode) )*(?:coloc|bot|p[õo]e|ponh|lan[çc]|anot|marc|d[áa] )/iu;
function gradeOfHim(said: Said, known: Known, { last, isGoingOn }: Talk): Alone | null {
  const [who, ...others] = last?.do === 'student' ? last.who : [];
  const { masked, named } = said;
  if (!isGoingOn || !who || who.includes('|') || others.length || named || masked.includes('{'))
    return null;
  const isOfAll = ALL_OF_THEM.test(masked);
  const added = TO_PUT.test(masked) && !isOfAll ? `${masked} para ${who}` : masked;
  const words = HIM.test(masked) ? masked.replace(HIM, (_, of) => (of ? `do ${who}` : who)) : added;
  return gradeApart({ ...said, masked: words }, known);
}
/** "O 30", of who is drawn in the answer in sight: in the trimester it is of. */
function numberedIn({ text }: Said, known: Known, { last }: Talk): Alone | null {
  const who = known.shown?.length ? calledOnPage(text, known.shown, known.group) : null;
  if (!who) return null;
  const did: AssistantActionV1 = {
    do: 'student',
    who: [who.join('|')],
    when: last && 'when' in last ? last.when : '',
    part: '',
    of: '',
    open: true,
  };
  return { isRead: true, reading: readAction(did, known), did };
}
/** "Me mostra o número 3", on a page of every class: the page asks of which one, when that is all it has to know. */
function numberOfWhom(
  { masked, named, isOfSeveral }: Said,
  { inSight, grades }: Known,
  ask: (words: string) => AssistantActionV1 | null,
): AssistantActionV1 | null {
  const [, number] = new RegExp(NUMBERED, 'iu').exec(masked) ?? [];
  if (!number || inSight || named || isOfSeveral || masked.includes('{')) return null;
  const having = SCHOOL.classes.filter(({ id }) =>
    grades[id]!.some((student) => student.number === Number(number)),
  );
  const labels = [...new Set(having.map(({ label }) => label))];
  if (!labels.length || !ask(masked.replace(NUMBERED, `{${labels[0]}:${number}}`))) return null;
  const choices = labels.map((label) => capital(masked.replace(NUMBERED, `$& do ${label}`).trim()));
  return { do: 'ask', line: `O número ${number} de qual turma?`, choices };
}
/** "Deixa eu ver ele nas notas", "mostra o Davi na tabela": lit there, and not in a page of their own. */
const IN_SHEET = /(?<!\p{L})(?:na (?:tabela|planilha|lista)(?: de notas)?|nas notas)(?!\p{L})/iu;
const SEES = /(?<!\p{L})(?:ver|mostr\p{L}+|abr\p{L}+|cad[êe])(?!\p{L})/iu;
function inSheet(
  { masked, text }: Said,
  known: Known,
  ask: (words: string) => AssistantActionV1 | null,
): Alone | null {
  const words = masked.replace(IN_SHEET, ' ');
  // "Deixa eu ver", out loud, is of who thinks, and is not in the request any more.
  const did = words !== masked && SEES.test(text) ? ask(words) : null;
  if (did?.do !== 'student' || did.who.length !== 1) return null;
  const isOf = ({ label }: SchoolClass) => did.who[0]!.startsWith(`{${label}:`);
  const group = isOf(known.group) ? known.group : SCHOOL.classes.find(isOf)!;
  const there = { ...known, group, inSight: true, inSheet: true };
  const reading = readAction({ ...did, open: false }, there, group);
  if (typeof reading === 'string' || !reading.found.length) return null;
  return { isRead: true, reading: { ...reading, page: 'notas' }, did };
}
/** What is asked, and the answer of the page. */
function askedFor(
  said: Said,
  known: Known,
  ask: (words: string) => AssistantActionV1 | null,
): Alone | null {
  const did = ask(said.list?.rest ?? said.masked) ?? numberOfWhom(said, known, ask);
  return did && { isRead: true, reading: readAction(did, known, said.exact), did };
}
/** "Compara o 4 com o 7 do 8A": each by the name or by the number. */
function besides({ masked, named }: Said, { term }: Aim, known: Known): Alone | null {
  const label = named?.label ?? (known.inSight ? known.group.label : undefined);
  const isThere = (of: string, number: number) => {
    const group = SCHOOL.classes.find((one) => one.label === of);
    return group !== undefined && known.grades[group.id]!.some((one) => one.number === number);
  };
  const did = besideIn(masked, label, isThere, term);
  return did && { isRead: true, reading: readAction(did, known), did };
}
/** "Sétimo": which class of it, or that there is none. With a class in sight "o 7" may be somebody in it. */
function yearAlone({ request }: Said, { inSight }: Known): Alone | null {
  const year = inSight ? null : askYear(request);
  if (!year) return null;
  const told = typeof year === 'string' ? { line: notTheirs(year) } : year;
  return { isRead: true, reading: { ...NOTHING, ...told }, did: null };
}
/** One grade for everybody, or for who has none: of several classes at once, or where it may be of two assessments. In the
 * class in sight, what is understood in its own words goes on as it was. */
function gradeOfAll(said: Said, { students, term, part }: Aim, known: Known): Alone | null {
  const did = manyIn(said, known);
  if (!did) return null;
  const isAsked = isOfMany(did, known) || askedOfOne(did, known) !== null;
  const words = said.request.replace(THIS_CLASS_SAID, ' ');
  const { reading } = understand(words, students, term, part, said.isSpoken);
  if (!isAsked && reading?.unread === null && isGrades(reading)) return null;
  return { isRead: true, reading: readAction(did, known, said.exact), did };
}
function aloneIn(said: Said, aim: Aim, known: Known, talk: Talk): Alone {
  const { students, term, part } = aim;
  const { isSpoken, request, named, isSaid, exact, masked, list, isApart } = said;
  if (isToThem(masked, said.text)) return UNREAD;
  const label = exact ? nameOf(exact) : (named?.label ?? '');
  const ask = (words: string) =>
    questionIn(words, {
      named: label,
      all: list?.labels.map((one) => label.replace(/^\S+/u, one)),
      isOfSeveral: said.isOfSeveral && !said.isOfYears,
      isOfSubject: named !== null && !isSaid,
      inSight: known.inSight,
      shown: term,
      ...talk,
    });
  const asked =
    besides(said, aim, known) ??
    yearAlone(said, known) ??
    gradeOfAll(said, aim, known) ??
    inSheet(said, known, ask) ??
    askedFor(said, known, ask) ??
    gradeOfHim(said, known, talk);
  if (asked) return asked;
  const isOpened = isToOpen(said, talk);
  if (isApart) return gradeApart(said, known) ?? { ...UNREAD, isRead: isOpened };
  // "No simulado dessa turma todo mundo tirou 3".
  const own = (words: string) => (known.inSight ? words.replace(THIS_CLASS_SAID, ' ') : words);
  const readOf = (words: string) => understand(own(words), students, term, part, isSpoken);
  const its = readOf(request);
  // "Abre o 7A hoje" is of the class.
  const reading = isOpened && its.reading?.page === 'hoje' ? null : its.reading;
  // "E hoje?", after an answer, goes on from it, and is no page to open.
  if (talk.isGoingOn && reading && isPage(reading) && isNext(request)) return UNREAD;
  if (reading && isOfWhom(reading, said, known, talk, (words) => readOf(words).reading))
    return UNREAD;
  return {
    isRead: reading ? reading.unread === null : isOpened,
    reading: reading && { ...reading, part: its.part },
    did: null,
  };
}

/** One way a request may have been heard, read. */
type Read = { heard: Heard; aim: Aim; alone: Alone };
const isUnderstood = ({ heard, alone: { isRead, reading } }: Read) =>
  !heard.isLost &&
  isRead &&
  typeof reading !== 'string' &&
  (reading !== null || heard.said.named !== null);
/** Whoever has a grade in it, each by the number or, when the name is of several, by all of theirs. */
const gradedIn = ({ alone: { reading, did } }: Read): string[] => {
  if (did?.do === 'grade') return did.marks.map(({ who }) => who);
  return typeof reading === 'object' && reading
    ? [
        ...reading.marks.map(({ number }) => String(number)),
        ...reading.doubts.map(({ numbers }) => numbers.join()),
      ]
    : [];
};
/** Whom it names, and its numbers. */
const givenIn = ({ heard: { said } }: Read): string[] =>
  said.masked.match(/\{\w+:\d+\}|\d+(?:[.,]\d+)?/gu) ?? [];
const numbersIn = (one: Read) => givenIn(one).filter((given) => !given.startsWith('{'));
/** The microphone thinks of more than one way it may have been. A grade is the number of the first one, and
 * of whoever is named there. */
const isAsHeard = (one: Read, first: Read) =>
  gradedIn(one).length === 0 ||
  (givenIn(first).every((given) => givenIn(one).includes(given)) &&
    numbersIn(one).length === numbersIn(first).length);

/** What it may be with some pieces of it changed for what they sound like, and how far that is. Two names that sound the
 * same, as "Tales" and "Thalles", are one of them, with the other `beside` it. */
type Meant = Read & { mix: readonly Swap[]; far: number; beside: Set<string> };
/** A grade is the number that was said, and of somebody who has none there yet. */
const isLoose = (one: Meant) => {
  const graded = gradedIn(one);
  return (
    graded.length > 0 &&
    (new Set(graded).size < graded.length || one.mix.some(({ hasNumber }) => hasNumber))
  );
};
/** Only a class or a page opens. */
const isOpening = ({ alone: { did, reading }, mix }: Meant) =>
  !did &&
  (reading === null || (typeof reading === 'object' && isPage(reading))) &&
  mix.every(({ far }) => far !== HALF_SAID);

/** One is it for sure when no other is this near. To open a class it is enough to be ahead: the other one is
 * a touch away. */
const MARGIN = 0.3;
/** Nobody gets a grade while somebody else is almost as near: the teacher says whose it is. */
const OF_GRADE = 1;
const marginOf = (one: Read) => (gradedIn(one).length > 0 ? OF_GRADE : MARGIN);
const AHEAD = 0.1;
const CHOICES = 4;
/** What makes sense of a request, the nearest to what was heard first: as few as tell which one it is. */
function meantOf(
  { heard: { clean, isElsewhere, said } }: Read,
  swaps: readonly Swap[],
  read: (text: string) => Read,
  isSure: (one: Meant) => boolean,
): Meant[] {
  // Of several classes, what sounds like one of them would leave the others out.
  if (said.isOfSeveral) return [];
  const words = wordsIn(clean);
  const changed = (mix: readonly Swap[]) =>
    mix.reduceRight(
      (text, { from, to, name }) =>
        text.slice(0, words[from]!.index) + name + text.slice(words[to]!.end),
      clean,
    );
  const meant = new Map<string, Meant>();
  for (const mix of mixesOf(swaps)) {
    const far = mix.reduce((sum, one) => sum + one.far, 0);
    const [best] = meant.values();
    if (meant.size === CHOICES || (best && isSure(best) && far > best.far + marginOf(best))) break;
    const now = { ...read(changed(mix)), mix, far, beside: new Set<string>() };
    const { did, reading } = now.alone;
    const what = JSON.stringify([now.heard.target.id, did ?? reading]);
    const same = meant.get(what);
    if (same && mix.length === 1 && same.mix.length === 1) same.beside.add(calledIn(mix[0]!));
    const isOut =
      isLoose(now) ||
      meant.has(what) ||
      // The class it sounds like, beside a letter that was heard, is no list.
      now.heard.said.isOfSeveral ||
      (isElsewhere && now.heard.isElsewhere);
    if (isUnderstood(now) && !isOut) meant.set(what, now);
  }
  return [...meant.values()];
}

/** What a request may have been, to be touched: what is different in it, how it would be asked and whom it
 * teaches. A name goes on as heard, and stays of everybody it may be of. */
type Choice = Omit<Card, 'action'> & { says: string };
const choiceOf = ({ heard }: Read): Choice => {
  const says = capital(heard.clean);
  return { label: says, says, how: 'heard' };
};
/** Whom, or what, a piece is changed for. */
const calledIn = ({ name }: Swap) => name.replace(/ tirou$/u, '');
/** Each way of it, by what is different where that tells one from the other. */
function choicesOf(meant: readonly Meant[], { about, clean, isElsewhere }: Heard): Choice[] {
  const choices = meant.map((one): Choice => {
    const choice = choiceOf(one);
    const [thing, ...more] = one.mix.filter(({ kind }) => kind !== 'saying');
    if (!thing || more.length) return choice;
    const name = calledIn(thing);
    const teaches: Lesson = [lessonOf(about, thing.piece), name];
    const names = [...new Set([name, ...one.beside])].join(' ou ');
    return {
      ...choice,
      label: thing.elsewhere ? `${names}, ${thing.elsewhere}` : names,
      ...(thing.kind === 'student' && { teaches }),
    };
  });
  if (new Set(choices.map(({ label }) => label)).size < choices.length)
    return choices.map((one) => ({ ...one, label: one.says }));
  const who = isElsewhere && meant[0]!.mix.find(({ kind }) => kind === 'student');
  return who
    ? [...choices, { label: `${capital(who.piece)} de outra turma`, says: capital(clean) }]
    : choices;
}

/** The piece that is taken for each of them, when they are all students and it is the name of nobody. */
function missedIn(meant: readonly Meant[], { isElsewhere }: Heard): string | undefined {
  const [piece, ...more] = new Set(meant.flatMap(({ mix }) => mix.map((one) => one.piece)));
  const isOfThem = meant.every(({ mix }) => mix.every(({ kind }) => kind === 'student'));
  return isOfThem && !isElsewhere && !more.length ? piece : undefined;
}

export type Hearing = Read & {
  /** What it is, for sure, or as a guess, that is done and may be put right, or none of it before the
   * teacher says which. */
  is: 'sure' | 'guess' | 'doubt';
  /** What else it may have been. */
  choices: readonly Choice[];
  /** The name that is of nobody, as it was heard, when it is what is asked about. */
  missed?: string;
  /** What it sounds like, for whoever reads it next. */
  near: readonly string[];
};
/** Why the page is not sure of a request, and the words of it, as they were heard: a class that is not theirs, more than
 * one thing it may have been, a piece that no grade takes, or nothing that reads the whole of it. Who is known by the
 * name is in them by the class and the number, and nobody that it only sounds like is told. */
export type Unsure = { why: 'class' | 'alike' | 'piece' | 'whole'; words: string };
export function unsureOf({ is, heard, alone: { isRead, reading } }: Hearing): Unsure | null {
  if (heard.isLost) return { why: 'class', words: heard.label };
  if (is !== 'sure') return { why: 'alike', words: heard.said.masked };
  if (isRead) return null;
  const piece = typeof reading === 'object' && reading?.unread;
  return piece ? { why: 'piece', words: piece } : { why: 'whole', words: heard.said.masked };
}
/** With somebody of that name in another class, who sounds like it here is only asked about, when it is this near. */
const STILL = 1.7;
/** Whom it is of, when nothing of it made sense: the teacher says, and it is theirs from then on, but for a grade. As it
 * was, when it sounds like nobody. */
function spreadOf(lost: Hearing, known: Known, read: (text: string) => Read): Hearing {
  const meant = meantOf(lost, spreadIn(lost.heard, known), read, () => false);
  const [best] = meant;
  if (!best) return lost;
  const near = meant.flatMap(({ mix }) => mix.map(calledIn));
  if (best.far === 0 && !gradedIn(best).length) return { ...best, is: 'sure', choices: [], near };
  const [choices, missed] = [choicesOf(meant, lost.heard), missedIn(meant, lost.heard)];
  return { ...lost, is: 'doubt', choices, missed, near };
}
/** What a request is, from each way it may have been heard: the first that the robot understands alone or,
 * with none, what it understands with a piece of it changed for what sounds like it. A class only opens:
 * between two it is the nearest, and the other is a touch away. */
export function hear(texts: readonly string[], how: How, known: Known, talk: Talk): Hearing {
  const { listen, withoutNames } = listener(known, how !== 'typed');
  const read = (text: string): Read => {
    const heard = listen(text);
    const aim = aimAt(heard.target, known);
    const numbered = numberedIn(heard.said, known, talk);
    return { heard, aim, alone: numbered ?? aloneIn(heard.said, aim, known, talk) };
  };
  const ways = texts.map(read);
  const understood = ways.filter((one) => isUnderstood(one) && isAsHeard(one, ways[0]!));
  // Whoever is of the class in sight comes before somebody of the same name elsewhere.
  const clear = understood.find(({ heard }) => !heard.isElsewhere) ?? understood[0];
  const first = clear ?? ways[0]!;
  const { about, isLost, isElsewhere } = first.heard;
  const plain: Hearing = { ...first, is: 'sure', choices: [], near: [] };
  if (how === 'typed') return plain;
  if (clear && !isElsewhere && how === 'heard') return plain;

  const here = about ? aimAt(about, known) : first.aim;
  const leftOf = (words: string) =>
    withoutNames(partIn(words, here.term)?.rest ?? words, about?.label);
  const all = swapsIn(first.heard, thingsOf(here, about, known), leftOf);
  const swaps = isElsewhere
    ? all.filter(
        ({ kind, far, elsewhere }) =>
          kind !== 'student' || (far <= STILL && elsewhere === undefined),
      )
    : all;
  // With somebody of that very name elsewhere, only whom the teacher said they meant by it.
  const isSure = ({ mix }: Meant) =>
    !isLost && mix.every(({ far }) => far <= (isElsewhere ? 0 : 1));
  const meant = meantOf(first, swaps, read, isSure);
  // The teacher said already that it is none of these.
  const refused = new Set(
    how === 'else' ? meant.flatMap(({ mix }) => mix.map(({ name }) => name)) : [],
  );
  const near = [...new Set(swaps.map(({ name }) => name))]
    .filter((name) => !refused.has(name))
    .slice(0, CHOICES);
  if (how === 'else') return { ...plain, alone: UNREAD, near };
  const [best, next] = meant;
  if (!best) return spreadOf({ ...plain, near }, known, read);
  const lead = next ? next.far - best.far : Infinity;
  if (lead > marginOf(best) && isSure(best)) return { ...best, is: 'sure', choices: [], near };
  const choices = choicesOf(meant, first.heard);
  return lead > AHEAD && !clear && !isLost && isOpening(best)
    ? { ...best, is: 'guess', choices: choices.slice(1), near }
    : { ...first, is: 'doubt', choices, missed: missedIn(meant, first.heard), near };
}
