import { SCHOOL, type SchoolClass } from '../../school';
import type { Known } from '../answers';
import { nameOf } from '../measures';
import { nameIn, round } from '../standing';
import {
  claimsIn,
  inNumbers,
  isAbout,
  isGuess,
  isLoose,
  isOfOther,
  isPlace,
  periodIn,
  wayOf,
} from './claims';
import { factsIn } from './facts';
import { ROWS_OF, type Row, type Series, type SetOf, type Unit, type Who } from './series';

/*
 * What Claude writes on a page is only words: a name is the class and the number of somebody, and a number is of what the
 * page counted, by its place ("{a.1.v}"). Each one knows whose it is and what it is of. A number that it writes by itself
 * has to be one that the page knows, of the same thing and of the same person; otherwise the sentence is not shown.
 * Claude has counted wrong before.
 */
/** A piece of a sentence, as it is shown. */
export type Said = {
  text: string;
  is: 'words' | 'number' | 'name';
  who?: Who;
  /** Of a number, whose it is, and what of. */
  group?: SchoolClass;
  unit?: Unit;
  period?: Series['period'];
};
/** What was left out, for Claude to know. */
export type Lost = { text: string; why: string };
/** Who it is said of, when the sentence does not say: the row that it is beside. */
export type Of = { who?: Who; group?: SchoolClass };
export type Truth = {
  /** What may be shown of a text, sentence by sentence; nothing when none of it may. */
  says: (text: string, of?: Of) => readonly Said[];
  lost: Lost[];
};

/** "{a.n}", how many there are; "{a.all}", of how many; "{a.mean}"; "{a.1}", who the first is; "{a.1.v}", what they
 * have. */
const COUNTED = /^([a-z]\w*)\.(n|all|mean|\d+)(\.v)?$/iu;
export function countedIn(token: string, data: ReadonlyMap<string, Series>): Said | null {
  const [, name = '', what = '', ofValue] = COUNTED.exec(token) ?? [];
  const series = data.get(name);
  if (!series) return null;
  const unit = ROWS_OF[series.by];
  const { period } = series;
  if (what === 'n') return { text: String(series.many), is: 'number', unit, period };
  if (what === 'all') return { text: String(series.all), is: 'number', unit };
  const of = series.by === 'bands' ? '%' : series.unit;
  if (what === 'mean')
    return series.mean === null
      ? null
      : { text: series.textOf(round(series.mean)), is: 'number', unit: of, period };
  const sets = series.sets.flatMap((set) => set.rows.map((row) => ({ row, set })));
  const { row, set } = sets[Number(what) - 1] ?? {};
  if (!row) return null;
  const whose = whoseIn(row, set);
  if (ofValue)
    return row.value === null
      ? null
      : { ...whose, text: row.text, is: 'number', unit: series.unit, period };
  return { ...whose, text: row.name, is: row.who ? 'name' : 'words' };
}
function calledBy(token: string, known: Known): Said | null {
  const [, label, number] = /^(\w+):(\d+)$/u.exec(token) ?? [];
  const group = SCHOOL.classes.find((one) => one.label === label);
  const students = group ? known.grades[group.id]! : [];
  const student = students.find((one) => one.number === Number(number));
  return student && group
    ? { text: nameIn(student, students), is: 'name', who: { group, student } }
    : null;
}

/** "{8A:4|ele|ela}": of the two words, the one that is of who it is. Claude never knows which. */
const EITHER = /^([^|]+)\|([^|]*)\|([^|]*)$/u;
function wordOf(token: string, find: (token: string) => Said | null): Said | null {
  const [, ref = '', his = '', hers = ''] = EITHER.exec(token) ?? [];
  const who = find(ref.trim())?.who;
  return who ? { text: who.student.sex === 'F' ? hers : his, is: 'words', who } : null;
}

/** "1 alunos" is not said. */
const ONE_OF = /^(\*{0,2}) (aluno|nota|falta|turma|aula|ponto)s(?!\p{L})/u;
const agreed = (pieces: readonly Said[]): readonly Said[] =>
  pieces.map((piece, at) =>
    piece.is === 'words' && pieces[at - 1]?.text === '1'
      ? {
          ...piece,
          text: piece.text.replace(ONE_OF, '$1 $2').replace(/^ avaliações(?!\p{L})/u, ' avaliação'),
        }
      : piece,
  );
const TOKEN = /\{([^{}]+)\}/gu;
const ENDS = new Set(['.', '!', '?', '\n']);
/** With each sentence by itself: a point inside "{a.1}" or "9.5" ends none. */
function sentencesIn(text: string): string[] {
  const all: string[] = [];
  let from = 0;
  let isInside = false;
  for (let at = 0; at < text.length; at += 1) {
    const letter = text[at]!;
    if (letter === '{' || letter === '}') isInside = letter === '{';
    const isEnd = letter === '\n' || /^[\s"”)*]*$/u.test(text[at + 1] ?? '');
    if (isInside || !ENDS.has(letter) || !isEnd) continue;
    while (/[\s"”)*]/u.test(text[at + 1] ?? '') && text[at + 1] !== '\n') at += 1;
    all.push(text.slice(from, at + 1));
    from = at + 1;
  }
  return from < text.length ? [...all, text.slice(from)] : all;
}
const withNumbers = (text: string): Said[] =>
  text
    .split(/(?<![\p{L}\d])([+−-]?\d+(?:[.,]\d+)?%?)(?![\p{L}\dºª°])/u)
    .map((piece, at): Said => ({ text: piece, is: at % 2 ? 'number' : 'words' }))
    .filter((piece) => piece.text);

/** The names of the students, each with all that goes with it: "Clarice" alone is one of them, and "Clarice Lispector" is
 * of nobody here. */
function namesOf({ grades }: Known) {
  const all = new Map<string, Set<string>>();
  for (const { name } of SCHOOL.classes.flatMap(({ id }) => grades[id]!)) {
    const [first = '', ...others] = name.split(' ');
    const own = all.get(first) ?? new Set<string>();
    for (const one of others) own.add(one);
    all.set(first, own);
  }
  return all;
}
const OF_MONTH = 'o número é de outro período: as faltas são do mês, e o resto é do when';
const NAMED = /(?<!\p{L})(\p{Lu}\p{Ll}+)(?: (?:d[aeo]s? )?(\p{Lu}\p{Ll}+))?/gu;

export function truthOf(
  data: ReadonlyMap<string, Series>,
  from: {
    known: Known;
    /** What the tools said for this page, and what the teacher asked. */
    told: readonly string[];
    asked: string;
    /** How many things there are in each part of the page: "três jeitos". */
    parts: readonly number[];
  },
): Truth {
  const { known } = from;
  const facts = factsIn([...data.values()], from);
  const names = namesOf(known);
  const lost: Lost[] = [];

  /** The pieces of a sentence; a word when one of them is of nothing. */
  const piecesOf = (sentence: string): readonly Said[] | string => {
    const pieces: Said[] = [];
    for (const [at, piece] of sentence.split(TOKEN).entries()) {
      const find = (token: string) => calledBy(token, known) ?? countedIn(token, data);
      const found = at % 2 ? (find(piece) ?? wordOf(piece, find)) : null;
      if (at % 2 && !found) return `{${piece}} não existe`;
      pieces.push(...(found ? [found] : withNumbers(piece)));
    }
    return pieces;
  };
  const isNamed = (text: string) =>
    [...text.matchAll(NAMED)].some(([, first = '', next]) => {
      const own = names.get(first);
      return own !== undefined && (next === undefined || own.has(next));
    });
  /** Why a number of the page is not of who is spoken of, or of what; nothing when it is. */
  const whyNot = (
    { who, group, unit, text }: Said,
    after: string,
    { students, classes }: Named,
    way: number,
  ): string | null => {
    const [claim] = claimsIn(inNumbers(`1${after}`));
    if (unit && claim?.unit && claim.unit !== unit && !isAlso(unit, claim.unit))
      return `${text} é de ${unit}, e não de ${claim.unit}`;
    const isOther = who && students.length && !students.some((one) => isSame(one, who));
    if (isOther) return `${text} é de outro aluno`;
    if (!who && group && classes.length && !students.length && !classes.includes(group.label))
      return `${text} é de outra turma`;
    const isWrongWay = (way > 0 && text.startsWith('−')) || (way < 0 && text.startsWith('+'));
    return isWrongWay ? `${text} foi para o outro lado` : null;
  };
  /** Why a sentence may not be shown, by what it says with no reference; nothing when it may. */
  const whyNotSaid = (words: string, { isOwn, of, way }: Spoken & { isOwn: boolean }) => {
    const plain = inNumbers(words);
    if (isNamed(words)) return 'aluno se escreve {8A:4}, e não pelo nome';
    if (of.students.length && isOwn && isPlace(plain))
      return 'o lugar que um aluno tem na turma ninguém contou';
    const [one, ...others] = of.students;
    if (one && !others.length && isOfOther(plain, one.student.sex))
      return 'você não sabe se é ele ou ela: escreva {8A:4|ele|ela}, e a página põe a palavra certa';
    if (one && isGuess(plain))
      return 'nenhum dado mostra como o aluno é, nem por quê: diga como pergunta ou sugestão';
    if (!one && !of.classes.length && !isAbout(plain)) return null;
    if (isLoose(plain)) return 'conta de cabeça: use {a.n}, {a.all} e {a.mean}';
    const claims = claimsIn(plain);
    if (periodIn(plain) && claims.some(({ unit }) => unit === 'falta')) return OF_MONTH;
    const wrong = claims.find((claim) => !facts.isTrue(claim, of, way));
    if (!wrong) return null;
    const whose = of.students.length ? 'desse aluno' : 'de nada que se contou';
    return `${String(wrong.value).replace('.', ',')} não é ${whose}: use a referência, como {a.1.v}`;
  };
  /** One sentence, and who it was of: the next may go on about them. */
  const saysOne = (sentence: string, before: Named): { said: readonly Said[]; of: Named } => {
    const pieces = piecesOf(sentence);
    const loses = (why: string) => {
      lost.push({ text: sentence.trim(), why });
      return { said: [], of: before };
    };
    if (typeof pieces === 'string') return loses(pieces);
    const words = sentence.replace(TOKEN, ' ').replaceAll('**', '');
    const own = spokenIn(pieces, words);
    const isOwn = own.students.length + own.classes.length > 0;
    const of = isOwn ? own : before;
    const way = wayOf(inNumbers(words));
    const wrong = pieces.flatMap((piece, at) =>
      piece.unit ? (whyNot(piece, pieces[at + 1]?.text ?? '', of, way) ?? []) : [],
    );
    const when = periodIn(inNumbers(words));
    const isElsewhen = pieces.some(({ period }) => when && period && period !== when);
    if (isElsewhen)
      return loses('o número é de outro período: faltas são do mês, e o resto é do when');
    const why = wrong[0] ?? whyNotSaid(words, { isOwn, of, way });
    return why ? loses(why) : { said: agreed(way ? pieces.map(unsigned) : pieces), of };
  };
  /** Read once, whoever asks for it again. */
  const kept = new Map<string, readonly Said[]>();
  const says: Truth['says'] = (text, { who, group } = {}) => {
    const key = `${who ? idOf(who) : (group?.label ?? '')}\n${text}`;
    const found = kept.get(key);
    if (found) return found;
    let of: Named = { students: who ? [who] : [], classes: group ? [group.label] : [] };
    const all = sentencesIn(text).flatMap((sentence) => {
      const one = saysOne(sentence, of);
      of = one.of;
      return one.said;
    });
    kept.set(key, all);
    return all;
  };
  return { lost, says };
}
/** Who a sentence is of, and which way it says that they went. */
type Named = { students: readonly Who[]; classes: readonly string[] };
type Spoken = { of: Named; way: number };
const idOf = ({ group, student }: Who) => `${group.label} ${student.number}`;
const isSame = (one: Who, other: Who) => idOf(one) === idOf(other);
/** Who and which classes a sentence names. */
function spokenIn(pieces: readonly Said[], words: string): Named {
  const named = pieces.filter(({ is, unit }) => is !== 'number' && !unit);
  const said = [...words.matchAll(/(?<![\p{L}\d])([6-9])\s?º?\s?([A-H])(?!\p{L})/gu)];
  return {
    students: named.flatMap(({ who }) => who ?? []),
    classes: [
      ...new Set([
        ...said.map(([, year, letter]) => `${year}${letter}`),
        ...named.flatMap(({ who, group }) => (who || !group ? [] : group.label)),
      ]),
    ],
  };
}
/** An assessment is called a grade too. */
const isAlso = (unit: Unit, other: Unit) =>
  [unit, other].every((one) => one === 'nota' || one === 'avaliação' || one === 'ponto');
/** "Caiu −27%" is said without the sign. */
const unsigned = (piece: Said): Said =>
  piece.unit === '%' ? { ...piece, text: piece.text.replace(/^[+−]/u, '') } : piece;

/** Who a row is of: of what somebody has one by one, all of them. */
export const whoseIn = (row: Row, set?: SetOf): Of => ({
  who: row.who ?? set?.who,
  group: row.group ?? set?.group,
});
/** As it is read out or told, in one line. */
export const plainOf = (said: readonly Said[]) =>
  said
    .map(({ text }) => text)
    .join('')
    .trim();
/** Whether a row is the one that is asked for: by its place, "8A" or "8A:4". */
export const isRow = (row: Row, at: string, place: number) => {
  const [, label, number] = /^\{?(\w+):(\d+)\}?$/u.exec(at) ?? [];
  if (label) return row.who?.group.label === label && row.who.student.number === Number(number);
  return row.id === at || String(place) === at || (!!row.group && nameOf(row.group) === at);
};
