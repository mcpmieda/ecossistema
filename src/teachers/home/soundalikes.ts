import { plainV1 } from '../../../shared/teachers/names-v1';
import { SCHOOL, type SchoolClass } from '../school';
import type { Known } from './answers';
import { deviceStore, keepIn } from './device';
import type { Aim, Heard } from './hearing';
import { isAsking } from './questions';
import { apart, soundsOf, wordsIn } from './sounds';
import { isGetting, isOnTheWay } from './understand';

/*
 * What of the school a piece of what was heard sounds like. The distances, and what may be where, come from
 * hundreds of requests said out loud and written by a microphone (docs/teachers/README.md).
 */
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
  `quem tá,quem está,quem tirou,quem não fez,quem num fez,mais faltou,abaixo da média,tão abaixo,maior nota,menor nota,
  tirou a maior nota,tirou a menor nota,sem nota,no vermelho,precisa de ajuda,próxima aula,quantas aulas,qual turma,tá pior,
  tá melhor,média da turma,primeiro trimestre,segundo trimestre,terceiro trimestre,como está,como tá,mapa de sala,reserva,
  projetor,sala de vídeo,todo mundo,menos`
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
/** A shorter name is too often some other word: it has to sound the same. */
const NAME_FROM = 4;
const thingCalled = (kind: Thing['kind'], name: string): Thing => {
  const sounds = soundsOf(name);
  // A Wagner is a "Vagner", and a Wesley an "Uesley".
  const other = soundsOf(name.replace(/w/giu, 'v'));
  return { kind, name, sounds: [sounds, other], sure: sounds.length < NAME_FROM ? 0.05 : 0.2 };
};
/** Each by the first name and, where others have the same, by the next one too. */
function calledIn(names: readonly string[]): string[] {
  const all = names.map((name) => name.split(' '));
  const isShared = (first: string) => all.filter((one) => one[0] === first).length > 1;
  return all.flatMap(([first, second]) =>
    second && isShared(first!) ? [first!, `${first} ${second}`] : [first!],
  );
}
/** The teacher's classes and, of the ones a request may be about, the assessments and the students. */
export function thingsOf(
  { term, students }: Aim,
  about: SchoolClass | null,
  { grades }: Known,
): Thing[] {
  const people = about ? students : SCHOOL.classes.flatMap(({ id }) => grades[id]!);
  return [
    ...[...new Set(SCHOOL.classes.map(({ label }) => label))].map(classThing),
    ...term.parts.map(({ name }) => thingCalled('part', name)),
    ...[...new Set(calledIn(people.map(({ name }) => name)))].map((name) =>
      thingCalled('student', name),
    ),
    ...SAYINGS,
  ];
}

/** Whom the teacher said they meant, in each class, by how it was heard: it will be heard so again. */
export type Lesson = readonly [heard: string, name: string];
const LESSONS = 60;
const lessonsName = () => `portal-do-professor-nomes ${SCHOOL.teacher.oid}`;
const lessons = () => JSON.parse(deviceStore()?.getItem(lessonsName()) ?? '[]') as Lesson[];
export const learn = (lesson: Lesson) =>
  keepIn(
    deviceStore(),
    lessonsName(),
    JSON.stringify(
      [lesson, ...lessons().filter(([heard]) => heard !== lesson[0])].slice(0, LESSONS),
    ),
  );
export const lessonOf = (about: SchoolClass | null, piece: string) =>
  `${about?.label ?? ''} ${soundsOf(piece)}`;

/** No thing takes more words, or sounds, than this. */
const PIECE = 5;
const LONGEST = 24;
type Word = ReturnType<typeof wordsIn>[number] & { isUsual: boolean };
/** Some words that follow one another, and the ones before them. */
type Piece = {
  text: string;
  sounds: string;
  from: number;
  to: number;
  inside: readonly Word[];
  before: readonly Word[];
  isLast: boolean;
};
/** Every piece of what was heard. The class it says stays as it is: `rest` has blanks there. */
function piecesOf(text: string, rest: string): Piece[] {
  const words = wordsIn(text).map((one) => ({
    ...one,
    isUsual: isAsking(one.word) || isOnTheWay(one.word),
  }));
  const isSaid = ({ index, end }: Word) => !rest.slice(index, end).trim();
  const pieceOf = (from: number, to: number): Piece => {
    const inside = words.slice(from, to + 1);
    const piece = text.slice(inside[0]!.index, inside.at(-1)!.end);
    const [before, isLast] = [words.slice(0, from), to === words.length - 1];
    return { text: piece, sounds: soundsOf(piece), from, to, inside, before, isLast };
  };
  return words.flatMap((_, from) => {
    const next = words.slice(from, from + PIECE);
    const stop = next.findIndex(isSaid);
    return next
      .slice(0, stop < 0 ? PIECE : stop)
      .map((_word, more) => pieceOf(from, from + more))
      .filter(({ sounds }) => sounds.length <= LONGEST);
  });
}

/** Where no class and no name begins. */
const IS_ASKED = /^(?:quem|qual|quais|que|quant[oa]s?|como|onde|quando)$/iu;
/** A thing is where something was not understood: "a prova" and "a Ana" are what they are. */
const isTaken = ({ inside }: Piece) =>
  isOnTheWay(inside[0]!.word) ||
  IS_ASKED.test(inside[0]!.word) ||
  inside.every(({ isUsual }) => isUsual) ||
  inside.some(({ word }) => isGetting(word));
/** "9", "nove e" and "9 e meio" are no class. */
const IS_NUMBER = /^(?:\d+|sete?|seis|oito|nove)(?: [ae](?: mei[oa])?)?$/iu;
/** What comes before a class, or opens one. */
const BEFORE_CLASS = /^(?:[ao]|[nd][ao]|pr[ao]|ao|turma)$/iu;
const OPENS = /^(?:abr|mostr|vai|vamos|ver$|ouvir|volt|troc|mud|ir$)/iu;
const FEW = 3;
/** "Nono", "6" and what sounds like them. */
const YEAR_SOUNDS = ['6º', '7º', '8º', '9º', '6', '7', '8', '9'].map(soundsOf);
const isYear = ({ word, isUsual }: Word) =>
  !isUsual && YEAR_SOUNDS.some((year) => apart(soundsOf(word).slice(0, year.length), year) <= 0.2);
const isOpening = ({ before }: Piece) => before.some(({ word }) => OPENS.test(word));
/** "Mostra o 7 a": with nothing after it, it is the class. */
const isWhole = ({ text, before, isLast }: Piece) =>
  isLast && / [ae]$/iu.test(text) && BEFORE_CLASS.test(before.at(-1)?.word ?? '');
const isClassHere = (piece: Piece) =>
  !isGetting(piece.before.at(-1)?.word ?? '') &&
  (!IS_NUMBER.test(piece.text) || (isWhole(piece) && isOpening(piece)));
/** Where a class is said, also one far from what was heard. */
const isPlace = (piece: Piece) =>
  piece.inside.length <= FEW &&
  (BEFORE_CLASS.test(piece.before.at(-1)?.word ?? '') ||
    piece.inside.some(isYear) ||
    (piece.isLast && isOpening(piece)));

/** A piece of what was heard, from one word to another, and what it sounds like: up to 1 it is that for
 * sure, and up to twice it the teacher says. */
export type Swap = Pick<Thing, 'kind' | 'name'> & {
  piece: string;
  from: number;
  to: number;
  far: number;
  hasNumber: boolean;
};
const UNSURE = 2;
/** "O nono ano" may be any of that year. */
export const HALF_SAID = 1.5;
/** Of so many the rest is noise. */
const SWAPS = 16;
/** "Rua antiro" is the Ruan who "tirou". */
const GOT = /tiro?u?$/u;
/** How far a piece is from a thing, and what is there then. */
function nearness({ sounds, text }: Piece, thing: Thing, most: number, taught: string | undefined) {
  const isStudent = thing.kind === 'student';
  const isGot = isStudent && GOT.test(sounds);
  const heard = isGot ? sounds.replace(GOT, '') : sounds;
  const far = Math.min(...thing.sounds.map((one) => apart(heard, one, most * thing.sure)));
  // Longer than what it would be, there is something else in it.
  const isMore = thing.kind === 'saying' && sounds.length > thing.sounds[0]!.length * 1.2;
  return {
    piece: text,
    name: isGot ? `${thing.name} tirou` : thing.name,
    far: isStudent && taught === thing.name ? 0 : (isMore && Infinity) || far / thing.sure,
  };
}
/** What of the school each piece of what was heard may be, the nearest first. */
export function swapsIn(
  { clean, rest, about, said }: Heard,
  things: readonly Thing[],
  /** Whether some words are already something there. */
  isKnown: (words: string) => boolean,
): Swap[] {
  const hasClass = said.named !== null;
  const taught = new Map(lessons());
  const swaps = piecesOf(clean, hasClass ? rest : clean).flatMap((piece): Swap[] => {
    const { text, sounds, from, to, inside } = piece;
    const hasNumber = /\d/u.test(text);
    const isFree = !isTaken(piece) && !isKnown(text);
    const isStrange = inside.some(({ isUsual }) => !isUsual);
    const isOne = !hasClass && isClassHere(piece);
    const ofYear = isFree && isOne ? things.filter(({ year }) => year?.includes(sounds)) : [];
    if (ofYear.length)
      return ofYear.map(({ kind, name }) => {
        const said = { kind, name, piece: text, from, to, hasNumber };
        return { ...said, far: HALF_SAID };
      });
    const mostOf = ({ kind }: Thing) =>
      isStrange && (kind !== 'class' || isPlace(piece)) ? UNSURE : 1;
    return (isFree ? things : SAYINGS)
      .filter(({ kind }) => (kind === 'class' ? isOne : !hasNumber))
      .filter(({ name }) => plainV1(text) !== plainV1(name))
      .map((thing) => ({
        kind: thing.kind,
        from,
        to,
        hasNumber,
        most: mostOf(thing),
        ...nearness(piece, thing, mostOf(thing), taught.get(lessonOf(about, text))),
      }))
      .filter(({ far, most }) => far <= most);
  });
  swaps.sort((one, other) => one.far - other.far);
  return swaps.slice(0, SWAPS);
}

/** At the most so many pieces of a request are something else, and so many ways of it are tried. */
const PIECES = 3;
const TRIES = 48;
/** The ways some of them go together, the nearest to what was heard first. */
export function mixesOf(swaps: readonly Swap[]): Swap[][] {
  let last: Swap[][] = [[]];
  const all: Swap[][] = [];
  for (let many = 0; many < PIECES; many += 1) {
    last = last.flatMap((mix) =>
      swaps.filter(({ from }) => from > (mix.at(-1)?.to ?? -1)).map((swap) => [...mix, swap]),
    );
    all.push(...last);
  }
  const farOf = (mix: readonly Swap[]) => mix.reduce((sum, { far }) => sum + far + 0.1, 0);
  all.sort((one, other) => farOf(one) - farOf(other));
  return all.slice(0, TRIES);
}
