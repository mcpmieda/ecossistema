import { plainV1 } from './names-v1';

/*
 * The words of the name of a file, or of how it is said: "terceiro trimestre", "3º TRI" and "III TRIMESTRE" are the
 * same one.
 */
const SAME_V1: Readonly<Record<string, string>> = {
  primeiro: '1',
  primeira: '1',
  segundo: '2',
  segunda: '2',
  terceiro: '3',
  terceira: '3',
  quarto: '4',
  quarta: '4',
  sexto: '6',
  setimo: '7',
  oitavo: '8',
  nono: '9',
  ii: '2',
  iii: '3',
  iv: '4',
  trimestre: 'tri',
  bimestre: 'bim',
};
/** What is counted in the name of a file: beside one of them, "I" is a number. */
const PARTS_V1 = new Set(
  'tri bim unidade semestre etapa atividade atv avaliacao prova simulado quiz sequencia'.split(' '),
);
export function fileWordsV1(text: string): string[] {
  const words: string[] = plainV1(text).match(/[a-z\d]+/gu) ?? [];
  const same = words.map((word) => SAME_V1[word] ?? word);
  return same.map((word, at) =>
    word === 'i' && (PARTS_V1.has(same[at + 1] ?? '') || PARTS_V1.has(same[at - 1] ?? ''))
      ? '1'
      : word,
  );
}
/** What goes between the words of a name, and is said or not. */
const BETWEEN_V1 = new Set('a o as os e de da do das dos em na no para pra'.split(' '));
/** The same, without what goes between them, when there is anything else. */
export function mainWordsV1(text: string): string[] {
  const words = fileWordsV1(text);
  const main = words.filter((word) => !BETWEEN_V1.has(word));
  return main.length ? main : words;
}
/** Whether a name has all of what is looked for, be it a piece of a word; a number that was said is a whole one. */
export function isNamedV1(name: string, text: string): boolean {
  const own = fileWordsV1(name);
  const whole = own.join(' ');
  const typed = new Set<string>(plainV1(text).match(/[a-z\d]+/gu) ?? []);
  return mainWordsV1(text).every((word) =>
    /^\d/u.test(word) && !typed.has(word)
      ? own.some((one) => one === word || /^\d[a-z]$/u.test(one.replace(word, '0')))
      : whole.includes(word),
  );
}
