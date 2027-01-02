import type { AloudV1 } from '../../../shared/teachers/aloud-v1';
import type { ActionV1, AskedV1, AssistantActionV1 } from '../../../shared/teachers/assistant-v1';
import { plainV1, withoutNamesV1 } from '../../../shared/teachers/names-v1';
import {
  isMissing,
  SCHOOL,
  type ClassTerm,
  type Mark,
  type Part,
  type SchoolClass,
  type Student,
} from '../school';
import { subjectName, SUBJECTS } from '../subjects';
import { RESOURCES } from './bookings';
import { calendarIn } from './calendar-said';
import type { Draws } from './living/drawn';
import type { Plan } from './many/plan';
import type { Arrangement } from './seating';
import type { Lens } from './standing';
import { asWords, setOf } from './wordings';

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
/** How a request comes: written by the teacher, by whoever heard it, or to be read by somebody else, as the
 * robot took it for what it is not. */
export type How = 'typed' | 'heard' | 'else';
/** What came of a request, as the school is told of it; with nothing `said` it was only a yes, a no or a thank you. */
export type Came = Pick<AskedV1, 'said' | 'by' | 'did' | 'cost'> & {
  isDone: boolean;
  /** What was sent for it. It does not leave the device while it may be private (`isForeign`). */
  file?: File;
  isForeign?: boolean;
};
/** Another way to go on, to be touched: something else to do or, without it, a request to make, which is
 * the label or what it `says`, with what else the microphone thought it was (`others`) and what was asked
 * about it that it is not (`refused`). */
export type Card = {
  /** When what it is called may change while a finger is on it. */
  id?: string;
  label: string;
  action: AssistantActionV1 | null;
  says?: string;
  how?: How;
  others?: readonly string[];
  refused?: string;
  /** What is done before it with the grades that wait. */
  first?: 'save' | 'drop';
  /** Whom it is of, as "{6A:4}". */
  who?: string;
  /** Whom the teacher means when it is heard so, once they touch it. */
  teaches?: readonly [heard: string, name: string];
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

const isEdge = (letter = ' ') => !/[a-z\d]/u.test(letter);
/** The text without some words of it, everywhere they are whole, and with as many blanks in their
 * place; null when they are not there. */
function without(text: string, words: string): string | null {
  const said = plainV1(words);
  let rest = text;
  for (let at = plainV1(text).indexOf(said); at >= 0; at = plainV1(text).indexOf(said, at + 1))
    if (isEdge(plainV1(text)[at - 1]) && isEdge(plainV1(text)[at + said.length]))
      rest = rest.slice(0, at) + ' '.repeat(said.length) + rest.slice(at + said.length);
  return rest === text ? null : rest;
}

const YEARS: Record<string, string> = { sexto: '6', setimo: '7', oitavo: '8', nono: '9' };
/** "6a", "turma 6º A", "6º ano b", "sexto A". Apart from the number an "a" or an "e" is a class only with
 * its capital, or with nothing after it: "do 6 a 9" is about students. */
const CLASS_SAID = [
  // "9,6B" is a grade that was not heard well, and "6a aula" is the sixth one.
  /(?<!\d[.,])\b(?:turma\s)?([6-9])[ºo°]?([a-h])\b(?!\s(?:aula|hor[aá]rio)\b)/iu,
  /\b(?:[Tt]urma\s)?([6-9])[ºo°]?\s(?:ano,?\s)?([A-H]|[bcdfgh])\b/u,
  /\b(?:[Tt]urma\s)?([Ss]exto|[Ss][ée]timo|[Oo]itavo|[Nn]ono),?\s(?:ano,?\s)?([A-H]|[bcdfgh])\b/u,
  /\b(sexto|s[ée]timo|oitavo|nono),?\s(?:ano,?\s)?([ae]|d[eê])(?=[\s.,?!]*$)/iu,
  /\b([6-9])(?:º|[o°]? ano),?\s(?:ano,?\s)?([ae]|d[eê])(?=[\s.,?!]*$)/iu,
  // "Mostra o 7 a", and "do sexto ano a no terceiro trimestre".
  /\b([6-9])\s(a)(?=[\s.,?!]*$)/iu,
  /\b(sexto|s[ée]timo|oitavo|nono|[6-9]º?)\s(a)(?=\s(?:est[aã]o|t[aã]o|foram|ficou|ficaram|passou|passaram)\b)/iu,
  // "Do nono a hoje", "no oitavo a na quinta".
  /\b(sexto|s[ée]timo|oitavo|nono|[6-9]º?)\s(a)(?=\s(?:hoje|amanh|agora|n[ao]\s))/iu,
  /\b(sexto|s[ée]timo|oitavo|nono|[6-9]º?)\sano,?\s(a)(?=\s(?:n[ao]|d[ao]|em|est[aá]|t[aá]|com)\b)/iu,
];
/** "A do oitavo", "arte do nono": the year alone is the class, when it is the only one of theirs in it, and nothing
 * else is said of it: "o nono lugar" is of no class, and "nono ano árabe" may be the 9A. */
const AFTER_YEAR =
  'ta|t[aã]o|est[aá]|est[aã]o|foi|foram|tir(?:ou|aram)|falt(?:ou|aram)|pass(?:ou|aram)|ficou|que|quem|e|com|no|na|em|de|do|da|pra|para|hoje|agora|a[ií]|aqui|tamb[eé]m|mesmo';
const YEAR_ALONE = new RegExp(
  String.raw`(^|\s)(?:[dn]?[oa]|pr[oa])\s(sexto|s[ée]timo|oitavo|nono)(?:\sano)?(?=\s*(?:$|[,.?!;]|(?:${AFTER_YEAR})(?!\p{L})))`,
  'iu',
);
const A_YEAR = /(?:sext|s[ée]tim|oitav|non)[oa]/giu;
function onlyIn(year: string, subject: string): string | undefined {
  const ofYear = SCHOOL.classes.filter(({ label }) => label.startsWith(year));
  const own = ofYear.filter((group) => group.subject === subject);
  const labels = new Set((own.length ? own : ofYear).map(({ label }) => label));
  return labels.size === 1 ? [...labels][0] : undefined;
}
/** The subject of theirs that a request names, and the request without it. */
function subjectIn(text: string) {
  const subjects = [...new Set(SCHOOL.classes.map(({ subject }) => subject))];
  const subject = subjects.find((id) => without(text, subjectName(id)) !== null);
  return { subject, rest: subject ? without(text, subjectName(subject))! : text };
}
/** The class a request is about, and the request without it: the one it names, of the subject it names,
 * or the open one. None when it names one that is not of this teacher. */
export function classIn(
  text: string,
  open: SchoolClass,
): {
  group: SchoolClass | undefined;
  label: string;
  rest: string;
  /** The class was said, and not only the subject. */
  isSaid: boolean;
  /** The subject was said. */
  isOfSubject: boolean;
} {
  // "Às 8h" is a time.
  const said = CLASS_SAID.map((words) => words.exec(text)).find(
    (found) => found && found[2] !== 'h',
  );
  let [label, whole] = [open.label, text];
  if (said) {
    const [{ length }, year, letter] = said as unknown as [string, string, string];
    label = `${YEARS[plainV1(year)] ?? year[0]!}${letter[0]!.toUpperCase()}`;
    whole = text.slice(0, said.index) + ' '.repeat(length) + text.slice(said.index + length);
  }
  const { subject, rest: left } = subjectIn(whole);
  const year = said || (left.match(A_YEAR)?.length ?? 0) > 1 ? null : YEAR_ALONE.exec(left);
  const only = year && onlyIn(YEARS[plainV1(year[2]!)]!, subject ?? open.subject);
  if (only) label = only;
  const rest = only ? left.replace(year[0], ' '.repeat(year[0].length)) : left;
  const isSaid = said !== undefined || Boolean(only);
  const ofLabel = SCHOOL.classes.filter((group) => group.label === label);
  const wanted = subject ?? open.subject;
  const own = ofLabel.find((group) => group.subject === wanted);
  // "Abre Arte", with a class that has none in sight, is of the first one that has it, as the tab of the subject.
  const first = isSaid ? undefined : SCHOOL.classes.find((group) => group.subject === subject);
  return {
    group: own ?? (subject ? first : ofLabel[0]),
    label: subject ? `${label} de ${subjectName(subject)}` : label,
    rest,
    isSaid,
    isOfSubject: subject !== undefined,
  };
}

/** What follows the letter of a class. */
const NO_MORE = String.raw`(?![\p{L}\d]|\s(?:aula|hor[aá]rio))`;
/** "Dê" too, as the microphone writes it. */
const LETTER = String.raw`(?:\s?(?:ano\s)?(?:[a-dfgh]|[bcdg]ê)|e)${NO_MORE}`;
/** "A oitava b" too. A "sexta" may be the day. */
const YEAR = '(?:[6-9]|sexto|s[eé]tim[oa]|oitav[oa]|non[oa])';
/** A class of a list, where "7 a e o 7 b" can be of nobody. In "7 e 8B" the "e" is no class. */
const LISTED = String.raw`(?:turma\s+)?${YEAR}[ºo°ª]?${LETTER}`;
const OR = String.raw`\s+(?:ou|x|vs|versus|com)\s+`;
const AND = String.raw`(?:\s*[,;/+]\s*(?:e\s+)?|\s+e\s+(?:tamb[eé]m\s+)?|${OR})`;
/** The letter alone. "A" is one after "do", "no" and "o", or with nothing of its own after it: "7B e A". */
const LETTER_ALONE = [
  String.raw`(?:[dn]?[ao]\s+|pr[ao]\s+)?(?:[b-dfgh]|[bcdg]ê)(?![\p{L}\d]|\s+(?:nota|falta|mais|menos))`,
  String.raw`(?:[dn][ao]|pr[ao]|o)\s+(?:a|de)(?![\p{L}\d])`,
  String.raw`a(?=[\s.,?!]*$|\s+(?:hoje|amanh|agora|n[ao]\s|est[aã]|t[aá]\s|t[aã]o\s|tir(?:ou|aram)|foram|fic|passaram|junt))`,
].join('|');
/** "7A, o 7B e a do 8C", "7A, B e C" and, out loud, "7 A B e C". */
const NEXT_LISTED = [
  String.raw`(?:${AND}(?:[ao]s?\s+)?|\s+(?:os?\s+)?)(?:(?:[dn][ao]s?|de|em)\s+)?${LISTED}`,
  `${AND}(?:${LETTER_ALONE})`,
  String.raw`\s+[b-dfgh](?![\p{L}\d/]|\s+(?:nota|falta|mais|menos))`,
].join('|');
const LIST = new RegExp(String.raw`(?<![\p{L}\d])${LISTED}(?:${NEXT_LISTED})+`, 'iu');
/** "A sala do 7A e a sala do 7B": what is said again before the next one. */
const SAID_AGAIN = new RegExp(
  String.raw`(?<!\S)((?:[^\s,;]+\s+){1,7})(${LISTED}(?:${NEXT_LISTED})*)(${AND})\1(?=${LISTED})`,
  'iu',
);
/** "Do 6A ao 6D". */
const RANGE = new RegExp(
  String.raw`(?<![\p{L}\d])d[oe]\s+(${LISTED})\s+(?:ao|at[eé](?:\s+o)?)\s+(${LISTED}|(?:[b-dfgh]|[bcdg]ê)${NO_MORE})`,
  'iu',
);
const yearOf = (said: string) => YEARS[plainV1(said).replace(/a$/u, 'o')] ?? said;
/** A class of a range; of the last one the letter may be alone: "do 7A ao D". */
const labelOf = (said: string, first = '') => {
  const plain = plainV1(said);
  const [year = first] = /[6-9]|sexto|(?:setim|oitav|non)[oa]/u.exec(plain) ?? [];
  const [letter = ''] = /[a-h](?=e?$)/u.exec(plain) ?? [];
  return yearOf(year) + letter.toUpperCase();
};
/** The classes of theirs from one to the other, when both are. */
function rangeIn(text: string): Listed | null {
  const range = RANGE.exec(text);
  if (!range) return null;
  const first = labelOf(range[1]!);
  const last = labelOf(range[2]!, first[0]);
  const all = [...new Set(SCHOOL.classes.map(({ label }) => label))].sort((one, other) =>
    one.localeCompare(other),
  );
  if (first >= last || !all.includes(first) || !all.includes(last)) return null;
  const labels = all.filter((label) => label >= first && label <= last);
  return { labels, rest: subjectIn(text.replace(RANGE, ' '.repeat(range[0].length))).rest };
}
/** Any class, also one that is only told apart by its sound, "a oitava b", and beside it another one, however they
 * are joined: "do 7A e do C", "o 7A em vez do B", "o 7A e a minha turma". */
const ANY_CLASS = String.raw`(?:turma\s+)?(?:${YEAR}|sexta)[ºo°ª]?${LETTER}`;
const JOINING = String.raw`(?:\s*[,;/+]\s*|\s+)(?:(?:[eé]|ou|x|vs|versus|com|nem|n[aã]o|mas|menos|mais|exceto|ao?|at[eé]|pel[ao]|s[oó]|tamb[eé]m|depois|em\s+vez|no\s+lugar)\s+)*`;
const OF_IT = String.raw`(?:(?:[dn]?[ao]s?|pr[ao]s?|para|em|de)\s+)*`;
/** A number alone may be of a student, and "sexta" the day. */
const ANY_YEAR = String.raw`(?:(?:sextos?|sextas?(?=\s+s[eé]rie)|(?:s[eé]tim|oitav|non)[oa]s?)(?:\s+(?:anos?|s[eé]ries?))?|[6-9][ºo°ª]?\s+(?:ano|s[eé]rie))`;
const THIS_ONE = String.raw`(?:(?:minha|es[st]a)\s+(?:turma|sala)|d?aqui)`;
const SEVERAL = new RegExp(
  [
    String.raw`(?<![\p{L}\d])${ANY_CLASS}${JOINING}(?:${OF_IT}${ANY_CLASS}|${LETTER_ALONE})`,
    String.raw`(?<![\p{L}\d])${ANY_CLASS}(?:\s*,|\s+(?:e|ou))\s+${OF_IT}${THIS_ONE}(?!\p{L})`,
    String.raw`(?<!\p{L})(?:${THIS_ONE}|[dn]?a\s+turma)\s+(?:e|ou)\s+${OF_IT}${ANY_CLASS}`,
    // "O 7A tirou 8, e no B também."
    String.raw`(?:,|\se)\s+(?:[dn][ao]|pr[ao])\s+(?:[a-h]|[bcdg]ê)\s+tamb[eé]m`,
  ].join('|'),
  'iu',
);
const YEARS_SAID = new RegExp(
  String.raw`(?<!\p{L})${ANY_YEAR}(?:\s*,|\s+(?:e|ou|ao?|at[eé]))\s+${OF_IT}${ANY_YEAR}(?!\p{L})`,
  'iu',
);
/** "O sexto e o sétimo", "do sexto ao nono". */
export const isOfYears = (text: string) => YEARS_SAID.test(text);
/** Whether it names more than one class, in any way: then it is no grade, no booking and no page of one of them. */
export const isOfSeveral = (text: string) => SEVERAL.test(text);
/** A year, or a letter, with the space after it when it goes before the next one: "a do 8C". */
const PIECES = new RegExp(
  String.raw`(${YEAR})|(?<!\p{Lu}|\p{Ll})(?:[a-h]|[bcdg]ê|(?<=[dn]o\s+)de)(?!\p{L})(?:\s+(?=d[aeo]s?\s|turma|${YEAR}))?`,
  'giu',
);
const LETTERS = 'ABCDEFGH';
/** Each class of a list; null when a letter alone, "7A D", may be from one to the other. */
function labelsIn(list: string): string[] | null {
  const labels = new Set<string>();
  let [year, isNew, end, before] = ['', false, 0, ''];
  // "º" is a letter too, and of no case.
  for (const { 0: piece, 1: named, index } of list.matchAll(PIECES)) {
    if (named) [year, isNew] = [yearOf(named), true];
    // Without its number an "e" joins them, and an "a" is of the next one: "7B e a do 8C".
    else if (isNew || !/^(?:e|a\s)/iu.test(piece)) {
      const letter = piece[0]!.toUpperCase();
      const isBeside = !isNew && !list.slice(end, index).trim();
      // "7 A B e C" goes on letter by letter.
      if (isBeside && !LETTERS.includes(before + letter)) return null;
      labels.add(year + letter);
      [isNew, end, before] = [false, index + piece.length, letter];
    }
  }
  return labels.size > 1 ? [...labels] : null;
}
type Listed = { labels: string[]; rest: string };
/** The classes of "o 7A, o 7B e o 8C", when that is all there is between them, and the request without them. With
 * anything else they are of two things: "o 7A passou o 7B". */
export function listIn(text: string): Listed | null {
  const range = rangeIn(text);
  if (range) return range;
  let said = text;
  while (SAID_AGAIN.test(said)) said = said.replace(SAID_AGAIN, '$1$2$3');
  const [list] = LIST.exec(said) ?? [];
  const labels = list ? labelsIn(list) : null;
  if (!list || !labels) return null;
  // "Qual é melhor, 7A ou 7B?" and "compara o 7A com o 7B" are still of one beside the other.
  const [how] = /\s(?:ou|x|vs|versus|com)\s/iu.exec(list) ?? [];
  const between = how && (/com/iu.test(how) ? ' com ' : ' ou ');
  const { rest } = subjectIn(said.replace(list, `    ${between ?? ''}    `));
  return { labels, rest };
}
/** The first class of a request that is not of this teacher, as it was said, from what was found of it. */
export function strangerIn(
  all: Listed | null,
  first: ReturnType<typeof classIn>,
  open: SchoolClass,
): string | undefined {
  const isTheirs = (label: string) => SCHOOL.classes.some((group) => group.label === label);
  if (all) return all.labels.find((label) => !isTheirs(label));
  let one = first;
  while (one.isSaid && one.group) one = classIn(one.rest, open);
  return one.isSaid ? one.label : undefined;
}

/** Whether something names a class that is not of this teacher. */
export const isOfStranger = (text: string, open: SchoolClass): boolean =>
  strangerIn(listIn(text), classIn(text, open), open) !== undefined;
/** "7", "sétimo", "abre o 7º ano": a year, and nothing else but these. A "sexta" is the day, and "às 7" the hour. */
const A_YEAR_ALONE = /^(?:[6-9]|sexto|(?:setim|oitav|non)[oa])$/u;
const AROUND_YEAR = setOf(
  'abre abra abrir mostra mostre ver ir vai quero o a no na do da pro pra turma sala ano serie',
);
const EITHER = new Intl.ListFormat('pt-BR', { type: 'disjunction' });
/** Which class is meant by its year alone: one of theirs, to be chosen, or why there is none. */
export function askYear(text: string): string | Pick<Reading, 'line' | 'cards'> | null {
  const words = plainV1(text).match(/[a-z\d]+/gu) ?? [];
  const [said = '', ...more] = words.filter((word) => !AROUND_YEAR.has(word));
  if (more.length || !A_YEAR_ALONE.test(said)) return null;
  const year = yearOf(said);
  const all = [...new Set(SCHOOL.classes.map(({ label }) => label))];
  const own = all.filter((label) => label.startsWith(year));
  if (!own.length) return `${year}º ano`;
  const called = own.map((label) => label.replace(/^\d/u, '$&º '));
  return {
    line: `${EITHER.format(called)}?`,
    cards: own.map((label) => ({
      label,
      action: { do: 'open', page: '', class: label, term: 0, lens: '', day: '' },
    })),
  };
}

/** What teachers call each kind of assessment. */
const KIND_WORDS = [
  ['segunda avaliação', 'segunda'],
  ['avaliação 2', 'segunda'],
  ['2ª avaliação', 'segunda'],
  ['2a avaliação', 'segunda'],
  ['simulado', 'segunda'],
  ['paralela', 'paralela'],
  ['prl', 'paralela'],
  ['primeira avaliação', 'primeira'],
  ['avaliação 1', 'primeira'],
  ['1ª avaliação', 'primeira'],
  ['1a avaliação', 'primeira'],
  ['prova', 'primeira'],
  ['teste', 'primeira'],
  ['avaliação', 'primeira'],
] as const;
/** The assessment a request names, and the request without it: by its own name or, without it, by what
 * teachers call its kind. */
export function partIn(
  text: string,
  { parts, parallel }: ClassTerm,
): { part: Part; rest: string } | undefined {
  const all = parallel ? [...parts, parallel] : parts;
  // The longest name first: "Mapa mudo" before "Mapa".
  const byName = [...all].sort((a, b) => b.name.length - a.name.length);
  for (const part of byName) {
    const rest = without(text, part.name);
    if (rest !== null) return { part, rest };
  }
  for (const [words, kind] of KIND_WORDS) {
    const rest = without(text, words);
    const part = all.find((item) => item.kind === kind);
    if (rest !== null) return part && { part, rest };
  }
  const activities = parts.filter(({ kind }) => kind === 'atividade');
  const rest = without(text, 'atividade');
  return rest !== null && activities.length === 1 ? { part: activities[0]!, rest } : undefined;
}

/** An assessment by what somebody called it: also a piece of its name, when it is of one alone. */
export function partCalled(name: string, term: ClassTerm): Part | undefined {
  const words = plainV1(name).match(/[a-z\d]+/gu) ?? [];
  const all = term.parallel ? [...term.parts, term.parallel] : term.parts;
  const found = all.filter((part) => words.every((word) => plainV1(part.name).includes(word)));
  return partIn(name, term)?.part ?? (words.length && found.length === 1 ? found[0] : undefined);
}

const DAY_WORDS = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
const DAY_SAID = /\b(?:hoje|amanha|segunda|terca|quarta|quinta|sexta)\b/gu;
const dayOf = (word: string) =>
  ({ hoje: SCHOOL.today.weekday, amanha: SCHOOL.today.weekday + 1 })[word] ??
  DAY_WORDS.indexOf(word);
const LENT = /(projetor|data ?show)\s*([1-9])?|sala de video/u;
/** "Reserva o projeto" is how the microphone writes it. */
const MISHEARD = /(?<=\breserv\w{1,2} (?:[ou]m? )?)projeto\b/u;
/** Said as an order: "a reserva" is one there is already, and "a agenda" the page of them. */
const BOOKS = asWords(
  String.raw`(?<!\b(?:a|as|da|na|minha) )(?:reserva|agenda)|reserv(?:ar|e)|agend(?:ar|e)|marc(?:a|ar|que)|separ(?:a|ar|e)`,
);
const WANTS = /\b(?:quero|queria|preciso|precisar|querer)\b/u;
const CALLS_OFF = asWords(
  'cancel(?:a|ar|e)|desmarc(?:a|ar|que)|liber(?:a|ar|e)|devolv[ea]|desist[io]',
);
/** "Não é pra cancelar", and not "não vou usar, pode cancelar". */
const NOT_OFF = /\bnao (?:[a-z]+ ){0,2}(?:cancel|desmarc|liber|devolv|desist)/u;
const NOT_WANTED = /\bnao (?:quero|preciso|vou (?:usar|precisar|querer))\b/u;
/** What may be said around it. */
const OF_BOOKING = new Set(
  `a o as os um uma e de da do no na em com para pra pro por eu me mim voce pode poderia consegue quero queria preciso
  precisar querer vou usar mais nao ai la favor gentileza robo turma sala aula essa esta minha feira reserva reservar
  reserve agenda agendar agende marca marcar marque separa separar separe cancela cancelar cancele desmarca desmarcar
  desmarque libera liberar libere devolve devolva desisto desisti que ja dessa desta nessa nesta aquela aquele oi ola
  obrigado obrigada meu`.split(/\s+/u),
);
const ASIDE = /\b(?:(?:sera que )?tem como|proxima aula|bo[am] (?:dia|tarde|noite))\b/gu;
/** "Na segunda aula" is of no Monday, and "é preciso reservar?", "por que reservar?", are no order. */
const NO_ORDER = asWords(
  // And "a sexta A" may be the 6A, "e reserva", "e o de sexta" are one more.
  String.raw`(?:segunda|quarta|quinta|sexta) aula|(?<== )preciso|(?:por|para|pra) ?que|sexta a(?= *$| n[ao] | amanha| hoje)|e (?:[oa]s? (?:de|da) |reserv(?:a|e|ar)|agend(?:a|e|ar)|marc(?:a|ar|que)|cancel|desmarc)\w*`,
);
/** Whether it is an order to book, or to give back. "Não cancela" is neither. */
function orderIn(text: string): 'takes' | 'gives' | null {
  if (NOT_OFF.test(text)) return null;
  if (/\bnao\b/u.test(text)) return NOT_WANTED.test(text) && !BOOKS.test(text) ? 'gives' : null;
  if (CALLS_OFF.test(text)) return 'gives';
  return BOOKS.test(text) || WANTS.test(text) ? 'takes' : null;
}
/** "Reserve o projetor 2 para quinta": what is wanted and the day, when one is said. It is done at once, so that every
 * word of it has to be known: "o cabo do projetor", "só se chover" and "depois de amanhã" are something else. */
function wished(text: string): Reading['booking'] {
  const order = orderIn(text);
  const [said, ...others] = text.matchAll(new RegExp(LENT, 'gu'));
  const [weekday = null, ...more] = new Set((text.match(DAY_SAID) ?? []).map(dayOf));
  if (!order || !said || others.length + more.length > 0 || NO_ORDER.test(text)) return null;
  const around = text.replace(LENT, ' ').replace(DAY_SAID, ' ').replace(ASIDE, ' ');
  if (!wordsIn(around).every((word) => OF_BOOKING.has(word))) return null;
  const numbered = RESOURCES.find(
    ({ kind, name }) => kind === 'projetor' && name.at(-1) === said[2],
  );
  const wish = said[1] ? (numbered?.id ?? 'projetor') : 'sala';
  return { wish, weekday, class: null, gives: order === 'gives' };
}
/** By asking whose it is, or whether it is free, nothing is taken and nothing is given back. */
const ASKS_OF_IT = asWords(
  String.raw`quem|quando|qua(?:l|is)|que (?:dia|hora|aula)s?|onde|como|cade|tem|t[ei]nh[oa]|consegui|ver|saber|mostr\w+|abr(?:e|a|ir)|reserv(?:as|ad[oa]s?|ei|ou)|livres?`,
);
const OF_LENDING = /\b(?:reserv\w+|agenda|livres?|disponive(?:l|is)|ocupad[oa]s?)\b/u;
/** What is asked of the projectors and of the video room: one of them or, when it is of whose they are, the page
 * where that is. */
function lentIn(text: string): Reading | null {
  const words = text.replace(MISHEARD, 'projetor');
  const booking = wished(words);
  if (booking) return { ...NOTHING, booking };
  const isMore = /[#\d]/u.test(words.replace(LENT, ''));
  const isAsked = [LENT, OF_LENDING, ASKS_OF_IT].every((some) => some.test(words));
  const line = 'As reservas estão aqui: as suas, as de outros professores e o que está livre.';
  return isAsked && !isMore ? { ...NOTHING, page: 'semana', line } : null;
}

/** "O mapa de sala" is the map: it comes before the room. And "as notas de hoje", or "da sala", are the grades. */
const PAGES = ['nuvem', 'mapa', 'notas', 'sala', 'semana', 'escola', 'hoje'] as const;
/** What else teachers call them. */
const ALSO: Record<string, Page> = {
  inicio: 'hoje',
  inicial: 'hoje',
  lugares: 'mapa',
  carteiras: 'mapa',
  tabela: 'notas',
  planilha: 'notas',
  diario: 'notas',
  caderneta: 'notas',
  lancamento: 'notas',
  lancamentos: 'notas',
  lancar: 'notas',
  agenda: 'semana',
  reservas: 'semana',
  arquivos: 'nuvem',
  onedrive: 'nuvem',
  '3d': 'escola',
};
/** What is not the page it has in its name. */
const CALLED = [
  // "Ver todas as notas na tela toda."
  [/\btodas (?=as (?:minhas )?notas\b)/u, ' '],
  [/(?<=\btela )(?:tod|inteir|chei)a\b/u, ' '],
  [/\bde novo\b/u, ' '],
  // "Sai do ano, volta pro primeiro tri."
  [/\bsair? d[oa] (?:ano|sala|mapa)\b/u, ' '],
  [/\bmapa da escola\b/u, 'escola'],
  [/\bonde (?:cada (?:um|aluno)|[oa]s alunos|eles) sentam?\b/u, 'mapa'],
] as const;
/** To change rooms, or to another year, and a school that opens today, are no page. */
const NO_PAGE =
  /\b(?:troc|mud)\w+ (?:de|o) ano\b|\b(?:troc|mud)\w+ de (?:sala|turma)\b|\b(?:escola|sala) (?:hoje )?(?:vai )?abr/u;
/** And another room for a class is not a class to open. */
const TO_MOVE = /\b(?:troc|mud)\w+ (?:a sala do|o\s+de sala)\b/u;
const TERM_SAID = /\b(?:([123])\s?[ºo°]?|(primeiro|segundo|terceiro))\s?tri(?:m|mestre)?\b/u;
const RECOVERY_SAID = /\brecup(?:eracao|eracoes)?(?: final| finais)?\b/u;
/** The whole year, and not "o nono ano", which is of the school: nor "o 9A ano", whose class was taken and left
 * its spaces. */
const YEAR_SAID = new RegExp(
  [
    String.raw`(?<!\b(?:sexto|setimo|oitavo|nono|[6-9][ºo°]?)s? )(?<!\s{2})`,
    String.raw`\b(?:(?:[dn]o|pelo|o) )?ano(?: (?:todo|inteiro|completo|letivo))?\b`,
  ].join(''),
  'u',
);
/** What opens over the three trimesters: the final recovery, and the year. */
const RECOVERY_TERM = 4;
export const YEAR_TERM = 5;
const TERM_WORDS = ['primeiro', 'segundo', 'terceiro'];
/** What may be said around where to go, also as the microphone hears it: "abriu", "abril". */
const ON_THE_WAY = new Set(
  `a o as os um e em de da do das dos no na nos nas para pra pro me mim eu quero queria preciso gostaria ver
  ouvir como faco abre abrir abra abri abriu abril mostra mostrar mostre mostrou vai vamos ir volta voltar
  troca trocar muda mudar leva leve levar entra entre entrar bota bote botar coloca coloque colocar escolhe
  escolher seleciona selecionar acessa acessar mexer arrumar cade agora minha minhas pagina tela turma turmas materia disciplina salas nota ja mesmo pras pros
  robo por favor gentileza ai la aqui pode poderia voce
  ${[...PAGES, ...Object.keys(ALSO)].join(' ')}`.split(/\s+/u),
);
const wordsIn = (text: string): string[] => plainV1(text).match(/[a-z\d#]+/gu) ?? [];
/** "Abre o", "vai para a turma": nothing is asked but to go there. */
export const isOnTheWay = (text: string) =>
  !TO_MOVE.test(plainV1(text)) && wordsIn(text).every((word) => ON_THE_WAY.has(word));
/** "Abre Arte", of who does not teach it: the name of it, when nothing else is said but to go there. */
export function notTaughtIn(text: string): string | undefined {
  const theirs = new Set(SCHOOL.classes.map(({ subject }) => subject));
  const id = Object.keys(SUBJECTS).find((one) => {
    const rest = theirs.has(one) ? null : without(text, subjectName(one));
    return rest !== null && isOnTheWay(rest);
  });
  return id && subjectName(id);
}
/** "7A 2 tri", "notas do 1º trimestre", "o ano todo", "a semana": the page and the trimester, or the year, to
 * open, when nothing else is said. */
function wayIn(text: string): Partial<Reading> | null {
  if (NO_PAGE.test(text)) return null;
  const way = CALLED.reduce((now, [words, page]) => now.replace(words, page), text);
  const isYear = !TERM_SAID.test(way) && !RECOVERY_SAID.test(way);
  const said = TERM_SAID.exec(way) ?? RECOVERY_SAID.exec(way) ?? YEAR_SAID.exec(way);
  const rest = said ? way.replace(said[0], ' ') : way;
  const ruler = rest.replace(/\bregua\b/u, ' ');
  if (!isOnTheWay(ruler)) return null;
  const lens = ruler === rest ? null : 'regua';
  const words = wordsIn(rest);
  const page =
    PAGES.find((name) => words.some((word) => word === name || ALSO[word] === name)) ?? null;
  if (!said) return lens ? { lens } : page && { page };
  const [, number, word] = said;
  const nth = word ? TERM_WORDS.indexOf(word) + 1 : Number(number ?? RECOVERY_TERM);
  const term = isYear ? YEAR_TERM : nth;
  return {
    ...(lens ? { lens } : { page: term === RECOVERY_TERM ? 'notas' : page }),
    open: { class: null, student: null, term },
  };
}

/** The other numbers come in digits (`fluent`). */
const numberOf = (word: string) => {
  const digits = word === 'um' ? '1' : word;
  return /^\d/u.test(digits) ? Number(digits) : undefined;
};
const MISSED = new Set(['nf', 'faltou', 'faltaram']);
/** Whoever was not named. */
const REST = new Set(['resto', 'outros', 'demais', 'todos']);
const BEFORE_WHO = new Set(['o', 'a', 'os', 'as', 'aluno', 'aluna', 'numero', 'n', 'º', '°']);
const GETS = new Set('tirou fez com foi teve levou = :'.split(' '));
/** "Tirou", as the microphone hears it. Typed, "tira o 7" may be to take the grade away. */
const HEARD_GETS = new Set('tirou tiro tira atirou giro gira gerou'.split(' '));
/** Whether a word comes between who and the grade, out loud. */
export const isGetting = (word: string) =>
  [GETS, HEARD_GETS].some((words) => words.has(plainV1(word)));
/** Of several: "Davi e Camila tiraram 8". */
const GET = new Set(['tiraram', 'fizeram', 'tiveram']);
/** "O Davi, coloca 8", "a da Camila, troca por 9". */
const PUTS =
  /^(?:coloca|coloque|bota|bote|poe|lanca|lance|anota|anote|marca|marque|muda|mude|troca|troque|corrige|corrija|altera|altere)$/u;
const GIVEN_TO = new Set(['para', 'pra', 'pro', 'pros', 'pras']);
const BETWEEN = new Set([',', ';']);
/** What is changed, and not what it becomes: "corrige o 8 do Davi". */
const CHANGES =
  /\b(?:(?:mud|corri[gj]|alter|atualiz|arrum|tro[cq])[a-z]+|errei)(?: (?:o|a|nota|ess[ea]|aquel[ea]))*$/u;
/** Whoever the grade of the rest is not of: "todo mundo tirou 10, menos o 4". */
const BUT = new Set(['menos', 'exceto', 'fora', 'tirando']);
/** What may be said around the grades without changing them. Any other word may. */
const FILLERS = new Set(
  `a as o os e em de da do das dos na no nas nos para pra que nota notas numero n º °
  gentileza aluno aluna alunos alunas lanca lancar lance coloca colocar coloque poe por ponha bota botar bote favor
  anota anotar anote marca marcar marque registra registrar registre agora tambem ai ja mas
  muda mudar mude corrige corrigir corrija altera alterar altere atualiza atualizar atualize arruma arrumar arrume
  pode poderia voce eu quero queria preciso vou dou acabei terminei oi ola olha ok entao
  , ; . : ! - " “ ”`.split(/\s+/u),
);

/** Whether a word is one of those a grade, or a booking, is given with. */
export const isGiving = (word: string) =>
  [FILLERS, OF_BOOKING, GETS].some((words) => words.has(word)) || PUTS.test(word);

type Who = { numbers: number[]; rest?: string; isNamed: boolean; next: number };
type Grade = { value: Mark; next: number };
type Step = { whom?: readonly Who[]; grade?: Grade; out?: number[]; next: number };
/** The words of a request one by one, a number never in pieces, and what may be read from each. */
function wordsOf(text: string, heard: boolean) {
  const isGot = (word: string) => GETS.has(word) || (heard && HEARD_GETS.has(word));
  const words = [...text.matchAll(/#\d+(?:\|#\d+)*|\d+(?:\.\d+)?|[a-z]+|\S/gu)];
  const at = (index: number) => words[index]?.[0] ?? '';
  /** "Os 2", "pros três": how many they are, and not the number of one. "Os 2 e 3" are two of them. */
  const isHowMany = (index: number) =>
    /^(?:[dn]?[oa]s|pr[oa]s)$/u.test(at(index - 1)) &&
    !(/^[e,]$/u.test(at(index + 1)) && /^\d/u.test(at(index + 2)));
  const whoAt = (from: number): Who | null => {
    let index = from;
    while (BEFORE_WHO.has(at(index))) index += 1;
    const word = at(index);
    const next = index + 1;
    if (word.startsWith('#'))
      return { numbers: word.slice(1).split('|#').map(Number), isNamed: true, next };
    if (/^\d{1,2}$/u.test(word))
      return isHowMany(index) ? null : { numbers: [Number(word)], isNamed: false, next };
    return REST.has(word) ? { numbers: [], rest: word, isNamed: true, next } : null;
  };
  /** "8", "7.5", "sete e meio", "7 vírgula 5", "faltou" or "não fez". */
  const gradeAt = (index: number): Grade | null => {
    if (MISSED.has(at(index))) return { value: 'NF', next: index + 1 };
    // "Não o fez" is how the microphone writes it.
    const did = index + 1 + Number(at(index + 1) === 'o');
    if (at(index) === 'nao' && /^(fez|fizeram)$/u.test(at(did)))
      return { value: 'NF', next: did + 1 };
    let value = numberOf(at(index));
    if (value === undefined) return null;
    let next = index + 1;
    if (at(next) === 'e' && /^mei[oa]$/u.test(at(next + 1))) {
      value += 0.5;
      next += 2;
    } else if (at(next) === 'virgula') {
      value = Number(`${value}.${numberOf(at(next + 1))}`);
      next += 2;
    }
    if (/^pontos?$/u.test(at(next))) next += 1;
    return Number.isFinite(value) ? { value, next } : null;
  };
  /** Whether somebody comes after it: "8 para o 3", "8 do Davi", "8 no Davi", and not "do 4 para 5", which is a change. */
  const isTo = (index: number) => {
    const who = at(index + 1);
    if (/^[dn][ao]$/u.test(at(index))) return who.startsWith('#');
    const isSomebody = BEFORE_WHO.has(who) || REST.has(who) || who.startsWith('#');
    return GIVEN_TO.has(at(index)) && (isSomebody || /^pros?$/u.test(at(index)));
  };
  /** Where the grade is in "coloca 8", after whom it is of, and not in "coloca 8 pra Camila", which is of her. */
  const putAt = (index: number): number | null => {
    const next = index + 1 + Number(/^(?:por|para|pra)$/u.test(at(index + 1)));
    const grade = PUTS.test(at(index)) ? gradeAt(next) : null;
    return grade && !isTo(grade.next) ? next : null;
  };
  /** "O 5, que tirou 3", and the comma of who only stopped to breathe. */
  const verbAfter = ({ next }: Who) => {
    const comma = next + Number(at(next) === ',');
    return comma + Number(/^(que|agora)$/u.test(at(comma)));
  };
  /** Over "tirou o 7", "tirou, 7": it is what the microphone makes of "tirou". But "do Davi tira 2" takes them away. */
  const heardAfter = (from: number) => {
    const isTaken = at(from) !== 'tirou' && /^d[ao]$/u.test(at(from - 2));
    return isTaken ? null : from + 1 + Number(/^(os?|,)$/u.test(at(from + 1)));
  };
  /** Where a grade begins after whom it is of: over the "tirou", when there is one. */
  const afterWho = (who: Who, isOfGrade: boolean) => {
    const { next, rest, isNamed } = who;
    const from = verbAfter(who);
    if (at(from) === 'nao') return from;
    const got = from + 1;
    // "A nota do 4 para 5", "o Davi de 6 pra 8": it is what the grade becomes.
    const into = (at(from) === 'de' && gradeAt(got)?.next) || from;
    if ((isNamed || isOfGrade) && /^(para|pra)$/u.test(at(into))) return into + 1;
    if (heard && HEARD_GETS.has(at(from))) return heardAfter(from) ?? next;
    if (isGot(at(from)) || (rest && GET.has(at(from)))) return got;
    const put = putAt(from);
    if (put) return put;
    return /^(ficou|ficaram)$/u.test(at(from)) && at(got) === 'com' ? got + 1 : next;
  };
  const isEnd = (word: string) => word === '' || BETWEEN.has(word);
  type Pair = { whom: readonly Who[]; grade: Grade; next: number };
  /** "Tirou 8 o Davi", "não fez o Davi": whoever it is of comes last. */
  const lastAt = (index: number): Pair | null => {
    const grade = gradeAt(isGot(at(index)) ? index + 1 : index);
    const who = grade && (isGot(at(index)) || grade.value === 'NF') ? whoAt(grade.next) : null;
    return who?.isNamed && isEnd(at(who.next))
      ? { whom: [who], grade: grade!, next: who.next }
      : null;
  };
  /** The verb of several: "tiraram", "faltaram", "não fizeram". */
  const isOfMany = (index: number) =>
    GET.has(at(index)) ||
    at(index) === 'faltaram' ||
    (at(index) === 'nao' && [at(index + 1), at(index + 2)].includes('fizeram'));
  /** Whoever is named after somebody, "e a Camila", ", pra Camila", "e o 5", while each has no grade of their own. A
   * number alone may be the next grade. */
  const othersAt = (index: number): { whom: readonly Who[]; next: number } => {
    const whom: Who[] = [];
    let next = index;
    for (;;) {
      const comma = next + Number(at(next) === ',');
      const from = comma + Number(at(comma) === 'e');
      const isGiven = GIVEN_TO.has(at(from)) || (/^d[ao]$/u.test(at(from)) && isTo(from));
      const to = from + Number(isGiven);
      const who = from > next ? whoAt(to) : null;
      const isSomebody = who && !who.rest && (who.isNamed || isGiven || BEFORE_WHO.has(at(to)));
      if (!isSomebody || (pairAt(to) && !isOfMany(who.next))) return { whom, next };
      whom.push(who);
      next = who.next;
    }
  };
  /** "Davi, Camila e o 5 tiraram 8", "Davi e Camila não fizeram". */
  const severalAt = (index: number): Pair | null => {
    const first = whoAt(index);
    if (!first || first.rest) return null;
    const { whom, next } = othersAt(first.next);
    const grade = gradeAt(next + Number(GET.has(at(next))));
    return whom.length && grade && isOfMany(next)
      ? { whom: [first, ...whom], grade, next: grade.next }
      : null;
  };
  /** "E a Camila também", after the grade of somebody. */
  const tooAt = (index: number): { whom: readonly Who[]; next: number } => {
    const who = /^[e,]$/u.test(at(index)) ? whoAt(index + 1) : null;
    if (!who || at(who.next) !== 'tambem') return { whom: [], next: index };
    const { whom, next } = tooAt(who.next + 1);
    return { whom: [who, ...whom], next };
  };
  /** "8 para o 3", "8 pro Davi e pra Camila". Not "um ponto pra Camila", which is one more, nor "corrige o 8 do
   * Davi", which is what he had. */
  const givenAt = (index: number): Pair | null => {
    const isMore = at(index) === 'um' || (at(index) === '1' && at(index + 1) === 'ponto');
    const isOld = CHANGES.test(
      words
        .slice(0, index)
        .map(([word]) => word)
        .join(' '),
    );
    const grade = isMore || isOld ? null : gradeAt(index);
    const who = grade && isTo(grade.next) ? whoAt(grade.next + 1) : null;
    if (!grade || !who) return null;
    const { whom, next } = othersAt(who.next);
    return { whom: [who, ...whom], grade, next };
  };
  /** "O 3 tirou 8", "Davi 8", "8 para o 3" or, alone between commas, "3 8". */
  const pairAt = (index: number): Pair | null => {
    const who = whoAt(index);
    // "Três faltaram": nobody here knows which ones.
    if (who && !who.isNamed && isOfMany(verbAfter(who))) return null;
    // "A nota do 4": it is not a four.
    const isOfGrade = /^d[ao]$/u.test(at(index - 1)) && /^notas?$/u.test(at(index - 2));
    const from = who && afterWho(who, isOfGrade);
    const got = from && gradeAt(from);
    if (who && got) {
      // Two numbers side by side may be two students: "o 1 2 e 3 tiraram 8".
      const isAlone =
        !Number.isInteger(got.value) ||
        ((isEnd(at(index - 1)) || at(index - 1) === ':') && isEnd(at(got.next)));
      if (from > who.next || who.isNamed || isAlone) {
        const { whom, next } = tooAt(got.next);
        return { whom: [who, ...whom], grade: got, next };
      }
    }
    return (isOfGrade ? null : givenAt(index)) ?? lastAt(index);
  };
  /** "Menos o 4 e o 7": whoever the grade of the rest is not of. In "menos o 4, que não fez" it is a grade of
   * theirs, and of several with one nobody here says whose it is. */
  const butAt = (index: number): Step | null => {
    // "Menos 2 pro Davi" takes them away from what he has.
    if (!BUT.has(at(index)) || givenAt(index + 1)) return null;
    const out: number[] = [];
    let next = index + 1;
    for (let who = whoAt(next); who?.numbers.length === 1 && !pairAt(next); who = whoAt(next)) {
      out.push(who.numbers[0]!);
      next = who.next + Number(/^[e,]$/u.test(at(who.next)));
    }
    // "Menos 3" is how many, and "menos na prova" is none of them.
    const isHowMany = out.length === 1 && /^\d/u.test(at(index + 1));
    // Whoever has a grade of their own is not left out, and is said next.
    return !isHowMany && out.length > 0 !== (pairAt(next) !== null) ? { out, next } : null;
  };
  const isGraded = (index: number) =>
    words.slice(0, index).some(([word]) => numberOf(word) !== undefined || MISSED.has(word));
  /** What is there: a grade and whose it is, who is left out, or a word that changes nothing. */
  const stepAt = (index: number): Step | null => {
    const step = severalAt(index) ?? pairAt(index) ?? butAt(index);
    if (step) return step;
    // "É 6, e não 9": what it was. Out loud "6 não 9" may be a nine.
    const old = index + 1 + Number(at(index + 1) === '=');
    const isOld = at(index) === 'nao' && /^[e,]$/u.test(at(index - 1));
    if (isOld && numberOf(at(old)) !== undefined) return { next: old + 1 };
    // "Errei a nota do Davi, é 8", and not "8 pro Davi, errei, 8 pra Camila".
    if (/^err(?:ei|ad[oa])$/u.test(at(index)))
      return isGraded(index) || at(index - 1) === 'nota' ? null : { next: index + 1 };
    // "O número do Davi é 1" is no grade.
    if (at(index) === 'numero') return null;
    // "Troca a nota do Davi", and not "troca 3 com 4".
    const isOfGrade =
      /^troc(?:a|ar|ue)$/u.test(at(index)) &&
      at(index + 1) === 'a' &&
      /^(?:nota|d[ao])$/u.test(at(index + 2));
    return FILLERS.has(at(index)) || isOfGrade ? { next: index + 1 } : null;
  };
  /** From one comma to the other around a word. */
  const clauseAt = (index: number): readonly [from: number, to: number] => {
    let [from, to] = [index, index];
    while (from > 0 && !BETWEEN.has(at(from - 1))) from -= 1;
    while (to + 1 < words.length && !BETWEEN.has(at(to + 1))) to += 1;
    return [words[from]!.index, words[to]!.index + at(to).length];
  };
  const isGrades = /[#\d]/u.test(text) || words.some((_, index) => pairAt(index) !== null);
  return { stepAt, clauseAt, isGrades, count: words.length };
}

/** The most of a request that is said back. */
const LONGEST = 60;
/** A piece of the request as the teacher said it, with the names back. */
function asSaid(piece: string, students: readonly Student[]): string {
  const said = piece
    .replace(/#(\d+)(?:\|#\d+)*/gu, (_, number: string) => {
      const student = students.find((item) => item.number === Number(number));
      return student?.name.split(' ')[0] ?? number;
    })
    .replace(/(\d)\.(?=\d)/gu, '$1,')
    .replace(/\s+/gu, ' ')
    .trim();
  return said.length > LONGEST ? `${said.slice(0, LONGEST)}…` : said;
}
type Given = Pick<Reading, 'marks' | 'doubts'>;
/** Who "o resto" is: nobody already named and, unless the whole class has one or all are said, nobody
 * who already has a grade. */
export function restOf(
  { marks, doubts }: Given,
  rest: string,
  students: readonly Student[],
  part: Part | undefined,
): readonly Student[] {
  const named = new Set([
    ...marks.map(({ number }) => number),
    ...doubts.flatMap(({ numbers }) => numbers),
  ]);
  const others = students.filter(({ number }) => !named.has(number));
  const waiting = part ? others.filter((one) => isMissing(one, part)) : [];
  return waiting.length && rest !== 'todos' ? waiting : others;
}
/** The grades a request gives, when that is what it does. Every word of it has to be understood. */
function gradesIn(
  request: string,
  text: string,
  students: readonly Student[],
  part: Part | undefined,
  heard: boolean,
): (Given & Pick<Reading, 'unread'>) | null {
  const { stepAt, clauseAt, isGrades, count } = wordsOf(text, heard);
  if (!isGrades) return null;
  const given: Given = { marks: [], doubts: [] };
  const rests: { rest: string; value: Mark }[] = [];
  const out: number[] = [];
  const take = ({ numbers, rest }: Who, { value }: Grade) => {
    if (rest) rests.push({ rest, value });
    else if (numbers.length > 1) given.doubts.push({ numbers, value });
    else given.marks.push({ number: numbers[0]!, value });
  };
  for (let index = 0; index < count;) {
    const step = stepAt(index);
    if (!step) {
      const unread = asSaid(request.slice(...clauseAt(index)), students);
      return { marks: [], doubts: [], unread };
    }
    index = step.next;
    out.push(...(step.out ?? []));
    for (const who of step.whom ?? []) take(who, step.grade!);
  }
  const isNone = given.marks.length + given.doubts.length + rests.length === 0;
  if (isNone || (out.length && !rests.length))
    return { marks: [], doubts: [], unread: request.trim().slice(0, LONGEST) };
  for (const { rest, value } of rests)
    given.marks.push(
      ...restOf(given, rest, students, part)
        .filter(({ number }) => !out.includes(number))
        .map(({ number }) => ({ number, value })),
    );
  return { ...given, unread: null };
}

/** What asks about a grade, and how many things somebody did: "o Davi fez 2 trabalhos". */
const NO_GRADE = asWords(
  String.raw`(?:o|em|por|para|pra) ?que|(?:fez|fizeram|levou|entregou|trouxe) \d{1,2} (?:trabalho|prova|caderno|atividade|tarefa|teste|simulado)s?`,
);
/** What a request says, once its class is known: only the plainest ones, and nothing when it is none of
 * them. The grades are of the assessment it names or of the usual one. */
export function understand(
  text: string,
  students: readonly Student[],
  term: ClassTerm,
  usual: Part | undefined,
  /** It was said, and the browser wrote it. */
  heard = false,
): { reading: Reading | null; part: Part | undefined } {
  const named = withoutNamesV1(text.normalize('NFC'), students, { heard });
  const said = partIn(named, term);
  const part = said?.part ?? usual;
  const request = (said?.rest ?? named)
    // "Davi na prova 8", "o Davi do 7A tirou 8", without them, and "8 na nota do Davi".
    .replace(/(^|\s)(?:[nd][ao](?=\s{4,})|na nota(?= d[ao]\s))/giu, '$1')
    // "O 4 é 5": without its accent it would be the "e" between two students.
    .replace(/(^|\s)é(?=\s)/giu, '$1=')
    .replace(/(\d),(?=\d)/gu, '$1.')
    .replace(/\btodo mundo\b/giu, 'todos')
    .replaceAll('\n', ';');
  // Out loud nobody says where a question ends: the microphone guesses it. And "o Davi tirou 8?", written, is the
  // same grade: whoever takes it knows that it was asked.
  const words = plainV1(request.replace(/[?!]/gu, ' '));
  // "Pra prova" is of a day that nobody here knows.
  const lent = said ? null : lentIn(words);
  if (lent) return { reading: lent, part };
  const calendar = said ? null : calendarIn(words);
  if (calendar) return { reading: { ...NOTHING, ...calendar }, part };
  const way = wayIn(words);
  // "A recuperação paralela" is not the final one, and "ver o caderno hoje" is no page.
  const isOfPart = said && (RECOVERY_SAID.test(words) || way?.page === 'hoje');
  if (way && !isOfPart) return { reading: { ...NOTHING, ...way }, part };
  if (NO_GRADE.test(plainV1(named))) return { reading: null, part };
  const grades = gradesIn(request, words, students, part, heard);
  if (grades) return { reading: { ...NOTHING, ...grades }, part };
  return { reading: null, part };
}
