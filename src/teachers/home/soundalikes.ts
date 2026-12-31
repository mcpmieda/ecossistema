import { isCommonV1, plainV1 } from '../../../shared/teachers/names-v1';
import { SCHOOL, type SchoolClass, type Student } from '../school';
import type { Known } from './answers';
import { deviceOwner, deviceStore, keepIn } from './device';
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
/** Each student by the first name and, where others of the class have the same, by the next one too. Read once:
 * the class is the same until a grade changes. */
const CALLED = new WeakMap<readonly Student[], readonly Thing[]>();
function calledIn(students: readonly Student[]): readonly Thing[] {
  const read = CALLED.get(students);
  if (read) return read;
  const names = students.map(({ name }) => name.split(' '));
  const isShared = (first: string) => names.filter((one) => one[0] === first).length > 1;
  const all = names.flatMap(([first, second]) =>
    second && isShared(first!) ? [first!, `${first} ${second}`] : [first!],
  );
  const called = [...new Set(all)].map((name) => thingCalled('student', name));
  CALLED.set(students, called);
  return called;
}
/** The teacher's classes and, of the ones a request may be about, the assessments and the students. */
export function thingsOf(
  { term, students }: Aim,
  about: SchoolClass | null,
  { grades }: Known,
): Thing[] {
  const people = about ? [students] : Object.values(grades);
  const called = new Map(people.flatMap(calledIn).map((one) => [one.name, one]));
  return [
    ...[...new Set(SCHOOL.classes.map(({ label }) => label))].map(classThing),
    ...term.parts.map(({ name }) => thingCalled('part', name)),
    ...called.values(),
    ...SAYINGS,
  ];
}

/** Whom the teacher said they meant, in each class, by how it was heard: it will be heard so again. */
export type Lesson = readonly [heard: string, name: string];
const LESSONS = 60;
const lessonsName = () => `portal-do-professor-nomes ${deviceOwner()}`;
function lessons(): Lesson[] {
  try {
    return JSON.parse(deviceStore()?.getItem(lessonsName()) ?? '[]') as Lesson[];
  } catch {
    // Something else is written there: it is learned again.
    return [];
  }
}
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
/** A word that a request is asked with, or one that is said of anything. */
const isUsual = (word: string) => isAsking(word) || isOnTheWay(word);
const isPlain = (word: string) => isUsual(word) || isCommonV1(word) || /\d/u.test(word);
type Word = ReturnType<typeof wordsIn>[number] & { isUsual: boolean; isPlain: boolean };
/** Some words that follow one another, the ones beside them, and whether something was to open before. */
type Piece = {
  text: string;
  sounds: string;
  from: number;
  to: number;
  inside: readonly Word[];
  before: string;
  after: string;
  isOpened: boolean;
};
const OPENS = /^(?:abr|mostr|vai|vamos|ver$|ouvir|volt|ir$)/iu;
/** Every piece of what was heard. The class it says stays as it is: `rest` has blanks there. */
function piecesOf(text: string, rest: string): Piece[] {
  const words = wordsIn(text).map((one) => ({
    ...one,
    isUsual: isUsual(one.word),
    isPlain: isPlain(one.word),
  }));
  const opener = words.findIndex(({ word }) => OPENS.test(word));
  const isSaid = ({ index, end }: Word) => !rest.slice(index, end).trim();
  const pieceOf = (from: number, to: number): Piece => {
    const inside = words.slice(from, to + 1);
    const piece = text.slice(inside[0]!.index, inside.at(-1)!.end);
    return {
      text: piece,
      sounds: soundsOf(piece),
      from,
      to,
      inside,
      before: words[from - 1]?.word ?? '',
      after: words[to + 1]?.word ?? '',
      isOpened: opener >= 0 && opener < from,
    };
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

/** "Rua antiro" is the Ruan who "tirou". */
const GOT = /tiro?u?$/u;
/** Where no class and no name begins. */
const IS_ASKED = /^(?:quem|qual|quais|que|quant[oa]s?|como|onde|quando)$/iu;
/** A thing is where something was not understood: "a prova" and "a Ana" are what they are. */
const isTaken = ({ inside, before, text }: Piece) =>
  isOnTheWay(inside[0]!.word) ||
  IS_ASKED.test(inside[0]!.word) ||
  /\bde novo\b/iu.test(`${before} ${text}`) ||
  inside.every(({ isUsual }) => isUsual) ||
  inside.some(({ word }) => isGetting(word));
/** A year with nothing of its letter: "o sétimo ano", "a oitava", "a sexta série". A "sexta" may be the day. */
const YEAR =
  '(?:(?:[6-9][ºo°]?|sexto|setimo|oitavo|nono)(?: ano)?|(?:sext|setim|oitav|non)a serie|setima|oitava|nona)';
const IS_YEAR = new RegExp(`^${YEAR}$`, 'u');
/** "O sétimo na prova", "o sexto pra eu ver", "o oitavo tem": what comes next is a word, and no letter. With "a" said,
 * nothing more is of the class. */
const NO_LETTER = new RegExp(
  String.raw`^${YEAR} (?:a .*|(?:n[ao]s?|em|pr[ao]s?|para|por|com|hoje|amanha|agora|ja|ainda|ai|e|que|quem|como|tem|teve|ta|esta|estao|foi|vai|anda|fic\w+|ganh\w+|precis\w+|quant\w+)(?: .*)?)$`,
  'u',
);
/** "Da nona": the "da" is no piece of it. */
const TO_YEAR = new RegExp(`^(?:[dn]?[ao]|pr[ao]) ${YEAR}$`, 'u');
/** "Sétimo a" is the 7A, and nothing that sounds like it. */
const IS_FIRST = new RegExp(`^${YEAR} a$`, 'u');
/** "9", "nove e", "9 e meio", "9,6", "8 é do", "8 não 9" and "errei, é 9" are no class: its letter comes last. */
const NUMBERS = [
  /^(?:\d+|sete?|seis|oito|nove)(?: (?:[ae]|[ae] mei[oa]|é|é d[ao]))?$/iu,
  /\d[.,]\d/u,
  /\s\d{1,2}$/u,
];
/** What sounds like something of the school, and is what it is: "outra turma" is none that was said, and there is
 * nothing here of "os avisos". */
const IS_ITSELF = new Set(
  `outro outra outros outras chamada aviso avisos video videos slide slides sistema site camera foto fotos menu youtube
  atestado ata edital seminario seminarios aniversario aniversarios conteudo conteudos calendario portal projetores
  projeto projetos diretoria secretaria tela proximo ultimo ultima mesma patio ginasio mochila cadeado ventilador desenho receita
  exercicio assunto resposta monitor inspetor extintor folhas dias fila botas silencio animada desanimada atenta boa
  doida otima agitada quieta cheia vazia ansiosa nervosa intimidada estimulada estressada esquisita
  sextos setimos oitavos nonos setimas oitavas nonas salas certeza`.split(/\s+/u),
);
/** What comes before a class, or opens one. */
const BEFORE_CLASS = /^(?:[nd][ao]|pr[ao]|ao|turma)$/iu;
const FEW = 3;
/** Said to somebody in the room: "senta" is not "sem nota". */
const TO_THE_ROOM = /^(?:sent|levant)/iu;
/** "Nono", "6" and what sounds like them. */
const YEAR_SOUNDS = ['6º', '7º', '8º', '9º', '6', '7', '8', '9'].map(soundsOf);
const isYear = ({ word, isUsual }: Word) =>
  !isUsual && YEAR_SOUNDS.some((year) => apart(soundsOf(word).slice(0, year.length), year) <= 0.2);
/** With nothing after it, it is what opens. */
const isOpening = ({ isOpened, after }: Piece) => isOpened && !after;
/** "Mostra o 7 a". */
const isWhole = (piece: Piece) =>
  isOpening(piece) && / [ae]$/iu.test(piece.text) && /^[nd]?[ao]$/iu.test(piece.before);
const isClassHere = (piece: Piece) =>
  !isGetting(piece.before) &&
  ![NO_LETTER, TO_YEAR].some((one) => one.test(plainV1(piece.text))) &&
  (!NUMBERS.some((one) => one.test(piece.text)) || isWhole(piece));
/** "A sétima" and "a sétima série" sound like the year too. */
function yearSounds({ text, sounds }: Piece): string {
  const said = plainV1(text);
  return IS_YEAR.test(said) ? soundsOf(said.replace(/a(?: serie)?$/u, 'o')) : sounds;
}
/** Where a class is said, also one far from what was heard. Of words that are said of anything, as in "abre
 * pra mim eu não sei", only where there is nothing else it may be. */
const isPlace = (piece: Piece) => {
  const { inside, text, before, after } = piece;
  if (inside.length > FEW) return false;
  const isAt = BEFORE_CLASS.test(before) || isOpening(piece);
  if (inside.every(({ isPlain }) => isPlain))
    return isAt && !after && inside.length > 1 && !/\d/u.test(text);
  return isAt || inside.some(isYear);
};
/** Where somebody is named: before what they got, or after "o" and "como está". */
const BEFORE_NAME = new Set(
  'o a os as do da no na de e ao pro pra para com como esta ta foi anda cade ficha nota'.split(' '),
);
const AFTER_NAME = new Set('nao ficou faltou passou precisa esta ta vai tem'.split(' '));
const isName = ({ inside, sounds, before, after }: Piece) =>
  !inside.every(({ isPlain }) => isPlain) &&
  (GOT.test(sounds) ||
    isGetting(after) ||
    /^\d/u.test(after) ||
    AFTER_NAME.has(plainV1(after)) ||
    BEFORE_NAME.has(plainV1(before)));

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
/** How far a piece is from a thing, and what is there then. */
function nearness({ sounds }: Piece, thing: Thing, most: number, taught: string | undefined) {
  const isStudent = thing.kind === 'student';
  const isGot = isStudent && GOT.test(sounds);
  const heard = isGot ? sounds.replace(GOT, '') : sounds;
  const far = Math.min(...thing.sounds.map((one) => apart(heard, one, most * thing.sure)));
  // Longer than what it would be, there is something else in it.
  const isMore = thing.kind === 'saying' && sounds.length > thing.sounds[0]!.length * 1.2;
  return {
    kind: thing.kind,
    name: isGot ? `${thing.name} tirou` : thing.name,
    far: isStudent && taught === thing.name ? 0 : (isMore && Infinity) || far / thing.sure,
  };
}
/** Nobody asks for something with more words than this: a phone would take too long over them. */
const WORDS = 120;
/** What of the school each piece of what was heard may be, the nearest first. */
export function swapsIn(
  { clean, rest, about, said: { named } }: Heard,
  things: readonly Thing[],
  /** What is left of some words without what they already are there. */
  leftOf: (words: string) => string,
): Swap[] {
  const hasClass = named !== null;
  const taught = new Map(lessons());
  /** In "Rua antiro" there is the Ruan, and still something else. */
  const isFree = (piece: Piece) => {
    if (isTaken(piece)) return false;
    const left = leftOf(piece.text);
    return left === piece.text || wordsIn(left).some(({ word }) => !isPlain(word));
  };
  // With every word of it known, "muda de turma" was heard well.
  if (wordsIn(clean).length > WORDS || isOnTheWay(clean)) return [];
  const pieces = piecesOf(clean, hasClass ? rest : clean);
  const swaps = pieces.flatMap((piece): Swap[] => {
    const { text, from, to, inside } = piece;
    if (inside.some(({ word }) => TO_THE_ROOM.test(word) || IS_ITSELF.has(plainV1(word))))
      return [];
    const at = { piece: text, from, to, hasNumber: /\d/u.test(text) };
    const isOne = !hasClass && isClassHere(piece);
    const ofYear = isOne ? things.filter(({ year }) => year?.includes(yearSounds(piece))) : [];
    if (ofYear.length && isFree(piece))
      return ofYear.map(({ kind, name }) => ({ ...at, kind, name, far: HALF_SAID }));
    const most = inside.some(({ isUsual }) => !isUsual) ? UNSURE : 1;
    const mostOf = {
      class: isOne ? (isPlace(piece) && UNSURE) || 1 : 0,
      student: !at.hasNumber && isName(piece) ? UNSURE : 0,
      part: at.hasNumber ? 0 : most,
      saying: at.hasNumber ? 0 : most,
    };
    const own = taught.get(lessonOf(about, text));
    // "Mais faltou no" has "mais faltou" in it already.
    const isThere = (name: string) => ` ${plainV1(text)} `.includes(` ${plainV1(name)} `);
    const isFirst = IS_FIRST.test(plainV1(text));
    const near = things
      .filter(({ kind, name }) => mostOf[kind] > 0 && !isThere(name))
      .filter(({ kind, name }) => !isFirst || kind !== 'class' || name.endsWith('A'))
      .map((thing) => ({ ...at, ...nearness(piece, thing, mostOf[thing.kind], own) }))
      .filter(({ kind, far }) => far <= mostOf[kind]);
    const isThing = near.some(({ kind }) => kind !== 'saying') && isFree(piece);
    return isThing ? near : near.filter(({ kind }) => kind === 'saying');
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
