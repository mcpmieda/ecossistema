import { splitNameV1, type CloudItemV1 } from '../../../../shared/teachers/cloud-v1';
import { mainWordsV1 } from '../../../../shared/teachers/file-names-v1';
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
/** The ones that have all of these words in their names; of several, the one that is called only so. */
export function calledIn(items: readonly Named[], text: string): number[] {
  const wanted = wordsIn(text);
  if (!wanted.length) return [];
  const names = items.map((item) => wordsIn(stemOf(item)));
  const whole = names.flatMap((words, at) => (words.join() === wanted.join() ? [at + 1] : []));
  if (whole.length === 1) return whole;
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
