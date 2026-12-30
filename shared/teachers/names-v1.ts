/*
 * The students of a class in what a teacher says, by name or by the number in the call. Each name becomes
 * the number before anybody else reads the request.
 */
type NamedV1 = { readonly number: number; readonly name: string };
/** A student as each request has them, by the class and the number in the call: "8A:4". */
export const REFS_V1 = /\b(\w+):(\d+)/gu;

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

/** A word, or a name, as it is written and as it is heard. */
type WordV1 = { word: string; sound: string };
const wordV1 = (word: string): WordV1 => ({ word, sound: soundOf(word) });
type SaidV1 = WordV1 & { isSmall: boolean; index: number; end: number };
const isSameV1 = (said: WordV1) => (name: WordV1) =>
  name.word === said.word || (said.word.length >= HEARD_FROM && name.sound === said.sound);
/** The names of some people in what is said: whoever the one that begins at a word may be of, and the
 * last word of it. */
function finderV1<Named extends NamedV1>(students: readonly Named[], heard: boolean) {
  const people = students
    .map((student) => ({
      student,
      names: plainV1(student.name)
        // As the words of the request: "D'Ávila" is said "Ávila".
        .split(/[^a-z]+/u)
        .filter((word) => word.length > 1 && !LINKS.has(word))
        .map(wordV1),
    }))
    .filter(({ names }) => names.length > 0);
  const isFirst = (said: WordV1) => people.some(({ names }) => isSameV1(said)(names[0]!));
  /** By the first name, by any other or by the sound of the first. */
  const calledBy = (said: SaidV1) => {
    const isWritten = ({ word }: WordV1) => word === said.word;
    const first = people.filter(({ names }) =>
      heard ? isSameV1(said)(names[0]!) : isWritten(names[0]!),
    );
    if (first.length || (said.isSmall && ORDINARY.has(said.word))) return first;
    const any = people.filter(({ names }) => names.some(isWritten));
    return any.length ? any : people.filter(({ names }) => isSameV1(said)(names[0]!));
  };
  const nameAt = (words: readonly SaidV1[], at: number) => {
    let who = calledBy(words[at]!);
    let last = at;
    for (;;) {
      const next = last + (LINKS.has(words[last + 1]?.word ?? '') ? 2 : 1);
      const said = words[next];
      const still = said ? who.filter(({ names }) => names.slice(1).some(isSameV1(said))) : [];
      if (!still.length) return { who: who.map(({ student }) => student), last };
      who = still;
      last = next;
    }
  };
  return { isFirst, nameAt };
}

/** Some people are looked for again and again: their names are read once. */
const READ = new WeakMap<readonly NamedV1[], Map<boolean, unknown>>();
function finderOfV1<Named extends NamedV1>(students: readonly Named[], heard: boolean) {
  const own = READ.get(students) ?? new Map<boolean, unknown>();
  READ.set(students, own);
  if (!own.has(heard)) own.set(heard, finderV1(students, heard));
  return own.get(heard) as ReturnType<typeof finderV1<Named>>;
}

/** Takes the names out of what is said, one text after the other. Each is of somebody of the first circle
 * or, when it is of nobody there, of the next ones: also when only there somebody has the whole of it, as
 * the Davi Rocha of another class beside a Davi Lima of this one. Of what was `heard` who wrote the name
 * is the browser: "Sofia" may be the Sophia, and is both. */
export function maskerV1<Named extends NamedV1>(
  circles: readonly (readonly Named[])[],
  {
    refOf,
    heard,
    isWhole = false,
  }: {
    refOf: (student: Named) => string;
    heard: boolean;
    /** Only of whoever is called by more than one of their names. */
    isWhole?: boolean;
  },
): (said: string) => string {
  const finders = circles.map((students) => finderOfV1(students, heard));
  const nameAt = (words: readonly SaidV1[], at: number) => {
    const found = finders
      .map((finder) => ({ ...finder.nameAt(words, at), finder }))
      .filter(({ who }) => who.length > 0);
    const [near, ...far] = found;
    if (!near) return null;
    // "João e Pedro" are two of the class, and not the João Pedro of another one.
    const isApart = (said: SaidV1) => said.word === 'e' || near.finder.isFirst(said);
    const isLonger = ({ last }: typeof near) =>
      last > near.last && !words.slice(near.last + 1, last + 1).some(isApart);
    return far.find(isLonger) ?? near;
  };
  return (said) => {
    const text = said.normalize('NFC');
    const words = [...text.matchAll(/\p{L}+/gu)].map(({ 0: word, index }) => ({
      ...wordV1(plainV1(word)),
      isSmall: word === word.toLowerCase(),
      index,
      end: index + word.length,
    }));
    let result = '';
    let done = 0;
    for (const [at, { index }] of words.entries()) {
      // Still in the name before.
      const name = index < done ? null : nameAt(words, at);
      if (!name || (isWhole && name.last === at)) continue;
      result += text.slice(done, index) + name.who.map(refOf).join('|');
      done = words[name.last]!.end;
    }
    return result + text.slice(done);
  };
}

/** The request with each name of a class changed for the number in the call ("#4"); a name of more than
 * one student becomes all of them ("#1|#2"). A name written another way is found by its sound. */
export const withoutNamesV1 = (
  text: string,
  students: readonly NamedV1[],
  { heard = false }: { heard?: boolean } = {},
) => maskerV1([students], { refOf: ({ number }) => `#${number}`, heard })(text);
