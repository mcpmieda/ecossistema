import { splitNameV1, type CloudItemV1 } from '../../../../shared/teachers/cloud-v1';
import { fileWordsV1, mainWordsV1 } from '../../../../shared/teachers/file-names-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';
import { fluent } from '../../home/speech';
import { bareOf } from './asks';

/* Which of the things on the page is called by what was said. They are told by their places in the list, from 1. */
type Named = Pick<CloudItemV1, 'name' | 'kind'>;
/** "As prova" is of the Provas. */
const oneOf = (word: string) => (word.length > 3 ? word.replace(/s$/u, '') : word);
const stemOf = ({ name, kind }: Named) => (kind === 'folder' ? name : splitNameV1(name)[0]);
/** "O 7º A" is the 7A of a name. */
const CLASS = /\b([6-9]) (?:ano )?([a-h])\b(?! \d)/gu;
const wordsIn = (text: string) => {
  const plain = (plainV1(text).match(/[a-z\d]+/gu) ?? []).join(' ');
  return mainWordsV1(bareOf(plain).replace(CLASS, '$1$2')).map(oneOf);
};
/** What a file is, as the school writes it in its name, the one that says the most last: "AVALIAÇÃO PARALELA" is a
 * paralela, and "a avaliação" is none of them. */
const KINDS: readonly (readonly [kind: string, words: RegExp])[] = [
  ['lista', /^lista$/u],
  ['atividade', /^(?:atividade|atv)$/u],
  ['avaliacao', /^(?:avaliacao|prova)$/u],
  ['sequencia', /^sequencia$/u],
  ['quiz', /^quiz$/u],
  ['simulado', /^simulado$/u],
  ['diagnostica', /^diagnostica$/u],
  ['paralela', /^paralela$/u],
  ['recuperacao', /^(?:recuperacao|recup)$/u],
];
/** From here on they say which, of the ones before. */
const OF_ANOTHER = KINDS.findIndex(([kind]) => kind === 'diagnostica');
type Told = {
  kind: string;
  /** The second one, of the third trimester, of the seventh year, for the A and the B. */
  nth: string;
  term: string;
  year: string;
  letters: string;
  /** The subject, a name, and whatever else. */
  more: readonly string[];
};
const YEAR_OF = /^([6-9])([a-h]?)$/u;
const LETTER = /^[a-h]$/u;
/** What a name tells, or what was told of it. */
function toldOf(text: string): Told {
  // "6o" is the sixth, and "ANO1" the year and a number.
  const words = fileWordsV1(
    text.replace(/(\d)o\b/giu, '$1 ').replace(/(?<=ano)(?=\d)/giu, ' '),
  ).map(oneOf);
  const told = { kind: '', nth: '', term: '', year: '', letters: '' };
  const more: string[] = [];
  words.forEach((word, at) => {
    const [before, after] = [words[at - 1] ?? '', words[at + 1] ?? ''];
    const kind = KINDS.findIndex(([, one]) => one.test(word));
    const [, year, letter] = YEAR_OF.exec(word) ?? [];
    if (kind >= 0 && !told.kind) told.kind = KINDS[kind]![0];
    else if (kind >= 0 && KINDS[kind]![0] === told.kind) return;
    // "Avaliação paralela" is one of them, and "a prova e a lista" are two.
    else if (kind >= OF_ANOTHER) told.kind = KINDS[kind]![0];
    else if (word === 'tri' || word === 'ano') return;
    // "7º ANO A E C": of the class, and no small word of the name.
    else if (
      LETTER.test(word) &&
      told.year &&
      (before === 'ano' || YEAR_OF.test(before) || LETTER.test(before))
    )
      told.letters += word;
    else if (/^[1-4]$/u.test(word) && !told.term && [before, after].includes('tri'))
      told.term = word;
    else if (/^\d{1,2}$/u.test(word) && !told.nth && KINDS.some(([, one]) => one.test(after)))
      told.nth = String(Number(word));
    else if (year && !told.year) [told.year, told.letters] = [year, letter!];
    else more.push(word);
  });
  // With a word before them, the ones that only go between others are left out also when there is nothing else.
  const [, ...main] = mainWordsV1(`nome ${more.join(' ')}`);
  return { ...told, more: main.filter((word) => word.length > 1 || /\d/u.test(word)) };
}
const isSame = (wanted: string, own: string) => !wanted || wanted === own;
/** Whether a name is of what was told. What it does not tell, as the class, is not against it. */
const isOf = (wanted: Told, own: Told) =>
  wanted.kind === own.kind &&
  isSame(wanted.nth, own.nth) &&
  isSame(wanted.term, own.term) &&
  isSame(wanted.year, own.year) &&
  (!own.letters || [...wanted.letters].every((one) => own.letters.includes(one))) &&
  wanted.more.every((word) =>
    own.more.some((one) => one === word || (word.length > 3 && one.startsWith(word))),
  );
/** The one of them whose name is in all of the others, which say something more: "a primeira atividade do oitavo", and
 * not the one that was made for a student. Of two subjects it is none. */
export function plainestIn(items: readonly Named[], found: readonly number[]): number | null {
  const more = found.map((n) => toldOf(stemOf(items[n - 1]!)).more);
  const at = more.findIndex((own, place) =>
    more.every(
      (other, index) =>
        index === place || (other.length > own.length && own.every((word) => other.includes(word))),
    ),
  );
  return found[at] ?? null;
}
/** "A próxima": the one after it of the same year, when they are counted; or the same one of another year. */
export function besideIn(
  items: readonly Named[],
  from: number,
  change: Partial<Pick<Told, 'year' | 'letters'>> & { step?: number },
): number | null {
  const own = toldOf(stemOf(items[from - 1]!));
  const { step = 0, ...other } = change;
  const wanted = { ...own, ...other, nth: own.nth && String(Number(own.nth) + step) };
  if (step && !own.nth) return null;
  const same = items.flatMap((item, at) => {
    const one = toldOf(stemOf(item));
    const isIt =
      item.kind === 'file' && at + 1 !== from && one.nth === wanted.nth && one.year === wanted.year;
    return isIt && isOf(wanted, one) && one.more.length === own.more.length ? [at + 1] : [];
  });
  return same.length === 1 ? same[0]! : null;
}
/** The ones that have all of these words in their names; of several, the one that is called only so. */
export function calledIn(items: readonly Named[], text: string): number[] {
  const wanted = wordsIn(text);
  if (!wanted.length) return [];
  const names = items.map((item) => wordsIn(stemOf(item)));
  const whole = names.flatMap((words, at) => (words.join() === wanted.join() ? [at + 1] : []));
  if (whole.length === 1) return whole;
  const told = toldOf(text);
  const isTold =
    told.kind !== '' && (told.nth + told.term + told.year !== '' || told.more.length > 0);
  const of = isTold
    ? items.flatMap((item, at) => (isOf(told, toldOf(stemOf(item))) ? [at + 1] : []))
    : [];
  // With any of these said, one that only has the same words is another.
  if (of.length || (isTold && told.nth + told.term + told.year !== '')) return of;
  return names.flatMap((words, at) =>
    wanted.every((word) => words.includes(word)) ? [at + 1] : [],
  );
}
const withoutZero = (word: string) => word.replace(/^0/u, '');
/** As `calledIn`, of a few that were just told: "a do sexto ano" is the one of the 6A, and "a do dia 30" the one that
 * was changed then or has it in the name. */
export function amongThese(items: readonly CloudItemV1[], text: string): number[] {
  const wanted = wordsIn(text).filter((word) => !['ano', 'dia', 'turma', 'sala'].includes(word));
  if (!wanted.length) return [];
  return items.flatMap((item, at) => {
    const changed = item.changedAt.slice(5, 10).split('-').filter(Boolean);
    const own = [...wordsIn(stemOf(item)), ...changed].map(withoutZero);
    const has = (word: string) =>
      own.includes(withoutZero(word)) ||
      (/^[6-9]$/u.test(word) &&
        own.some((one) => one.length === 2 && /^\d[a-h]$/u.test(one) && one.startsWith(word)));
    return wanted.every(has) ? [at + 1] : [];
  });
}
/** Whether one of the list was called by its name, all of it, and none of the others was: then it is sure. */
export function isNamedIn(text: string, item: Named, others: readonly Named[]): boolean {
  const said = new Set(wordsIn(fluent(text)));
  const isSaid = (words: readonly string[]) =>
    words.length > 0 && words.every((one) => said.has(one));
  const own = wordsIn(stemOf(item));
  if (!isSaid(own)) return false;
  return others.every((other) => {
    const words = wordsIn(stemOf(other));
    // "Prova" is said in "a prova do 7B", which is the one that is meant.
    return !isSaid(words) || (words.length < own.length && words.every((one) => own.includes(one)));
  });
}
/** "A do sexto ano", "a do dia 30/10", "a de arte": one of some requests that were just offered, when only it has that. */
export function choiceIn(text: string, choices: readonly string[]): string | null {
  if (!choices.length) return null;
  const as = (name: string): CloudItemV1 => ({ ...NOTHING, name });
  const said = bareOf((plainV1(fluent(text)).match(/[a-z\d]+/gu) ?? []).join(' '));
  const found = amongThese(choices.map(as), said.replace(WHICH, ''));
  return found.length === 1 ? choices[found[0]! - 1]! : null;
}
const WHICH = /^(?:(?:e|eh|quero|abre|ess[ea]|aquel[ea]|[oa]) )+/u;
const NOTHING: CloudItemV1 = {
  id: '',
  name: '',
  kind: 'folder',
  children: null,
  size: 0,
  changedAt: '',
  changedBy: null,
  version: '',
  web: null,
  program: null,
  canChange: false,
};
