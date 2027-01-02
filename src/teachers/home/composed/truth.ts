import { inDigitsV1 } from '../../../../shared/teachers/numbers-v1';
import { pointsText, SCHOOL } from '../../school';
import { classTold, type Known } from '../answers';
import { numbersFor } from '../asked';
import { begun, isEnding, nameOf, type Period } from '../measures';
import { nameIn, passingShare, round } from '../standing';
import type { Row, Series, Who } from './series';
import { rowsIn } from './series';

/*
 * What Claude writes on a page is only words: a name is the class and the number of somebody, and a number is of what the
 * page counted, by its place ("{a.1.v}") or as it was read. A sentence with a number that nobody has is not shown, and
 * of a student it has to be one of that student's: Claude has counted wrong before.
 */
/** A piece of a sentence, as it is shown. */
export type Said = { text: string; is: 'words' | 'number' | 'name'; who?: Who };
/** What was left out, for Claude to know. */
export type Lost = { text: string; why: string };
export type Truth = {
  /** What may be shown of a text, sentence by sentence; nothing when none of it may. */
  says: (text: string) => readonly Said[];
  lost: Lost[];
};

const NUMBER = /\d+(?:[.,]\d+)?/gu;
/** "8A", "9º ano", "o 2º", "1ª avaliação": what has a number in it and is no number. Of a student, the place they have is
 * one. */
const CALLED = /\b\d\s?º?\s?[A-H]\b|\b\d\s?[ºª°](?!\s?(?:lugar|d[ao]\s))/gu;
const numbersIn = (text: string): number[] =>
  (text.replace(CALLED, ' ').match(NUMBER) ?? []).map((one) => Number(one.replace(',', '.')));
/** Of how a lesson goes, and of nobody's grades: "dez minutos", "grupos de quatro". */
const OF_LESSON =
  /\b(?:\d+ (?:minutos?|min)\b|(?:grupos|duplas|trios|equipes|times|partes|etapas|passos) de \d+|(?:em|faça|monte|forme) \d+ (?:grupos|partes|etapas|passos|equipes|times|estações))\b/giu;
const ABOUT_SOMEBODY =
  /(?<!\p{L})(?:alun\p{L}*|estudant\p{L}*|menin\p{L}*|turmas?|quem|falt\p{L}*|pontos?|notas?|médias?|abaixo|acima|aprov\p{L}*|reprov\p{L}*)(?!\p{L})/iu;

const close = (one: number, other: number) => Math.abs(one - other) < 0.005;
/** A number of the page, and the same as it is written. */
const waysOf = (value: number) => [
  Math.abs(value),
  Math.abs(round(value)),
  Math.abs(Math.round(value)),
];

const refOf = (label: string, number: number | string) => `${label}:${number}`;
/** What is known of a class or of a student, in numbers, once somebody speaks of them. */
function factsIn(series: readonly Series[], known: Known) {
  const kept = new Map<string, readonly number[]>();
  const remember = (key: string, make: () => readonly number[]) => {
    const found = kept.get(key) ?? make();
    kept.set(key, found);
    return found;
  };
  const rowsOf = (isOf: (row: Row, set: { who?: Who; id: string }) => boolean) =>
    series.flatMap(({ sets }) =>
      sets.flatMap((set) =>
        set.rows.filter((row) => isOf(row, set)).flatMap(({ value }) => waysOf(value ?? 0)),
      ),
    );
  const isThem = (who: Who | undefined, label: string, number: number) =>
    who?.group.label === label && who.student.number === number;
  return {
    student: (label: string, number: number) =>
      remember(refOf(label, number), () => [
        number,
        ...numbersFor(
          { do: 'study', classes: [], who: [refOf(label, number)], when: '' },
          known,
        ).flatMap((line) => numbersIn(line.replace(/\{[^{}]*\}/gu, ' '))),
        ...rowsOf((row, set) => isThem(row.who, label, number) || isThem(set.who, label, number)),
      ]),
    group: (label: string) =>
      remember(label, () => {
        const groups = SCHOOL.classes.filter((one) => one.label === label);
        const periods = [
          ...begun().map(({ id }) => String(id) as Period),
          ...(isEnding() ? (['year'] as const) : []),
        ];
        return [
          ...groups.flatMap((group) => [
            group.room ?? 0,
            ...periods.flatMap((period) => numbersIn(classTold(group, period, known))),
          ]),
          ...rowsOf((row, set) => row.group?.label === label || set.id.startsWith(label)),
          // How many of it are in something that was counted.
          ...series.map(
            (one) => rowsIn(one).filter(({ who }) => who?.group.label === label).length,
          ),
        ];
      }),
  };
}
/** What is of the school, whoever it is said of. */
function ofSchool(): number[] {
  const { annualMaximumMilli: max, minimumApprovalMilli: min } = SCHOOL.points;
  return [
    SCHOOL.year,
    max / 1000,
    min / 1000,
    passingShare({ min, max }),
    SCHOOL.classes.length,
    ...SCHOOL.terms.flatMap((term) => [term.max, term.min, term.weeks ?? 0, term.week ?? 0]),
    ...SCHOOL.terms.flatMap(({ days }) => days ?? []),
  ];
}

/** "{a.n}", how many there are; "{a.all}", of how many; "{a.mean}"; "{a.1}", who the first is; "{a.1.v}", what they
 * have. */
const COUNTED = /^([a-z]\w*)\.(n|all|mean|\d+)(\.v)?$/iu;
export function countedIn(token: string, data: ReadonlyMap<string, Series>): Said | null {
  const [, name = '', what = '', ofValue] = COUNTED.exec(token) ?? [];
  const series = data.get(name);
  if (!series) return null;
  const rows = rowsIn(series);
  if (what === 'n') return { text: String(series.many), is: 'number' };
  if (what === 'all') return { text: String(series.all), is: 'number' };
  if (what === 'mean')
    return series.mean === null ? null : { text: series.textOf(round(series.mean)), is: 'number' };
  const row = rows[Number(what) - 1];
  if (!row) return null;
  return ofValue
    ? { text: row.text, is: 'number' }
    : { text: row.name, is: row.who ? 'name' : 'words', who: row.who };
}
/** Everybody that may be named at once, to be told apart by what they are called. */
function calledBy(token: string, known: Known): Said | null {
  const [, label, number] = /^(\w+):(\d+)$/u.exec(token) ?? [];
  const group = SCHOOL.classes.find((one) => one.label === label);
  const students = group ? known.grades[group.id]! : [];
  const student = students.find((one) => one.number === Number(number));
  return student && group
    ? { text: nameIn(student, students), is: 'name', who: { group, student } }
    : null;
}
/** "1 alunos" is not said. */
const ONE_OF = /^ (aluno|nota|falta|turma|aula|ponto)s(?!\p{L})/u;
const agreed = (pieces: readonly Said[]): readonly Said[] =>
  pieces.map((piece, at) =>
    piece.is === 'words' && pieces[at - 1]?.text === '1'
      ? {
          ...piece,
          text: piece.text.replace(ONE_OF, ' $1').replace(/^ avaliações(?!\p{L})/u, ' avaliação'),
        }
      : piece,
  );
const TOKEN = /\{([^{}]+)\}/gu;
/** With each sentence by itself, and the lines as they are. */
const SENTENCE = /(?:\{[^{}]*\}|[.!?]+(?=[^\s.!?])|[^.!?\n])+(?:[.!?]+|\n|$) *|\n/gu;
const sentencesIn = (text: string): readonly string[] => text.match(SENTENCE) ?? [];

const withNumbers = (text: string): Said[] =>
  text
    .split(/(?<![\p{L}\d])([+−-]?\d+(?:[.,]\d+)?%?)(?![\p{L}\dºª°])/u)
    .map((piece, at): Said => ({ text: piece, is: at % 2 ? 'number' : 'words' }))
    .filter((piece) => piece.text);

export function truthOf(
  data: ReadonlyMap<string, Series>,
  {
    known,
    told,
    asked,
    parts = [],
  }: {
    known: Known;
    /** What the tools said for this page, and what the teacher asked: with their numbers. */
    told: readonly string[];
    asked: string;
    /** How many things there are in each part of the page: "três jeitos". */
    parts?: readonly number[];
  },
): Truth {
  const series = [...data.values()];
  const facts = factsIn(series, known);
  const always = [...ofSchool(), ...numbersIn(inDigitsV1(asked)), ...parts];
  const sizes = series.flatMap(({ sets, all, many }) => [
    all,
    many,
    sets.length,
    ...sets.map(({ rows }) => rows.length),
  ]);
  const any = [
    ...sizes,
    ...told.flatMap((line) => numbersIn(line.replace(TOKEN, ' '))),
    ...series.flatMap((one) => [
      ...rowsIn(one).flatMap(({ value }) => waysOf(value ?? 0)),
      ...(one.mean === null ? [] : waysOf(one.mean)),
    ]),
  ];
  const names = new Set(
    SCHOOL.classes.flatMap(({ id }) => known.grades[id]!.map(({ name }) => name.split(' ')[0]!)),
  );
  const lost: Lost[] = [];
  const loses = (text: string, why: string) => {
    lost.push({ text: text.trim(), why });
    return [];
  };
  const saysOne = (sentence: string): readonly Said[] => {
    const pieces: Said[] = [];
    const whom: Who[] = [];
    for (const [at, piece] of sentence.split(TOKEN).entries()) {
      if (at % 2 === 0) {
        pieces.push(...withNumbers(piece));
        continue;
      }
      const found = calledBy(piece, known) ?? countedIn(piece, data);
      if (!found) return loses(sentence, `{${piece}} não existe`);
      pieces.push(found);
      if (found.who) whom.push(found.who);
    }
    const plain = inDigitsV1(sentence.replace(TOKEN, ' '));
    const named = /(?<=\p{Ll}[,;]? )\p{Lu}\p{Ll}+/gu;
    const isOfNobody = [...plain.matchAll(named)]
      .map(([name]) => name)
      .find((one) => names.has(one));
    if (isOfNobody) return loses(sentence, 'aluno se escreve {8A:4}, e não pelo nome');
    const labels = [...plain.matchAll(/\b(\d)\s?º?\s?([A-H])\b/gu)].map(([, a, b]) => `${a}${b}`);
    const isOfLesson = !whom.length && !labels.length && !ABOUT_SOMEBODY.test(plain);
    // In words, and of nobody, it is a way of speaking: "os dois se abraçam".
    const numbers = numbersIn(
      isOfLesson ? sentence.replace(TOKEN, ' ').replace(OF_LESSON, ' ') : plain,
    );
    const theirs = () => {
      if (whom.length)
        return [
          whom.length,
          ...whom.flatMap(({ group, student }) => [
            ...facts.student(group.label, student.number),
            ...labels.flatMap(facts.group),
          ]),
        ];
      return labels.length ? [...sizes, labels.length, ...labels.flatMap(facts.group)] : any;
    };
    const right = numbers.length ? [...always, ...theirs()] : [];
    const wrong = numbers.find((number) => !right.some((one) => close(one, number)));
    if (wrong === undefined) return agreed(pieces);
    const of = whom.length ? ' desse aluno' : '';
    return loses(
      sentence,
      `${pointsText(wrong).replace(/,0$/u, '')} não está em nada que se leu${of}`,
    );
  };
  /** Read once, whoever asks for it again. */
  const kept = new Map<string, readonly Said[]>();
  const says = (text: string) => {
    const found = kept.get(text) ?? sentencesIn(text).flatMap(saysOne);
    kept.set(text, found);
    return found;
  };
  return { lost, says };
}
/** As it is read out or told, in one line. */
export const plainOf = (said: readonly Said[]) =>
  said
    .map(({ text }) => text)
    .join('')
    .trim();
/** What each class is called, for a row that is asked for by it. */
export const isRow = (row: Row, at: string, place: number) => {
  const [, label, number] = /^\{?(\w+):(\d+)\}?$/u.exec(at) ?? [];
  if (label) return row.who?.group.label === label && row.who.student.number === Number(number);
  return row.id === at || String(place) === at || (!!row.group && nameOf(row.group) === at);
};
