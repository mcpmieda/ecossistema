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
    .replace(/[cp]t/gu, 't')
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
/** Last names that are also words of a request: of a student only with their capital letter. */
const ORDINARY = new Set(
  'branco claro dias feliz flor franco leal luz nova paz rosa vale'.split(' '),
);

/** What was said with no name in it: each is first of somebody of the first circle and, when it is of
 * nobody there, of the next ones. */
export const maskV1 = <Named extends NamedV1>(
  text: string,
  circles: readonly (readonly Named[])[],
  options: { refOf: (student: Named) => string; heard: boolean },
) =>
  circles.reduce((known, people) => withoutNamesV1(known, people, options), text.normalize('NFC'));

/** The request with each student's name changed for the number in the call ("#4"); a name of more than
 * one student becomes all of them ("#1|#2"). A name written another way is found by its sound.
 * `refOf` writes the student another way. Of what was `heard` who wrote the name is the browser: "Sofia"
 * may be the Sophia, and is both. */
export function withoutNamesV1<Named extends NamedV1>(
  text: string,
  students: readonly Named[],
  {
    refOf = ({ number }) => `#${number}`,
    heard = false,
  }: { refOf?: (student: Named) => string; heard?: boolean } = {},
): string {
  const people = students.map((student) => ({
    ref: refOf(student),
    names: plainV1(student.name)
      // As the words of the request: "D'Ávila" is said "Ávila".
      .split(/[^a-z]+/u)
      .filter((word) => word.length > 1 && !LINKS.has(word)),
  }));
  const words = [...text.matchAll(/\p{L}+/gu)].map(({ 0: word, index }) => ({
    word: plainV1(word),
    isSmall: word === word.toLowerCase(),
    index,
    end: index + word.length,
  }));
  const isSaid = (word: string) => (name: string) =>
    name === word || (word.length >= HEARD_FROM && soundOf(name) === soundOf(word));
  /** Who a name that begins at this word may be of: by the first name, by any other or by the sound of
   * the first. */
  const calledBy = ({ word, isSmall }: (typeof words)[number]) => {
    const first = people.filter(({ names }) =>
      heard ? isSaid(word)(names[0]!) : names[0] === word,
    );
    if (first.length || (isSmall && ORDINARY.has(word))) return first;
    const any = people.filter(({ names }) => names.includes(word));
    return any.length ? any : people.filter(({ names }) => isSaid(word)(names[0]!));
  };
  /** Also the last word of it. */
  const nameAt = (at: number) => {
    let who = calledBy(words[at]!);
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
    result += text.slice(done, index) + who.map(({ ref }) => ref).join('|');
    done = words[last]!.end;
  }
  return result + text.slice(done);
}
