import { plainV1 as plain } from '../../../../shared/teachers/names-v1';
import { soundOfV1 as soundOf } from '../../../../shared/teachers/sounds-v1';
import type { Student } from '../../school';
import { apart, soundsOf } from '../sounds';

/*
 * Whose a name in a list is. Whoever writes one leaves surnames out, shortens them and mistakes a letter: it is of a
 * student for sure when every word of it is in that name, in its order, and in no other of the class.
 */
type Word = { text: string; sound: string; isShort: boolean };
type Person = { student: Student; words: readonly Word[]; sounds: string };
/** Whoever a name may be of. Only of one of them it is `isSure`, and never when it is written another way. "Eduarda"
 * is whose first name it is, but only once the Maria Eduarda has a line of her own (`isFirst`). */
export type Found = { students: readonly Student[]; isSure: boolean; isFirst?: boolean };

const LINKS = new Set(['da', 'das', 'de', 'do', 'dos', 'e']);
/** What is written by the name and is not of it: "(novato)", "*". */
const BESIDE = /\([^)]*\)?|[*•]/gu;
/** "R." and "R" are any name that begins so, and "Mª" is one of them; "D'Ávila" is said "Ávila". */
function wordsOf(name: string): Word[] {
  const [last, first] = name.replace(BESIDE, ' ').split(',') as [string, string?];
  // "SOUZA, Ana Clara".
  const text = plain(first?.trim() ? `${first} ${last}` : last)
    .replaceAll('ª', '.')
    .replace(/\bd['’´`] ?/gu, '');
  return [...text.matchAll(/([a-z]+)(\.?)/gu)]
    .map(([, word, dot]) => ({
      text: word!,
      sound: soundOf(word!),
      isShort: dot !== '' || word!.length === 1,
    }))
    .filter((word) => !LINKS.has(word.text) || word.isShort)
    .filter(({ text: word, isShort }) => !(isShort && word === 'e'));
}
const isSaid = ({ text, sound, isShort }: Word, name: Word) =>
  name.text === text || name.sound === sound || (isShort && name.text.startsWith(text));
/** The last word of a long name may have been cut where its column ends. */
const LONG = 3;
/** Whether every word of what is written is in a name, one after the other, from its first one on or from any. */
function isIn(written: readonly Word[], names: readonly Word[], isFirst: boolean): boolean {
  let at = -1;
  return written.every((word, index) => {
    const from = at;
    const isCut = index >= LONG - 1 && index === written.length - 1;
    const one = isCut ? { ...word, isShort: true } : word;
    at = names.findIndex((name, place) => place > from && isSaid(one, name));
    return at >= 0 && !(isFirst && index === 0 && at > 0);
  });
}
/** Up to here it may be the same name with a letter or two mistaken. */
const NEAR = 0.3;
const FEW = 4;

export type Finder = {
  /** Whether it is the name of somebody here, or the beginning of it. */
  has: (name: string) => boolean;
  find: (name: string) => Found;
  /** Who is called the same, or almost, by the first name: the rest may be a mistake, and only the teacher knows. */
  like: (name: string) => readonly Student[];
};
/** Finds the students of a class, or of many, by how somebody else wrote their names. */
export function finderOf(students: readonly Student[]): Finder {
  const people = students.map((student): Person => {
    const words = wordsOf(student.name);
    return { student, words, sounds: soundsOf(student.name) };
  });
  const byFirst = new Map<string, Person[]>();
  for (const person of people) {
    const { text, sound } = person.words[0]!;
    for (const key of new Set([text, sound]))
      byFirst.set(key, [...(byFirst.get(key) ?? []), person]);
  }
  /** Those whose first name begins what is written. */
  const beginning = (words: readonly Word[]): readonly Person[] => {
    const { text, sound, isShort } = words[0]!;
    if (isShort) return people;
    return [...new Set([...(byFirst.get(text) ?? []), ...(byFirst.get(sound) ?? [])])];
  };
  const having = (words: readonly Word[]) =>
    words.length ? beginning(words).filter((one) => isIn(words, one.words, true)) : [];
  const found = (some: readonly Person[], isSure: boolean): Found => ({
    students: some.map(({ student }) => student),
    isSure,
  });
  return {
    has: (name) => having(wordsOf(name)).length > 0,
    like: (name) => {
      const [first] = wordsOf(name);
      if (!first || first.isShort) return [];
      // "Migel" is said another way for the letter that it lacks.
      const isLike = ({ text, sound }: Word) =>
        Math.min(apart(first.sound, sound, NEAR), apart(first.text, text, NEAR)) <= NEAR;
      const some = people.filter(({ words }) => isLike(words[0]!));
      return some.length > FEW ? [] : some.map(({ student }) => student);
    },
    find: (name) => {
      const words = wordsOf(name);
      const some = having(words);
      // "Maria Clara Souza" is who has just that name, letter by letter, beside a Maria Clara Souza Lima.
      const whole = some.filter(
        (one) =>
          one.words.length === words.length &&
          one.words.every(({ text }, at) => text === words[at]!.text),
      );
      const own = whole.length === 1 ? whole : some;
      const [only] = words;
      const also =
        own.length === 1 && words.length === 1
          ? people.filter((one) => one !== own[0] && one.words[1] && isSaid(only!, one.words[1]))
          : [];
      if (also.length) return { ...found([...own, ...also], false), isFirst: true };
      if (own.length) return found(own, own.length === 1);
      if (!words.length) return found([], false);
      const inside = people.filter((one) => isIn(words, one.words, false));
      if (inside.length) return found(inside, false);
      const sounds = soundsOf(words.map(({ text }) => text).join(' '));
      const near = people
        .map((one) => {
          const as = soundsOf(
            one.words
              .slice(0, words.length)
              .map(({ text }) => text)
              .join(' '),
          );
          return { one, far: Math.min(apart(sounds, one.sounds, NEAR), apart(sounds, as, NEAR)) };
        })
        .filter(({ far }) => far <= NEAR)
        .sort((a, b) => a.far - b.far);
      return found(
        near.slice(0, FEW).map(({ one }) => one),
        false,
      );
    },
  };
}
