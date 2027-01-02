import { Button } from '@heroui/react';
import { ArrowUp, ClipboardCheck, MicOff, PencilLine, TriangleAlert, X } from 'lucide-react';
import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { flushSync } from 'react-dom';
import type {
  ActionV1,
  AsksLeftV1,
  AssistantActionV1,
  AssistantRequestV1,
  SeatMoveV1,
  WhenV1,
} from '../../../shared/teachers/assistant-v1';
import type { AloudOwnV1, AloudV1 } from '../../../shared/teachers/aloud-v1';
import type { MomentV1 } from '../../../shared/teachers/moment-v1';
import { plainV1 as plain } from '../../../shared/teachers/names-v1';
import {
  DeskGroupV1,
  DeskPanelV1,
  DeskPersonV1,
  DeskStatsV1,
  DeskStatV1,
} from '../../shared/ui/desk-v1';
import { goToHashV1 } from '../../platform/back-closes-overlay-v1';
import {
  comingHand,
  filesHand,
  isOfFilesFromAfar,
  type FilesAnswer,
  type FilesHand,
} from '../cloud/robot/hand';
import { MarkField } from '../grades';
import {
  classTerm,
  classOf,
  longDay,
  markOf,
  pointsText,
  SCHOOL,
  takesGrades,
  type ClassTerm,
  type Grades,
  type Mark,
  type Part,
  type SchoolClass,
  type Student,
} from '../school';
import { readFinals, tellAsked, type askClaude } from '../server';
import { Face } from '../ui';
import { readAction } from './actions';
import { doWithClaude, type DoneOne } from './agent';
import { notTheirs, Unread, type Known, studentsInDay } from './answers';
import { askedOf, LONGEST, numbersFor, sightOfPage, withNames } from './asked';
import {
  asAction,
  fixIn,
  movedLine,
  savedAfter,
  stillIn,
  waitingIn,
  type Doubt,
  type Fix,
  type Saved,
  type Waiting,
} from './correction';
import { browserDictation } from './dictation';
import { AloudButton } from './aloud/aloud-button';
import { earsBeside } from './aloud/echo';
import { mouthOf } from './aloud/mouth';
import type { OnPage as ToSay } from './aloud/say';
import { openedSaid } from './aloud/told';
import { useAloud, type Aloud } from './aloud/use-aloud';
import { browserEars } from './live/browser-ears';
import type { Lost } from './live/ears';
import { isListening, LiveCorner, LiveEnd } from './live/live-field';
import { recordedEars } from './live/recorded-ears';
import { takenOf, type LiveRead } from './live/take';
import { useLive, type Live } from './live/use-live';
import type { SpokenLook } from './spoken';
import { hintOf, isSpoken, SpokenField, useLastWords } from './spoken-field';
import { expectedWords } from './expected';
import { thingIn } from './page-things';
import { isPlainAnswer } from './plain-answer';
import { aimAt, hear, isPage, listener, NAMED, unsureOf, type Aim, type Hearing } from './hearing';
import { capital, nameOf, refOf, together } from './measures';
import { NewWorkCard } from './new-work/card';
import type { Plan } from './many/plan';
import { savedTold } from './many/told';
import { agoOf, isLately, type Back, type Entry, type Notebook } from './notebook';
import type { ManyMarks, Unsent as NotSent } from './use-grades';
import { ideasOf, isReady, lineOf } from './new-work/draft';
import { replyIn, WHAT, workIn } from './new-work/reading';
import { useNewWork } from './new-work/use-new-work';
import { useAfter } from './learning/after';
import { momentNow } from './learning/moment';
import { whyNot, type Then } from './learning/why';
import { isSame, type Arrangement } from './seating';
import { isHeld, isToSave, type Waited } from './saves';
import { seatsIn } from './seats/said';
import { seenIn } from './in-sight';
import { inTurn, turnIn, type Turn } from './in-turn';
import type { SetMark } from './panels';
import { Clip } from './papers/clip';
import { NotRead } from './papers/file-kind';
import type { Opened } from './papers/open';
import type { Choices, Sheet, Unsure } from './papers/paper';
import type { Picture } from './papers/photo';
import type { Place } from './papers/where';
import { isInFront, Pointing, usePointing } from './pointing';
import { headlineOf, type Draws } from './living/drawn';
import { moreIn } from './living/called';
import { isOfIt } from './living/guide';
import { actionNow, openAnswer, shownNow, tellBesides, useAnswer } from './living/steps';
import { sheetAfter, toldLesson, toldPast, wantsPast } from './lesson/by-hand';
import { nextIn } from './lesson/folder';
import { laidOut, passesOne, type Look } from './lesson/paper';
import { isBlank, isForSheet, isOfSheet, isToForget, keyIn, lessonIn, lookIn } from './lesson/said';
import {
  classesIn,
  columnOf,
  gradedIn,
  gradedOf,
  roman,
  roomsOf,
  termIn,
  termOfPlace,
  titled as titledAs,
  titleIn,
  titleOf,
  titleGiven,
  titleSaid,
  type Graded,
  type Of,
} from './lesson/titles';
import type { Ask, Lesson } from './lesson/use-lesson';
import { bringInSight, closeFront, go, moveIn, pageBack, type Move } from './moves';
import { toldOfPage, type OnPage } from './on-page';
import { press, pressIn, type Pressed } from './press';
import { toldOnScreen, type OnScreen } from './on-screen';
import { asksFirst, isOfRobot, settled, touch } from './touch/hand';
import { readNow, toldTouch, touchablesNow, type Touchable } from './touch/screen';
import { rightIn } from './put-right';
import { lastSaid, OPENS, withName } from './read-again';
import { asAsked } from './question-mark';
import { recordedDictation } from './recording';
import { agreedIn, chosenIn } from './replies';
import type { Mood } from './robot/moods';
import { Robot } from './robot/robot';
import { deviceOwner, deviceStore, FINGER, isApplePhone, reducedMotion } from './device';
import { alikeIn, learn } from './soundalikes';
import { fluent } from './speech';
import { firstName, nameIn, partToType, standingOf, withoutMark, type Lens } from './standing';
import { TimeLeft } from './time-left';
import { NEAR, type Tip } from './tips';
import {
  isOnTheWay,
  NOTHING,
  YEAR_TERM,
  type Came,
  type Card,
  type Page,
  type Reading,
} from './understand';
import {
  AskingRow,
  ListeningRow,
  MicButton,
  useVoice,
  type Spoken,
  type Unheard,
  type Voice,
} from './voice';
import './assistant.css';
import { isWhole } from './whole';
import { asWords, setOf } from './wordings';

/** A grade over the most or, of a paper, what is written there and the grades it may be. */
export type Wrong = number | Pick<Unsure, 'text' | 'marks'>;
/** What a request puts on the page itself. The grades are seen where they will be, and are only the
 * class's when the teacher says so: until then they wait, whatever else happens. */
export type Shown = {
  group: string;
  part: string;
  marks: ReadonlyMap<string, Mark>;
  /** Grades that cannot go in as they were said and, of a paper, what is written there and is no grade. */
  wrong: ReadonlyMap<string, Wrong>;
  /** Who each name may be of, one name after the other until the teacher touches one, and the grade
   * waiting for them. Of a paper, as it is written there and, of a photo, where. */
  doubts: readonly Readonly<{
    students: readonly string[];
    value: Mark;
    name?: string;
    place?: Place;
  }>[];
  /** Who answers a question, and with what. */
  found: ReadonlyMap<string, string>;
  /** How many were already in sight before the last ones came, and whose those are. */
  from: number;
  last: readonly string[];
  /** They were said with the year in sight, where no grade is typed: they wait in their trimester, and that is told. */
  isFromYear?: boolean;
  /** Of the papers they came from: the names that are of nobody in the class, the photos to compare them with and
   * where each student is in them. */
  lost?: readonly string[];
  pictures?: readonly Picture[];
  places?: ReadonlyMap<string, Place>;
  /** Who was given a grade by mistake, once it is saved, and what goes back to them. */
  undone?: ReadonlyMap<string, Mark>;
};
const EMPTY = {
  marks: new Map(),
  wrong: new Map(),
  doubts: [],
  found: new Map(),
  from: 0,
  last: [],
} as const;
/** The only grade that waits, with the one there is in its place; null of more of them, or of none. */
function onlyMark({ marks, wrong, part }: Shown, students: readonly Student[]): ToSay['mark'] {
  const [[id, to] = [], ...others] = marks;
  const student = others.length + wrong.size ? undefined : students.find((one) => one.id === id);
  return student && to !== undefined
    ? { student: student.id, from: markOf(student, part) ?? null, to }
    : null;
}
/** With a grade still to be saved or put right. */
const waits = (shown: Shown | null): shown is Shown =>
  shown !== null && shown.marks.size + shown.wrong.size + shown.doubts.length > 0;
export const written = (mark: Mark) => {
  if (mark === null) return '–';
  return mark === 'NF' ? 'NF' : pointsText(mark);
};
/** An assessment of the class, whatever the trimester in sight. */
const partOf = (group: string, part: string): Part | undefined =>
  classOf(group).parts.find(({ id }) => id === part);
export const maxOf = ({ group, part }: Pick<Shown, 'group' | 'part'>) =>
  partOf(group, part)?.max ?? 0;
/** The student with one grade changed. */
export function withMark(student: Student, part: string, mark: Mark): Student {
  const { [part]: _, ...rest } = student.marks;
  return { ...student, marks: mark === null ? rest : { ...rest, [part]: mark } };
}
/** The class as it will be with the grades that wait. */
export const withShown = (grades: Grades, shown: Shown | null): Grades =>
  shown?.marks.size
    ? {
        ...grades,
        [shown.group]: grades[shown.group]!.map((student) =>
          shown.marks.has(student.id)
            ? withMark(student, shown.part, shown.marks.get(student.id)!)
            : student,
        ),
      }
    : grades;
/** Puts grades with the ones that wait: each in its place, or apart when it is over the most. */
const withGrades = (
  before: Shown,
  list: readonly (readonly [student: string, value: Mark])[],
): Shown => {
  const marks = new Map(before.marks);
  const wrong = new Map(before.wrong);
  for (const [student, value] of list) {
    marks.delete(student);
    wrong.delete(student);
    if (typeof value === 'number' && value > maxOf(before)) wrong.set(student, value);
    else marks.set(student, value);
  }
  return { ...before, marks, wrong };
};

/** Whose each name in `outs` is, of those who have a grade to be taken from them; null when one is of two, and it is not
 * known which. */
function outsOf(
  { outs = [] }: Reading,
  students: readonly Student[],
  isThere: (id: string) => boolean,
): string[] | null {
  const each = outs.map((numbers) =>
    numbers.flatMap((number) => idsOf(students, number)).filter(isThere),
  );
  return each.some(({ length }) => length > 1) ? null : [...new Set(each.flat())];
}
/** What goes back to whoever had one of these by mistake. Who had the same one before stays with it. */
const backTo = (
  { marks, before }: Saved,
  outs: readonly string[],
  students: readonly Student[],
): Given =>
  students.flatMap(({ id, number }) => {
    const value = before.get(id) ?? null;
    return outs.includes(id) && marks.get(id) !== value ? [{ number, value, students: [id] }] : [];
  });
/** With it told apart from the grades that were said. */
function withBacks(shown: Shown, backs: Given): Shown {
  if (!backs.length) return shown;
  const undone = new Map(backs.map(({ students, value }) => [students[0]!, value] as const));
  return { ...shown, undone, last: shown.last.filter((id) => !undone.has(id)) };
}
/** What goes on waiting once these wait no more. */
function leftAfter(before: Shown, outs: readonly string[]): Shown {
  const without = <Value,>(all: ReadonlyMap<string, Value>) =>
    new Map([...all].filter(([id]) => !outs.includes(id)));
  return { ...before, marks: without(before.marks), wrong: without(before.wrong) };
}

/** The grades that wait stay on this device through a page that closes. */
type Kept = { group: string; part: string; grades: [student: string, value: Mark][] };
const isNumber = (one: readonly [string, Wrong]): one is [string, number] =>
  typeof one[1] === 'number';
const keptName = () => `portal-do-professor-robo ${deviceOwner()}`;
function keepShown(shown: Shown | null): void {
  try {
    if (!waits(shown)) return deviceStore()?.removeItem(keptName());
    const { group, part, marks, wrong } = shown;
    const kept: Kept = { group, part, grades: [...marks, ...[...wrong].filter(isNumber)] };
    deviceStore()?.setItem(keptName(), JSON.stringify(kept));
  } catch {
    // No room on the device: they are still on the page.
  }
}
function shownBefore(): Shown | null {
  const kept = JSON.parse(deviceStore()?.getItem(keptName()) ?? 'null') as Kept | null;
  const group = SCHOOL.classes.find(({ id }) => id === kept?.group);
  if (!kept || !group?.parts.some(({ id }) => id === kept.part)) return null;
  const isHere = ([who]: Kept['grades'][number]) => group.students.some(({ id }) => id === who);
  const shown = withGrades(
    { ...EMPTY, group: kept.group, part: kept.part },
    kept.grades.filter(isHere),
  );
  return waits(shown) ? shown : null;
}

/** What came of a booking, and how to go back on it. */
type Booked = { line: string; undo?: { label: string; act: () => void } };
type Answer = {
  kind: 'rest' | 'reading' | 'saved' | 'said' | 'failed';
  line: string;
  /** What is wrong in what was asked about, which the teacher may not have seen. */
  notice?: string;
  /** What is being read, when it is not a request. */
  of?: string;
  /** It is on its way to the school: there is nothing to stop. */
  isSent?: boolean;
  /** How the robot tells it, when it is not in the usual way. */
  mood?: Mood;
  /** Something the robot told by itself: it goes with the page it was told on. */
  tip?: boolean;
  /** What can be done about it. */
  action?: { label: string; act: () => void };
  /** Ways to go on, to be touched. */
  cards?: readonly Card[];
  /** The page it opens: getting there does not end it. */
  goes?: Page;
  /** Of the answers that are drawn, the one it is beside. */
  step?: number;
  /** The answer is in the room itself, and stays while the teacher looks at it. */
  stays?: boolean;
  /** All of the answer is the line: it waits for whoever asked to read it and go on. */
  read?: boolean;
  /** It goes once it is read, also with ways to go on: over a document it would cover it. */
  isBrief?: boolean;
  /** Where on the page it is, for the robot to show. */
  at?: readonly string[];
  /** The classes whose rooms are lit in the school while it is told. */
  rooms?: readonly string[];
  /** The lesson it is about. */
  lesson?: NonNullable<Reading['lessons']>;
  /** It is to answer out loud from now on, or only here. */
  aloud?: boolean;
  /** The same as the line, out loud. */
  says?: AloudV1;
  /** How a class would sit, seen in its map while it waits for a yes. */
  plan?: { group: string; seats: Arrangement };
};
/** With what the robot says out loud, when it is told to. */
const MOUTH = mouthOf();
const REST: Answer = { kind: 'rest', line: '' };
/** For this long after they are saved, grades are put right also with something else asked since. */
const LATELY_MS = 120_000;
/** What takes longer than this to be read is seen to be read. */
const THINKS_MS = 150;
const soon = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

type Example = {
  id: string;
  label: string;
  text: string;
  /** What it asks. Without it, it only starts the request, for the teacher to finish. */
  action?: AssistantActionV1;
};
/** An older Safari does not make a field as high as its text (`field-sizing`). */
function useHeight(field: RefObject<HTMLTextAreaElement | null>, { text, isFixed }: Words) {
  useLayoutEffect(() => {
    const { current } = field;
    if (!current || globalThis.CSS?.supports('field-sizing', 'content') !== false) return;
    current.style.height = '';
    if (text && !isFixed) current.style.height = `${current.scrollHeight}px`;
  }, [text]);
}
const count = (many: number, one = 'nota') => `${many} ${one}${many === 1 ? '' : 's'}`;

/** Whole answers, and nothing else: "não, o 27 tirou 5" is of a grade (`correction.ts`), and "volta para a sala" a
 * page. */
const YES = [
  /^(sim|ok|certo|e|ta( bom)?|beleza|isso( mesmo)?|(sim )?(quero|pode)( sim)?|confirm\w*)$/u,
  /^(sim |ok |pode |quero )?(mud|lanc)\w+ (a|as|ess[ea]s?) notas?$/u,
  /^(sim |ok |pode )?(grav|salv)(a|ar|e|ei|ou)( tudo)?$/u,
];
const NO = [/^(nao( grav\w*| salv\w*)?|esquec\w*|deixa( pra la)?)$/u, /^(cancel|apag)\w*$/u];
const AS_IT_WAS =
  /^((deixa|volta|poe|bota|coloca)( tudo| isso| ele| ela| eles| elas)? )?como (estava|tava|era)( antes)?$/u;
/** Nothing is to be done yet, and what waits goes on waiting. */
const A_WAIT = [
  '(?:es)?pera(?: ai)?|perai|espere|calma(?: ai)?',
  '(?:so )?(?:um |1 )?(?:minut|moment|instant|segund)(?:o|e|inho)',
  'ja vai|depois|(?:agora|ainda) nao',
  'deixa eu (?:ver|pensar|conferir)(?: antes| primeiro| aqui)?',
].join('|');
const WAIT = [new RegExp(`^(?:(?:${A_WAIT})(?: |$))+$`, 'u')];
const WAITING = 'Tá, eu espero.';
const NOT_HEARD = 'Não ouvi um pedido. Pode repetir?';
/** Of something to tell whoever takes care of the portal: what is asked is kept (BN-DEC-210). */
const NOTED = 'Anotei, e quem cuida do portal vai ler.';
const NOT_KEPT = 'A escola desligou a guarda do que se pede aqui. Fale com a direção.';
/** Of all of them, whatever is asked. */
const DROP = [
  AS_IT_WAS,
  /^(nao |pode )?descart\w*( tudo| todas| elas| as notas)?$/u,
  /^(nao |pode )(cancel|apag)\w*( tudo)?$/u,
  /^(cancel|apag)\w* tudo$/u,
];
/** The button that goes back on what was just done. */
const UNDO = 'Desfazer';
const WORK_FIRST = 'Antes, grave ou cancele a atividade nova.';
const NO_GRADES = 'A escola desligou o lançamento de notas por aqui.';
const UNDOES = /^(desfa\w*|volta atras)( tudo| isso)?$/u;
const BACK = [UNDOES, AS_IT_WAS];
/** "Não é isso, desfaz", with why before it. "Não desfaz" is not to. */
const WRONG = [
  'nao (?:e|era|foi) (?:isso|ess[ea]|assim)',
  'nada disso',
  '(?:(?:ta|esta|ficou) )?(?:errad[oa]|ruim|pior)',
].join('|');
const COMPLAINT = new RegExp(`^(?:(?:${WRONG}) )+(?=desfa|volta atras)`, 'u');
const REDO = [/^(refaz|refac[ao]|refazer)( isso)?$/u];
/** "Fecha isso", "fecha a ficha dele". */
const OF_IT = 'isso|ai|el[ea]|del[ea]|daqui|d?[ao]|ess[ea]|resposta|tela|pagina|ficha';
const SHUT = [new RegExp(`^(?:pode )?(?:fech(?:a|ar|e)|tira)(?: (?:${OF_IT}))*$`, 'u')];
/** Good manners, answered at once: they ask for nothing. */
const GREETINGS = 'oi+|ola|opa|e ai|alo|bom dia|boa tarde|boa noite|tudo bem|tudo bom|robo';
const HELLO = [new RegExp(`^(?:(?:${GREETINGS})(?: |$))+$`, 'u')];
const THANKS = [
  /^(muito )?(obrigad[oa]|valeu|brigad[oa]|show|otimo|perfeito|legal|beleza)( robo)?$/u,
];
/** With nothing else to be known. */
const ANSWERED: LiveRead = { hearing: null, isClear: true, isFree: false, what: '' };
/** "Voz ao vivo", "liga o modo ao vivo", "quero falar ao vivo": as the clip does. */
const LIVE_WORDS = setOf(
  `ao vivo voz modo o a em no na eu me ai robo por favor quero queria pode vamos bora liga ligar ligue ativa ativar abre abrir inicia
  iniciar comeca comecar entra entrar coloca colocar bota botar usa usar fala falar conversa conversar`,
);
const goesLive = (said: string) =>
  / ao vivo /u.test(` ${said} `) && said.split(' ').every((word) => LIVE_WORDS.has(word));
const SHORTS = [...YES, ...NO, ...DROP, ...BACK, ...REDO, ...SHUT, ...HELLO, ...THANKS];
const says = (answers: readonly RegExp[], text: string) => answers.some((one) => one.test(text));
/** What is asked of a request that may have been another one: first why it is not answered as it was heard, when the
 * page knows, as of a class or a year that is not theirs. */
const doubtOf = ({ heard, alone, choices, missed }: Hearing): string => {
  const why = heard.isLost ? notTheirs(heard.label) : alone.reading;
  const asks = 'Você quis dizer?';
  if (typeof why === 'string') return `${why} ${asks}`;
  const one = choices.length > 1 ? 'É um destes?' : 'É este?';
  return missed ? `Não achei “${missed}”. ${one} Se não for, diga a turma e o número.` : asks;
};
/** "Pode gravar as notas", when it is asked what comes first. */
const FIRST = {
  save: [/^(?:(?:sim|ok|pode|quero) )*(?:grav|salv)\w*(?: tudo| todas| elas| as notas)?$/u],
  drop: [/^(?:(?:sim|ok|pode|quero) )*(?:descart|apag)\w*(?: tudo| todas| elas| as notas)?$/u],
};
/** Only the words, as `says` compares them. */
const bare = (text: string) =>
  plain(text)
    .replace(/[^a-z\d]+/gu, ' ')
    .trim()
    .replace(COMPLAINT, '');

/** Which of what comes first is meant, and none when the teacher gives up on what they asked for: the grades go on
 * waiting. Null when it is another request. */
function firstIn(texts: readonly string[], cards: readonly Card[]): readonly number[] | null {
  if (!cards.some(({ first }) => first)) return null;
  const said = texts.map((text) => bare(fluent(text)));
  const meant = cards.findIndex(
    ({ first }) => first && said.some((one) => says(FIRST[first], one)),
  );
  if (meant >= 0) return [meant];
  return said.some((one) => says(NO, one)) ? [] : null;
}

/** The most of a request that is said back whole. */
const SHORT = 60;
const HOW = 'Diga o nome ou o número e a nota: “Davi tirou 7,5, o 4 tirou 8”.';
function helpLine({ label }: SchoolClass, students: readonly Student[], term: ClassTerm): string {
  const many = students.filter((one) => standingOf(one, term).needsHelp).length;
  if (!many) return `Ninguém do ${label} precisa de ajuda agora.`;
  return `${count(many, 'aluno')} do ${label} ${many === 1 ? 'precisa' : 'precisam'} de ajuda.`;
}

const idsOf = (students: readonly Student[], number: number) =>
  students.filter((one) => one.number === number).map(({ id }) => id);
/** The grades of a request, each with everybody it may be of, in the order of the call. */
const givenIn = ({ marks, doubts }: Reading, students: readonly Student[]) => [
  ...marks.map(({ number, value }) => ({ number, value, students: idsOf(students, number) })),
  ...doubts.map(({ numbers, value }) => ({
    number: numbers[0]!,
    value,
    students: students.filter(({ number }) => numbers.includes(number)).map(({ id }) => id),
  })),
];
type Given = ReturnType<typeof givenIn>;
/** With the grades of a request among the ones that wait: each in its place or, of a name that is of more than one, asked. */
function withGiven(before: Shown, given: Given): Shown {
  const list = given.flatMap(({ students: who, value }) =>
    who.length === 1 ? [[who[0]!, value] as const] : [],
  );
  /** "O Davi Rocha tirou 8", after "qual Davi tirou 8?": it is of him, and nobody else is asked about. */
  const isSettled = ({ students: who, value }: Shown['doubts'][number]) =>
    list.some(([student, mark]) => mark === value && who.includes(student));
  return {
    ...withGrades(before, list),
    doubts: [
      ...before.doubts.filter((one) => !isSettled(one)),
      ...given.filter(({ students: who }) => who.length > 1),
    ],
    from: list.length ? before.marks.size : 0,
    last: list.length ? list.map(([student]) => student) : before.last,
  };
}
/** When what is over comes back. */
function backAt({ until }: AsksLeftV1): string {
  if (until === 'day') return 'à meia-noite';
  const { date } = SCHOOL.today;
  return `em ${longDay(new Date(date.getFullYear(), date.getMonth() + 1, 1))}`;
}
/** That the requests to Claude are ending, or ended; nothing while there are plenty. */
function leftLine(left: AsksLeftV1 | undefined): string | null {
  if (!left?.ending && left?.many !== 0) return null;
  if (left.many === 0) return `Acabaram as perguntas à IA. Voltam ${backAt(left)}.`;
  const whose = left.until === 'day' ? 'hoje' : 'para a escola neste mês';
  return left.many === 1
    ? `Resta 1 pergunta à IA ${whose}`
    : `Restam ${left.many} perguntas à IA ${whose}`;
}
/** Where the class of the pages is in sight. */
const OF_CLASS: ReadonlySet<string> = new Set(['sala', 'mapa', 'notas']);
type Asked = Awaited<ReturnType<typeof askClaude>>;
/** What was understood, or why nothing can be done; the action it came from; and what came of asking
 * Claude, when it was asked. */
type Read = {
  reading: Reading | string | null;
  did: AssistantActionV1 | null;
  asked: Asked | null;
  /** In millionths of a dollar. */
  cost: number;
  /** What there was to be touched, when Claude said what to do. */
  screen?: readonly Touchable[];
};
/** Claude was asked for all of a request, and said nothing of it; `asked` is why, when that is known. */
class Unanswered extends Error {
  constructor(readonly asked?: Asked) {
    super();
  }
}
/** That a request went on without Claude, over what came of it; what waits for a yes (`isWaiting`) stays there. */
function withoutClaude(now: Answer, asked: Asked | undefined, isWaiting: boolean): Answer {
  if (now.kind === 'reading' || now.kind === 'failed') return now;
  const why =
    (asked?.state === 'over' && leftLine(asked.left)) ||
    (asked?.state === 'offline' ? 'Sem internet.' : 'A IA não respondeu agora.');
  const line = `${why} Fiz só o que a página entende sozinha.`;
  if (now.kind === 'said') return { ...now, line: `${line} ${now.line}` };
  return isWaiting ? { ...now, line } : { kind: 'said', line, mood: 'show', tip: true, read: true };
}
/** Something to be written for a lesson, without its title. */
type Untitled = {
  text: string;
  how: Extract<Ask, { isNew: true }>;
  kind: Graded;
  of: Of;
};
/** Only the paper, for what goes in it to be asked after. */
const NEW_PAPER = 'Criar prova ou atividade em branco';
const WHICH_TITLE = 'Qual é o título?';
const WHICH_NUMBER = 'Qual é o número da atividade?';
const PASSES_ONE = 'No papel, passa de uma folha.';
const WHICH_OF_TWO = 'É a coluna da nota ou a folha para imprimir?';
/** A new activity with nothing said of it. */
const NEW_WORK: ActionV1<'activity'> = {
  do: 'activity',
  classes: [],
  when: '',
  name: '',
  ideas: [],
  max: 0,
  from: '',
  to: '',
};
const UNREAD: Read = { reading: null, did: null, asked: null, cost: 0 };
/** How a request was made: out loud, or by choosing a card (`isCard`), which may say how it is to be read. */
type Made = Pick<Card, 'act' | 'first' | 'how' | 'others' | 'refused' | 'teaches'> & {
  action?: AssistantActionV1;
  spoken?: Spoken;
  isCard?: boolean;
  /** It takes the place of the one before, which went on. */
  isInstead?: boolean;
  /** The piece of the page that is to be seen, and the class it is of, when it was said. */
  brings?: string | null;
  of?: SchoolClass | null;
  /** The page understands nothing of it by itself (BN-DEC-226). */
  isForClaude?: boolean;
  /** What came of asking Claude for it: it goes on without. */
  failed?: Asked;
};
/** When a request began, and how the page was then. */
type Begun = { at: number; moment: MomentV1; was: Then };
const requestOf = ({ label, says = label, action, ...how }: Card) =>
  [says, { ...how, action: action ?? undefined, isCard: true }] as const;
const SEES = /(?<!\p{L})deixa(?: eu| me)? ver\s/giu;
/** Nothing but a page, or a class, to open; or why it cannot be. */
const isOpening = (reading: Reading | string | null) =>
  reading === null || typeof reading === 'string' || isPage(reading);
/** Nothing, once the request is given up on. */
const givenUp = (signal: AbortSignal) =>
  new Promise<null>((done) => signal.addEventListener('abort', () => done(null), { once: true }));
/** The same, with how the year ended when it takes that: it is only read then. */
async function withEnd<Got>(
  known: Known,
  get: (known: Known) => Got,
  signal: AbortSignal,
): Promise<Got> {
  try {
    return get(known);
  } catch (cause) {
    if (!(cause instanceof Unread)) throw cause;
    return get({ ...known, finals: await Promise.race([readFinals(), givenUp(signal)]) });
  }
}
/** What else may have been said, by the sound: the microphone's other guesses, and who and what class sounds like a piece of
 * it, and how much. */
const soundsIn = ({ heard }: Hearing, others: readonly string[], known: Known): string[] => [
  ...others,
  ...alikeIn(heard, known).map(
    ({ of, piece, alike }) => `“${piece}” soa como ${of} (${Math.round(alike * 100)}%)`,
  ),
];
/** All that there is to know of an answer, for Claude to go on from it: what the robot would say and whom it is of. */
const wholeTold = ({ line, found, target }: Reading): string =>
  [line, target && found.map((one) => `{${target.label}:${one.number}}: ${one.text}`).join('; ')]
    .filter(Boolean)
    .join('\n');
/** What Claude asks for comes of a request that it read. */
const DONE: Asked = {
  state: 'read',
  calls: [],
  line: '',
  thread: '',
  left: { many: 1, until: 'day', ending: false },
  cost: 0,
};
/** What may be changed of an assessment or an activity. */
const OF_COLUMN = asWords('nome|titulo|valor|vale|valendo|data|coluna|chama|chamar');
/** Everything that is seen on the page, to know whether it changed. */
const pageNow = () => [readNow(), ...toldTouch(touchablesNow())].join('\n');
/** What only Claude learns something from. */
const READS: ReadonlySet<AssistantActionV1['do']> = new Set(['look', 'study', 'say', 'ask']);
/** The teacher is asked something there, and the rest waits for it. */
const isAsking = ({ line, cards, plan }: Answer): boolean =>
  plan !== undefined || (cards !== undefined && cards.length > 0 && line.trim().endsWith('?'));
/** What was guessed right, and is only asked about for it to be put right: what is said next is another request. */
const WAS_RIGHT = /era outra\?$/iu;
/** As many things said as Claude hears of the conversation, and as many ways of each. */
const TALKED = 12;
const waysOf = ({ cards = [] }: Answer): string[] => cards.map(({ label }) => label);
const inOrder = (ways: readonly string[]) => ways.map((way, at) => `${at + 1}) ${way}`).join('; ');
type Coming = Came | Promise<Came>;
type Told = Came & Pick<DoneOne, 'isAgain'> & { told?: string };
/** What was there before is kept, and is never written again. */
const USE_UNDO =
  'Não escrevi nada: ele quer o que já estava na folha, e isso está guardado. Use undo, uma vez para cada mudança. Só chame lesson de novo se ele pediu também algo novo.';
/** How one thing of a request is done: the request it is of, and what there is after it. */
type Doing = {
  text: string;
  said: readonly string[];
  how: Parameters<typeof hear>[1];
  before: Parameters<typeof hear>[3];
  asked: Asked;
  screen: readonly Touchable[];
  isLast: boolean;
  isForClaude: boolean;
  /** What Claude says of it, once it is done, and what of it may be said out loud. */
  line?: string;
  aloud?: AloudOwnV1;
};
/** A class in what may be chosen, as "7A" or "7º A". */
const CLASSES = /\b(\d)\s?[ºª°]?\s?(?:ano\s)?([A-H])\b/gu;
/** Those of the ways to answer that are of no class of the teacher. */
const notHis = (choices: readonly string[]): string[] =>
  choices
    .flatMap((choice) =>
      [...choice.matchAll(CLASSES)].map(([, year, letter]) => `${year}${letter}`),
    )
    .filter((label) => !SCHOOL.classes.some((one) => one.label === label));
/** As it is said: "isso é do ano", "foi ele". */
const IS_ASKED = /\?|(?<!\p{L})(?:é|são|era|foi)(?!\p{L})/iu;
/** "Esse três é do terceiro trimestre mesmo?" opens no other class. */
const isMisled = (did: AssistantActionV1, text: string): boolean =>
  did.do === 'open' && did.class !== '' && IS_ASKED.test(text) && !OPENS.test(plain(text));
/** The robot takes a paper and goes once down it, however fast it is read. */
const onceDown = () => soon(reducedMotion() ? 0 : 1500);
/** What to say when nothing can be done with a request, for now or as it was said. */
function lostLine({ reading, asked }: Read, text: string): string | null {
  if (typeof reading === 'string') return reading;
  // What the robot understands alone goes on, whatever happens to the rest.
  if (reading?.unread === null) return null;
  if (asked?.state === 'over')
    return `${leftLine(asked.left)} As notas eu continuo entendendo: “Davi tirou 8”.`;
  if (asked?.state === 'offline')
    return 'Sem internet: não consegui ler o pedido. Tente de novo daqui a pouco.';
  if (asked?.state === 'away') return 'Não consegui ler o pedido agora. Tente de novo.';
  if (!reading) return 'Não entendi. É sobre um aluno, uma nota ou uma turma?';
  const said = text.length > SHORT ? reading.unread : text;
  const what = said ? `“${said}”` : 'o pedido';
  return `Não entendi ${what}, então não lancei nada. ${HOW}`;
}
/** The class a reading is for; none when it does not say it. */
const classFor = ({ target, booking, open }: Reading): SchoolClass | undefined => {
  const chosen = booking?.class ?? open?.class;
  return target ?? SCHOOL.classes.find(({ id }) => id === chosen);
};
/** What only answers, and changes nothing. */
const TELLS: ReadonlySet<AssistantActionV1['do'] | undefined> = new Set([
  'students',
  'student',
  'classes',
  'lessons',
  'rooms',
  'study',
  'say',
]);
/** As many as are told by their faces. Of more the grades are seen in the sheet, each beside the others. */
const FACES = 5;
/** As many as change their seats at once, with nobody asked. */
const FEW_MOVES = 2;
const isOfAll = ({ to, who }: SeatMoveV1) => to === 'alphabetical' || !who;
/** "Troca o 26 com o 27", over the grades, may be of the grades. */
const OF_SEATS = asWords(
  'lugar(?:es)?|carteiras?|cadeiras?|mesas?|mapa|fil(?:a|as|eira|eiras)|sent[a-z]+|frente|fundo|lado|porta|atras|janela|vazi[ao]s?',
);
/** As many lines of the grades as the light goes round at once. */
const LIT_LINES = 12;
/** Where on the page an answer is, as the page marks it: in the week, in the card of whoever it opens or in the
 * grades. In the room whoever answers has a light of their own. */
function pointsOf(
  { open, column, lessons }: Reading,
  found: readonly string[],
  page: string,
): readonly string[] | undefined {
  if (lessons)
    return [`.tw-lesson[data-at${lessons.id ? '' : '^'}="${lessons.day} ${lessons.id ?? ''}"]`];
  const isPart = column !== undefined && column !== 'total' && column !== 'absences';
  if (open?.student) return [isPart ? `.tr-marks [data-part="${column}"]` : '.sc-card [data-fact]'];
  if (page === 'sala' && !found.length && open?.class) return ['.tr-score'];
  if (page !== 'notas') return undefined;
  // The name, when what was asked is not in the grades.
  const cell = isPart || column === 'total' ? `[data-mark-column="${column}"]` : 'th';
  return found.slice(0, LIT_LINES).map((id) => `.ts-grades [data-student="${id}"] ${cell}`);
}
/** Why what was asked for cannot open. */
const shutLine = ({ page, open }: Reading): string | null => {
  if (page === 'nuvem' && !SCHOOL.cloud) return 'A Nuvem ainda não está ligada.';
  if (open?.term !== 4 || SCHOOL.recovery.state !== 'ahead') return null;
  return 'A recuperação final ainda não abriu.';
};
/** How many wait, and of what; said with the year in sight, where they go too. */
const toSave = (many: number, { part, target, term }: Aim, isYear: boolean) => {
  const line = `${count(many)} de ${part!.name} do ${nameOf(target)} para gravar.`;
  return isYear ? `${line} No Ano não se lança: vai no ${term.name}.` : line;
};
/** Why the grades of a request cannot go in: with one that cannot, none does. */
function refusalOf(given: Given, { target, term, part, students }: Aim): string | null {
  if (!given.length) return null;
  if (!SCHOOL.assistant.grades) return NO_GRADES;
  if (!takesGrades(term, target))
    return `O ${term.name} do ${target.label} não recebe notas agora.`;
  const nobody = given.filter((one) => !one.students.length).map(({ number }) => `${number}`);
  if (nobody.length)
    return `O ${target.label} não tem o número ${together.format(nobody)}, então não lancei nada.`;
  // Two names that sound the same, or a grade that was put right halfway.
  const own = given.filter((one) => one.students.length === 1);
  const twice = own.find(({ number, value }, at) =>
    own.slice(0, at).some((one) => one.number === number && one.value !== value),
  );
  if (twice) {
    const who = students.find(({ number }) => number === twice.number)!;
    return `${firstName(who)} apareceu com duas notas, então não lancei nada. Diga de novo.`;
  }
  if (!part) return `O ${term.name} do ${target.label} ainda não tem avaliação.`;
  return part.max === null ? `Diga antes, na tabela, quanto vale ${part.name}.` : null;
}
type Held = { who: string; value: Mark; held: Mark };
/** A line of what there is, and what to touch for it to be another. */
type HeldLine = { line: string; label: string | null };
/** Of one: what they have, and whether it is what was said. */
function heldBy({ who, value, held }: Held, there: string, isAsked: boolean): HeldLine {
  if (held === null)
    return { line: `${who} ainda não tem nota ${there}.`, label: `Lançar ${written(value)}` };
  const has = held === 'NF' ? 'está como não fez' : `tem ${written(held)}`;
  if (held !== value)
    return { line: `Não, ${who} ${has} ${there}.`, label: `Mudar para ${written(value)}` };
  const line = isAsked ? `Sim, ${who} ${has} ${there}.` : `${who} já ${has} ${there}.`;
  return { line, label: null };
}
/** And of several: those who have another one. */
function heldByAll(others: readonly Held[], there: string, isAsked: boolean): HeldLine {
  if (!others.length)
    return { line: `${isAsked ? 'Sim, essas' : 'Essas'} notas já estão lançadas.`, label: null };
  const each = others.slice(0, FACES).map(({ who, held }) => `${who} ${written(held)}`);
  const more = others.length - each.length;
  const list = together.format(more ? [...each, `mais ${more}`] : each);
  return { line: `Não. Está diferente ${there}: ${list}.`, label: 'Lançar essas notas' };
}
/** "A Ana tirou 8?", and "a Ana tirou 8" of who has it already: what there is, and nothing goes in. To put in what
 * was asked about is a touch away. Nothing when it is another grade that is told. */
function heldLine(given: Given, { part, students }: Aim, isAsked: boolean): HeldLine | null {
  const own = given.map(({ students: [id], value }): Held => {
    const student = students.find((one) => one.id === id)!;
    return { who: firstName(student), value, held: markOf(student, part!.id) };
  });
  const others = own.filter(({ value, held }) => held !== value);
  if (others.length && !isAsked) return null;
  const there = `em ${part!.name}`;
  return own.length > 1 ? heldByAll(others, there, isAsked) : heldBy(own[0]!, there, isAsked);
}
const waitFirst = ({ group, part }: Shown) =>
  `Antes, grave ou descarte as notas de ${partOf(group, part)?.name} do ${classOf(group).label} que esperam.`;
/** The grades that wait in another class or assessment come first. */
function firstLine(before: Shown | null, given: Given, isLit: boolean, aim: Aim) {
  if (!before || !(given.length || isLit)) return null;
  const isHere = before.group === aim.target.id && (!given.length || before.part === aim.part!.id);
  return isHere ? null : waitFirst(before);
}

/** What was read of a paper, in words, to be compared with it. */
function toldSheet({ target, part, marks, unsure, doubts, lost }: Sheet): string {
  const read: readonly (readonly [what: string, each: readonly string[]])[] = [
    [
      `${part.name} do ${target.label}`,
      marks.map(({ student, value }) => `${student.name} ${written(value)}`),
    ],
    ['Não ficou claro', unsure.map(({ student, text }) => `${student.name} “${text}”`)],
    ['De quem é', doubts.map(({ name, value }) => `${name} ${written(value)}`)],
    ['Fora da turma', lost],
  ];
  return read
    .flatMap(([what, each]) => (each.length ? `${what}: ${each.join('; ')}.` : []))
    .join(' ');
}

/** Whether the answer is the page of one student, with all there is of them. */
const isOfOne = (action: ReturnType<typeof actionNow>): action is ActionV1<'student'> =>
  action?.do === 'student' && action.who.length === 1;
export function useAssistant({
  grades,
  group,
  termOf,
  isYear,
  part,
  page,
  now,
  booked,
  onOpen,
  onSave,
  onSaveMany,
  notebook,
  onBook,
  onParts,
  seating,
  onSeats,
  student,
  onNear,
  onSeatsBack,
  lesson,
}: {
  grades: Grades;
  group: SchoolClass;
  /** The trimester in sight, as each class has it: with the year there, the one grades go to. */
  termOf: (group: string) => ClassTerm;
  isYear: boolean;
  /** The assessment chosen on the page. */
  part: Part | undefined;
  page: string;
  /** The minute of the day, and what this teacher has booked. */
  now: number;
  booked: Known['booked'];
  onOpen: (to: {
    group: string;
    page?: Page;
    lens?: Lens;
    part?: string;
    student?: string;
    term?: number;
    lessons?: NonNullable<Reading['lessons']>;
    /** It is seen from its top, wherever the page was left. */
    isFromTop?: boolean;
  }) => void;
  /** Whether any of them was another before. */
  onSave: (group: string, part: string, marks: ReadonlyMap<string, Mark>) => boolean;
  /** The same of several classes, as one thing done; null when nobody had another before. */
  onSaveMany: (
    list: readonly { group: string; part: string; values: ReadonlyMap<string, Mark> }[],
  ) => ManyMarks | null;
  /** What was done in the page, to go back on. */
  notebook: Notebook;
  /** Finds the class's lesson for what was asked, with the ways to book it, or gives it back; without either, it
   * could not. Without a class, what is given back is of any. */
  onBook: (
    booking: Omit<NonNullable<Reading['booking']>, 'class'>,
    group: SchoolClass | null,
  ) => Booked & { ways?: readonly { label: string; book: () => Booked }[] };
  /** What some classes have a grade in now, once the school made a new activity. */
  onParts: Parameters<typeof useNewWork>[0];
  /** How the class in sight sits now. */
  seating: Arrangement;
  /** Puts the class in sight as it was said, and gives how to go back on it; null when the school did not take it. */
  onSeats: (seats: Arrangement) => Promise<(() => void) | null>;
  /** Whoever is open in the page of the class. */
  student: string | null;
  /** A class was heard, and may be what is opened next. */
  onNear: (group: SchoolClass) => void;
  /** Goes back on the last change of the map; nothing when there is none. */
  onSeatsBack: (() => void) | undefined;
  /** What it writes for a lesson. */
  lesson: Lesson;
}) {
  const [shown, setShown] = useState(shownBefore);
  const [answered, setAnswered] = useState<Answer>(REST);
  const answer = answered;
  /** The one that was put last, before the page shows it. */
  const answerNow = useRef(answer);
  const setAnswer = (next: Answer | ((now: Answer) => Answer)) => {
    answerNow.current = typeof next === 'function' ? next(answerNow.current) : next;
    setAnswered(answerNow.current);
  };
  /** What is on the page now, for a request that was asked a moment before. */
  const latest = useRef(shown);
  const show = (next: Shown | null) => {
    latest.current = next;
    keepShown(next);
    setShown(next);
  };
  const work = useNewWork(onParts);
  const call = useRef<AbortController | null>(null);
  /** What was just talked about: the next question may be of it. */
  const talk = useRef<AssistantRequestV1['before']>([]);
  /** What was saved last, and what had been talked about by then. */
  const saved = useRef<(Saved & { talk: AssistantRequestV1['before'] }) | null>(null);
  const [left, setLeft] = useState(SCHOOL.asks);
  useEffect(() => () => call.current?.abort(), []);
  /** Claude is doing something on the page. */
  const isDoing = useRef(false);
  /** Another class or trimester was chosen while a request was read: its answer is not of this one. */
  useEffect(() => {
    if (answer.kind === 'reading' && !isDoing.current) close();
  }, [group.id, termOf(group.id).id, isYear]);

  const rest = () => setAnswer(REST);
  /** Closes the answer in sight. The grades that wait go on waiting. */
  const close = () => {
    call.current?.abort();
    filesHand()?.drop();
    if (answer.kind === 'reading') lesson.stop();
    const { current } = latest;
    show(waits(current) ? { ...current, found: EMPTY.found } : null);
    rest();
  };
  /** The teacher does not want the grades that wait; they may have been heard wrong, and come back. */
  const drop = () => {
    call.current?.abort();
    const { current } = latest;
    show(null);
    if (!current?.marks.size) return rest();
    const { size } = current.marks;
    const entry = notebook.add({
      what: `o descarte de ${count(size)}`,
      isThere: () => latest.current === null,
      back: () => waitAgain(current),
    });
    // What was put right, and is not wanted so, may still be put right in another way.
    if (current.undone && saved.current) saved.current = { ...saved.current, talk: talk.current };
    const gone = `${count(size)} descartada${size === 1 ? '' : 's'}.`;
    setAnswer({
      kind: 'said',
      line: current.undone ? 'Ficou como estava.' : gone,
      mood: 'back',
      action: undoing(entry),
    });
  };
  /** With these waiting again: they are their own answer. */
  const waitAgain = (before: Shown | null): Back => {
    show(before);
    return { line: '' };
  };
  /** What it says of the ones it saved. */
  const save = (): string => {
    const { current } = latest;
    if (!current?.marks.size) return '';
    const students = grades[current.group]!;
    const now = savedAfter(saved.current, current, students, performance.now());
    saved.current = { ...now, talk: talk.current };
    const isNew = onSave(current.group, current.part, current.marks);
    const left = { ...current, marks: EMPTY.marks, found: EMPTY.found, from: 0 };
    show(waits(left) ? left : null);
    const { size } = current.marks;
    const part = partOf(current.group, current.part)!;
    const whole = students.every(({ id, marks: held }) => {
      const mark = current.marks.has(id) ? current.marks.get(id) : held[part.id];
      return (mark ?? null) !== null;
    });
    const done = [...current.marks.values()].every((mark) => mark === null) ? 'apagada' : 'lançada';
    const ending = size === 1 ? '' : 's';
    const told = current.undone ? 'Nota corrigida' : `${count(size)} ${done}${ending}`;
    const line = isNew ? told : 'Essas notas já estavam lançadas';
    setAnswer(
      isNew
        ? { kind: 'saved', line, mood: whole ? 'award' : 'cheer' }
        : { kind: 'said', line: `${line}.` },
    );
    return line;
  };
  /** Goes back on something that was done, and says what it was. */
  const undoIt = (entry: Entry) => {
    const tellBack = ({ line, again }: Back) => {
      if (!line) return rest();
      const action = again && { label: 'Refazer', act: redo };
      setAnswer({ kind: 'said', line, mood: 'back', read: true, action });
    };
    const came = notebook.undo(entry);
    if (!(came instanceof Promise)) return tellBack(came);
    setAnswer({ kind: 'said', line: 'Só um instante…', mood: 'back', read: true });
    void came.then(tellBack);
  };
  const undoing = (entry: Entry) => ({ label: UNDO, act: () => undoIt(entry) });
  /** Of the last grades changed in these assessments of the class: none is typed in the year. */
  const undoAt = (parts: Parameters<Notebook['lastGrades']>[1]) => {
    const entry = isYear ? undefined : notebook.lastGrades(group.id, parts);
    return entry && (() => undoIt(entry));
  };
  const redo = () => {
    const isDone = notebook.redo();
    setAnswer({
      kind: 'said',
      line: isDone ? 'Refiz.' : 'Não há nada para refazer.',
      mood: 'show',
    });
  };
  /** The last thing done, whatever it is and wherever it was. A while later it may not be the one that is meant. */
  const undo = () => {
    const last = notebook.last();
    if (!last) return setAnswer({ kind: 'said', line: 'Não há nada para desfazer.' });
    if (isLately(last)) return undoIt(last);
    const act = async () => {
      undoIt(last);
      return cameOf('', UNREAD, true);
    };
    setAnswer({
      kind: 'said',
      line: `A última foi ${last.what}, ${agoOf(last)}. Desfaço?`,
      mood: 'ask',
      read: true,
      cards: [
        { label: 'Sim, desfazer', action: null, act },
        { label: 'Não', action: null, act: refuse },
      ],
    });
  };
  /** The class that is there by now, for a yes to what was asked before. */
  const here = useRef({ group: group.id, seating, onSeats, onOpen });
  here.current = { group: group.id, seating, onSeats, onOpen };
  /** The last grade of an assessment was typed by hand: that is worth a star too. */
  const finished = ({ id, label }: SchoolClass, at: string) =>
    setAnswer({
      kind: 'said',
      line: `${partOf(id, at)?.name ?? 'Avaliação'} do ${label}: todas as notas lançadas.`,
      mood: 'award',
    });
  const tell = ({ line, label, act }: Tip) =>
    setAnswer({ kind: 'said', line, mood: 'show', tip: true, action: { label, act } });
  /** Something the robot has to say of itself. */
  const note = (line: string, mood: Mood, read = false) =>
    setAnswer({ kind: 'said', line, mood, tip: true, read });
  /** An answer is on the page, and not something the robot told by itself. */
  const isTold = answer.kind === 'said' && !answer.tip;
  /** As it was before the last request: one that takes its place goes on from there. */
  /** What the teacher is being asked, with the ways to answer, as Claude is told; null when nothing is. */
  const asks =
    isTold && answer.line.trim().endsWith('?') && !WAS_RIGHT.test(answer.line.trim())
      ? [
          `Você está perguntando a ele: “${answer.line}”`,
          answer.cards?.length && `Opções, na ordem da tela: ${inOrder(waysOf(answer))}.`,
        ]
          .filter(Boolean)
          .join(' ')
      : null;
  /** All that was said until now, whoever understood it: only Claude is told of it. */
  const chat = useRef<AssistantRequestV1['before']>([]);
  const eve = useRef({ talk: talk.current, chat: chat.current, asks, isTold, at: location.hash });
  const asksOf = (isInstead = false) => (isInstead ? eve.current.asks : asks);
  /** What was done for the request before, whether its answer is still on the page, and if it had nobody. */
  const talkBefore = (isInstead = false) => {
    const now = isInstead ? eve.current : { talk: talk.current, isTold };
    const { did: last = null, said = '' } = now.talk.at(-1) ?? {};
    return { last, isGoingOn: now.isTold, isNobody: said.startsWith('Ninguém') };
  };

  /** A no to the grades that wait. Asked whose one is, it is of that one, and the others go on waiting. */
  const decline = ({ doubts }: Shown, wanted: string) => {
    if (!doubts.length || says(DROP, wanted)) return drop();
    choose([]);
    rest();
  };
  /** The student whose card is open, as a request names them. */
  const cardNow = (): string | undefined => {
    const open = grades[group.id]!.find(({ id }) => id === student);
    return open && `${group.label}:${open.number}`;
  };
  /** What is over the page, as the history, comes first. An answer that is a page is shut by going back. */
  const shut = () => {
    if (closeFront()) return;
    if (page === 'resposta' && !isTold) pageBack();
    else close();
  };
  /** Where the page is told to go. What the new activity takes is for its card. */
  const moveOf = (wanted: string): Move | null =>
    // "Volta um", over a student's card, is of who came before.
    work.isOpen() || (cardNow() && turnIn(wanted, true))
      ? null
      : moveIn(wanted, () => listener(known, true).listen(wanted).said.masked.includes('{'));
  /** Of the class in sight, on the page where the button is. */
  const pushed = (button: Pressed) => press(button, (to) => onOpen({ group: group.id, page: to }));
  /** What Claude understood that a finger does on the page, with nothing to say of it; null when it is not that. */
  const byHand = (read: Read): Came | null => {
    const { did } = read;
    if (did?.do !== 'move' && did?.do !== 'press') return null;
    rest();
    if (did.do === 'press') pushed(did.button);
    else if (did.to === 'close') shut();
    else go(did);
    return cameOf('', read, true);
  };
  /** It touches what Claude chose, or writes in it, as the teacher would, and sees whether anything came of it. What has
   * no way back is asked before. */
  const touched = async (
    text: string,
    { n, text: written }: ActionV1<'touch'>,
    read: Read,
  ): Promise<Came> => {
    const one = read.screen?.[n - 1];
    const does = async (): Promise<Came> => {
      const before = pageNow();
      if (!one || !touch(one, written)) return fail('Isso não está mais na tela.', read, true);
      await settled();
      // What it opens may be still to come from the school.
      const isSame = () => !one.isField && pageNow() === before;
      for (let times = 0; isSame() && times < 15; times += 1) await soon(100);
      if (isSame()) return fail(`Toquei em “${one.name}”, e nada mudou.`, read, true);
      const line = one.isField ? `Escrevi “${written}” em ${one.name}.` : `Pronto: ${one.name}.`;
      setAnswer({ kind: 'said', line, mood: 'lead' });
      remember(text, read.did, line);
      return cameOf(line, read, true);
    };
    if (!one || !asksFirst(one, text)) return does();
    const line = `Toco em “${one.name}”?`;
    const cards = [
      { label: 'Sim, tocar', action: null, act: does },
      { label: 'Não', action: null, act: refuse },
    ];
    setAnswer({ kind: 'said', line, mood: 'ask', read: true, cards });
    return cameOf(line, read, true);
  };
  /** What is in sight is undone first: it may not be a grade. */
  const goBack = () => {
    if (answer.action?.label === UNDO) return answer.action.act();
    // A change that waits for the yes has not been made, and grades that wait are given up on.
    if (answer.plan) return close();
    if (waits(latest.current)) return drop();
    // Nor what is only asked: nothing else is undone for it.
    if (isTold && answer.line.endsWith('Gravo?'))
      return setAnswer({ kind: 'said', line: 'Certo: não gravei nada.', mood: 'back' });
    if (page === 'folha' && takesBack('desfaz')) return;
    if (page !== 'mapa' || !onSeatsBack) return undo();
    onSeatsBack();
    setAnswer({
      kind: 'said',
      line: 'Desfiz: o mapa voltou como estava.',
      mood: 'back',
      read: true,
    });
  };
  /** Saves the grades that wait; but whose one is, or which, when that is asked, comes before any of them. */
  const agree = () => {
    const isOfGrades = isTold && answer.cards?.some(({ action }) => action?.do === 'grade');
    if (isOfGrades) setAnswer({ ...answer });
    else save();
  };
  /** What was asked of the teacher goes on there. */
  const hold = (): Came => {
    const isOpen = isTold && isAsking(answer);
    const line = isOpen ? `${WAITING} ${answer.line.replace(WAITING, '').trim()}` : WAITING;
    setAnswer(isOpen ? { ...answer, line } : { kind: 'said', line, mood: 'show' });
    return cameOf(line, UNREAD, true);
  };
  /** Whether it was what a finger does on the page, already done. */
  const touches = (wanted: string): boolean => {
    const move = moveOf(wanted);
    const button = move || work.isOpen() ? null : pressIn(wanted);
    if (move) go(move);
    if (button) pushed(button);
    return (move ?? button) !== null;
  };
  /** Whether it was one of the short answers, already obeyed. */
  const answers = (text: string): boolean => {
    const wanted = bare(fluent(text));
    const { current } = latest;
    if (current?.marks.size && says(YES, wanted) && !isHeld(text)) agree();
    else if (waits(current) && says([...DROP, ...NO], wanted)) decline(current, wanted);
    else if (says(BACK, wanted) && work.isOpen()) fail(WORK_FIRST);
    else if (says(BACK, wanted)) goBack();
    else if (says(REDO, wanted)) redo();
    else if (says(SHUT, wanted)) shut();
    else if (says(THANKS, wanted)) setAnswer({ kind: 'said', line: 'De nada!', mood: 'cheer' });
    else if (says(HELLO, wanted))
      note(`Oi, ${SCHOOL.teacher.first}! Pergunte das suas turmas ou diga as notas.`, 'greet');
    else return touches(wanted);
    return true;
  };
  /** The assessment of a request that does not say it: of the grades that wait, the one on the page or,
   * in another class, the next to type. */
  const usualPart = (target: SchoolClass, students: readonly Student[], term: ClassTerm) => {
    const { current } = latest;
    const waiting =
      waits(current) && current.group === target.id && partOf(target.id, current.part);
    // Of the trimester in sight: to another, no grade goes without being seen.
    if (waiting && waiting.term === term.id) return waiting;
    return target.id === group.id ? part : partToType(students, term);
  };
  const inSight = OF_CLASS.has(page);
  /** A student by the class and the number, in the trimester that was asked or in the one in sight. */
  const screenOf = (ref: string, when = ''): OnScreen | null => {
    const [label, number] = ref.replace(/[{}]/gu, '').split(/[:|]/u);
    const own = (one: SchoolClass) => one.subject === group.subject;
    const named = SCHOOL.classes.filter((one) => one.label === label);
    const at = named.find(own) ?? named[0];
    const who = at && grades[at.id]!.find((one) => one.number === Number(number));
    const asked = SCHOOL.terms.find(({ id }) => id === Number(when));
    return who
      ? { group: at, student: who, term: asked ? classTerm(asked, at.parts) : termOf(at.id) }
      : null;
  };
  /** What the answers that are there are of: the page of one, and what is said over it. */
  const toldNow = () =>
    [page === 'resposta' && actionNow(), isTold && talk.current.at(-1)?.did].filter((one) => !!one);
  /** The student whose page or panel is there or, with none, who was told last, while that is there. */
  const seenNow = (): OnScreen | null => {
    const asked = toldNow().find((one) => one.do === 'student');
    if (asked) return screenOf(asked.who[0]!, asked.when);
    const open = inSight ? grades[group.id]!.find(({ id }) => id === student) : undefined;
    return open ? { group, student: open, term: termOf(group.id) } : null;
  };
  const known: Known = {
    grades,
    termOf,
    isYear,
    group,
    inSight,
    // With a card open, whoever is asked for in that class takes its place.
    inSheet: page === 'notas' || cardNow() !== undefined,
    now,
    booked,
    partOf: (one) => usualPart(one, grades[one.id]!, termOf(one.id)),
    work: work.draft,
    seating,
    shown: page === 'resposta' ? shownNow() : undefined,
    isAloud: MOUTH.isOn,
    hasSheet: lesson.isOpen(),
    seen: seenNow(),
  };
  /** The page as it is now, for what waits for a yes: a grade or the trimester may be another by then. */
  const knownNow = useRef(known);
  knownNow.current = known;
  /** The grades that were just saved, still as they were and with their assessment on the page; and whether it was the
   * last thing done here. */
  const savedNow = (): { of: Saved; saved: NonNullable<Waiting['saved']> } | null => {
    const { current } = saved;
    if (current?.group !== group.id || current.part !== part?.id) return null;
    const isLast = current.talk === talk.current;
    if (!isLast && performance.now() - current.at > LATELY_MS) return null;
    const of = stillIn(current, grades[group.id]!);
    return of && { of, saved: isLast ? 'last' : 'lately' };
  };
  /** The grades that what is said may put right: the ones that wait or, with none, the ones just saved. */
  const toFix = (): Waiting | null => {
    const { current } = latest;
    if (waits(current))
      return waitingIn(current, grades[current.group]!, partOf(current.group, current.part)!);
    const now = savedNow();
    if (!now) return null;
    const own = waitingIn({ ...now.of, wrong: EMPTY.wrong }, grades[group.id]!, part!);
    return { ...own, saved: now.saved };
  };
  const after = useAfter({ page, class: inSight ? nameOf(group) : null, student });
  /** How the page was when the request that is being made began. */
  const begun = useRef<Pick<Begun, 'moment' | 'was'> | null>(null);
  /** When a request began, and how the page was then. What goes on after it was done began with what was done. */
  const beginning = ({
    spoken,
    isInstead = false,
  }: Pick<Made, 'spoken' | 'isInstead'> = {}): Begun => {
    const isAsked = (answer.cards?.length ?? 0) > 0 && answer.line.endsWith('?');
    const folder = filesHand()?.folder() ?? null;
    const now = momentNow(
      {
        known,
        page,
        student,
        folder,
        waits: [
          ['grades', waits(latest.current)],
          ['activity', work.draft !== null],
          ['seats', answer.plan !== undefined],
          ['question', isAsked],
        ],
      },
      spoken,
    );
    const first = isInstead ? begun.current : null;
    begun.current = {
      moment: { ...now, at: first?.moment.at ?? now.at },
      was: first?.was ?? { known, page, talk: talkBefore(), names: folder?.names },
    };
    return { ...begun.current, at: performance.now() };
  };
  const remember = (asked: string, did: AssistantActionV1 | null, said: string) => {
    const now = { asked: asked.slice(0, LONGEST), did, said: said.slice(0, LONGEST) };
    talk.current = [...talk.current.slice(-2), now];
  };
  /** What came of a request: it is understood also when it cannot be done (`isMet`). */
  const cameOf = (
    said: string,
    { did, asked, cost }: Read,
    isDone: boolean,
    isMet = isDone || did !== null,
  ): Came => {
    const by = asked?.state === 'read' ? 'claude' : (isMet && 'page') || 'nobody';
    return { isDone, said, by, did, cost };
  };
  const fail = (line: string, read = UNREAD, isMet?: boolean): Came => {
    setAnswer({ kind: 'failed', line });
    return cameOf(line, read, false, isMet);
  };
  /** The page a class opens on. */
  const pageOf = ({ id }: SchoolClass) =>
    pageFor({ ...NOTHING, open: { class: id, student: null, term: null } }, false);
  /** What else a request may have been, to be touched. */
  /** What was said, for Claude to know what comes next of it: also what the page did alone, and the ways it offered. */
  const talked = (text: string, { did, said }: Came, before: Answer) => {
    const { current: now } = answerNow;
    const told = said || (now === before ? '' : now.line) || 'Feito, na tela.';
    const ways = now === before ? [] : waysOf(now).map((way) => way.slice(0, 500));
    const one = { asked: text.slice(0, LONGEST), did, said: told.slice(0, LONGEST) };
    chat.current = [
      ...chat.current.slice(1 - TALKED),
      ways.length ? { ...one, ways: ways.slice(0, TALKED) } : one,
    ];
  };
  const offer = (
    line: string,
    text: string,
    { choices, others }: Pick<Hearing, 'choices'> & { others: readonly string[] },
    goes?: Page,
  ): Came => {
    const asked = [line, choices.map(({ label }) => label).join(', ')].join(' ');
    setAnswer({
      kind: 'said',
      line,
      mood: 'ask',
      read: true,
      goes,
      cards: [
        ...choices.map((choice) => ({ ...choice, action: null })),
        { label: 'Outra coisa', action: null, says: text, how: 'else', others, refused: asked },
      ],
    });
    return cameOf(asked, UNREAD, true);
  };
  /** The school is another page: the grades that wait are saved or given up on before it. */
  const askFirst = (text: string, did: AssistantActionV1, { line }: Reading, read: Read): Came => {
    const { group: id, part: at, marks, wrong, doubts } = latest.current!;
    const many = marks.size + wrong.size + doubts.length;
    const which = many === 1 ? 'a nota' : `as ${many} notas`;
    const what = `${which} de ${partOf(id, at)?.name ?? 'avaliação'} do ${classOf(id).label} que ${many === 1 ? 'espera' : 'esperam'}`;
    const card = { says: text, action: did };
    setAnswer({
      kind: 'said',
      line: `${withNames(line, grades)} Antes de abrir o mapa, quer ${marks.size ? 'gravar ou ' : ''}descartar ${what}?`,
      mood: 'ask',
      read: true,
      cards: [
        ...(marks.size ? [{ ...card, label: 'Gravar', first: 'save' as const }] : []),
        { ...card, label: 'Descartar', first: 'drop' },
      ],
    });
    remember(text, did, line);
    return cameOf(line, read, true);
  };
  /** What is written of the answer in sight goes to its page, each thing where it is of. */
  const besidesOf = (text: string, { line, says }: Reading, read: Read): Came | null => {
    const isOfPage = read.did?.do === 'say' && page === 'resposta' && !waits(latest.current);
    if (!isOfPage || !isOfIt(line, text, shownNow())) return null;
    tellBesides({ line });
    bringInSight('.la [data-state="in"] [data-told="true"]');
    setAnswer({ ...REST, says: says ?? { say: 'shown' } });
    remember(text, read.did, line);
    return cameOf(line, read, true);
  };
  /** Does what was read of a request, or says why it cannot. */
  const settle = (text: string, { aim, heard }: Hearing, read: Read): Coming => {
    const { target, said } = heard;
    const { reading, did, asked } = read;
    // Only the class to open was said.
    if (!reading && !asked && said.named) {
      if (work.isOpen()) return fail(WORK_FIRST, read, true);
      const line = `Abri o ${nameOf(target)}.`;
      onOpen({ group: target.id, page: pageOf(target), isFromTop: true });
      remember(text, null, line);
      close();
      setAnswer({ ...REST, says: openedSaid(null, target) });
      return cameOf(line, read, true);
    }
    const lost = lostLine(read, text);
    // What was understood is what was last talked about, also when it has no answer.
    if (lost !== null && did) remember(text, did, lost);
    if (lost !== null) return fail(lost, read);
    const its = reading as Reading;
    const ofWork = workOf(text, its, read);
    if (ofWork) return ofWork;
    const isElsewhere = (its.rooms !== undefined && page !== 'escola') || its.plan !== undefined;
    if (did && isElsewhere && waits(latest.current)) return askFirst(text, did, its, read);
    const asks = seatsOf(text, its, read) ?? manyOf(text, its, read) ?? besidesOf(text, its, read);
    if (asks) return asks;
    const told = tellHeld(its, aim, heard.clean);
    if (told !== null) {
      remember(text, did, told);
      return cameOf(told, read, true);
    }
    const done = put(its, aim, said.named !== null);
    if ('why' in done) return fail(done.why, read, true);
    remember(text, did, done.said);
    return cameOf(done.said, read, true);
  };
  /** While a new activity waits in its card, over the page, nothing else is changed nor opened: what was only asked is
   * answered. */
  const besideWork = (text: string, its: Reading, read: Read): Came => {
    const { line, cards, marks, doubts, booking, plan, says } = its;
    if (!line || booking || plan || marks.length + doubts.length > 0)
      return fail(WORK_FIRST, read, true);
    setAnswer({
      kind: 'said',
      line: withNames(line, grades),
      cards: cards.map((card) => ({ ...card, label: withNames(card.label, grades) })),
      read: true,
      says,
    });
    remember(text, read.did, line);
    return cameOf(line, read, true);
  };
  /** What came of a request while a new activity is asked for, or waits; null when it is of none. */
  const workOf = (text: string, its: Reading, read: Read): Came | null => {
    if (!its.work) return work.isOpen() ? besideWork(text, its, read) : null;
    const done = SCHOOL.assistant.grades ? work.write(its.work, known) : { why: NO_GRADES };
    if ('why' in done) return fail(done.why, read, true);
    const ideas = ideasOf(its.work, known);
    const line = ideas.length ? 'Que tal um destes nomes?' : done.said;
    setAnswer(ideas.length ? { kind: 'said', line, mood: 'ask', read: true, cards: ideas } : REST);
    remember(text, read.did, line);
    return cameOf(line, read, true);
  };
  /** Puts the class as it was shown, once the teacher says yes. With another class there by now, or with this one
   * arranged by somebody else meanwhile, it is shown and asked again. */
  const sitThem = async (
    text: string,
    action: ActionV1<'seat'>,
    { from, to }: NonNullable<Reading['plan']>,
    asked: string,
    line = 'Lugares mudados.',
  ): Promise<Came> => {
    const { group: now, seating: sits, onSeats: save } = here.current;
    if (now !== asked || !isSame(from, sits)) {
      const came = await latestTake.current(text, { action });
      if (now === asked)
        setAnswer((next) => ({ ...next, line: `O mapa mudou enquanto isso. ${next.line}` }));
      return came ?? cameOf('', UNREAD, false);
    }
    const back = await save(to);
    if (!back) return fail('Os lugares não foram gravados. Veja o aviso no mapa.', UNREAD, true);
    const isStill = () => isSame(to, here.current.seating);
    const entry = notebook.add({
      what: `a mudança de lugares do ${action.class}`,
      isThere: () => here.current.group !== asked || isStill(),
      back: () => {
        if (here.current.group === asked && isStill()) {
          back();
          return { line: 'Desfiz: cada um voltou para o lugar de antes.' };
        }
        // The map undoes its own last change, which by now is not this one.
        here.current.onOpen({ group: asked, page: 'mapa' });
        return { line: `Para voltar atrás, use o Desfazer do mapa do ${action.class}.` };
      },
    });
    setAnswer({
      kind: 'said',
      goes: 'mapa',
      line: to.sharing.length
        ? `${line} O mapa é gravado quando cada um tiver a sua carteira.`
        : line,
      mood: 'back',
      read: true,
      action: undoing(entry),
    });
    return cameOf(line, UNREAD, true);
  };
  /** Who sits where is seen in the map of the class. One or two who change their seats are there at once, and go back as
   * easily; the whole class is seen as it would be, and asked before. */
  const seatsOf = (text: string, its: Reading, read: Read): Coming | null => {
    const { target, found, plan } = its;
    const { did } = read;
    if (did?.do !== 'seat' || !target || !found.length) return null;
    const line = withNames(its.line, grades);
    const isHere = !waits(latest.current);
    if (isHere) onOpen({ group: target.id, page: 'mapa' });
    const ids = found.flatMap(({ number }) => idsOf(grades[target.id]!, number));
    const seen = {
      kind: 'said',
      read: true,
      goes: 'mapa',
      at: isHere ? ids.map((id) => `.tm-seats [data-student="${id}"]`) : undefined,
    } as const;
    const action = { ...did, class: nameOf(target) };
    const tellIt = (answer: Omit<Answer, 'kind'>): Came => {
      setAnswer({ ...seen, ...answer });
      remember(text, did, its.line);
      return cameOf(its.line, read, true);
    };
    if (!plan) return tellIt({ line, mood: 'show' });
    const asks = () =>
      tellIt({
        line: `${line} Posso mudar?`,
        mood: 'ask',
        plan: { group: target.id, seats: plan.to },
        cards: [
          {
            label: 'Sim, mudar',
            action: null,
            act: () => sitThem(text, action, plan, target.id),
          },
          { label: 'Não', action: null, act: refuse },
        ],
      });
    const atOnce = async (): Promise<Came> => {
      // Its map may be still to come, and be another than the one that is known.
      for (let times = 0; here.current.group !== target.id && times < 40; times += 1)
        await soon(50);
      if (!isSame(plan.from, here.current.seating)) return asks();
      const came = await sitThem(text, action, plan, target.id, line);
      remember(text, did, its.line);
      return cameOf(came.said, read, came.isDone);
    };
    const isFew = did.moves.length <= FEW_MOVES && !did.moves.some(isOfAll);
    const isOfSeats = page === 'mapa' || OF_SEATS.test(plain(text));
    return isHere && isFew && isOfSeats ? atOnce() : asks();
  };
  /** Puts one grade in several classes, and says what came of it: what one of them did not take may be tried again there. */
  const saveMany = async (text: string, did: ActionV1<'grade'>, before: Plan): Promise<Came> => {
    const read = readAction(did, knownNow.current);
    const now = typeof read === 'object' ? read.many : undefined;
    // What the teacher said yes to is not what it would be by now: it is shown, and asked again.
    if (now?.line !== before.line)
      return (await latestTake.current(text, { action: did })) ?? cameOf('', UNREAD, false);
    setAnswer({ kind: 'reading', line: 'Gravando', of: 'as notas', isSent: true });
    const done = onSaveMany(
      now.rows.map(({ group: of, part: { id }, values }) => ({ group: of.id, part: id, values })),
    );
    if (!done) return fail('Essas notas já estavam lançadas.', UNREAD, true);
    const tell = (unsent: readonly NotSent[]): Came => {
      const { line, isToTry } = savedTold(now.rows, unsent);
      // Undone while they were on their way: that is what is told.
      if (done.entry.isOver?.()) return cameOf(line, UNREAD, true);
      const again = async () => tell(await done.again());
      setAnswer({
        kind: 'said',
        line: isToTry ? `${line} Tento de novo?` : line,
        mood: unsent.length ? 'sorry' : 'cheer',
        read: true,
        action: undoing(done.entry),
        cards: isToTry ? [{ label: 'Tentar de novo', action: null, act: again }] : [],
      });
      return cameOf(line, UNREAD, !unsent.length);
    };
    return tell(await done.sent);
  };
  /** One grade for several classes is asked once, with everything it does; null when it is another thing. */
  const manyOf = (text: string, { many: plan }: Reading, read: Read): Came | null => {
    const { did } = read;
    if (did?.do !== 'grade' || !plan) return null;
    if (!SCHOOL.assistant.grades) return fail(NO_GRADES, read, true);
    const waiting = waits(latest.current) ? latest.current : null;
    if (waiting) return fail(waitFirst(waiting), read, true);
    const { line, blanks } = plan;
    const only = blanks && { label: 'Só quem está sem nota', action: blanks };
    setAnswer({
      kind: 'said',
      line,
      mood: 'ask',
      read: true,
      cards: [
        { label: 'Sim, gravar', action: null, act: () => saveMany(text, did, plan) },
        ...(only ? [only] : []),
        { label: 'Não', action: null, act: refuse },
      ],
    });
    remember(text, did, line);
    return cameOf(line, read, true);
  };
  /** Says what somebody has, when that is what was asked, or what was told is there already. */
  const tellHeld = (reading: Reading, aim: Aim, text: string): string | null => {
    const other = classFor(reading);
    const at = other && other !== aim.target ? aimAt(other, known) : aim;
    const there = reading.part ? { ...at, part: reading.part } : at;
    // Whoever has it already may have to have it alone.
    if (reading.outs?.length) return null;
    const given = givenIn(reading, there.students);
    const isClear = given.length > 0 && given.every(({ students }) => students.length === 1);
    const isAsked = text.includes('?');
    // While grades wait, what is told is of them, and what is asked changes none.
    if (!isClear || !there.part || (waits(latest.current) && !isAsked)) return null;
    const held = heldLine(given, there, isAsked);
    if (!held) return null;
    const { line, label } = held;
    const says = text.replaceAll('?', '').trim();
    const isOpen = label && refusalOf(given, there) === null;
    setAnswer({
      kind: 'said',
      line,
      mood: label ? 'ask' : 'show',
      read: true,
      cards: isOpen ? [{ label, says: capital(says), action: null, how: 'heard' }] : [],
    });
    return line;
  };
  /** What the robot understands alone; null when it is not sure of all of it. */
  const readAlone = async (
    hearing: Hearing,
    { action, of = null, isCard, isInstead }: Made,
    signal: AbortSignal,
  ): Promise<Read | null> => {
    const { is, heard, alone } = hearing;
    if (action) {
      const reading = await withEnd(known, (seen) => readAction(action, seen, of), signal);
      return { ...UNREAD, reading, did: action };
    }
    // What answers a question, in any words but the ones it was asked with, is for who knows what was talked about.
    if (is !== 'sure' || (asksOf(isInstead) && !isCard)) return null;
    if (heard.isLost) return { ...UNREAD, reading: notTheirs(heard.label) };
    if (!alone.isRead || !isWhole(heard.said.text, hearing)) return null;
    return { ...UNREAD, reading: alone.reading, did: alone.did };
  };
  /** And what it does with it, or asks when it may be another thing. */
  const doAlone = async (
    text: string,
    hearing: Hearing,
    found: Read,
    {
      others,
      brings,
      isSpoken,
    }: { others: readonly string[]; brings: string | null; isSpoken: boolean },
  ): Promise<Came> => {
    const { is, heard } = hearing;
    const ways = { ...hearing, others };
    if (is === 'doubt') return offer(doubtOf(hearing), text, ways);
    const own = obeyed(text, found, isSpoken);
    if (own) return own;
    const came = await settle(text.trim(), hearing, openedAgain(found));
    if (brings) bringInSight(brings);
    if (is !== 'guess' || !came.isDone) return came;
    const { target } = heard;
    const opened = found.reading as Reading | null;
    const goes = opened ? pageFor(opened, false) : pageOf(target);
    return offer(`Abri o ${nameOf(target)}. Era outra?`, text, ways, goes);
  };
  /** What came of one that takes no reading; null when it is to be read. */
  const shortOf = (text: string, { action, teaches, isForClaude }: Made): Came | null => {
    if (isForClaude) return bare(text) ? null : fail(NOT_HEARD);
    if (teaches) learn(teaches);
    if (!action && says(WAIT, bare(text))) return hold();
    if (!bare(fluent(text))) return fail(NOT_HEARD);
    return !action && answers(text) ? cameOf('', UNREAD, true) : null;
  };
  /** Reads a request and does it: what came of it, or nothing when it was given up on. */
  const take = async (text: string, made: Made): Promise<Came | null> => {
    const { spoken, refused = '', isInstead, brings = null } = made;
    const { isForClaude = false, failed } = made;
    const { how = spoken ? 'heard' : 'typed', others = spoken?.others ?? [] } = made;
    call.current?.abort();
    if (!text.trim()) return null;
    const short = shortOf(text, made);
    if (short) return short;
    const control = new AbortController();
    const { signal } = control;
    call.current = control;
    // It is seen to think only when it takes its time: what the page knows is there at once.
    const thinks = window.setTimeout(
      () => setAnswer({ kind: 'reading', line: 'Entendendo' }),
      THINKS_MS,
    );
    signal.addEventListener('abort', () => clearTimeout(thinks));
    const before = talkBefore(isInstead);
    const said = [text, ...others];
    const hearing = await withEnd(known, (seen) => hear(said, how, seen, before), signal);
    if (signal.aborted) return null;
    try {
      const found = isForClaude ? null : await readAlone(hearing, made, signal);
      if (signal.aborted) return null;
      const itself = { others, brings, isSpoken: spoken !== undefined };
      if (found || failed) {
        clearTimeout(thinks);
        return await (found
          ? doAlone(text, hearing, found, itself)
          : guessed(text, hearing, failed!, itself));
      }
      const came = await withClaude(
        text,
        hearing,
        { how, others, refused, before, isInstead, brings, isForClaude },
        signal,
      );
      if (brings && came) bringInSight(brings);
      return came;
    } catch (cause) {
      if (cause instanceof Unanswered) throw cause;
      // The robot does not stay at a request it cannot get through.
      fail('Não consegui ler o pedido agora. Tente de novo.');
      throw cause;
    } finally {
      clearTimeout(thinks);
    }
  };
  /** Told once more in the same words it would serve no better: asked again, it is opened. */
  const openedAgain = (read: Read): Read => {
    const { did, reading } = read;
    if (!did || !('open' in did) || did.open || typeof reading !== 'object' || !reading?.line)
      return read;
    if (reading.line.slice(0, LONGEST) !== talk.current.at(-1)?.said) return read;
    const opened = { ...did, open: true };
    return { ...read, did: opened, reading: readAction(opened, known) };
  };
  /** The request that was told once to take back, and not to write: told again, Claude knows what it is doing. */
  const sentBack = useRef('');
  const isOfPast = (action: AssistantActionV1, text: string): boolean => {
    const isSent = sentBack.current === text;
    const isIt =
      action.do === 'lesson' && !action.of && !isSent && lesson.canUndo && wantsPast(text);
    sentBack.current = isIt ? text : '';
    return isIt;
  };
  /** What Claude wants to read: the page as it is now, or the grades. */
  const readFor = async (
    action: ActionV1<'look' | 'study'>,
    signal: AbortSignal,
  ): Promise<string> =>
    action.do === 'look'
      ? readNow()
      : (await withEnd(known, (seen) => numbersFor(action, seen), signal)).join('\n');
  /** It takes one of the ways that are offered, as the teacher would by a touch. */
  const choosing = (
    { n }: ActionV1<'choose'>,
    read: Read,
    doing: Doing,
    signal: AbortSignal,
  ): Promise<Told> => {
    const card = chosen(n);
    if (typeof card === 'string')
      return Promise.resolve({ ...cameOf('', read, false), told: card });
    call.current = null;
    return card.act?.() ?? does(card.action!, doing, signal);
  };
  /** There is more to do in the Nuvem than to open it. */
  const isForNuvem = (action: AssistantActionV1, { isForClaude, isLast }: Doing): boolean =>
    action.do === 'open' &&
    action.page === 'nuvem' &&
    SCHOOL.cloud &&
    isForClaude &&
    !isLast &&
    !filesHand();
  /** Does one thing that Claude asked for, on the page as it is by now: what came of it and, when that is more than what the
   * robot says, what Claude is `told`. */
  const does = async (
    action: AssistantActionV1,
    doing: Doing,
    signal: AbortSignal,
  ): Promise<Told> => {
    const { text, said, how, before, asked, screen, isLast, aloud } = doing;
    const read: Read = { reading: null, did: action, asked, cost: 0, screen };
    if (action.do === 'choose') return choosing(action, read, doing, signal);
    if (action.do === 'look' || action.do === 'study')
      return { ...cameOf('', read, true), told: await readFor(action, signal) };
    if (isForNuvem(action, doing)) return inNuvem(doing, read, signal);
    const hearing = await withEnd(known, (seen) => hear(said, how, seen, before), signal);
    const { named, exact, isSpoken } = hearing.heard.said;
    // The class was said, and of its subjects none.
    const isOpen = action.do === 'grade' && !action.class && named !== null && !exact;
    if (!named && isMisled(action, text))
      return { ...cameOf('', read, false), told: 'Ele fez uma pergunta: não abri outra turma.' };
    const meant = isOpen ? { ...action, class: named.label } : action;
    const got = await withEnd(known, (seen) => readAction(meant, seen, exact), signal);
    const reading = aloud && got && typeof got !== 'string' ? { ...got, says: aloud } : got;
    // Something else comes after it, and the page stays as it is.
    if (!isLast && TELLS.has(action.do) && typeof reading !== 'string')
      return { ...cameOf('', read, true), told: wholeTold(reading) };
    const [other] = action.do === 'ask' ? notHis(action.choices) : [];
    if (other)
      return { ...cameOf('', read, false), told: `Não perguntei: o ${other} não é turma dele.` };
    if (isOfPast(action, text))
      return { ...cameOf('', read, false), told: USE_UNDO, isAgain: true };
    const meantRead = { ...read, reading, did: meant };
    // What is shut or given up on by it is not the request that asks for it.
    call.current = null;
    return (
      (await obeyed(text, meantRead, isSpoken)) ??
      settle(text.trim(), hearing, openedAgain(meantRead))
    );
  };
  /** Claude opens the Nuvem for something that is to be done there: it is done by who knows the files. */
  const inNuvem = async ({ text, how }: Doing, read: Read, signal: AbortSignal): Promise<Told> => {
    goToHashV1('#nuvem');
    const hand = await comingHand();
    const asks = { isSpoken: how === 'heard', isInstead: false, isForClaude: true };
    const told = hand && (await filesIn(text, asks, hand, signal, null));
    if (!told || told.unanswered)
      return { ...cameOf('', read, true), told: 'A Nuvem está aberta.' };
    return { ...landFiles(text, told), told: `A Nuvem já cuidou deste pedido: ${told.line}` };
  };
  /** As the page is by now, a step after the other: each changes it. */
  const latestOf = useRef({ does, sight: (): string[] => [], sheet: (): string[] => [] });
  latestOf.current = {
    does,
    sight: () => sightOfPage({ ...known, waiting: toFix() }, page, part),
    sheet: () => {
      const { sheet } = lesson.now();
      return [...toldLesson(sheet, page === 'folha'), ...toldPast(sheet, lesson.past())];
    },
  };
  /** Without Claude, what the page may have understood is told as such, for the teacher to say. */
  const guessed = (
    text: string,
    hearing: Hearing,
    asked: Asked,
    how: Parameters<typeof doAlone>[3],
  ): Coming => {
    const { is, heard, alone } = hearing;
    if (is !== 'sure') {
      const { reading, did } = alone;
      return doAlone(text, hearing, is === 'doubt' ? UNREAD : { ...UNREAD, reading, did }, how);
    }
    const thing = alone.reading ? null : thingIn(lookingAt(heard.said));
    if (!thing) return settle(text.trim(), hearing, { ...UNREAD, reading: alone.reading, asked });
    setAnswer({ kind: 'said', line: thing, mood: 'show', read: true });
    return cameOf(thing, UNREAD, true);
  };
  /** What the page is not sure of, done with Claude. */
  const withClaude = async (
    text: string,
    hearing: Hearing,
    {
      others,
      refused,
      isInstead,
      brings,
      ...from
    }: Pick<Doing, 'how' | 'before' | 'isForClaude'> &
      Pick<Made, 'isInstead'> & {
        others: readonly string[];
        refused: string;
        brings: string | null;
      },
    signal: AbortSignal,
  ): Promise<Came | null> => {
    const { heard, aim } = hearing;
    const now = { ...known, waiting: toFix() };
    const talked = talk.current;
    const request = askedOf(
      {
        text: heard.said.text,
        isSpoken: heard.said.isSpoken,
        maybe: soundsIn(hearing, others, now),
        refused,
        about: heard.about,
      },
      { known: now, page, part: aim.part },
      chat.current,
    );
    const asked = asksOf(isInstead);
    if (asked) request.now = [...request.now, asked];
    let did: AssistantActionV1 | null = null;
    let came: Came | null = null;
    /** What it took to write for a lesson. */
    let written = 0;
    /** The way back on what was done before the last thing, which is told with it. */
    let way: Answer['action'];
    const control = call.current!;
    const doing = { ...from, text, said: [text, ...others], asked: DONE };
    /** What waits is of when it was asked: for the yes, the no and the way back, the page is as it was then. */
    const own = does;
    const hand = async (
      action: AssistantActionV1,
      how: Pick<Doing, 'screen' | 'isLast' | 'line' | 'aloud'>,
    ): Promise<DoneOne> => {
      const isOfThen = came === null || ['save', 'drop', 'undo'].includes(action.do);
      const does = isOfThen ? own : latestOf.current.does;
      isDoing.current = true;
      try {
        const { told, isAgain, ...one } = await does(action, { ...doing, ...how }, signal);
        came = one;
        written += one.cost;
        if (!READS.has(action.do)) did = action;
        // Something else was asked for meanwhile, and this one is over.
        if (call.current && call.current !== control) control.abort();
        call.current ??= control;
        const asks = isAsking(answerNow.current) || (action.do === 'grade' && action.doubt !== '');
        if (how.isLast && how.line && one.isDone && !asks) {
          const line = withNames(how.line, grades);
          setAnswer((now) => ({ ...now, line, says: how.aloud ?? now.says }));
          came = { ...one, said: how.line };
        }
        // What was only read changes nothing on the page.
        if (!how.isLast && !asks && !READS.has(action.do) && !TELLS.has(action.do)) {
          way = answerNow.current.action ?? way;
          setAnswer({ kind: 'reading', line: 'Continuando', of: '' });
          await settled();
        }
        return { isDone: one.isDone, told: told ?? one.said, asks, isAgain };
      } finally {
        isDoing.current = false;
      }
    };
    const ended = await doWithClaude(
      request,
      {
        does: hand,
        sight: () => latestOf.current.sight(),
        sheet: () => latestOf.current.sheet(),
        onStep: (line) => setAnswer({ kind: 'reading', line, of: '' }),
      },
      signal,
    );
    if (!ended) return null;
    const { last, line, cost } = ended;
    if ('left' in last) setLeft(last.left);
    if (last.state !== 'read' && cost)
      return settle(text.trim(), hearing, { ...UNREAD, asked: last, cost });
    if (last.state !== 'read' && from.isForClaude) throw new Unanswered(last);
    if (last.state !== 'read')
      return guessed(text, hearing, last, { others, brings, isSpoken: heard.said.isSpoken });
    if (line !== null) {
      const say = { do: 'say', line } as const;
      came = await latestOf.current.does(
        say,
        { ...doing, screen: [], isLast: true, asked: last, aloud: last.aloud },
        signal,
      );
      did ??= say;
    }
    if (way)
      setAnswer((now) => (now.kind === 'said' ? { ...now, action: now.action ?? way } : now));
    const whole = came ?? cameOf('', UNREAD, true);
    // However many steps it took, it is one request.
    talk.current = talked;
    if (whole.said) remember(text, did, whole.said);
    return { ...whole, by: 'claude', did, cost: cost + written };
  };
  const latestTake = useRef(take);
  latestTake.current = take;
  /** The same, with what comes `first` done to the grades that wait: what was saved is said with the answer. */
  const takeAfter = async (text: string, made: Made): Promise<Came | null> => {
    const { first } = made;
    if (!first) return take(text, made);
    const saved = first === 'save' ? save() : '';
    const entry = saved ? notebook.last() : undefined;
    if (first === 'drop') drop();
    // What cannot be saved as it is goes on waiting, and is seen.
    if (waits(latest.current)) return cameOf('', UNREAD, true);
    const came = await take(text, made);
    if (saved && came)
      setAnswer((now) => ({
        ...now,
        line: `${saved}. ${now.line}`,
        action: entry && undoing(entry),
      }));
    return came;
  };
  /** Puts the grades of a paper in their places, to be checked beside it; why not, when they cannot go in. */
  const putSheet = (sheet: Sheet, pictures: readonly Picture[]): string | null => {
    const { target, part, marks, doubts, unsure, lost, places } = sheet;
    const given: Given = [
      ...marks.map(({ student, value }) => ({ student, value, students: [student] })),
      ...doubts.map(({ students, value }) => ({ student: students[0]!, value, students })),
      ...unsure.map(({ student }) => ({ student, value: null, students: [student] })),
    ].map(({ student, value, students }) => ({
      number: student.number,
      value,
      students: students.map(({ id }) => id),
    }));
    const before = waits(latest.current) ? latest.current : null;
    const aim = { ...aimAt(target, known), part };
    const why = refusalOf(given, aim) ?? firstLine(before, given, false, aim);
    if (why !== null) return why;
    const start: Shown = before ?? { ...EMPTY, group: target.id, part: part.id };
    const next = withGrades(
      start,
      marks.map(({ student, value }) => [student.id, value]),
    );
    // After the photos that were already there.
    const pages = start.pictures ?? [];
    const after = (place: Place) => ({ ...place, page: place.page + pages.length });
    const own = doubts.map(({ students, place, ...doubt }) => ({
      ...doubt,
      students: students.map(({ id }) => id),
      place: place && after(place),
    }));
    show({
      ...next,
      wrong: new Map([...next.wrong, ...unsure.map((one) => [one.student.id, one] as const)]),
      doubts: [...start.doubts, ...own],
      found: EMPTY.found,
      from: start.marks.size,
      lost: [...(start.lost ?? []), ...lost],
      pictures: [...pages, ...pictures],
      places: new Map([
        ...(start.places ?? []),
        ...[...places].map(([id, place]) => [id, after(place)] as const),
      ]),
    });
    onOpen({ group: target.id, page: 'sala', part: part.id, isFromTop: true });
    rest();
    return null;
  };
  /** Reads the grades of what was sent, or asks what only the teacher knows of it. It is always of the page as it is
   * now, whenever the answer comes. */
  const readSheet = useRef<(paper: Opened, choices: Choices) => Promise<Came>>(null!);
  readSheet.current = async (paper, choices) => {
    const { readPaper } = await import('./papers/paper');
    const read = readPaper(paper.grids, known, choices);
    if (read.is === 'refused') return { ...fail(read.line), isForeign: read.isForeign };
    if (read.is === 'grades') {
      const why = putSheet(read, paper.pictures);
      return why === null ? cameOf(toldSheet(read), UNREAD, true) : fail(why, UNREAD, true);
    }
    const { line, cards, isForeign } = read;
    setAnswer({
      kind: 'said',
      line,
      mood: 'ask',
      read: true,
      cards: cards.map(({ label, choice }) => ({
        label,
        action: null,
        act: async () => ({
          ...(await readSheet.current(paper, { ...choices, ...choice })),
          // Now that the teacher says that it is of the class.
          file: isForeign ? paper.file : undefined,
        }),
      })),
    });
    const asked = [line, cards.map(({ label }) => label).join(', ')].join(' ');
    return { ...cameOf(asked, UNREAD, true), isForeign };
  };
  /** Reads the grades in what the teacher sent. Only a photo leaves the device for it. */
  const attach = async (file: File) => {
    call.current?.abort();
    const control = new AbortController();
    const { signal } = control;
    call.current = control;
    setAnswer({ kind: 'reading', line: 'Lendo', of: file.name });
    after.end();
    const from = beginning();
    let came: Came;
    try {
      const paused = onceDown();
      const { readFile } = await import('./papers/open');
      const paper = await readFile(file, signal);
      await paused;
      if (signal.aborted) return;
      const { copied } = paper;
      came = { ...(await readSheet.current(paper, {})), file: paper.file };
      if (copied) {
        setLeft(copied.left);
        came = { ...came, by: 'claude', cost: copied.cost };
      }
    } catch (cause) {
      if (signal.aborted) return;
      const line =
        cause instanceof NotRead ? cause.message : 'Não consegui ler agora. Tente de novo.';
      came = { ...fail(line), file, isForeign: true };
    }
    report(file.name, came, from);
  };
  /** A card of a question of the robot, said in a few words instead of touched. When it may be more than one of them,
   * it goes on asking, and when it is none it is over. */
  const takeCard = (card: Card) => card.act?.() ?? takeAfter(...requestOf(card));
  /** Which cards of what the robot asks are meant: none of them for a no, and null when it is another request. */
  const cardsMeant = (texts: readonly string[], isSpoken: boolean): readonly number[] | null => {
    const { cards = [], line } = answer;
    if (!cards.length || !line.endsWith('?')) return null;
    // What a card does by itself changes files: "não exclui" may have been heard as "exclui" too.
    const heard = cards.some(({ act }) => act) ? texts.slice(0, 1) : texts;
    const agreed = agreedIn(heard, { line, cards });
    // "Não é isso", of what is no yes or no, tells that the robot is wrong, and not that nothing is wanted.
    const isOfYes = cards.some(({ label }) => /^(?:sim|outra coisa)(?!\p{L})/iu.test(label));
    const isNo = isOfYes || WAS_RIGHT.test(line) || says(NO, bare(fluent(heard[0]!)));
    return (
      firstIn(heard, cards) ??
      (agreed?.length || isNo ? agreed : null) ??
      chosenIn(heard, cards, known, { isSpoken })
    );
  };
  const isAnswer = (text: string) => cardsMeant([text], true) !== null;
  const cardSaid = (texts: readonly string[], isSpoken: boolean) => {
    const some = cardsMeant(texts, isSpoken);
    if (!some) return null;
    const [one, ...others] = some.map((at) => answer.cards![at]!);
    if (one && !others.length) return takeCard(one);
    if (one) setAnswer({ ...answer, cards: [one, ...others] });
    else close();
    return cameOf('', UNREAD, true);
  };
  /** The same of whose a grade is. */
  const studentSaid = (texts: readonly string[], isSpoken: boolean) => {
    const { group = '', doubts = [] } = latest.current ?? {};
    const [doubt] = doubts;
    if (!doubt) return null;
    const students = grades[group]!.filter(({ id }) => doubt.students.includes(id));
    const options = students.map((one) => ({ who: refOf(classOf(group), one) }));
    const some = chosenIn(texts, options, known, { isSpoken, value: doubt.value });
    if (!some) return null;
    choose(some.map((at) => students[at]!.id));
    rest();
    return cameOf('', UNREAD, true);
  };
  /** Saves the new activity that waits, when it is finished, and says what came of it. */
  const saveWork = async (): Promise<Came> => {
    rest();
    const made = await work.save();
    if (!made) return cameOf('', UNREAD, true);
    const { line, parts, done } = made;
    const [column] = (page === 'notas' && parts[group.id]) || [];
    setAnswer({
      kind: 'said',
      line,
      mood: 'cheer',
      read: true,
      action: done && undoing(notebook.add(done)),
      at: column && [`.ts [data-part="${column.id}"]`],
    });
    return cameOf('', UNREAD, true);
  };
  /** A yes or a no to the new activity that waits, and nothing else. */
  const workSaid = (text: string) => {
    const reply = work.draft && replyIn(text, known, work.draft);
    if (!reply) return null;
    if (reply === 'save') return saveWork();
    if (reply === 'drop') work.drop();
    setAnswer(reply === 'drop' ? REST : { kind: 'said', line: WHAT, mood: 'ask', read: true });
    return cameOf('', UNREAD, true);
  };
  /** What waits for a yes, and what the yes does: the new activity, over the page; the grades; or what was just asked. */
  const awaited = (): (Waited & { save: () => Coming }) | null => {
    const { current } = latest;
    if (work.draft) {
      const { classes, name } = work.draft;
      return { labels: classes.map((id) => classOf(id).label), name, save: saveWork };
    }
    if (current?.marks.size) {
      const own = classOf(current.group);
      const theirs = grades[current.group]!.filter(({ id }) => current.marks.has(id));
      return {
        many: theirs.length,
        who: new Set(theirs.map((one) => refOf(own, one))),
        labels: [own.label],
        name: partOf(current.group, current.part)?.name,
        save: async () => {
          // Asked before something else, which goes on after it.
          const first = isTold && answer.cards?.find((card) => card.first === 'save');
          if (first) return (await takeCard(first)) ?? cameOf('', UNREAD, false);
          agree();
          return cameOf('', UNREAD, true);
        },
      };
    }
    const [card] = (isTold && answer.line.endsWith('?') && answer.cards) || [];
    if (!card || !(answer.plan || card.act)) return null;
    const isOther = !answer.plan && !/^sim, (?:reservar|gravar)/iu.test(card.label);
    return {
      labels: [],
      isOther,
      save: async () => (await takeCard(card)) ?? cameOf('', UNREAD, false),
    };
  };
  /** "Pode gravar essa nota?", in whatever words: the yes, and nobody asks again. Not when "não grava" may have been what
   * was heard. */
  const yesTo = (text: string, spoken?: Spoken) => {
    const now = awaited();
    if (!now || !isToSave(text, spoken !== undefined, known, now)) return null;
    return spoken?.others.some(isHeld) ? null : now.save();
  };
  /** Claude understood the same of other words. Only over a "não", as in "não precisa perguntar", it is asked. */
  const confirmed = async (text: string, read: Read): Promise<Came> => {
    const now = awaited();
    if (!now) return fail('Não há nada esperando para gravar.', read, true);
    if (!isHeld(text)) {
      const { said, isDone } = await now.save();
      return cameOf(said, read, isDone);
    }
    const line = 'Gravo agora?';
    const act = async () => now.save();
    const cards = [
      { label: 'Sim, gravar', action: null, act },
      { label: 'Não', action: null, act: refuse },
    ];
    setAnswer({ kind: 'said', line, mood: 'ask', read: true, cards });
    return cameOf(line, read, true);
  };
  /** What Claude does to the page itself, or to what waits in it; null when it is another thing. */
  const obeyed = (text: string, read: Read, isSpoken: boolean): Coming | null => {
    const { did } = read;
    switch (did?.do) {
      case 'save':
        return confirmed(text, read);
      case 'touch':
        return touched(text, did, read);
      case 'lesson':
        return sentToSheet(text, { ...read, did }, isSpoken);
      case 'sheet':
        return inSheet(text, { ...read, did });
      case 'note':
        if (!SCHOOL.assistant.keeps) return fail(NOT_KEPT, read, true);
        setAnswer({ kind: 'said', line: NOTED, mood: 'cheer', read: true });
        return cameOf(NOTED, read, true);
      case 'undo':
        goBack();
        return cameOf('', read, true);
      case 'drop':
        if (work.draft) work.drop();
        else if (waits(latest.current)) drop();
        else close();
        return cameOf('', read, true);
      default:
        return byHand(read);
    }
  };
  /** What came of a request that only answers what the robot asks; null when it is another one. */
  const replied = (text: string, { action, isCard, spoken }: Made) => {
    if (action || isCard) return null;
    const yes = yesTo(text, spoken);
    if (yes) return yes;
    const texts = [text, ...(spoken?.others ?? [])];
    const isSpoken = spoken !== undefined;
    const said = isTold ? cardSaid(texts, isSpoken) : null;
    return said ?? workSaid(text) ?? (isTold ? null : studentSaid(texts, isSpoken));
  };
  /** Who came last to a seat of somebody else. */
  const late = grades[group.id]!.find(({ id }) => id === seating.sharing.at(-1)?.id);
  const him = late && `${group.label}:${late.number}`;
  /** What a request puts right of these grades, as the page understands it alone. */
  const fixOf = (text: string, isSpoken: boolean, waiting = toFix()): Fix | Doubt | null => {
    if (!waiting || work.isOpen()) return null;
    const of = { ...known, group: classOf(waiting.group), inSight: true };
    const { said } = listener(of, isSpoken).listen(text);
    return said.isSaid ? null : fixIn(said.masked, waiting);
  };
  /** Puts the grades that wait, or that were just saved, right, or asks what is not sure; null when the request is
   * another one. */
  const corrected = (text: string, made: Made): Promise<Came | null> | null => {
    const waiting = made.action || made.isCard ? null : toFix();
    const fix = waiting && fixOf(text, made.spoken !== undefined, waiting);
    if (!fix) return null;
    const { group } = waiting;
    if (!('ways' in fix))
      return take(text, { ...made, action: asAction(fix, group), how: 'typed' });
    const { line, ways } = fix;
    setAnswer({
      kind: 'said',
      line,
      mood: 'ask',
      read: true,
      cards: ways.map(({ label, of, fix: its }) => ({
        label,
        action: asAction(its, group),
        who: of === undefined ? undefined : `{${classOf(group).label}:${of}}`,
      })),
    });
    const asked = [line, ways.map(({ label }) => label).join(', ')].join(' ');
    return Promise.resolve(cameOf(asked, UNREAD, true));
  };
  /** Who sits where, or is to sit, as the page understands it alone. */
  const seatIn = (texts: readonly string[], isSpoken: boolean): AssistantActionV1 | null => {
    const { listen } = listener(known, isSpoken);
    for (const text of texts) {
      const last = talk.current.at(-1)?.did;
      const found = seatsIn({ heard: listen(text) }, { isOnMap: page === 'mapa', him, last });
      if (found) return found;
    }
    return null;
  };
  /** A request for a new activity, or of the one that waits, or of the seats, that the page understands alone. */
  const withWork = (text: string, made: Made): Made => {
    if (made.action) return made;
    const texts = [text, ...(made.spoken?.others ?? [])];
    const isSpoken = made.spoken !== undefined;
    const action = workIn(texts, known, work.draft) ?? seatIn(texts, isSpoken);
    if (action) return { ...made, action, how: 'typed' };
    return { ...made, ...sightOf(text, made.isInstead) };
  };
  /** The student whose page is in sight, and what was asked before, from the last one on. */
  const spokenOf = (isInstead = false) => {
    const inPage = page === 'resposta' ? actionNow() : undefined;
    return {
      there: isOfOne(inPage) ? inPage : null,
      before: (isInstead ? eve.current.talk : talk.current).map(({ did }) => did).reverse(),
    };
  };
  /** Whoever was told in a list, in its order. */
  const toldIn = (asked: AssistantActionV1): string[] => {
    const read = readAction(asked, { ...known, isDrawn: true });
    if (typeof read === 'string' || read.draws?.kind !== 'students') return [];
    return read.draws.counted.seen.map(({ group: of, student }) => `${of.label}:${student.number}`);
  };
  /** The name of whoever "ele" is. */
  const whoIsIt = (isInstead: boolean): string | undefined => {
    const { there, before } = spokenOf(isInstead);
    const [last] = before;
    const ofDid = (did: AssistantActionV1 | null): readonly string[] => {
      if (did?.do === 'student') return did.who;
      return did?.do === 'seat' ? did.moves.map(({ who, of }) => who || of) : [];
    };
    const all = there ? there.who : (before.map(ofDid).find(({ length }) => length > 0) ?? []);
    const [who] = last?.do === 'students' ? toldIn(last) : all;
    const [label, number] = (who ?? '').replace(/[{}]/gu, '').split(/[:|]/u);
    const of = SCHOOL.classes.find((one) => one.label === label);
    return of && grades[of.id]!.find((one) => one.number === Number(number))?.name;
  };
  /** Whom a turn is among: those who were just told, unless the card that is open is of none of them, or the class. */
  const listOf = (
    turn: Turn,
    card: string | undefined,
    before: readonly (AssistantActionV1 | null)[],
  ): string[] => {
    const asked = before.find((one) => one?.do === 'students');
    const told = asked && toldIn(asked);
    if (told && (!turn.isFromNow || !card || told.includes(card))) return told;
    const isOfClass = turn.isOfClass && (inSight || card !== undefined);
    return isOfClass ? grades[group.id]!.map(({ number }) => `${group.label}:${number}`) : [];
  };
  /** "A primeira da lista", "o próximo": one of those who were told or, with nobody told, of the class in sight. */
  const turnOf = (
    masked: string,
    there: ActionV1<'student'> | null,
    before: readonly (AssistantActionV1 | null)[],
  ): ActionV1<'student'> | null => {
    const card = there ? undefined : cardNow();
    const turn = turnIn(masked, there !== null || card !== undefined);
    if (!turn) return null;
    // Whoever was told before the list is not where it is at.
    const list = before.findIndex((one) => one?.do === 'students');
    const since = list < 0 ? before : before.slice(0, list);
    const last = there ?? since.find((one) => one?.do === 'student');
    const who = inTurn(
      turn,
      listOf(turn, card, before),
      card ?? last?.who[0]?.replace(/[{}]/gu, ''),
    );
    const same = last ?? ({ do: 'student', when: '', part: '', of: '' } as const);
    const open = turn.isSeen || there !== null || card !== undefined;
    return who ? { ...same, who: [who], open } : null;
  };
  /** Past the last one of the class, with a card open. */
  const noMoreIn = (text: string): string | null => {
    const card = cardNow();
    const turn = card ? turnIn(text, true) : null;
    if (!turn?.isFromNow || inTurn(turn, listOf(turn, card, spokenOf().before), card)) return null;
    return `Não há mais ninguém ${turn.at > 0 ? 'depois' : 'antes'}.`;
  };
  /** A student's page, or a piece of it, that is asked to be seen. */
  const sightOf = (
    text: string,
    isInstead = false,
  ): Pick<Made, 'action' | 'brings' | 'of' | 'how'> | null => {
    if (waits(latest.current) || work.isOpen()) return null;
    const { there, before } = spokenOf(isInstead);
    // "Deixa eu ver", alone, is of who thinks: it is taken out of what is heard.
    const { said, isLost } = listener(known, true).listen(text.replace(SEES, 'ver '));
    // "Todas as notas do 7A" are of the class, and "de Arte" may be of who was spoken of.
    const { named, isSaid, masked } = said;
    if ((isSaid || isLost) && !masked.includes('{')) return null;
    const inList = named ? null : turnOf(masked, there, before);
    const seen = inList
      ? { action: inList, piece: null }
      : seenIn(masked, there, before, named !== null);
    if (!seen) return null;
    const { action, piece } = seen;
    if (named && !action.who[0]!.includes(`${named.label}:`)) return null;
    return {
      action,
      of: named,
      how: 'typed',
      brings: piece && `.la-blocks[data-state="in"] [data-tile="${piece}"]`,
    };
  };
  /** What somebody who asks is looking at, and the classes they name. */
  const lookingAt = ({ named, request, list }: Hearing['heard']['said']): OnPage => ({
    known,
    page,
    named: list?.labels ?? (named ? [named.label] : []),
    request,
    last: toldNow()[0] ?? null,
  });
  const saidAtOnce = (line: string): LiveRead => ({ ...ANSWERED, isFree: true, what: line, line });
  /** What the page answers at once: of the student that is in sight, by what is seen of them, and of the day. */
  const onScreen = (text: string): string | null => {
    if (waits(latest.current)) return null;
    const said = fluent(text);
    const heard = listener(known, true).listen(text).said;
    const { masked } = heard;
    // "Por que o Davi tá vermelho?" is of him, wherever he is.
    const [who, ...others] = [...masked.matchAll(NAMED)].map(([one]) => one);
    if (who) {
      const seen = others.length || who.includes('|') ? null : screenOf(who);
      return seen && toldOnScreen(masked.replace(who, ' '), seen);
    }
    return (
      noMoreIn(said) ??
      studentsInDay(said, known) ??
      (known.seen ? toldOnScreen(said, known.seen) : null) ??
      toldOfPage(lookingAt(heard))
    );
  };
  /** Of a new activity, to begin one or of the one that waits. */
  const isOfNewWork = (text: string): boolean =>
    (work.draft && replyIn(text, known, work.draft) !== null) ||
    workIn([text], known, work.draft) !== null;
  /** What is asked of everybody in the answer that is on the page: more of each, or only some of them. Of one student
   * it is all there. */
  const moreOfPage = (text: string) =>
    page === 'resposta' && !waits(latest.current) && !isOfOne(actionNow())
      ? moreIn(text, group)
      : null;
  /** What needs nothing else to be obeyed, or is only to be seen. */
  const readAtOnce = (text: string, isInstead: boolean): LiveRead | null => {
    const wanted = bare(fluent(text));
    const move = moveOf(wanted);
    if (move) return { ...ANSWERED, isFree: true, what: JSON.stringify(move) };
    const button = work.isOpen() ? null : pressIn(wanted);
    if (button) return { ...ANSWERED, isFree: true, what: button };
    if (moreOfPage(text)) return { ...ANSWERED, isFree: true, what: 'detalhes' };
    if (says(SHORTS, wanted)) return { ...ANSWERED, isFree: says(SHUT, wanted), what: wanted };
    const now = awaited();
    if (now && isToSave(text, true, known, now)) return { ...ANSWERED, what: 'grava' };
    const hand = filesHand();
    if (hand?.isOfFiles(text) ?? isOfFilesHere(text))
      return { ...ANSWERED, isFree: hand?.isAtOnce(text) === true, what: wanted };
    const line = onScreen(text);
    if (line) return saidAtOnce(line);
    const sight = sightOf(text, isInstead);
    return sight && { ...ANSWERED, isFree: true, what: JSON.stringify(sight) };
  };
  /** How the page reads something, in the words that were said, without doing any of it. */
  const readOne = (text: string, isInstead: boolean): LiveRead => {
    // "Foi a Camila", of a grade, is not to see her: it changes whose it is, and waits for all that is said.
    const fix = fixOf(text, true);
    const seen = fix ? null : readAtOnce(text, isInstead);
    if (seen) return seen;
    try {
      const hearing = hear([text], 'heard', known, talkBefore(isInstead));
      const { alone, heard } = hearing;
      const isOfWork = isOfNewWork(text);
      const [last = null] = spokenOf(isInstead).before;
      const ofSeats = seatsIn(hearing, { isOnMap: page === 'mapa', him, last });
      // Of a class that is not theirs, why not is what the page knows, also when it was only to open it.
      const isSure = heard.isLost
        ? alone.isRead || isOnTheWay(heard.said.request)
        : unsureOf(hearing) === null;
      const { reading, did } = alone;
      const opens = did ? TELLS.has(did.do) || did.do === 'open' : isOpening(reading);
      const isFree = ofSeats ? ofSeats.asks : isSure && !isOfWork && opens;
      const what = JSON.stringify([heard.target.id, fix ?? ofSeats ?? did ?? reading]);
      const isClear = isOfWork || ofSeats !== null || isSure || fix !== null;
      // Who sits where is asked before it is changed: two numbers in it are no grades that go on.
      const waitsOn = ofSeats && !fix ? null : hearing;
      return { hearing: waitsOn, isClear, isFree: isFree && fix === null, what };
    } catch (cause) {
      // It is of how the year ended, which is only read when it is asked.
      if (cause instanceof Unread) return ANSWERED;
      throw cause;
    }
  };
  /** The same, in the words that it is understood by: what puts right the answer before, and what is not understood as
   * it was said, are read in other ways too. Nothing is left of "não é isso". */
  const readAs = (text: string, isInstead = false): LiveRead & { text: string } => {
    const as = (words: string) => ({ ...readOne(words, isInstead), text: words });
    // The grades that wait, or that were just saved, are put right among them.
    if (waits(latest.current) || work.isOpen() || fixOf(text, true)) return as(text);
    const right = talk.current.length ? rightIn(text) : null;
    if (right === '') return { ...ANSWERED, isFree: true, what: 'não', text: '' };
    const own = as(right ?? text);
    if (right === null ? own.isClear : own.isFree) return own;
    const name = whoIsIt(isInstead);
    const named = (words: string) => (name ? withName(words, name) : words);
    const last = lastSaid(own.text);
    const others = new Set([named(own.text), last, named(last)]);
    for (const words of others) {
      const its = words && words !== own.text ? as(words) : null;
      if (its?.isFree) return its;
    }
    // "Não é pra apagar" goes to Claude with its "não".
    return right === null ? own : as(text);
  };
  /** With only Claude to understand what is asked (BN-DEC-226), the page takes "desfaz" and, alone, a yes or a no to what
   * waits for it there. */
  const isForClaude = (text: string): boolean => {
    const wanted = bare(fluent(text));
    if (SCHOOL.assistant.way !== 'claude' || UNDOES.test(wanted)) return false;
    const isWaited = waits(latest.current) || work.draft !== null || (isTold && isAsking(answer));
    // "Certo" is no title.
    const isTitle = [WHICH_TITLE, WHICH_NUMBER].some((line) => answer.line.endsWith(line));
    const isYes = !isTitle && says([...YES, ...FIRST.save], wanted);
    return !(isWaited && (isYes || says([...NO, ...FIRST.drop], wanted)));
  };
  const readLive = (text: string, instead: string | null = null): LiveRead => {
    const read = readAs(text, instead !== null);
    const near = read.hearing?.heard.said.named;
    if (near && near.id !== group.id) onNear(near);
    // What is for Claude is not begun before it is all said.
    return isForClaude(text) ? { ...read, isClear: false, isFree: false, line: undefined } : read;
  };
  /** What came of a request goes to the school, to train the robot with, and so does the paper it was about. */
  const report = (text: string, came: Came, { at, moment, was }: Begun, made: Made = {}) => {
    if (!came.said || !SCHOOL.assistant.keeps) return;
    const { isDone: _, isForeign, file, ...told } = came;
    const { opened = null, spoken = null, written = null, ears = null } = made.spoken ?? {};
    const isTouched = made.isCard ?? made.action !== undefined;
    const way = made.spoken ? 'voice' : (isTouched && 'card') || 'typed';
    // What was said out loud and answered was a question.
    const isAnswered = made.spoken !== undefined && came.isDone && TELLS.has(came.did?.do);
    const name = file?.name ?? (isAnswered ? asAsked(text, true) : text);
    // Of what may be private, only what kind of file it was.
    const asked = isForeign ? `Arquivo ${/\.\w+$/u.exec(name)?.[0] ?? ''}` : name;
    const kept = {
      ...told,
      ears,
      cost: told.cost + (made.spoken?.cost ?? 0),
      from: file ? 'paper' : way,
      text: asked.trim().slice(0, LONGEST),
      said: withNames(came.said, grades).slice(0, LONGEST),
      where: capital([inSight && nameOf(group), page].filter(Boolean).join(', ')),
      opened,
      spoken,
      written,
      answered: Math.round(performance.now() - at),
    } as const;
    // The answer is there already: why the page did not know it is looked into while nobody waits.
    const isToLearn = told.by !== 'page' && !file;
    after.begin(async (signal, before) => {
      const read = isToLearn ? await whyNot(text, was, signal).catch(() => null) : null;
      const told = { ...kept, moment: { ...moment, read }, instead: before && (await before) };
      return tellAsked(told, isForeign ? undefined : file);
    });
  };
  /** What came of a request in the Nuvem, whose page has the files at hand. */
  const landFiles = (asked: string, answer: FilesAnswer): Came => {
    const { line, ways = [], undo, isFailed, isSeen, by, cost } = answer;
    const notice = filesHand()?.notice() ?? undefined;
    const entry = undo === undefined ? undefined : notebook.last(({ id }) => id === undo);
    const action = entry && undoing(entry);
    const came = { isDone: !isFailed, said: line, by, did: null, cost };
    if (isSeen && !notice) rest();
    else if (isFailed) setAnswer({ kind: 'failed', line, notice });
    else
      setAnswer({
        kind: 'said',
        line,
        notice,
        mood: ways.length ? 'ask' : 'show',
        read: !action,
        action,
        cards: ways.map(({ label, act }) => ({
          label,
          action: null,
          act: async () => landFiles(label, await act()),
        })),
      });
    remember(asked, null, line);
    return came;
  };
  /** It is of the files for sure, from any other page; but "muda o nome do seminário", over the grades, is of a column. */
  const isOfFilesHere = (text: string): boolean => {
    const said = plain(text);
    const { parts } = termOf(group.id);
    const isOfColumn =
      inSight && OF_COLUMN.test(said) && parts.some(({ name }) => said.includes(plain(name)));
    return SCHOOL.cloud && !isOfColumn && isOfFilesFromAfar(text);
  };
  /** What was found wrong after the answer came goes beside it, one thing at a time: what does not go now is told with
   * the next answer. */
  const tellNotice = () => {
    const { kind, notice: told } = answerNow.current;
    const notice = kind === 'reading' || told ? null : filesHand()?.notice();
    if (!notice) return;
    if (kind === 'rest')
      return setAnswer({
        kind: 'said',
        line: 'Uma coisa na prova:',
        mood: 'ask',
        read: true,
        notice,
      });
    setAnswer((now) => ({ ...now, notice }));
  };
  /** The hand on the files: of the Nuvem when it is open or, for what is of the files for sure, opening it. */
  const handFor = (text: string) => {
    const here = filesHand();
    if (here || !isOfFilesHere(text)) return here;
    goToHashV1('#nuvem');
    return comingHand();
  };
  /** A request of the files; null when it is of something else. */
  const ofFiles = async (text: string, made: Made): Promise<Came | null> => {
    const wanted = bare(fluent(text));
    if (made.action || made.isCard || says(HELLO, wanted)) return null;
    const hand = await handFor(text);
    if (!hand) return null;
    const isOfFiles = hand.isOfFiles(text);
    if (!isOfFiles && answers(text)) return cameOf('', UNREAD, true);
    // What the page knows of the classes is answered here too, at once.
    if (!isOfFiles && !hand.mayBeOfFiles(text) && readAs(text).isClear) return null;
    return inFiles(text, made, hand);
  };
  /** What came of it there; null when it is of something else. */
  const inFiles = async (text: string, made: Made, hand: FilesHand): Promise<Came | null> => {
    // Another one may still be being done: this one is next, and both are told. Only who goes on with the same request
    // leaves it behind.
    const before = made.isInstead ? null : filesNow.current;
    if (!before) call.current?.abort();
    const control = (before && call.current) ?? new AbortController();
    call.current = control;
    const asks = {
      isSpoken: made.spoken !== undefined,
      isInstead: made.isInstead === true,
      isForClaude: made.isForClaude === true,
    };
    const work = filesIn(text, asks, hand, control.signal, before);
    filesNow.current = work;
    const told = await work.finally(() => {
      if (filesNow.current === work) filesNow.current = null;
    });
    if (control.signal.aborted) return cameOf('', UNREAD, false);
    // Turned off for the files, the robot is still there for all else.
    if (!told || (asks.isForClaude && told.unanswered === 'off')) return null;
    if (asks.isForClaude && told.unanswered) throw new Unanswered();
    const came = landFiles(text, told);
    void hand.review()?.then(tellNotice);
    return came;
  };
  /** The sheet on paper as it was asked for, and how much it takes now. */
  const layOut = (look: Partial<Look>): Came => {
    const line = laidOut(lesson.now().sheet, lesson.lay(look));
    note(line, 'show', true);
    return cameOf(line, UNREAD, true);
  };
  /** Only the paper, when nothing is to be written in it; null when it is for Claude. */
  const blankOf = (text: string, how: Ask) => {
    const asked = isBlank(text) ? gradedIn(text) : null;
    if (!asked || !how.isNew) return null;
    const title = how.title ?? (asked === 'test' ? 'AVALIAÇÃO' : 'ATIVIDADE');
    return lesson.begin({ text: title, of: gradedOf(title) ?? asked, ...how.its });
  };
  /** What was written is of the conversation too: what comes next may be of it. */
  const rememberWritten = (text: string, line: string, isNew: boolean) => {
    const title = isNew ? lesson.now().sheet[0]?.piece : undefined;
    const of = title?.is === 'title' ? title.of : '';
    if (line) remember(text, { do: 'lesson', of }, line);
  };
  /** Writes for a lesson, or changes what is written, and shows it as it comes. */
  const writeLesson = async (text: string, how: Ask): Promise<Came> => {
    untitled.current = null;
    close();
    goToHashV1('#folha');
    setAnswer({ kind: 'reading', line: 'Escrevendo', of: 'na folha' });
    const passed = !how.isNew && passesOne(lesson.now());
    const blank = blankOf(text, how);
    const before = chat.current.map(({ asked, said: told, ways = [] }) => ({
      asked,
      said: (ways.length ? `${told} Opções na tela: ${inOrder(ways)}.` : told).slice(0, LONGEST),
    }));
    const {
      line: said,
      isDone,
      cost,
      going,
      aside,
    } = blank ?? (await lesson.ask(text, { ...how, before }));
    // Told once: it is the teacher's to save the paper, or to leave the room.
    const passes = isDone && !passed && passesOne(lesson.now());
    const left = await aside;
    const line = [said, passes && PASSES_ONE, left].filter(Boolean).join(' ');
    const act = async () => layOut({ columns: null, space: 'tight' });
    const cards = passes ? [{ label: 'Faz caber em uma folha', action: null, act }] : undefined;
    if (line)
      setAnswer({ kind: isDone ? 'said' : 'failed', line, mood: 'show', read: true, cards });
    else rest();
    rememberWritten(text, line, how.isNew);
    if (going) void tellFiled(going, line, { cards, left });
    const by = (blank && 'page') || (cost ? 'claude' : 'nobody');
    return { ...cameOf(line, { ...UNREAD, cost }, isDone), by };
  };
  /** What was written went to the Nuvem too: where it is, with the way back and the column of its grade; or why not. */
  const tellFiled = async (
    going: Promise<string | null>,
    line: string,
    { cards = [], left = null }: { cards?: readonly Card[]; left?: string | null } = {},
  ) => {
    const why = await going;
    const { id, filed, about, term, sheet } = lesson.now();
    const entry =
      filed &&
      notebook.add({
        what: 'a folha que salvei na Nuvem',
        isThere: () => lesson.isFiled(id),
        back: async () => {
          const kept = await lesson.takeOut(id);
          return { line: kept ?? 'Tirei da Nuvem. A folha continua aqui.', isKept: kept !== null };
        },
      });
    const title = sheet[0]?.piece;
    const of = SCHOOL.classes.find((one) => one.id === about);
    const column: Card[] =
      filed && of && title?.is === 'title' && title.of === 'activity'
        ? [
            {
              label: 'Criar a coluna da nota',
              action: {
                ...NEW_WORK,
                name: columnOf(title.text),
                classes: classesIn(title.text, of),
                when: String(termIn(title.text) ?? term) as ActionV1<'activity'>['when'],
              },
            },
          ]
        : [];
    const where = filed?.place.split(' › ').at(-1);
    const said = cards.length ? PASSES_ONE : 'Pronto.';
    const told = why
      ? `${line} Não salvei na Nuvem. ${why}`
      : [`${said} Está na Nuvem, em ${where}.`, left].filter(Boolean).join(' ');
    const action = entry ? undoing(entry) : undefined;
    // What was said before it may be over by now; another thing that was asked since is not.
    setAnswer((now) =>
      now.kind === 'rest' || (now.line === line && now.kind !== 'reading')
        ? {
            kind: 'said',
            line: told.trim(),
            mood: 'show',
            read: true,
            isBrief: !why,
            action,
            cards: [...cards, ...column],
          }
        : now,
    );
  };
  /** What waits for its title, while that is asked. */
  const untitled = useRef<Untitled | null>(null);
  /** The folder that is open in the Nuvem, for what is new to go in, and the trimester it is of. At the top no folder was
   * chosen, and in one of everybody a test is seen by all. */
  const folderNow = () => {
    const folder = page === 'nuvem' ? filesHand()?.folder() : null;
    if (!folder) return { into: null, ofFolder: null };
    const isInto = folder.isOwn && folder.trail.ids.length > 0;
    const into = isInto ? { at: folder.trail, place: folder.place } : null;
    return { into, ofFolder: termOfPlace(folder.place) };
  };
  /** A new one. A test or an activity has the title that the teacher says: the one of the school's files, or any other. */
  const placeFor = (text: string) => {
    // Of the class that was said or, without it, of the one in sight or of the sheet that is there.
    const { named, isSaid, list } = listener(known, true).listen(text).said;
    const labels = list?.labels ?? (named && isSaid ? [named.label] : []);
    const there = SCHOOL.classes.find(({ id }) => page === 'folha' && id === lesson.about);
    const isOf =
      named ?? SCHOOL.classes.find(({ label }) => label === labels[0]) ?? (inSight ? group : there);
    const its = isOf ?? group;
    // The folder of a trimester says which one it is, and the activities in it are counted.
    const { into, ofFolder } = folderNow();
    const term = ofFolder ?? termOf(group.id).id;
    const of = { group: its, term, rooms: roomsOf(labels, its) };
    const room = labels.length === 1 ? labels[0]! : null;
    const counts = ofFolder ? into?.at : null;
    return { of, counts, its: { about: isOf?.id ?? null, term, room, into } };
  };
  const beginLesson = async (
    text: string,
    isSpoken: boolean,
    kind = gradedIn(text),
    given = '',
  ): Promise<Came> => {
    const { of, its, counts } = placeFor(text);
    const how = { isSpoken, isNew: true, its } as const;
    const title = given ? titleAs(given, of) : kind && titleIn(text, of);
    if (!kind || title) return writeLesson(text, { ...how, title });
    const own: Untitled = { text, how, kind, of };
    const counting = nextIn(of, counts);
    const asked = (line: string, cards?: readonly Card[]): Answer => ({
      kind: 'said',
      line,
      mood: 'ask',
      read: true,
      cards,
    });
    /** The next activity has its number from the folder of the trimester or, without it, from the teacher. */
    const writeNext = async (): Promise<Came> => {
      setAnswer({ kind: 'reading', line: 'Vendo', of: 'as atividades da pasta' });
      const number = await counting;
      if (number)
        return writeLesson(text, { ...how, title: titleOf({ kind: 'activity', number }, of) });
      untitled.current = { ...own, kind: 'activity' };
      setAnswer(asked(WHICH_NUMBER));
      return cameOf(WHICH_NUMBER, UNREAD, true);
    };
    const when = `do ${roman(of.term)} trimestre`;
    const ask = (next: number | null) => {
      const ofTest = titleOf({ kind: 'test' }, of);
      const test = {
        label: `Avaliação ${when}`,
        action: null,
        act: () => writeLesson(text, { ...how, title: ofTest }),
      };
      const label = next ? `${roman(next)} atividade ${when}` : 'Próxima atividade';
      const activity = { id: 'next', label, action: null, act: writeNext };
      // First the one of what was asked.
      return asked(WHICH_TITLE, kind === 'test' ? [test, activity] : [activity, test]);
    };
    setAnswer(ask(null));
    untitled.current = own;
    void counting.then((next) =>
      setAnswer((now) => (now.line === WHICH_TITLE && untitled.current === own ? ask(next) : now)),
    );
    return cameOf(WHICH_TITLE, UNREAD, true);
  };
  /** "Cria uma atividade de arte" is the column of its grade, or what is given to the class. */
  const askWhich = (text: string, isSpoken: boolean): Came => {
    const column = workIn([text], known, null) ?? NEW_WORK;
    const write = { label: 'Folha para imprimir', action: null };
    setAnswer({
      kind: 'said',
      line: WHICH_OF_TWO,
      mood: 'ask',
      read: true,
      cards: [
        { label: 'Coluna de nota', action: column },
        { ...write, act: () => beginLesson(text, isSpoken) },
      ],
    });
    return cameOf(WHICH_OF_TWO, UNREAD, true);
  };
  /** Out of sight, the sheet is not changed by something that may be of another thing. */
  const asksToChange = (change: () => Promise<Came>, begin: () => Promise<Came>): Came => {
    const line = `É para mudar a folha “${lesson.now().sheet[0]!.piece.text}”?`;
    setAnswer({
      kind: 'said',
      line,
      mood: 'ask',
      read: true,
      cards: [
        { label: 'Sim, mudar', action: null, act: change },
        { label: 'Fazer uma nova', action: null, act: begin },
      ],
    });
    return cameOf(line, UNREAD, true);
  };
  /** Said in words that the page does not know, and that Claude took for something to write, or to change in the sheet. */
  const sentToSheet = async (
    text: string,
    read: Read & { did: ActionV1<'lesson'> },
    isSpoken: boolean,
  ): Promise<Came> => {
    const { of, title = '', wish = '' } = read.did;
    const waiting = untitled.current;
    const all = withNames(wish, grades).trim().slice(0, LONGEST) || waiting?.text || text;
    const write = (): Coming => {
      if (of === 'doubt') return askWhich(all, isSpoken);
      if (waiting && title && (!of || of === waiting.kind))
        return writeLesson(all, { ...waiting.how, title: titleAs(title, waiting.of) });
      const kind = of === 'test' || of === 'activity' ? of : null;
      if (of) return beginLesson(all, isSpoken, kind, title);
      // With no sheet there is nothing to change: it is a new one.
      if (!lesson.isOpen()) return beginLesson(all, isSpoken, undefined, title);
      const isOfIt = page === 'folha' || isOfSheet(text);
      const change = () => writeLesson(all, { isSpoken, isNew: false });
      return isOfIt ? change() : asksToChange(change, () => beginLesson(all, isSpoken));
    };
    const came = await write();
    return { ...came, by: 'claude', did: read.did, cost: came.cost + read.cost };
  };
  /** A title that Claude understood: in the way of the school when it is one of those. */
  const titleAs = (given: string, of: Of): string => {
    const title = withNames(given, grades).trim();
    return / TRIMESTRE – /u.test(title) ? title : (titleIn(title, of) ?? title);
  };
  /** What was dictated goes in the sheet as it is, and what is wrong there is put right, with the way back. */
  const inSheet = async (text: string, read: Read & { did: ActionV1<'sheet'> }): Promise<Came> => {
    const { title, put, drop } = read.did;
    const { sheet, about, term } = lesson.now();
    const isNew = !sheet.length;
    const place = isNew ? placeFor(text) : null;
    const its = SCHOOL.classes.find(({ id }) => id === about) ?? group;
    const named = title && titleAs(title, place?.of ?? { group: its, term });
    const after = sheetAfter(sheet, { title: named, put, drop });
    if ('why' in after && !(isNew && named && !put.length)) return fail(after.why, read, true);
    untitled.current = null;
    goToHashV1('#folha');
    const pieces = 'sheet' in after ? after.sheet : [];
    const going = place
      ? lesson.begin({
          ...place.its,
          text: named || 'ATIVIDADE',
          of: gradedOf(named) ?? 'activity',
          pieces: pieces.map(({ piece }) => piece),
        }).going
      : lesson.edit(pieces);
    const { sheet: now } = lesson.now();
    const entry = notebook.add({
      what: 'o que escrevi na folha',
      isThere: () => lesson.now().sheet === now,
      back: async () => {
        const why = await lesson.undo();
        return { line: why ? `Desfiz, mas na Nuvem ficou. ${why}` : 'Desfiz.' };
      },
    });
    const line = put.length ? 'Escrevi na folha.' : 'Mudei a folha.';
    setAnswer({ kind: 'said', line, mood: 'show', action: undoing(entry) });
    rememberWritten(text, line, isNew);
    if (going) void tellFiled(going, line);
    return cameOf(line, read, true);
  };
  /** One of the ways that are offered, which Claude took the answer for. What saves, or has no way back, is for a yes. */
  const chosen = (n: number): Card | string => {
    const card = asks ? answer.cards?.[n - 1] : undefined;
    if (!card) return 'Essa opção não está mais na tela.';
    if (card.first || /^sim(?!\p{L})/iu.test(card.label) || asksFirst({ name: card.label }, ''))
      return 'Essa opção grava ou apaga: só com o sim dele, em save.';
    return card.act || card.action ? card : `Ele escolheu “${card.label}”: faça isso.`;
  };
  /** The title that was asked for; null when it is not asked any more, or is not what was said. */
  const titled = (text: string, made: Made): Promise<Came> | null => {
    const waiting = untitled.current;
    const isNumber = answer.line.endsWith(WHICH_NUMBER);
    const isAsked = isNumber || answer.line.endsWith(WHICH_TITLE);
    if (!isAsked && !made.isInstead) untitled.current = null;
    if (!waiting || !isAsked || made.action || made.isCard || lessonIn(text)) return null;
    const wanted = bare(fluent(text));
    if (says([...NO, ...DROP, ...SHUT, ...BACK], wanted)) return null;
    const reply = titleSaid(text, { ...waiting, isNumber });
    if (reply && 'at' in reply) return Promise.resolve(answer.cards![reply.at]!.act!());
    // What is not the title alone is for Claude, who knows what was asked.
    if (!reply || (reply.title !== null && !isPlainAnswer(reply.title))) return null;
    return writeLesson(waiting.text, { ...waiting.how, title: reply.title });
  };
  /** Something new to be written or, with a title alone on the page, what goes under it; null when it is neither. */
  const newSheet = (text: string, isSpoken: boolean): Coming | null => {
    const asked = lessonIn(text, page === 'nuvem');
    if (!asked) return null;
    const many = page === 'folha' ? lesson.now().sheet.length : 0;
    // To be written in the one that is open: whether it is dictated or made up, Claude knows.
    const isIn = many > 0 && isForSheet(text, many === 1);
    if (isIn && !isBlank(text)) return null;
    return asked === 'sheet' ? beginLesson(text, isSpoken) : askWhich(text, isSpoken);
  };
  /** "O título é X", with the sheet open; null when it is not that, or only Claude can tell it. */
  const retitled = (text: string): Came | null => {
    const { sheet, about, term } = lesson.now();
    const its = SCHOOL.classes.find(({ id }) => id === about) ?? group;
    const title = page === 'folha' ? titleGiven(text, { group: its, term }) : null;
    const old = sheet.find(({ piece }) => piece.is === 'title');
    if (!title || !isPlainAnswer(title) || old?.piece.is !== 'title') return null;
    lesson.write(old.id, titledAs(old.piece, title));
    const line = `O título agora é “${title}”.`;
    note(line, 'show', true);
    rememberWritten(text, line, false);
    return cameOf(line, UNREAD, true);
  };
  /** Whether it was to see the answers, or not to. */
  const showsKey = (text: string): boolean => {
    const key = keyIn(text);
    if (key) lesson.showKey(key === 'show');
    return key !== null;
  };
  /** "Desfaz". What is in sight is undone first: the sheet out of the Nuvem. */
  const takesBack = (wanted: string): boolean => {
    if (!says(BACK, wanted)) return false;
    if (answer.action?.label === UNDO) {
      answer.action.act();
      return true;
    }
    if (!lesson.canUndo) return false;
    note('Desfiz.', 'back');
    void lesson.undo().then((why) => why && note(`Desfiz, mas na Nuvem ficou. ${why}`, 'back'));
    return true;
  };
  /** Closes the sheet: what is not in the Nuvem yet goes there first, and while it cannot, the sheet stays. */
  const closeLesson = async () => {
    if (lesson.isOnlyHere())
      setAnswer({ kind: 'reading', line: 'Salvando', of: 'a folha na Nuvem' });
    const { why, isLeft } = await lesson.close();
    if (why) return note(`Não fechei a folha. ${why}`, 'sorry', true);
    untitled.current = null;
    if (location.hash === '#folha') pageBack();
    if (!isLeft) return rest();
    const act = () => {
      void lesson.undo();
      goToHashV1('#folha');
      rest();
    };
    const line = 'Fechei a folha. Ela não está na Nuvem.';
    setAnswer({ kind: 'said', line, mood: 'back', read: true, action: { label: UNDO, act } });
  };
  // Its file was deleted, or has what somebody else wrote: another one is never made by itself.
  const { lost } = lesson.filing;
  useEffect(() => {
    if (!lost) return;
    const again = async () => {
      rest();
      void tellFiled(lesson.save(), '');
      return cameOf('', UNREAD, true);
    };
    setAnswer({
      kind: 'said',
      line: `${lost.line} ${lost.asks}`,
      mood: 'ask',
      read: true,
      cards: [
        { label: lost.yes, action: null, act: again },
        {
          label: 'Fechar a folha',
          action: null,
          act: async () => {
            await closeLesson();
            return cameOf('', UNREAD, true);
          },
        },
      ],
    });
  }, [lost]);
  /** "Apaga isso" is of what was just written: the sheet is never emptied for it. */
  const forgets = (wanted: string): boolean => {
    if (!isToForget(wanted)) return false;
    if (!lesson.canUndo) {
      note('O que eu apago: uma questão, o título ou a folha toda?', 'ask');
      return true;
    }
    const { id } = lesson.now();
    const undone = lesson.undo();
    const isNew = lesson.now().id !== id;
    note(isNew ? 'Tirei a folha que acabei de fazer.' : 'Desfiz a última mudança.', 'back');
    void undone.then((why) => why && note(`Tirei daqui, mas na Nuvem ficou. ${why}`, 'back'));
    return true;
  };
  /** A request to write for a lesson or, with the sheet open, to change it; null when it is of something else. */
  const ofLesson = async (text: string, made: Made): Promise<Came | null> => {
    // The card of the new activity, when it is open, is first.
    if (made.action || made.isCard || work.isOpen()) return null;
    const isSpoken = made.spoken !== undefined;
    const begun = retitled(text) ?? newSheet(text, isSpoken);
    if (begun) return begun;
    if (page !== 'folha' || !lesson.isOpen()) return null;
    const wanted = bare(fluent(text));
    const look = lookIn(text);
    if (showsKey(text) || forgets(wanted) || takesBack(wanted)) return cameOf('', UNREAD, true);
    if (look) return layOut(look);
    if (says(SHUT, wanted)) void closeLesson();
    else return null;
    return cameOf('', UNREAD, true);
  };
  /** What is written: the file that is open is first, and then the sheet. */
  const ofPaper = async (text: string, made: Made): Promise<Came | null> => {
    const [first, second] = filesHand()?.hasOpen() ? [ofFiles, ofLesson] : [ofLesson, ofFiles];
    return (await first(text, made)) ?? second(text, made);
  };
  /** The request of the files that is being done. */
  const filesNow = useRef<Promise<FilesAnswer | null> | null>(null);
  const filesIn = async (
    text: string,
    asks: Pick<Parameters<FilesHand['ask']>[1], 'isSpoken' | 'isInstead' | 'isForClaude'>,
    hand: FilesHand,
    signal: AbortSignal,
    before: Promise<FilesAnswer | null> | null,
  ): Promise<FilesAnswer | null> => {
    const first = await before?.catch(() => null);
    if (signal.aborted) return null;
    setAnswer({ kind: 'reading', line: 'Vendo', of: 'seus arquivos' });
    const told = await hand.ask(text, {
      ...asks,
      signal,
      onStep: (line) => setAnswer({ kind: 'reading', line }),
    });
    // What came of the first one was there for no time.
    return told && first ? { ...told, line: `${first.line} ${told.line}` } : told;
  };
  /** "Não é isso": back to where the last request was asked. */
  const notIt = ({ at }: { at: string }): Came => {
    if (at !== location.hash) pageBack();
    note('Voltei. O que era?', 'ask');
    return cameOf('', UNREAD, true);
  };
  /** All of it understood by Claude: with the Nuvem open, first by who knows the files. Without an answer it goes as it
   * would `byPage`, and that is said. */
  const byClaude = async (
    text: string,
    made: Made,
    byPage: (made: Made) => Promise<Came | null>,
  ): Promise<Came | null> => {
    try {
      const its = { ...made, isForClaude: true };
      const hand = work.isOpen() ? null : filesHand();
      return (hand && (await inFiles(text, its, hand))) ?? (await take(text, its));
    } catch (cause) {
      if (!(cause instanceof Unanswered)) throw cause;
      const came = await byPage({ ...made, failed: cause.asked });
      const isWaiting = waits(latest.current) || work.isOpen();
      if (came?.isDone) setAnswer((now) => withoutClaude(now, cause.asked, isWaiting));
      return came;
    }
  };
  /** Whether it was understood: the grades of a request, an answer or what it asks for. */
  const ask = async (text: string, made: Made = {}): Promise<boolean> => {
    const from = beginning(made);
    const wanted = bare(fluent(text));
    const isWrong = says(BACK, wanted) || rightIn(text) === '';
    if (made.isInstead) after.goesOn();
    else after.end((isWrong && 'undid') || (says(SHUT, wanted) && 'closed') || undefined);
    const past = eve.current;
    if (made.isInstead) [talk.current, chat.current] = [past.talk, past.chat];
    else
      eve.current = {
        talk: talk.current,
        chat: chat.current,
        asks,
        isTold,
        at: location.hash,
      };
    const isSaid = !made.action && !made.isCard;
    /** Of the files the hand on them asks, and knows what it asked. */
    const isReply = isSaid && asksOf(made.isInstead) !== null && !work.isOpen() && !filesHand();
    const taken = async (made: Made) => {
      if (isReply) return takeAfter(text, made);
      const asked = isSaid ? moreOfPage(text) : null;
      if (asked) {
        const { more, told } = asked;
        tellBesides(more);
        bringInSight('.la-blocks[data-state="in"] .la-card');
        setAnswer({ ...REST, says: { say: 'shown' } });
        remember(text, actionNow() ?? null, told);
        return cameOf(told, UNREAD, true);
      }
      const read = isSaid ? readAs(text, made.isInstead) : null;
      const { text: said, line } = read ?? { text, line: undefined };
      if (!said) return notIt(past);
      if (line) {
        setAnswer({ kind: 'said', line, mood: 'show', read: true });
        // Of the same student, what comes next goes on from them.
        remember(text, talk.current.at(-1)?.did ?? null, line);
        return cameOf(line, UNREAD, true);
      }
      // What else the microphone may have heard is of the words as they were.
      const spoken = said === text ? made.spoken : made.spoken && { ...made.spoken, others: [] };
      return takeAfter(said, withWork(said, { ...made, spoken }));
    };
    const byPage = async (made: Made) =>
      made.act?.() ??
      titled(text, made) ??
      replied(text, made) ??
      corrected(text, made) ??
      (isReply ? null : await ofPaper(text, made)) ??
      taken(made);
    // The one place where it is settled who understands a request (BN-DEC-226).
    const came = await (isSaid && isForClaude(text) ? byClaude(text, made, byPage) : byPage(made));
    if (came) {
      talked(text, came, answer);
      report(text, came, from, made);
    }
    return came?.isDone ?? false;
  };
  /** Does what was understood, and what was said of it; or why not, when it cannot. */
  type Done = { said: string } | { why: string };
  const put = (asked: Reading, aim: Aim, isClassSaid: boolean): Done => {
    const { open } = asked;
    // "O ano todo do 7A" opens it, and not only the year.
    const reading =
      isClassSaid && open?.term === YEAR_TERM
        ? { ...asked, open: { ...open, class: aim.target.id } }
        : asked;
    const { booking, marks, doubts } = reading;
    // It is on its way while the page is drawn.
    MOUTH.bring(reading.says);
    const other = classFor(reading);
    if (booking) {
      const isAny = booking.gives && !other && !isClassSaid;
      return book(booking, isAny ? null : (other ?? aim.target));
    }
    const there = other && other !== aim.target ? aimAt(other, known) : aim;
    const isGrades = marks.length + doubts.length > 0;
    const { current } = latest;
    const isAway = waits(current) && current.group !== there.target.id;
    // While grades wait, the page stays with them.
    if (reading.draws && !waits(current)) return draw(reading, reading.draws);
    // While they wait in another class, what is only asked is only said.
    if (isAway && !isGrades && reading.line && !reading.open?.student)
      return land({ ...reading, open: null, found: [] }, aim);
    return land(reading, isGrades && reading.part ? { ...there, part: reading.part } : there);
  };
  /** An answer with no page of its own has one drawn for it, and the robot only says what it is. */
  const draw = ({ line, cards, says }: Reading, draws: Draws): Done => {
    show(null);
    const step = openAnswer(draws.action);
    // The page says it all: beside it there is only what else may be seen.
    if (cards.length)
      setAnswer({
        kind: 'said',
        line: headlineOf(draws),
        cards: cards.map((card) => ({ ...card, label: withNames(card.label, grades) })),
        goes: 'resposta',
        step,
        says,
      });
    else setAnswer({ ...REST, says: says ?? { say: 'shown' } });
    return { said: line };
  };
  /** One of the ways to book, to be touched. */
  const wayCard = ({ label, book: bookIt }: { label: string; book: () => Booked }): Card => ({
    label,
    action: null,
    act: async () => {
      const { line, undo: action } = bookIt();
      if (!action) return fail(line, UNREAD, true);
      setAnswer({ kind: 'said', line, mood: 'project', action });
      remember(label, null, line);
      return cameOf(line, UNREAD, true);
    },
  });
  const refuse = async (): Promise<Came> => {
    close();
    return cameOf('', UNREAD, true);
  };
  /** Asks before it books what was asked for a lesson of the class: it is of the whole school. What is given back is
   * done at once. Why not, when it could not. */
  const book = (booking: NonNullable<Reading['booking']>, target: SchoolClass | null): Done => {
    if (!SCHOOL.assistant.bookings) return { why: 'A escola desligou as reservas por aqui.' };
    const { line, undo: action, ways } = onBook(booking, target);
    if (ways) {
      const cards = [...ways.map(wayCard), { label: 'Não', action: null, act: refuse }];
      setAnswer({ kind: 'said', line, mood: 'ask', read: true, cards, goes: 'semana' });
      return { said: line };
    }
    if (!action) return { why: line };
    setAnswer({ kind: 'said', line, mood: 'back', action });
    return { said: line };
  };
  /** What a request gives and takes back, of the grades that wait or of the ones just saved, and what goes on waiting
   * (`before`) of `all` that did; or why it cannot. */
  const changeOf = (reading: Reading, { target, part: at, students }: Aim) => {
    const all = waits(latest.current) ? latest.current : null;
    const now = all ? undefined : savedNow()?.of;
    const past = now?.group === target.id && now.part === at?.id ? now : undefined;
    const places = all?.group === target.id ? [all.marks, all.wrong] : [past?.marks];
    const outs = outsOf(reading, students, (id) => places.some((held) => held?.has(id)));
    if (!outs)
      return { why: 'Há mais de uma nota com esse nome. Diga o nome inteiro de quem sai.' };
    const said = givenIn(reading, students);
    if (reading.outs?.length && outs.length + said.length === 0)
      return { why: 'Essa nota não é das que acabaram de ser ditas, então não mudei nada.' };
    const backs = past ? backTo(past, outs, students) : [];
    return { all, outs, backs, given: [...backs, ...said], before: all && leftAfter(all, outs) };
  };
  /** Puts what was understood on the page: grades and students in their places, and where to look. When
   * a grade cannot go in none does, and why is what comes back. What is only answered changes nothing. */
  const land = (reading: Reading, aim: Aim): Done => {
    const { target, part: at, students } = aim;
    const change = changeOf(reading, aim);
    if (change.why !== undefined) return { why: change.why };
    const { all, outs, backs, given, before } = change;
    // Whoever answers a question is lit where the class is in sight, or opens.
    const lit = reading.target ? reading.found : [];
    const why =
      shutLine(reading) ?? refusalOf(given, aim) ?? firstLine(before, given, lit.length > 0, aim);
    if (why !== null) return { why };

    const found = new Map(
      lit.flatMap(({ number, text: detail }) =>
        idsOf(students, number).map((id) => [id, detail] as const),
      ),
    );
    const inPlace = given.length + found.size > 0;
    const start: Shown = before ?? {
      ...EMPTY,
      group: target.id,
      part: at?.id ?? '',
      isFromYear: isYear,
    };
    if (inPlace) show({ ...withBacks(withGiven(start, given), backs), found });
    else show(waits(before) ? { ...before, found: EMPTY.found } : null);
    const goes = pageFor(reading, inPlace, given.length);
    if (inPlace || goes || reading.open || reading.lens)
      onOpen({
        group: target.id,
        page: goes,
        lens: reading.lens ?? undefined,
        part: given.some(({ students: who }) => who.length === 1) ? at?.id : undefined,
        student: idsOf(students, reading.open?.student ?? 0)[0],
        // No grade is typed in the year: they wait in their trimester.
        term: reading.open?.term ?? (isYear && given.length > 0 ? aim.term.id : undefined),
        lessons: reading.lessons,
        // Grades that are said one after the other leave the page where it is.
        isFromTop: given.length === 0,
      });
    if (!given.length)
      return {
        said:
          leave(all, outs, students) ?? tellFound(reading, aim, { found: [...found.keys()], goes }),
      };
    rest();
    return { said: toSave(given.length, aim, isYear) };
  };
  /** Says who waits for a grade no more, and how to have it back; null when nobody left. */
  const leave = (
    all: Shown | null,
    outs: readonly string[],
    students: readonly Student[],
  ): string | null => {
    if (!outs.length) return null;
    const who = students.filter(({ id }) => outs.includes(id)).map((one) => nameIn(one, students));
    const gone = `${outs.length === 1 ? 'a nota' : 'as notas'} de ${together.format(who)}`;
    const line = `Tirei ${gone}.`;
    const now = latest.current?.marks;
    const entry = notebook.add({
      what: `${gone}, que tirei da espera`,
      isThere: () => latest.current?.marks === now,
      back: () => waitAgain(all),
    });
    setAnswer({ kind: 'said', line, mood: 'back', action: undoing(entry) });
    return line;
  };
  /** The page asked for or, without one, where it is seen: a class, or a student beside it, in the room when no
   * page of a class is open; and grades, as `many` as they are, in whichever of the room and the sheet is there
   * or, with neither, a few of them by their faces and the others in the sheet. */
  const pageFor = (
    { page: asked, lens, open }: Reading,
    inPlace: boolean,
    many = 0,
  ): Page | undefined => {
    if (asked) return asked;
    const opens = (open?.class ?? open?.student ?? null) !== null;
    // The year of a class is seen in full in its grades, and not at all where there is no trimester. Over an answer
    // that stays it is of that answer.
    const ofYear = ['sala', 'notas', ...(opens ? [] : ['hoje', 'resposta'])];
    if (open?.term === YEAR_TERM && !ofYear.includes(page)) return 'notas';
    if (lens !== null || (opens && !inSight)) return 'sala';
    if (!inPlace || page === 'notas') return undefined;
    return many > FACES && page !== 'sala' ? 'notas' : 'sala';
  };
  /** The grades that wait, where they are not now: in the sheet or in the room. */
  const seeIn = (where: 'notas' | 'sala') => {
    const { group: at, part: of } = latest.current!;
    onOpen({ group: at, part: of, page: where, term: isYear ? termOf(at).id : undefined });
  };
  /** Says what was found, or that the page or the lens asked for is there. */
  const tellFound = (
    reading: Reading,
    { target, term, students }: Aim,
    { found, goes }: { found: readonly string[]; goes: Page | undefined },
  ) => {
    const { lens, open, cards, rooms } = reading;
    const at = pointsOf(reading, found, goes ?? page);
    const isLit = rooms !== undefined || (found.length > 0 && (goes ?? page) === 'sala');
    const stays = lens !== null || isLit;
    const opened =
      open?.term === YEAR_TERM
        ? 'ano inteiro'
        : SCHOOL.terms.find(({ id }) => id === open?.term)?.name;
    const plain = opened ? `${nameOf(target)}, ${opened}.` : 'Pronto.';
    const line = (lens === 'ajuda' ? helpLine(target, students, term) : reading.line) || plain;
    const opening = openedSaid(goes, goes || open?.class ? target : null);
    setAnswer({
      kind: 'said',
      line: withNames(line, grades),
      cards: cards.map((card) => ({ ...card, label: withNames(card.label, grades) })),
      // With its torch in hand, it takes nothing else before nor after.
      mood: at ? 'show' : gestureOf(reading),
      stays,
      goes,
      at,
      rooms,
      lesson: reading.lessons,
      aloud: reading.aloud,
      says: line === plain ? opening : reading.says,
      // A page that opens is its own answer, and one with something to choose waits for it.
      read: !stays && (cards.length > 0 || (reading.page === null && line !== plain)),
    });
    return line;
  };

  /** The teacher touched, or said, whom a name is of: with nobody that grade is given up on, and with more
   * than one it is still asked. */
  const choose = (students: readonly string[]) => {
    const { current } = latest;
    const [doubt, ...doubts] = current?.doubts ?? [];
    if (!current || !doubt) return;
    const { place } = doubt;
    const found = place ? students.map((one) => [one, place] as const) : [];
    const next =
      students.length > 1
        ? { ...current, doubts: [{ ...doubt, students }, ...doubts] }
        : withGrades(
            { ...current, doubts, places: new Map([...(current.places ?? []), ...found]) },
            students.map((one) => [one, doubt.value] as const),
          );
    show(waits(next) ? { ...next, last: students.length === 1 ? students : next.last } : null);
  };
  /** Whether this grade is one of those that wait for the teacher's yes: typed by hand, it is put right
   * among them. Any other is saved at once, whatever happens to these. */
  const has = (id: string, at: string, student: string) =>
    shown?.group === id &&
    shown.part === at &&
    (shown.marks.has(student) || shown.wrong.has(student));
  const fix = (student: string, value: Mark) =>
    latest.current && show(withGrades(latest.current, [[student, value]]));

  return {
    known,
    attach,
    shown,
    /** Grades or a new activity wait: the class may not change under them. */
    isWaiting: waits(shown) || work.draft !== null,
    /** The new activity that waits in its card, when there is a `draft`. */
    work,
    saveWork,
    isInSheet: page === 'notas',
    seeIn,
    answer,
    ask,
    readLive,
    isAnswer,
    save,
    drop,
    close,
    undo,
    undoAt,
    rest,
    choose,
    /** A change in the sheet of a lesson, by a touch on it. */
    askLesson: (text: string) =>
      void ask(text, {
        act: () => writeLesson(text, { isSpoken: false, isNew: false }),
      }),
    closeLesson,
    /** "Criar prova ou atividade", in the clip: always a new one. */
    startLesson: () =>
      void ask(NEW_PAPER, { act: () => beginLesson(NEW_PAPER, false, 'activity') }),
    has,
    fix,
    finished,
    tell,
    note,
    left,
  };
}
type Assistant = ReturnType<typeof useAssistant>;

/** Keeps in sight what the robot has on the page: the room while it reads or answers there, and in the
 * sheet the grade that cannot go in. What it said goes when the teacher goes on to something else. */
export function useInSight(
  { shown, answer, close }: Assistant,
  page: string,
  phone: boolean,
  /** Whose card is open: under it, and as it closes, the room stays where it is. */
  student: string | null,
) {
  const isOpened = answer.kind === 'said' && !answer.read && !answer.stays;
  /** While the request is read or its answer is on the page. A page that only opened is seen from its top. */
  const held = shown !== null || (answer.kind !== 'rest' && !answer.tip && !isOpened);
  useEffect(() => {
    if (phone && page === 'sala' && held && student === null)
      document
        .querySelector('.tr-room, .tp-paper')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [phone, page, held]);
  const { kind, stays, rooms } = answer;
  /** Where what is lit is. */
  const lit = rooms ? 'escola' : 'sala';
  /** It has no time of its own to go. */
  const remains = answer.read || kind === 'failed';
  const { step } = useAnswer();
  useEffect(() => {
    const isBeside = answer.step === undefined || answer.step === step;
    /** The address is of the next page already, which comes right after. */
    const isOnTheWay = page === 'resposta' && step === 0;
    if (isOnTheWay || (page === answer.goes && isBeside)) return;
    if (answer.tip || remains || !isBeside || (page !== lit && stays)) close();
  }, [page, step]);
  useEffect(() => {
    if (kind !== 'said' && kind !== 'failed') return;
    /** Whoever comes back finds the page as it was. What is answered meanwhile was not seen yet. */
    const left = () => document.hidden && close();
    const touched = ({ target }: MouseEvent) => {
      const at = target as Element;
      // What it will write in a file is read before the yes.
      if (isOfRobot() || at.closest('.ta, .nv-proposal')) return;
      // In the room a student is touched to be looked at, and the floor to see everybody again. The school says
      // itself when the touch is out of it.
      const isOut = rooms ? !at.closest('.sm') : at.closest('.tr-room') && !at.closest('button');
      if (stays ? isOut : remains) close();
    };
    document.addEventListener('visibilitychange', left);
    document.addEventListener('click', touched, true);
    return () => {
      document.removeEventListener('visibilitychange', left);
      document.removeEventListener('click', touched, true);
    };
  }, [answer]);
  const wrong = shown?.wrong.size ?? 0;
  useEffect(() => {
    if (page === 'notas' && wrong && !answer.line)
      document
        .querySelector('[data-waiting="wrong"]')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [page, wrong, answer.line]);
}

/** Why a grade cannot go in, and the one in its place meanwhile. */
export const wrongTold = (wrong: Wrong, max: number) =>
  typeof wrong === 'number'
    ? `${pointsText(wrong)} passa de ${pointsText(max)}`
    : `Na folha: “${wrong.text}”`;
export const wrongMark = (wrong: Wrong): Mark => (typeof wrong === 'number' ? wrong : null);
/** Whoever of the class has nothing in the paper the grades came from. */
function leftOut({ marks, wrong, doubts, lost }: Shown, students: readonly Student[]): Student[] {
  const said = new Set([
    ...marks.keys(),
    ...wrong.keys(),
    ...doubts.flatMap((doubt) => doubt.students),
  ]);
  return lost ? students.filter(({ id }) => !said.has(id)) : [];
}
/** Beside the room while grades wait: each as it was understood, to fix by hand. */
export function ReviewPanel({
  group,
  students,
  saved,
  shown,
  onSetMark,
}: Readonly<{
  group: SchoolClass;
  students: Student[];
  /** The same students as they are without the grades that wait. */
  saved: Student[];
  shown: Shown;
  onSetMark: SetMark;
}>) {
  const max = maxOf(shown);
  const who = [...shown.wrong.keys(), ...shown.marks.keys()].sort((a, b) => a.localeCompare(b));
  // What is wrong comes first and stays where it is as it is put right: a field that moves loses the keys.
  const first = useMemo(() => new Set(shown.wrong.keys()), [who.join()]);
  const listed = [
    ...students.filter(({ id }) => first.has(id)),
    ...students.filter(({ id }) => who.includes(id) && !first.has(id)),
  ];
  const left = leftOut(shown, students);
  return (
    <DeskPanelV1
      icon={ClipboardCheck}
      title="Conferir"
      note={`${partOf(group.id, shown.part)?.name ?? ''} do ${group.label}, vale ${pointsText(max)}`}
    >
      <DeskStatsV1 label="O que foi entendido">
        <DeskStatV1 icon={PencilLine} label="Para gravar" value={shown.marks.size} />
        <DeskStatV1
          icon={TriangleAlert}
          tone={shown.wrong.size ? 'danger' : 'neutral'}
          label="Para corrigir"
          value={shown.wrong.size}
        />
      </DeskStatsV1>
      {shown.lost?.length ? (
        <DeskGroupV1 label={`Não são do ${group.label}`}>
          <p className="ta-lost">{shown.lost.join(', ')}</p>
        </DeskGroupV1>
      ) : null}
      {left.length ? (
        <DeskGroupV1 label="Sem nota na folha">
          <p className="ta-lost">
            {left.map((student, index) => (
              <Fragment key={student.id}>
                {index ? ', ' : null}
                <span data-student={student.id}>{nameIn(student, students)}</span>
              </Fragment>
            ))}
          </p>
        </DeskGroupV1>
      ) : null}
      <DeskGroupV1 label="Uma por uma">
        <ul className="tr-list ta-list">
          {listed.map((student) => {
            const over = shown.wrong.get(student.id);
            const before = saved.find(({ id }) => id === student.id);
            const old = before ? markOf(before, shown.part) : null;
            let note = old === null ? `nº ${student.number}` : `era ${written(old)}`;
            if (over !== undefined) note = wrongTold(over, max);
            const may = typeof over === 'object' ? over.marks : [];
            return (
              <li
                key={student.id}
                data-student={student.id}
                data-mark-column="conferir"
                data-wrong={over !== undefined}
              >
                <DeskPersonV1
                  photo={<Face student={student} size="sm" />}
                  name={student.name}
                  note={note}
                />
                <MarkField
                  student={student}
                  mark={over === undefined ? shown.marks.get(student.id)! : wrongMark(over)}
                  max={max}
                  onMark={(who, value) => onSetMark(who, shown.part, value)}
                />
                {may.length ? (
                  <div className="ta-either">
                    {may.map((value) => (
                      <Button
                        key={value}
                        size="sm"
                        variant="secondary"
                        onPress={() => onSetMark(student.id, shown.part, value)}
                      >
                        {written(value)}
                      </Button>
                    ))}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </DeskGroupV1>
    </DeskPanelV1>
  );
}

const LENS_GESTURES: Partial<Record<Lens, Mood>> = {
  ajuda: 'care',
  falta: 'call',
  regua: 'measure',
};
/** The robot's own way of giving each kind of answer; none for what is only said. */
export function gestureOf({ lens, found, page, open, cards, line }: Reading): Mood | undefined {
  if (lens && LENS_GESTURES[lens]) return LENS_GESTURES[lens];
  if (cards.length && line.endsWith('?')) return 'ask';
  if (found.length) {
    // Who is almost there is a look into what is to come.
    if (found.every(({ text }) => /^[−-]/u.test(text))) return 'foresee';
    return found.every(({ text }) => text.includes('falta')) ? 'call' : 'seek';
  }
  return page || open ? 'lead' : undefined;
}

/** How the robot takes what waits for the teacher, when something does. */
function waitingMood({ shown, work: { draft } }: Assistant): [Mood, string?] | null {
  if (draft) return [isReady(draft) ? 'check' : 'ask', '?'];
  if (shown?.doubts.length) return ['ask', '?'];
  const many = shown?.marks.size || shown?.wrong.size;
  return many ? ['check', String(many)] : null;
}
/** How the robot takes what is going on, and the word on its chest. */
function moodOf(assistant: Assistant, open: boolean, listening: boolean): [Mood, string?] {
  const { shown, answer } = assistant;
  if (listening) return ['hear'];
  if (answer.kind === 'reading') return [answer.of ? 'read' : 'think'];
  if (answer.kind === 'failed') return ['sorry', '?'];
  if (answer.kind === 'said') {
    const found = shown?.found.size ?? 0;
    return [answer.mood ?? 'show', found ? String(found) : undefined];
  }
  if (answer.kind === 'saved') return [answer.mood ?? 'cheer', 'OK'];
  return waitingMood(assistant) ?? [open ? 'listen' : 'rest'];
}

type Row = ReactNode;
const readingRow = ({ answer, close }: Assistant): Row => (
  <>
    <p>
      <strong>{answer.line}</strong> {answer.of ?? 'o seu pedido'}
    </p>
    {answer.isSent ? null : (
      <Button size="sm" variant="ghost" onPress={close}>
        Parar
      </Button>
    )}
  </>
);
const doubtRow = (
  { choose }: Assistant,
  students: readonly Student[],
  { students: ids, value, name }: Shown['doubts'][number],
): Row => {
  const doubtful = students.filter(({ id }) => ids.includes(id));
  const names = new Set(doubtful.map(firstName));
  const who = names.size === 1 ? `qual ${[...names][0]}` : 'quem';
  let asked = `${capital(who)} tirou ${written(value)}?`;
  if (value === null) asked = `De ${who} é a nota para apagar?`;
  if (name) asked = `Quem é “${name}” (${written(value)})?`;
  return (
    <>
      <p>
        <strong>{asked}</strong>
      </p>
      <Button size="sm" variant="ghost" onPress={() => choose([])}>
        Nenhum
      </Button>
      <div className="ta-cards" data-asks="true">
        {doubtful.map((student) => (
          <Button key={student.id} onPress={() => choose([student.id])}>
            {nameIn(student, students)}
          </Button>
        ))}
      </div>
    </>
  );
};
const savedRow = ({ shown, answer, undo, rest }: Assistant): Row => {
  const wrong = shown?.wrong.size ?? 0;
  return (
    <>
      <p>
        <strong>{answer.line}</strong> {wrong ? `${count(wrong)} para corrigir` : null}
      </p>
      <Button size="sm" variant="secondary" onPress={undo}>
        Desfazer
      </Button>
      <TimeLeft key={answer.line} leaves onEnd={rest} />
    </>
  );
};
/** As many as are told one by one, for each to be seen with whom it is of. */
const TOLD = 3;
/** What goes in, in a few words: whose each grade is, and what it was before, or how many they are. */
function goingIn({ group, part, marks, undone }: Shown, students: readonly Student[]): string {
  if (marks.size > TOLD) return `${count(marks.size)} do ${nameOf(classOf(group))}`;
  const each = students.flatMap((student) => {
    const mark = marks.get(student.id);
    if (mark === undefined) return [];
    const held = markOf(student, part);
    const isBack = undone?.get(student.id) === mark;
    return [
      { who: nameIn(student, students), mark, held, old: held === mark ? null : held, isBack },
    ];
  });
  const [back, ...backs] = each.filter(({ isBack }) => isBack);
  const [to, ...others] = each.filter(({ isBack }) => !isBack);
  if (back && backs.length + others.length === 0) return movedLine(back, to);
  const [one] = each;
  if (each.length === 1 && one!.mark === null) return `Apagar a nota de ${one!.who}?`;
  if (each.length === 1 && one!.old !== null)
    return `Mudar ${one!.who} de ${written(one!.old)} para ${written(one!.mark)}?`;
  return together.format(
    each.map(({ who, mark, old }) => {
      if (mark === null) return `${who} sem nota`;
      const before = old === null ? '' : `de ${written(old)} para `;
      return `${who} ${before}${written(mark)}`;
    }),
  );
}
const waitingRow = (
  { drop, save, isInSheet, seeIn }: Assistant,
  shown: Shown,
  students: readonly Student[],
): Row => {
  const { group, part, marks, wrong, undone, isFromYear } = shown;
  const { name, term } = partOf(group, part)!;
  let next = `${name}, ${term}º tri${isFromYear ? ' (no Ano não se lança)' : ''}`;
  // Of more of them, the class is told beside how many they are.
  if (marks.size <= TOLD) next += `, ${nameOf(classOf(group))}`;
  if (wrong.size)
    next = marks.size ? `${wrong.size} para corrigir` : 'Toque no aluno ou diga a nota certa';
  return (
    <>
      <p data-moved={undone !== undefined}>
        <strong>
          {marks.size ? goingIn(shown, students) : `${count(wrong.size)} para corrigir`}
        </strong>{' '}
        {next}
      </p>
      {/* What goes from one to the other is told in full, and there is nothing else to see. */}
      {undone ? null : (
        <div className="ta-cards ta-elsewhere">
          <Button onPress={() => seeIn(isInSheet ? 'sala' : 'notas')}>
            {isInSheet ? 'Ver na sala' : 'Ver na tabela'}
          </Button>
        </div>
      )}
      <Button size="sm" variant="ghost" onPress={drop}>
        Descartar
      </Button>
      {marks.size ? (
        <Button size="sm" className="ta-yes" onPress={save}>
          Gravar
        </Button>
      ) : null}
    </>
  );
};
/** What tells that it ends by itself: in the corner all but what asks, for the sheet to be seen again. */
const leaves = (answer: Answer, isInCorner: boolean) => {
  const { kind, line, notice, cards, stays, read, isBrief } = answer;
  if (notice) return false;
  if (isBrief) return true;
  if (isInCorner) return !cards?.length && !line.endsWith('?');
  return kind === 'said' && !stays && !read;
};
const saidRow = ({ answer, close, rest, ask }: Assistant, isInCorner: boolean): Row => {
  const { kind, line, notice, action, cards = [] } = answer;
  return (
    <>
      {kind === 'failed' ? (
        <TriangleAlert size={20} className="ta-wrong" aria-hidden="true" />
      ) : null}
      <p data-alone="true">{line}</p>
      {action ? (
        <Button
          size="sm"
          variant="secondary"
          onPress={() => {
            rest();
            action.act();
          }}
        >
          {action.label}
        </Button>
      ) : null}
      <Button isIconOnly size="sm" variant="ghost" aria-label="Fechar" onPress={close}>
        <X size={16} />
      </Button>
      {notice ? (
        <p className="ta-notice">
          <TriangleAlert size={16} aria-label="Atenção" />
          <span>{notice}</span>
          <Button size="sm" onPress={() => void ask(`Corrige isto: ${notice}`)}>
            Corrigir
          </Button>
        </p>
      ) : null}
      {cards.length ? (
        <div className="ta-cards" data-asks={line.endsWith('?')}>
          {cards.map((card) => (
            <Button key={card.id ?? card.label} onPress={() => void ask(...requestOf(card))}>
              {card.label}
            </Button>
          ))}
        </div>
      ) : null}
      {leaves(answer, isInCorner) ? <TimeLeft key={line} leaves onEnd={rest} /> : null}
    </>
  );
};
/** What stands over the field now: what it understood, asks or did; nothing at rest. */
function rowOf(assistant: Assistant, grades: Grades, isInCorner: boolean): Row {
  const { answer } = assistant;
  if (answer.kind === 'reading') return readingRow(assistant);
  if (answer.kind === 'saved') return savedRow(assistant);
  if (answer.kind !== 'rest') return saidRow(assistant, isInCorner);
  const row = waitsRow(assistant, grades);
  if (!row || !answer.line) return row;
  return (
    <>
      <p data-moved="true">{answer.line}</p>
      {row}
    </>
  );
}
/** What waits for the teacher, with nothing else to say. */
function waitsRow(assistant: Assistant, grades: Grades): Row {
  const { shown } = assistant;
  const { draft, busy } = assistant.work;
  if (draft) return <p data-alone="true">{busy ? 'Gravando…' : lineOf(draft)}</p>;
  const [doubt] = shown?.doubts ?? [];
  if (doubt) return doubtRow(assistant, grades[shown!.group]!, doubt);
  return shown && assistant.isWaiting
    ? waitingRow(assistant, shown, assistant.known.grades[shown.group]!)
    : null;
}

const UNHEARD: Record<Unheard, string> = {
  touch:
    'Segure o microfone enquanto fala. Para falar sem segurar, toque no clipe e em Voz ao vivo.',
  silence: 'Não ouvi nada. Segure o microfone e fale de novo.',
  dropped: 'Áudio cancelado. Nada foi enviado.',
  let: 'Microfone liberado. Segure de novo para falar.',
  refused: 'Sem a permissão não dá para ouvir. Tente de novo e toque em Permitir.',
  blocked:
    'O navegador bloqueou o microfone. Libere no ícone ao lado do endereço do site e tente de novo.',
  unavailable: isApplePhone()
    ? 'Para eu ouvir, ligue o Ditado em Ajustes › Geral › Teclado e abra esta página de novo.'
    : 'Este navegador não consegue ouvir. Escreva o pedido aqui.',
  offline: 'Sem internet não dá para ouvir. Escreva ou tente de novo daqui a pouco.',
  taken: 'Outro aplicativo está usando o microfone. Feche-o e tente de novo.',
  over: 'Acabou o tempo de gravação de hoje. Escreva o pedido aqui.',
  away: 'Não consegui escrever o que você disse. Tente de novo.',
  cut: 'A gravação parou no meio. O que você disse está aqui: confira e envie.',
};
const UNHEARD_MOODS: Record<Unheard, Mood> = {
  touch: 'hear',
  silence: 'sorry',
  dropped: 'back',
  let: 'cheer',
  refused: 'sorry',
  blocked: 'sorry',
  unavailable: 'sorry',
  offline: 'sorry',
  taken: 'sorry',
  over: 'sorry',
  away: 'sorry',
  cut: 'check',
};
/** Why it was not heard, when it is for the teacher to do something: it waits to be read. */
const TO_READ: ReadonlySet<Unheard> = new Set([
  'blocked',
  'offline',
  'taken',
  'over',
  'away',
  'cut',
]);
/** Whoever the school says writes down what is said, and the browser where it does not record. */
const dictationOf = ({ voice, ears }: typeof SCHOOL.assistant) => {
  if (!voice) return null;
  return (ears === 'cloudflare' ? recordedDictation() : null) ?? browserDictation();
};
const DICTATION = dictationOf(SCHOOL.assistant);
const liveEarsOf = ({ voice, ears }: typeof SCHOOL.assistant) => {
  if (!voice) return null;
  return (ears === 'cloudflare' ? recordedEars() : null) ?? browserEars();
};
const OWN_EARS = liveEarsOf(SCHOOL.assistant);
const LIVE_EARS = OWN_EARS && earsBeside(OWN_EARS, MOUTH);
/** Why it listens no more. */
const LIVE_LOST: Record<Lost | 'silence', string> = {
  asking: 'Microfone liberado. Toque no clipe e em Voz ao vivo de novo.',
  silence:
    'Parei de ouvir: foram 2 minutos sem pedido. Para voltar, toque no clipe e em Voz ao vivo.',
  refused: UNHEARD.refused,
  blocked: UNHEARD.blocked,
  unavailable: UNHEARD.unavailable,
  offline: UNHEARD.offline,
  taken: UNHEARD.taken,
  over: UNHEARD.over,
  away: UNHEARD.away,
};

/** What is worth asking, over the field while it is touched, and how much may still be asked. */
function Suggestions({
  examples,
  ending,
  onShow,
}: Readonly<{
  examples: readonly Example[];
  ending: string | null;
  onShow: (example: Example) => void;
}>) {
  if (!examples.length && !ending) return null;
  return (
    // The field keeps the focus, and a phone its keyboard, while one is touched.
    <div className="ta-examples" onPointerDown={(event) => event.preventDefault()}>
      {examples.map((example) => (
        <button key={example.id} type="button" onClick={() => onShow(example)}>
          {example.label}
        </button>
      ))}
      {ending ? <p>{ending}</p> : null}
    </div>
  );
}

/** Who touches the field writes, and is not going to speak. The keyboard of a phone only opens in the touch itself. */
function writeIn(
  field: RefObject<HTMLTextAreaElement | null>,
  live: Live,
  {
    setText,
    setWriting,
  }: { setText: (text: string) => void; setWriting: (isWriting: boolean) => void },
) {
  const isLive = live.step !== 'off';
  // While it listens the field takes no keyboard, which comes only with the focus.
  if (isLive) field.current?.blur();
  flushSync(() => {
    setWriting(true);
    if (!isLive) return;
    // What was heard until now stays, to be put right.
    setText(live.known());
    live.stop();
  });
  field.current?.focus({ preventScroll: true });
}

/** What was heard, and is still there to be checked, is put right by hand. */
function putRight({ look, leave }: Voice, setText: (text: string) => void) {
  if (look.step !== 'answered') return;
  setText(look.text);
  leave();
}
/** What is in the field: what is said and, while nothing is, what is written. */
type Words = {
  text: string;
  /** It does not make the field higher: live, it comes word by word. */
  isFixed: boolean;
};
const wordsOf = (look: SpokenLook, isLive: boolean, written: string): Words => ({
  text: look.text || (isLive ? '' : written),
  isFixed: isLive && !look.isVoice,
});
/** Whether it answers what was said, when something else was answered before. */
const isAnswered = (answer: Answer, before: Answer | null) =>
  answer !== before && answer.kind !== 'rest';

/** How long an answer takes to be read, in the corner. */
const readsFor = (line: string) => Math.max(6000, 2500 + 60 * line.length);
/** What is in the empty field: that it is where to ask, or that it listens. */
function placeholderOf(look: SpokenLook, { step, isEnding }: Live, aloud: Aloud): string {
  const isOpen = step === 'listening' || step === 'hearing';
  if (isOpen && aloud.voice === 'speaking') return 'Falando…';
  if (isEnding && look.step === 'ready') return 'Ainda está aí?';
  return hintOf(look) ?? (isOpen ? 'Pode falar' : 'Peça algo aqui');
}
/** The clip, while nobody speaks, and the microphone or, with something written, the arrow. */
function FieldEnd({
  voice,
  aloud,
  isEmpty,
  isReading,
  isInCorner,
  isHeard,
  onLive,
  onFile,
  onWrite,
  onDeaf,
}: Readonly<{
  voice: Voice;
  aloud: Aloud;
  isEmpty: boolean;
  isReading: boolean;
  /** With no clip. */
  isInCorner: boolean;
  /** Nor while what is said is in the field: the words would change their place with it. */
  isHeard: boolean;
  onLive: (() => void) | null;
  onFile: (file: File) => void;
  onWrite: () => void;
  /** The microphone was touched where nothing can hear. */
  onDeaf: () => void;
}>) {
  /** One of them all the time: none takes the place of another while what was said is written down and read. */
  const isMic = voice.listening || isEmpty;
  return (
    <>
      {isHeard || isInCorner ? null : (
        <Clip
          isDisabled={isReading}
          aloud={aloud}
          onLive={onLive}
          onFile={SCHOOL.assistant.grades ? onFile : null}
          onWrite={onWrite}
        />
      )}
      {isMic && !voice.offered ? (
        <button type="button" className="ta-mic" aria-label="Por que não ouço" onClick={onDeaf}>
          <MicOff size={18} />
        </button>
      ) : null}
      {isMic && voice.offered ? <MicButton voice={voice} isDisabled={isReading} /> : null}
      {isMic ? null : (
        <button
          type="submit"
          className="ta-send"
          aria-label="Enviar"
          disabled={isReading || isEmpty}
          // The field keeps the focus until it goes.
          onMouseDown={(event) => event.preventDefault()}
        >
          <ArrowUp size={18} strokeWidth={2.4} />
        </button>
      )}
    </>
  );
}
/** What is over the field and, for one to go as another comes, which it is. */
function rowSeen(
  assistant: Assistant,
  grades: Grades,
  {
    voice,
    look,
    isHeard,
    isLive,
    isInCorner,
    hasField,
  }: {
    voice: Voice;
    look: SpokenLook;
    /** What is said is what there is to be seen. */
    isHeard: boolean;
    isLive: boolean;
    isInCorner: boolean;
    hasField: boolean;
  },
): readonly [row: Row, step: string] {
  if (voice.asking) return [<AskingRow key="pedindo" />, 'pedindo'];
  if (isHeard && !isLive) return [<ListeningRow key="ouvindo" voice={voice} />, 'ouvindo'];
  // What is heard is seen in the field, when there is one.
  if (isHeard && !hasField && (look.text || look.step === 'writing')) {
    const heard = (
      <p key="ouvido" className="ta-heard" data-alone="true">
        {look.text || hintOf(look)}
      </p>
    );
    return [heard, 'ouvido'];
  }
  const row = rowOf(assistant, grades, isInCorner);
  return [row, row ? assistant.answer.kind : 'nada'];
}
const robotLabel = (isInCorner: boolean) =>
  isInCorner ? 'Robô: toque para escrever o pedido' : 'Robô da turma: toque para ele contar algo';
/** What is on its way to the school may be undone meanwhile; of anything else the answer is waited for. */
const isReading = ({ kind, isSent }: Answer) => kind === 'reading' && !isSent;
/** One field, always in the same place, with the class's robot at its end. What it understood, asks
 * or did comes right over it. */
export function AssistantBar({
  assistant,
  grades,
  examples,
  tips,
  isInCorner,
  isOverCard,
}: Readonly<{
  assistant: Assistant;
  grades: Grades;
  examples: readonly Example[];
  /** What the robot has to tell, only when it is touched. */
  tips: readonly Tip[];
  /** Over a file or a card that is open: only the robot and the microphone, for the sheet to have the page. Who would rather write
   * touches the robot. */
  isInCorner: boolean;
  /** Over a student's card, on a phone. */
  isOverCard: boolean;
}>) {
  const { shown, answer, work } = assistant;
  const [text, setText] = useState('');
  /** The suggestions only come when the field is touched: at rest they would be over the students. */
  const [open, setOpen] = useState(false);
  const typing = useRef(0);
  /** In the corner the field is only there while something is written in it. */
  const [isWriting, setWriting] = useState(false);
  const hasField = !isInCorner || isWriting;
  /** The request that is still in the field after its answer. */
  const unmet = useRef('');
  /** What was answered when something was said: any other answer is of it. */
  const before = useRef<Answer | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const reading = isReading(answer);
  useEffect(() => () => clearInterval(typing.current), []);

  /** Each thing is told once before any comes again. */
  const told = useRef(new Set<string>());
  const tellNext = () => {
    if (tips.every(({ id }) => told.current.has(id))) told.current.clear();
    const tip = tips.find(({ id }) => !told.current.has(id));
    if (!tip) return;
    told.current.add(tip.id);
    assistant.tell(tip);
  };
  /** Whether it was answered, or stays in the field. */
  const send = async (
    request: string,
    made: Pick<Made, 'spoken' | 'action'> = {},
  ): Promise<boolean> => {
    if (!request.trim() || reading) return false;
    // On a computer the cursor stays for the next request. On a phone the keyboard would be over the answer.
    if (made.spoken || FINGER.matches) field.current?.blur();
    else field.current?.focus({ preventScroll: true });
    setOpen(false);
    setWriting(false);
    const left = aloud.left(request, true);
    if (left === null) {
      setText('');
      return true;
    }
    if (live.offered && goesLive(bare(request))) {
      setText('');
      voice.leave();
      live.start();
      return true;
    }
    // What was not understood stays there, to be put right or sent again.
    const isDone = await assistant.ask(left, made);
    unmet.current = isDone ? '' : request;
    setText(unmet.current);
    return isDone;
  };
  /** It goes with its answer, unless it is already another. */
  useEffect(() => {
    if (answer.kind === 'rest') setText((now) => (now === unmet.current ? '' : now));
  }, [answer]);
  const voice = useVoice(DICTATION, {
    write: setText,
    send: (said, { others, ...spoken }) => {
      before.current = answer;
      return send(asAsked(said), {
        spoken: { ...spoken, others: others.map((one) => asAsked(one)) },
      });
    },
    words: () => expectedWords(assistant.known),
    unheard: (why) => {
      // With no clip there, a touch is for the live voice.
      if (why === 'touch' && isInCorner && live.offered) return live.start();
      if (why === 'cut') setWriting(true);
      assistant.note(UNHEARD[why], UNHEARD_MOODS[why], TO_READ.has(why));
    },
  });
  const live = useLive(LIVE_EARS, {
    words: () => expectedWords(assistant.known),
    read: (said, instead) =>
      aloud.isOrder(said) ? ANSWERED : assistant.readLive(asAsked(said), instead),
    take: async (said, { spoken, quiet, ears, cost, others, dropped }, now) => {
      const { readLive, isWaiting, note } = assistant;
      const left = aloud.left(said, true);
      if (left === null) return true;
      // What has cards and asks nothing, as "Ano todo" under an answer, is no question.
      const isAsked =
        work.draft !== null ||
        (shown?.doubts.length ?? 0) > 0 ||
        shown?.undone !== undefined ||
        ((answer.cards?.length ?? 0) > 0 && answer.line.endsWith('?'));
      const taken = takenOf(left, { ...now, read: readLive, isWaiting, isAsked });
      const ask = (request: string, isInstead = false) => {
        const heard = { ears, cost, quiet, dropped, others: others.map((one) => asAsked(one)) };
        before.current = answer;
        return assistant.ask(request, {
          spoken: { ...heard, opened: 0, spoken, written: 0 },
          isInstead,
        });
      };
      switch (taken.do) {
        case 'nothing':
          return false;
        case 'end':
          live.stop();
          note('Parei de ouvir. Até logo!', 'greet');
          return true;
        case 'stop':
          if (aloud.voice !== 'off') {
            aloud.quiet();
            return true;
          }
          note('Continuo ouvindo. Para eu parar, diga “desligar”.', 'hear');
          return false;
        case 'hold':
          note('Sem pressa: continuo aqui.', 'hear');
          return true;
        case 'keep':
          note('As notas continuam aqui. Para descartar, diga “descarta as notas”.', 'ask');
          return false;
        case 'ask':
          await ask(taken.text, taken.isInstead);
          return true;
      }
    },
    lost: (why) => assistant.note(LIVE_LOST[why], why === 'silence' ? 'rest' : 'sorry', true),
  });
  const isLive = live.step !== 'off';
  const look = isLive ? live.look : voice.look;
  const isHeard = isSpoken(look, isAnswered(answer, before.current));
  const words = wordsOf(look, isLive, text);
  const isWaiting = reading || look.step === 'said';
  useLastWords(field, look);
  useHeight(field, words);
  const aloud = useAloud(
    MOUTH,
    {
      answer,
      draft: work.draft,
      found: shown?.found.size ?? 0,
      marks: shown?.marks.size ?? 0,
      mark: shown && onlyMark(shown, assistant.known.grades[shown.group]!),
      doubt: shown?.doubts[0]?.students.flatMap(
        (id) => assistant.known.grades[shown.group]!.find((one) => one.id === id) ?? [],
      ),
      isMoved: shown?.undone !== undefined,
    },
    {
      isLive,
      isHeard: voice.listening || live.step === 'hearing',
      isAnswer: assistant.isAnswer,
      note: assistant.note,
    },
  );
  const submit = () => (voice.listening ? voice.finish('send') : void send(text));
  /** A suggestion is written as the teacher would, and then goes by itself. */
  const show = (example: Example) => {
    clearInterval(typing.current);
    const { action } = example;
    if (!action) {
      setText(example.text);
      field.current?.focus();
      return;
    }
    setOpen(false);
    if (reducedMotion()) {
      setText(example.text);
      void send(example.text, { action });
      return;
    }
    let at = 0;
    typing.current = window.setInterval(() => {
      at += 2;
      setText(example.text.slice(0, at));
      if (at < example.text.length) return;
      clearInterval(typing.current);
      window.setTimeout(() => void send(example.text, { action }), 350);
    }, 34);
  };
  const write = () => writeIn(field, live, { setText, setWriting });
  /** Closed, the answer goes with what was written for it. */
  const close = () => {
    setText('');
    assistant.close();
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      setOpen(false);
      setWriting(false);
      if (voice.listening) return voice.finish('drop');
      if (isLive) return live.stop();
      close();
    }
    if (event.key !== 'Enter' || event.shiftKey) return;
    event.preventDefault();
    submit();
  };

  const busy = shown !== null || work.draft !== null || (answer.kind !== 'rest' && !answer.tip);
  const lit = usePointing(answer.at);
  const [mood, word] = lit.length
    ? (['light'] as const)
    : moodOf(assistant, isListening(live, open), voice.asking || (!isLive && isHeard));

  const [row, step] = rowSeen({ ...assistant, close }, grades, {
    voice,
    look,
    isHeard,
    isLive,
    isInCorner,
    hasField,
  });
  const Ends = isInCorner ? LiveCorner : LiveEnd;
  return (
    <>
      <NewWorkCard work={work} onSave={() => void assistant.saveWork()} />
      <section
        className="ta"
        aria-label="Pedir ao portal"
        data-reading={reading}
        data-row={row !== null}
        data-live={isLive}
        data-corner={isInCorner}
        // By this name the card, which is a window, leaves it to be touched and heard.
        data-react-aria-top-layer={isOverCard || undefined}
        data-writing={isInCorner && isWriting}
        style={{ '--reads': `${readsFor(answer.line)}ms` } as CSSProperties}
        data-front={isInFront(lit[0])}
        onBlur={(event) => {
          if (event.currentTarget.contains(event.relatedTarget)) return;
          setOpen(false);
          setWriting(false);
        }}
      >
        {open && !row && !text && !isLive && !isInCorner ? (
          <Suggestions examples={examples} ending={leftLine(assistant.left)} onShow={show} />
        ) : null}
        <div className="ta-box">
          {reading ? (
            <svg className="ta-running" aria-hidden="true">
              <rect width="100%" height="100%" pathLength="100" />
            </svg>
          ) : null}
          <div className="ta-answer" data-on={row !== null} aria-live="polite" aria-atomic="true">
            <div key={reading ? 'lendo' : step}>{row}</div>
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            {hasField ? (
              <SpokenField look={look}>
                <textarea
                  id="pedido"
                  ref={field}
                  rows={1}
                  maxLength={LONGEST}
                  value={words.text}
                  readOnly={isWaiting || voice.listening || isLive}
                  aria-label="Peça ao portal"
                  placeholder={placeholderOf(look, live, aloud)}
                  onClick={() => isLive && write()}
                  onFocus={() => {
                    setOpen(true);
                    voice.warm();
                    putRight(voice, setText);
                  }}
                  onChange={(event) => {
                    setText(event.target.value);
                    // Who writes is not going to speak.
                    voice.rest();
                    voice.leave();
                  }}
                  onKeyDown={onKey}
                />
              </SpokenField>
            ) : null}
            <AloudButton aloud={aloud} />
            {isLive ? (
              <Ends live={live} />
            ) : (
              <FieldEnd
                voice={voice}
                aloud={aloud}
                isEmpty={!text.trim()}
                isReading={isWaiting}
                isInCorner={isInCorner}
                isHeard={look.step !== 'off'}
                onLive={live.offered ? live.start : null}
                onFile={(file) => void assistant.attach(file)}
                onWrite={assistant.startLesson}
                onDeaf={() => assistant.note(UNHEARD.unavailable, 'sorry', true)}
              />
            )}
          </form>
          <Robot
            mood={mood}
            word={word}
            label={robotLabel(isInCorner)}
            onTouch={() => {
              voice.warm();
              if (isInCorner) return write();
              if (!busy) tellNext();
            }}
          />
        </div>
        <Pointing places={lit} />
      </section>
    </>
  );
}

/** The example of grades to type: there while the class takes one. */
const LAUNCH = 'lancar';
/** Absences in the month from which who has them is worth asking for. */
const ABSENT = 2;
/** What is worth asking now, of the class in sight or of all of them: only what has an answer, the three
 * most useful. */
export function examplesFor(known: Known): readonly Example[] {
  const { group, grades, termOf, isYear } = known;
  const [term, students] = [termOf(group.id), grades[group.id]!];
  const [min, period] = isYear
    ? [SCHOOL.points.minimumApprovalMilli / 1000, 'year' as const]
    : [term.min, String(term.id) as WhenV1];
  const asks = (
    id: string,
    label: string,
    of: ActionV1<'students'>['of'],
    where: ActionV1<'students'>['where'],
    first: 'most' | 'least' = 'most',
  ): Example[] => {
    // The absences are only of the month.
    const when = of === 'absences' ? '' : period;
    const what = { classes: [], when, of, part: '', first, top: 0, where, open: false };
    const action: AssistantActionV1 = { do: 'students', ...what };
    const read = readAction(action, known);
    const isAnswered = typeof read !== 'string' && read.found.length > 0;
    return isAnswered ? [{ id, label, text: label, action }] : [];
  };
  const next = SCHOOL.assistant.grades ? partToType(students, term) : undefined;
  const isWaiting = next && withoutMark(students, next) > 0 && takesGrades(term, group);
  const more = { part: '', is: '>' as const };
  return [
    ...(isWaiting
      ? [{ id: LAUNCH, label: `Lançar ${next.name}`, text: `${next.name} do ${group.label}: ` }]
      : []),
    ...asks(
      'quase',
      `Quem está quase nos ${pointsText(min)}?`,
      'missing',
      [
        { ...more, of: 'missing', value: 0 },
        { of: 'missing', part: '', is: '<=', value: NEAR },
      ],
      'least',
    ),
    ...asks('faltas', 'Quem mais faltou?', 'absences', [
      { ...more, of: 'absences', value: ABSENT },
    ]),
    ...asks('nao-fez', 'Quem deixou de fazer?', 'undone', [{ ...more, of: 'undone', value: 0 }]),
  ].slice(0, 3);
}
