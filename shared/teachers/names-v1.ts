/*
 * The students of a class in what a teacher says, by name or by the number in the call. Each name becomes
 * the number before anybody else reads the request.
 */
type NamedV1 = { readonly number: number; readonly name: string };

/** Letter by letter the same size as the text, so what is found in one is in the same place in the
 * other. */
export const plainV1 = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/gu, '')
    .toLowerCase();

const LINKS = new Set(['da', 'das', 'de', 'do', 'dos', 'e']);
/** As it is heard: "Thessalya" and "Tessália", "Jhenny" and "Jeni" are the same. */
const soundOf = (word: string) =>
  word
    .replaceAll('ph', 'f')
    .replaceAll('h', '')
    .replaceAll('y', 'i')
    .replaceAll('w', 'v')
    .replace(/qu|k|q/gu, 'c')
    .replaceAll('z', 's')
    .replace(/g(?=[ei])/gu, 'j')
    .replace(/n$/u, 'm')
    .replace(/(.)\1+/gu, '$1');
/** A shorter word is too often another one. */
const HEARD_FROM = 4;

/** The request with each student's name changed for the number in the call ("#4"); a name of more than
 * one student becomes all of them ("#1|#2"). A name written another way is found by its sound. */
export function withoutNamesV1(text: string, students: readonly NamedV1[]): string {
  const people = students.map(({ number, name }) => ({
    number,
    names: plainV1(name)
      .split(' ')
      .filter((word) => !LINKS.has(word)),
  }));
  const words = [...text.matchAll(/\p{L}+/gu)].map(({ 0: word, index }) => ({
    word: plainV1(word),
    index,
    end: index + word.length,
  }));
  const isSaid = (word: string) => (name: string) =>
    name === word || (word.length >= HEARD_FROM && soundOf(name) === soundOf(word));
  /** Who a name that begins at this word may be of: by the first name, by any other or by the sound of
   * the first. */
  const calledBy = (word: string) => {
    const first = people.filter(({ names }) => names[0] === word);
    if (first.length) return first;
    const any = people.filter(({ names }) => names.includes(word));
    return any.length ? any : people.filter(({ names }) => isSaid(word)(names[0]!));
  };
  /** Also the last word of it. */
  const nameAt = (at: number) => {
    let who = calledBy(words[at]!.word);
    let last = at;
    for (;;) {
      const next = last + (LINKS.has(words[last + 1]?.word ?? '') ? 2 : 1);
      const still = who.filter(({ names }) => names.slice(1).some(isSaid(words[next]?.word ?? '')));
      if (!still.length) return { who, last };
      who = still;
      last = next;
    }
  };
  let result = '';
  let done = 0;
  for (const [at, { index }] of words.entries()) {
    // Still in the name before.
    if (index < done) continue;
    const { who, last } = nameAt(at);
    if (!who.length) continue;
    result += text.slice(done, index) + who.map(({ number }) => `#${number}`).join('|');
    done = words[last]!.end;
  }
  return result + text.slice(done);
}
