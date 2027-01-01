import { plainV1 } from '../../../shared/teachers/names-v1';
import type { ActionV1 } from '../../../shared/teachers/assistant-v1';
import { classOf, pointsText, type Mark, type Part, type Student } from '../school';
import type { Shown } from './assistant';
import { NAMED } from './hearing';
import { capital, nameOf as classNameOf } from './measures';
import { nameIn } from './standing';

/*
 * "Não, foi a Camila", right after "o Davi tirou 7": the grade that waits is of somebody else. What puts it right takes
 * it from who it was not, and who only comes too, "a Camila também", is added. A grade with the wrong student is the worst
 * that can happen: when it is not sure who leaves it is asked, and what is not read whole here goes to Claude.
 */
/** The grades that wait, by the number in the call, and whose the last ones that were said are. */
export type Waiting = {
  label: string;
  /** The assessment they are of. */
  part: string;
  marks: ReadonlyMap<number, Mark>;
  last: readonly number[];
  /** The most the assessment is worth. */
  max: number;
  nameOf: (number: number) => string;
  isThere: (number: number) => boolean;
};
/** Who waits for a grade no more, and who gets one: of more than one number, it is asked which. */
export type Fix = {
  outs: readonly number[];
  puts: readonly { who: readonly number[]; value: Mark }[];
};
/** What is asked when it is not sure, with what each answer does and whom it is called by. */
export type Doubt = {
  line: string;
  ways: readonly { label: string; of?: number; fix: Fix }[];
};

/** The grades on the page that wait for a yes, and the ones that cannot go in as they were said. */
export function waitingIn(
  { group, marks, wrong, last }: Shown,
  students: readonly Student[],
  { name, max }: Pick<Part, 'name' | 'max'>,
): Waiting {
  const numbered = new Map(students.map((student) => [student.number, student]));
  const all = new Map(
    students.flatMap(({ id, number }): [number, Mark][] => {
      const over = wrong.get(id);
      if (marks.has(id)) return [[number, marks.get(id)!]];
      return typeof over === 'number' ? [[number, over]] : [];
    }),
  );
  const said = students.filter(({ id, number }) => last.includes(id) && all.has(number));
  return {
    label: classOf(group).label,
    part: name,
    marks: all,
    // With only one there is no other to be put right.
    last: all.size === 1 ? [...all.keys()] : said.map(({ number }) => number),
    max: max ?? 0,
    nameOf: (number) => nameIn(numbered.get(number)!, students),
    isThere: (number) => numbered.has(number),
  };
}
/** What is put right, as Claude would say it. */
export function asAction({ outs, puts }: Fix, group: string): ActionV1<'grade'> {
  const own = classOf(group);
  const refOf = (number: number) => `${own.label}:${number}`;
  return {
    do: 'grade',
    class: classNameOf(own),
    part: '',
    when: '',
    marks: [
      ...outs.map((number) => ({ who: refOf(number), value: 'tirar' as const })),
      ...puts.map(({ who, value }) => ({
        who: who.map(refOf).join('|'),
        value: value ?? ('apagar' as const),
      })),
    ],
    rest: null,
    all: false,
    except: [],
    doubt: '',
  };
}

const any = (...ways: string[]) => `(?:${ways.join('|')})`;
const maybe = (...ways: string[]) => `(?:${any(...ways)} )?`;
const way = (...pieces: string[]) => new RegExp(`^${pieces.join('')}$`, 'u');
/** "O", "da", "pela", and "a do" of a grade. */
const ARTICLE = '(?:(?:para|pra|por|de|com) )?(?:a (?=d[ao] ))?(?:(?:pel|pr|[dn])?[ao] )?';
const WHO = String.raw`${ARTICLE}(#\d+(?:\|#\d+)*)`;
const GRADE = String.raw`(\d{1,3}(?:\.\d{1,2})?(?: e mei[oa])?|nao fez|faltou|nf)(?: pontos?)?`;
/** "Foi", "é", "quem tirou foi", "a nota era". */
const IS = any(
  '(?:(?:quem )?(?:tirou|fez) )?(?:foi|era|eh)',
  '(?:a |essa )?nota (?:foi|era|eh)',
  'quis dizer',
);
const GOT = any('tirou', 'ficou(?: com)?', 'teve', 'fez', 'levou', 'foi', 'era', 'eh', 'com');
const AROUND = any('e', 'ah', 'ai', 'mas', 'opa', 'ops', 'epa', 'eita', 'robo', 'espera', 'so');
/** What says that something was wrong. */
const WRONG = any(
  'nao|errado|(?:foi )?engano|corrig[a-z]+|correcao|quer dizer|alias|digo|na verdade|perdao|desculpa|falei errado',
  '(?:eu )?(?:me )?(?:errei|enganei|confundi|troquei)(?: o nome)?',
);
const BEGINS = new RegExp(`^(?:${AROUND} )*${WRONG} (?:(?:${AROUND}|${WRONG}) )*`, 'u');
const STARTS = new RegExp(`^(?:${AROUND} )+`, 'u');

/** "Foi a Camila", "a Camila que tirou", "foi a Camila que tirou 9". */
const ONE = way(maybe(IS), WHO, `(?: (?:que|quem) ${GOT})?`, `(?: (?:${GOT} )?${GRADE})?`);
const IS_SAID = new RegExp(`^${IS} `, 'u');
/** "(Não) é o Davi, é a Camila", "(não) o Davi, a Camila": who it was not comes first. */
const NOT_THIS = way(maybe(IS), WHO, ' ', maybe('mas', 'e sim', 'sim'), maybe(IS), WHO);
/** "A Camila, e não o Davi", "a Camila no lugar do Davi" and "o Davi não, a Camila": who waits is who it was not. */
const INSTEAD = any('(?:e )?nao(?: foi| era| eh)?', '(?:em vez|ao inves|no lugar)');
const THIS_NOT = way(maybe(IS), WHO, ` ${INSTEAD} `, WHO);
/** "Troca o Davi pela Camila", "passa a nota do Davi pra Camila", "tira o Davi e põe a Camila". */
const NOTE = maybe('(?:a )?(?:nota|nome)');
const MOVES = way('(?:troc|mud|pass|tir)[a-z]* ', NOTE, WHO, ' (?:e (?:poe|bota|coloca) )?', WHO);
/** "Foi 8 e meio" and, after a no, "8 e meio" or "ela tirou 8". */
const VALUE = way(maybe(IS), maybe('(?:a )?nota', `(?:ele|ela)(?: ${GOT})?`), GRADE);
/** "Muda pra 8 e meio". */
const TURNS = way('(?:mud|troc|pass)[a-z]* (?:para|pra|por) ', GRADE);
/** "O Davi foi 8". */
const OF_ONE = way(maybe(IS), WHO, `(?: que)? ${GOT} `, GRADE);
/** "Tira o Davi", "o Davi não", "menos o Davi". */
const LEAVES = [
  way('(?:tir|remov|apag|exclu|cancel|esquec|descart)[a-z]* ', NOTE, WHO),
  way(WHO, ' nao'),
  way('(?:menos|sem) ', WHO),
];
const TOO = [way(maybe('foi'), WHO, ' tambem'), way('tambem ', maybe('foi'), WHO)];

const gradeOf = (said: string): Mark => {
  if (!/^\d/u.test(said)) return 'NF';
  const [points, half] = said.split(' e ');
  return Number(points) + (half ? 0.5 : 0);
};
const written = (mark: Mark) => (typeof mark === 'number' ? pointsText(mark) : 'não fez');
const numbersIn = (who: string) => who.slice(1).split('|#').map(Number);
/** The words, each student of the class as "#27"; null when somebody of another class is named. */
function wordsOf(masked: string, { label, isThere }: Waiting): string | null {
  const isOwn = (who: string) => who.split('|').every((one) => one.startsWith(`{${label}:`));
  if (![...masked.matchAll(NAMED)].every(([who]) => isOwn(who))) return null;
  return (
    plainV1(masked.replace(/(?<!\p{L})é(?!\p{L})/giu, 'eh'))
      .replace(/\{\w+:(\d+)\}/gu, '#$1')
      .replace(/(\d),(?=\d)/gu, '$1.')
      .replace(/[^a-z\d#|.]+|\.(?!\d)/gu, ' ')
      // "O 27" is the 27 of the call; "foi 8", "o 8 e meio" and "muda o Davi pra 9" are grades.
      .replace(/(?<=(?:^| )(?:pel|[dn])?[ao] )\d{1,2}(?![\d.]| e mei)/gu, (number) =>
        isThere(Number(number)) ? `#${number}` : number,
      )
      .trim()
  );
}

const fits = (value: Mark, { max }: Waiting) => typeof value !== 'number' || value <= max;
/** The one of these that waits, when it is only one. */
function waitingOf(who: string | undefined, { marks }: Waiting): number | null {
  const [one, ...more] = who ? numbersIn(who).filter((number) => marks.has(number)) : [];
  return one === undefined || more.length ? null : one;
}
/** The grade goes from one to the other, who may have another one waiting already. */
function goes(
  { marks, nameOf }: Waiting,
  from: number,
  to: string,
  value: Mark = marks.get(from)!,
): Fix | Doubt {
  const who = numbersIn(to);
  const [one] = who;
  const own = who.length === 1 ? marks.get(one!) : undefined;
  const fixTo = (mark: Mark) => ({ outs: [from], puts: [{ who, value: mark }] });
  if (own === undefined || own === value) return fixTo(value);
  return {
    line: `Qual é a nota de ${nameOf(one!)}?`,
    ways: [value, own].map((mark) => ({ label: capital(written(mark)), fix: fixTo(mark) })),
  };
}
/** Of the last one that was said; of several, it is asked. */
function ofLast(
  { last, nameOf }: Waiting,
  line: string,
  fixOf: (of: number) => Fix | Doubt,
): Fix | Doubt | null {
  const [one, ...more] = last;
  if (one === undefined) return null;
  if (!more.length) return fixOf(one);
  const ways = last.flatMap((of) => {
    const fix = fixOf(of);
    return 'ways' in fix ? [] : [{ label: nameOf(of), of, fix }];
  });
  return ways.length === last.length ? { line, ways } : null;
}

/** What was said, without the words that deny what was there before (`isWrong`). */
type Said = { said: string; isWrong: boolean };
/** Each way to put it right: nothing when it is not said so, and null when it is, and is not sure. */
type Way = (said: Said, waiting: Waiting) => Fix | Doubt | null | undefined;
const fromOneToOther: Way = ({ said, isWrong }, waiting) => {
  const [, moved, to] = MOVES.exec(said) ?? [];
  const [, not, but] = (isWrong && NOT_THIS.exec(said)) || [];
  const [, one, other] = THIS_NOT.exec(said) ?? [];
  const [wrong, right] = waitingOf(other, waiting) === null ? [one, other] : [other, one];
  const into = to ?? but ?? right;
  if (!into) return undefined;
  const from = waitingOf(moved ?? not ?? wrong, waiting);
  return from === null || numbersIn(into).includes(from) ? null : goes(waiting, from, into);
};
const leaving: Way = ({ said }, waiting) => {
  const out = waitingOf(LEAVES.map((one) => one.exec(said)?.[1]).find(Boolean), waiting);
  return out === null ? undefined : { outs: [out], puts: [] };
};
const coming: Way = ({ said }, waiting) => {
  const too = TOO.map((one) => one.exec(said)?.[1]).find(Boolean);
  if (!too) return undefined;
  const [value, ...others] = new Set(waiting.last.map((number) => waiting.marks.get(number)!));
  if (value === undefined || others.length || waitingOf(too, waiting) !== null) return null;
  return { outs: [], puts: [{ who: numbersIn(too), value }] };
};
const ofWhoIsNamed: Way = ({ said }, waiting) => {
  const [, who, grade = ''] = OF_ONE.exec(said) ?? [];
  const own = waitingOf(who, waiting);
  if (own === null) return undefined;
  const value = gradeOf(grade);
  return fits(value, waiting) ? { outs: [], puts: [{ who: [own], value }] } : null;
};
const anotherGrade: Way = ({ said, isWrong }, waiting) => {
  const grade = TURNS.exec(said)?.[1] ?? VALUE.exec(said)?.[1];
  if (!grade || !(isWrong || IS_SAID.test(said) || TURNS.test(said))) return undefined;
  const value = gradeOf(grade);
  if (!fits(value, waiting)) return null;
  return ofLast(waiting, `De quem é ${written(value)}?`, (of) => ({
    outs: [],
    puts: [{ who: [of], value }],
  }));
};
/** "Não, a Camila tirou 5", after "o Davi tirou 7": the other may have been wrong, or she is one more. */
function orOneMore({ last, nameOf }: Waiting, who: readonly number[], value: Mark): Doubt | null {
  const called = nameOf(who[0]!);
  const fixWith = (...outs: number[]): Fix => ({ outs, puts: [{ who, value }] });
  const [one, ...more] = last;
  if (one === undefined) return null;
  if (!more.length)
    return {
      line: `Tiro a nota de ${nameOf(one)}?`,
      ways: [
        { label: `Sim, só ${called}, ${written(value)}`, fix: fixWith(one) },
        { label: 'Não, as duas notas', fix: fixWith() },
      ],
    };
  return {
    line: `Quem sai, para ${called} entrar?`,
    ways: [
      ...last.map((of) => ({ label: nameOf(of), of, fix: fixWith(of) })),
      { label: 'Ninguém', fix: fixWith() },
    ],
  };
}
const ofSomebodyElse: Way = ({ said, isWrong }, waiting) => {
  const { marks, last, nameOf } = waiting;
  const [, named, grade] = ONE.exec(said) ?? [];
  const isSaid = IS_SAID.test(said);
  if (!named || !(isWrong || isSaid)) return undefined;
  const who = numbersIn(named);
  if (last.some((number) => who.includes(number))) return null;
  const value = grade === undefined ? undefined : gradeOf(grade);
  if (value !== undefined && !fits(value, waiting)) return null;
  const isAnother = last.some((number) => marks.get(number) !== value);
  if (value !== undefined && !isSaid && isAnother) return orOneMore(waiting, who, value);
  const line = `Quem sai, para ${nameOf(who[0]!)} entrar?`;
  return ofLast(waiting, line, (of) => goes(waiting, of, named, value));
};
const WAYS = [fromOneToOther, leaving, coming, ofWhoIsNamed, anotherGrade, ofSomebodyElse];

/** What a request puts right of the grades that wait; null when it does not, or not all of it is understood. `masked` has
 * each name as "{6A:4}". */
export function fixIn(masked: string, waiting: Waiting): Fix | Doubt | null {
  const words = wordsOf(masked, waiting);
  if (!words) return null;
  const isWrong = BEGINS.test(`${words} `);
  const said = `${words} `.replace(isWrong ? BEGINS : STARTS, '').trim();
  for (const one of WAYS) {
    const found = one({ said, isWrong }, waiting);
    if (found !== undefined) return found;
  }
  return null;
}
