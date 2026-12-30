import type { AssistantActionV1 } from '../../../shared/teachers/assistant-v1';
import { maskerV1, plainV1 } from '../../../shared/teachers/names-v1';
import { SCHOOL, type ClassTerm, type Part, type SchoolClass, type Student } from '../school';
import { readAction } from './actions';
import type { Known } from './answers';
import { capital, nameOf } from './measures';
import { isAsking, questionIn } from './questions';
import { apart, soundsOf, wordsIn } from './sounds';
import { fluent } from './speech';
import { classIn, isGetting, isOnTheWay, partIn, understand, type Reading } from './understand';

/*
 * What the robot makes of a request alone: at once, and for nothing. The microphone often writes other
 * words that sound the same. Then a piece of what it wrote is the thing of the school that sounds like it,
 * as long as the whole request makes sense that way.
 */
/** What a request is about: the class and the assessment, with whoever is in it. */
export type Aim = {
  target: SchoolClass;
  term: ClassTerm;
  part: Part | undefined;
  students: readonly Student[];
};
export const aimAt = (target: SchoolClass, { grades, termOf, partOf }: Known): Aim => ({
  target,
  term: termOf(target.id),
  part: partOf(target),
  students: grades[target.id]!,
});
/** A request as it was said, and what of it is known before it is read. */
export type Said = {
  text: string;
  isSpoken: boolean;
  /** The same without the class, and that class. */
  request: string;
  named: SchoolClass | null;
  /** The same, unless the teacher has other subjects there and it is not known which one it is of. */
  exact: SchoolClass | null;
  /** With each name as "{6A:4}": first of the class it is about, then of any of the teacher's. */
  masked: string;
  /** Those it names, or may name, are of more than one class, or it is not known of what subject. */
  isApart: boolean;
};
export type Heard = {
  /** Without what is said while thinking, and the same with blanks in the place of the class. */
  clean: string;
  rest: string;
  /** The class it names is not one of theirs. */
  isLost: boolean;
  label: string;
  target: SchoolClass;
  about: SchoolClass | null;
  said: Said;
};
/** Reads each request with its names as "{6A:4}", and the class it is of: the one it names, the one of
 * whoever it names or the one the pages are on. None is chosen between two. */
function listener({ grades, group, inSight }: Known, isSpoken: boolean) {
  const labels = [...new Set(SCHOOL.classes.map(({ label }) => label))];
  const everyone = labels.flatMap((code) =>
    grades[SCHOOL.classes.find(({ label }) => label === code)!.id]!.map(({ number, name }) => ({
      code,
      number,
      name,
    })),
  );
  const maskers = new Map<string | undefined, (said: string) => string>();
  const maskerOf = (label: string | undefined) => {
    const own =
      maskers.get(label) ??
      maskerV1([everyone.filter(({ code }) => code === label), everyone], {
        refOf: ({ code, number }) => `{${code}:${number}}`,
        heard: isSpoken,
      });
    maskers.set(label, own);
    return own;
  };
  const listen = (text: string): Heard => {
    const clean = fluent(text);
    const found = classIn(clean, group);
    // The subject alone is of the class in sight. On a page of every class it says none.
    const isNamed = found.isSaid || (inSight && found.rest !== clean);
    const isOfAll = new Set(SCHOOL.classes.map(({ subject }) => subject)).size === 1;
    const named = isNamed ? (found.group ?? null) : null;
    const request = isNamed || isOfAll ? found.rest : clean;
    const about = named ?? (inSight ? group : null);
    const masked = maskerOf(about?.label)(request);
    const codes = new Set([...masked.matchAll(/\{(\w+):/gu)].map(([, code]) => code!));
    const theirs = codes.size === 1 ? classIn([...codes][0]!, group).group! : null;
    const target = named ?? theirs ?? group;
    // The class was said, or is of who was, on a page of all of them: with two subjects there, it is not
    // known of which one.
    const isOne =
      inSight ||
      found.isOfSubject ||
      (!named && !theirs) ||
      SCHOOL.classes.filter(({ label }) => label === target.label).length === 1;
    return {
      clean,
      rest: found.isSaid ? found.rest : clean,
      isLost: isNamed && !named,
      label: found.label,
      target,
      about: about ?? theirs,
      said: {
        text,
        isSpoken,
        request,
        named,
        exact: isOne ? named : null,
        masked,
        isApart: codes.size > 1 || !isOne,
      },
    };
  };
  /** Whether some words are of a student already. */
  const isSomebody = (words: string) => maskerOf(undefined)(words) !== words;
  return { listen, isSomebody };
}

/** What was understood of a request, or why it cannot be done, and the action it came from. Without
 * `isRead` it is not all of it, and somebody else has to read it. */
type Alone = { isRead: boolean; reading: Reading | string | null; did: AssistantActionV1 | null };
function aloneIn(
  { isSpoken, request, named, exact, masked, isApart }: Said,
  { students, term, part }: Aim,
  known: Known,
  last: AssistantActionV1 | null,
): Alone {
  const question = questionIn(masked, {
    named: exact ? nameOf(exact) : (named?.label ?? ''),
    shown: term,
    last,
  });
  if (question) return { isRead: true, reading: readAction(question, known, exact), did: question };
  if (isApart) return { isRead: isOnTheWay(request), reading: null, did: null };
  const own = understand(request, students, term, part, isSpoken);
  // Only the class to open was said, or all of it was understood.
  return {
    isRead: own.reading ? own.reading.unread === null : isOnTheWay(request),
    reading: own.reading && { ...own.reading, part: own.part },
    did: null,
  };
}

/** A thing of the school as it may be heard, and how far from it is still it for sure. Of a class only the
 * year may have been heard (`year`). */
type Thing = {
  kind: 'class' | 'part' | 'student' | 'saying';
  name: string;
  sounds: readonly string[];
  sure: number;
  year?: readonly string[];
};
/** What is asked with, that the microphone writes in other ways: "quinta abaixo", "sala dele pediu". */
const SAYINGS =
  `quem tá,quem está,quem tirou,quem não fez,quem num fez,quem mais faltou,abaixo da média,maior nota,menor nota,tirou a maior nota,
  tirou a menor nota,sem nota,no vermelho,precisa de ajuda,próxima aula,quantas aulas,qual turma,tá pior,tá melhor,média da turma,
  primeiro trimestre,segundo trimestre,terceiro trimestre,como está,mapa de sala,reserva,projetor,sala de vídeo,todo mundo,menos`
    .split(/,\s*/u)
    .map((name): Thing => ({ kind: 'saying', name, sounds: [soundsOf(name)], sure: 0.16 }));
/** "9º C", "9º ano C", "9 C": each way a class is said. */
const classThing = (label: string): Thing => {
  const [year, letter] = [label.slice(0, -1), label.slice(-1)];
  const years = [`${year}º`, `${year}º ano`, `${year} ano`];
  return {
    kind: 'class',
    name: label,
    sounds: [...years, year].map((said) => soundsOf(`${said} ${letter}`)),
    sure: 0.3,
    year: years.map(soundsOf),
  };
};
/** A shorter name is too often some other word. */
const NAME_FROM = 4;
/** The teacher's classes and, of the ones a request may be about, the assessments and the students. */
function thingsOf({ term, students }: Aim, about: SchoolClass | null, { grades }: Known): Thing[] {
  const people = about ? students : SCHOOL.classes.flatMap(({ id }) => grades[id]!);
  const once = (kind: Thing['kind'], names: readonly string[]) =>
    [...new Set(names)]
      .map((name): Thing => ({ kind, name, sounds: [soundsOf(name)], sure: 0.2 }))
      .filter(({ sounds: [sounds] }) => sounds!.length >= NAME_FROM);
  return [
    ...[...new Set(SCHOOL.classes.map(({ label }) => label))].map(classThing),
    ...once(
      'part',
      term.parts.map(({ name }) => name),
    ),
    ...once(
      'student',
      people.map(({ name }) => name.split(' ')[0]!),
    ),
    ...SAYINGS,
  ];
}

/** A piece of what was heard, from one word to another, and what it sounds like: up to 1 it is that for
 * sure, and up to twice it the teacher says. */
type Swap = { from: number; to: number; name: string; far: number; hasNumber: boolean };
const UNSURE = 2;
/** "O nono ano" may be any of that year. */
const HALF_SAID = 1.5;
/** No thing takes more words, or sounds, than this. */
const PIECE = 5;
const LONGEST = 24;
/** Of so many the rest is noise. */
const SWAPS = 16;
/** "9", "nove e" and "9 e meio" are no class. */
const IS_NUMBER = /^(?:\d+|sete?|seis|oito|nove)(?: [ae](?: mei[oa])?)?$/iu;
/** Where no class and no name begins. */
const IS_ASKED = /^(?:quem|qual|quais|que|quant[oa]s?|como|onde|quando)$/iu;
const FEW = 3;
/** What comes before a class, or opens one. */
const BEFORE_CLASS = /^(?:[ao]|[nd][ao]|pr[ao]|ao|turma)$/iu;
const OPENS = /^(?:abr|mostr|vai|vamos|ver$|ouvir|volt|troc|mud|ir$)/iu;
/** "Nono", "6" and what sounds like them. */
const YEAR_SOUNDS = ['6º', '7º', '8º', '9º', '6', '7', '8', '9'].map(soundsOf);
const isYear = (word: string) =>
  YEAR_SOUNDS.some((year) => apart(soundsOf(word).slice(0, year.length), year) <= 0.2);
function swapsIn(
  { clean, rest, said }: Heard,
  { term }: Aim,
  things: readonly Thing[],
  isSomebody: (words: string) => boolean,
): Swap[] {
  const words = wordsIn(clean).map((one) => ({
    ...one,
    // The class it says stays as it is.
    isClass: said.named !== null && !rest.slice(one.index, one.end).trim(),
    isUsual: isAsking(one.word) || isOnTheWay(one.word),
  }));
  const swaps: Swap[] = [];
  for (const [from, first] of words.entries())
    for (let to = from; to < Math.min(words.length, from + PIECE) && !words[to]!.isClass; to += 1) {
      const inside = words.slice(from, to + 1);
      const before = words[from - 1]?.word ?? '';
      const piece = clean.slice(first.index, words[to]!.end);
      const sounds = soundsOf(piece);
      if (sounds.length > LONGEST) break;
      const hasNumber = /\d/u.test(piece);
      // A thing is where something was not understood: "a prova" and "a Ana" are what they are.
      const isTaken =
        isOnTheWay(first.word) ||
        IS_ASKED.test(first.word) ||
        inside.every(({ isUsual }) => isUsual) ||
        inside.some(({ word }) => isGetting(word)) ||
        partIn(piece, term) !== undefined ||
        isSomebody(piece);
      const noClass = said.named !== null || IS_NUMBER.test(piece) || isGetting(before);
      // Far from what it would be, it has at least to be something else, where a class is said.
      const isStrange = inside.some(({ isUsual }) => !isUsual);
      const isPlace =
        inside.length <= FEW &&
        (BEFORE_CLASS.test(before) ||
          inside.some(({ word, isUsual }) => !isUsual && isYear(word)) ||
          (to === words.length - 1 && words.slice(0, from).some(({ word }) => OPENS.test(word))));
      const ofYear = things.filter(({ year }) => year?.includes(sounds));
      const near = isTaken ? SAYINGS : things;
      for (const { kind, name, sounds: own, sure } of ofYear.length && !isTaken ? ofYear : near) {
        const isNone = kind === 'class' ? noClass : hasNumber;
        if (isNone || plainV1(piece) === plainV1(name)) continue;
        const most = isStrange && (kind !== 'class' || isPlace) ? UNSURE : 1;
        const far = ofYear.length
          ? HALF_SAID
          : Math.min(...own.map((one) => apart(sounds, one, most * sure))) / sure;
        // Longer than what it would be, there is something else in it.
        const isMore = kind === 'saying' && sounds.length > own[0]!.length * 1.2;
        if (far <= most && !isMore) swaps.push({ from, to, name, far, hasNumber });
      }
    }
  return swaps.sort((one, other) => one.far - other.far).slice(0, SWAPS);
}
/** Nothing but a page to open. */
const isPage = ({ page, open, lens, marks, doubts, booking }: Reading) =>
  (page ?? open ?? lens) !== null && !booking && marks.length + doubts.length === 0;

/** At the most so many pieces of a request are something else, and so many ways of it are tried. */
const PIECES = 3;
const TRIES = 48;
/** The ways some of them go together, the nearest to what was heard first. */
function mixesOf(swaps: readonly Swap[]): Swap[][] {
  let last: Swap[][] = [[]];
  const all: Swap[][] = [];
  for (let many = 0; many < PIECES; many += 1) {
    last = last.flatMap((mix) =>
      swaps.filter(({ from }) => from > (mix.at(-1)?.to ?? -1)).map((swap) => [...mix, swap]),
    );
    all.push(...last);
  }
  const farOf = (mix: readonly Swap[]) => mix.reduce((sum, { far }) => sum + far + 0.1, 0);
  return all.sort((one, other) => farOf(one) - farOf(other)).slice(0, TRIES);
}

export type Hearing = {
  heard: Heard;
  aim: Aim;
  alone: Alone;
  /** What it is, for sure, or as a guess, that is done and may be put right, or none of it before the
   * teacher says which. */
  is: 'sure' | 'guess' | 'doubt';
  /** What else it may have been, as it would be asked. */
  choices: readonly string[];
  /** What it sounds like, for whoever reads it next. */
  near: readonly string[];
};
/** One is it for sure when no other is this near. */
const MARGIN = 0.2;
const CHOICES = 4;
/** What a grade may be far from what was said, and still be of who sounds like it. */
const OF_GRADE = 1.2;
/** What a request is, from each way it may have been heard: the first that the robot understands alone or,
 * with none, what it understands with a piece of it changed for what sounds like it. A class only opens:
 * between two it is the nearest, and the other is a touch away. */
export function hear(
  texts: readonly string[],
  how: 'typed' | 'spoken' | 'else',
  known: Known,
  last: AssistantActionV1 | null,
): Hearing {
  const { listen, isSomebody } = listener(known, how !== 'typed');
  const read = (text: string) => {
    const heard = listen(text);
    const aim = aimAt(heard.target, known);
    return { heard, aim, alone: aloneIn(heard.said, aim, known, last) };
  };
  type Read = ReturnType<typeof read>;
  const isUnderstood = ({ heard, alone: { isRead, reading } }: Read) =>
    !heard.isLost &&
    isRead &&
    typeof reading !== 'string' &&
    (reading !== null || heard.said.named !== null);
  const all = texts.map(read);
  const first = all[0]!;
  const clear = all.find(isUnderstood);
  if (how === 'typed' || clear) return { ...(clear ?? first), is: 'sure', choices: [], near: [] };

  const { clean, about, isLost } = first.heard;
  const swaps = swapsIn(first.heard, first.aim, thingsOf(first.aim, about, known), isSomebody);
  const near = [...new Set(swaps.map(({ name }) => name))].slice(0, CHOICES);
  const none: Hearing = { ...first, is: 'sure', choices: [], near };
  // The teacher said already that it is none of these.
  if (how === 'else') return none;
  const words = wordsIn(clean);
  const meant = new Map<string, Read & { far: number; isSure: boolean; isHalf: boolean }>();
  for (const mix of mixesOf(swaps)) {
    const far = mix.reduce((sum, one) => sum + one.far, 0);
    const [best] = meant.values();
    if (meant.size === CHOICES || (best?.isSure && far > best.far + MARGIN)) break;
    const now = read(
      mix.reduceRight(
        (said, { from, to, name }) =>
          said.slice(0, words[from]!.index) + name + said.slice(words[to]!.end),
        clean,
      ),
    );
    const { did, reading } = now.alone;
    // Its number is the one that was said.
    const isGrade = typeof reading === 'object' && (reading?.marks.length ?? 0) > 0;
    const isLoose = isGrade && mix.some((one) => one.hasNumber || one.far > OF_GRADE);
    const what = JSON.stringify([now.heard.target.id, did ?? reading]);
    if (!isUnderstood(now) || isLoose || meant.has(what)) continue;
    meant.set(what, {
      ...now,
      far,
      isSure: !isLost && mix.every((one) => one.far <= 1),
      isHalf: mix.some((one) => one.far === HALF_SAID),
    });
  }
  const [best, next] = meant.values();
  if (!best) return none;
  const isApart = !next || next.far > best.far + MARGIN;
  if (best.isSure && isApart) return { ...best, is: 'sure', choices: [], near };
  const { did, reading } = best.alone;
  const isOpening = !did && (reading === null || (typeof reading === 'object' && isPage(reading)));
  const isGuess = isOpening && isApart && !best.isHalf && !isLost;
  return {
    ...(isGuess ? best : first),
    is: isGuess ? 'guess' : 'doubt',
    choices: [...meant.values()].slice(Number(isGuess)).map(({ heard }) => capital(heard.clean)),
    near,
  };
}
