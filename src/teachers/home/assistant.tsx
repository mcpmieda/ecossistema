import { Button } from '@heroui/react';
import { ArrowUp, ClipboardCheck, PencilLine, TriangleAlert, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import type { AsksLeftV1, AssistantRequestV1 } from '../../../shared/teachers/assistant-v1';
import { plainV1 as plain } from '../../../shared/teachers/names-v1';
import {
  DeskGroupV1,
  DeskPanelV1,
  DeskPersonV1,
  DeskStatsV1,
  DeskStatV1,
} from '../../shared/ui/desk-v1';
import { MarkField } from '../grades';
import {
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
import { askClaude } from '../server';
import { Face } from '../ui';
import { askedOf, citedIn, LONGEST, readingOf, withNames, type Known } from './asked';
import { browserDictation } from './dictation';
import type { SetMark } from './panels';
import type { Mood } from './robot/moods';
import { Robot } from './robot/robot';
import { deviceStore, reducedMotion } from './device';
import { firstName, partToType, standingOf, withoutMark, type Lens } from './standing';
import { TimeLeft } from './time-left';
import { almostThere, NEAR, type Tip } from './tips';
import { classIn, isOnTheWay, NOTHING, understand, type Page, type Reading } from './understand';
import { AskingRow, ListeningRow, MicButton, useVoice, type Unheard } from './voice';
import './assistant.css';

/** What a request puts on the page itself. The grades are seen where they will be, and are only the
 * class's when the teacher says so: until then they wait, whatever else happens. */
export type Shown = {
  group: string;
  part: string;
  marks: ReadonlyMap<string, Mark>;
  /** Grades that cannot go in as they were said. */
  wrong: ReadonlyMap<string, number>;
  /** Who each name may be of, one name after the other until the teacher touches one, and the grade
   * waiting for them. */
  doubts: readonly Readonly<{ students: readonly string[]; value: Mark }>[];
  /** Who answers a question, and with what. */
  found: ReadonlyMap<string, string>;
  /** How many were already in sight before the last ones came. */
  from: number;
};
const EMPTY = {
  marks: new Map(),
  wrong: new Map(),
  doubts: [],
  found: new Map(),
  from: 0,
} as const;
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
const maxOf = ({ group, part }: Pick<Shown, 'group' | 'part'>) => partOf(group, part)?.max ?? 0;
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

/** The grades that wait stay on this device through a page that closes. */
type Kept = { group: string; part: string; grades: [student: string, value: Mark][] };
const keptName = () => `portal-do-professor-robo ${SCHOOL.teacher.oid}`;
function keepShown(shown: Shown | null): void {
  try {
    if (!waits(shown)) return deviceStore()?.removeItem(keptName());
    const { group, part, marks, wrong } = shown;
    const kept: Kept = { group, part, grades: [...marks, ...wrong] };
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

type Answer = {
  kind: 'rest' | 'reading' | 'saved' | 'said' | 'failed';
  line: string;
  /** How the robot tells it, when it is not in the usual way. */
  mood?: Mood;
  /** Something the robot told by itself: it goes with the page it was told on. */
  tip?: boolean;
  /** What can be done about it. */
  action?: { label: string; act: () => void };
  /** The page it opens: getting there does not end it. */
  goes?: Page;
  /** The answer is in the room itself, and stays while the teacher looks at it. */
  stays?: boolean;
  /** All of the answer is the line: it waits for whoever asked to read it and close it. */
  read?: boolean;
};
const REST: Answer = { kind: 'rest', line: '' };
const soon = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

type Example = {
  id: string;
  label: string;
  text: string;
  /** What it is answered with. Without one it only starts the request, for the teacher to finish. */
  answer?: () => Reading;
};
const count = (many: number, one = 'nota') => `${many} ${one}${many === 1 ? '' : 's'}`;

/** Whole answers, and nothing else: "não, o 27 tirou 5" is one more grade, and "volta para a sala" a
 * page. */
const YES = [
  /^(sim|ok|certo|isso( mesmo)?|confirm\w*)$/u,
  /^(sim |ok |pode )?(grav|salv)(a|ar|e|ei|ou)( tudo)?$/u,
];
const NO = [
  /^(nao( grav\w*| salv\w*)?|esquec\w*|deixa( pra la)?)$/u,
  /^(nao |pode )?(descart|cancel|apag)\w*( tudo)?$/u,
];
const BACK = [/^(desfa\w*|volta atras)( tudo)?$/u];
/** Good manners, answered at once: they ask for nothing. */
const GREETINGS = 'oi+|ola|opa|e ai|alo|bom dia|boa tarde|boa noite|tudo bem|tudo bom|robo';
const HELLO = [new RegExp(`^(?:(?:${GREETINGS})(?: |$))+$`, 'u')];
const THANKS = [
  /^(muito )?(obrigad[oa]|valeu|brigad[oa]|show|otimo|perfeito|legal|beleza)( robo)?$/u,
];
const says = (answers: readonly RegExp[], text: string) => answers.some((one) => one.test(text));
/** Only the words, as `says` compares them. */
const bare = (text: string) =>
  plain(text)
    .replace(/[^a-z\d]+/gu, ' ')
    .trim();

/** The most of a request that is said back whole. */
const SHORT = 60;
const HOW = 'Diga o nome ou o número e a nota: “Davi tirou 7,5, o 4 tirou 8”.';
const together = new Intl.ListFormat('pt-BR');
function helpLine({ label }: SchoolClass, students: readonly Student[], term: ClassTerm): string {
  const many = students.filter((one) => standingOf(one, term).needsHelp).length;
  if (!many) return `Ninguém do ${label} precisa de ajuda agora.`;
  return `${count(many, 'aluno')} do ${label} ${many === 1 ? 'precisa' : 'precisam'} de ajuda.`;
}

/** What a request is about: the class and the assessment, with whoever is in it. */
type Aim = {
  target: SchoolClass;
  term: ClassTerm;
  part: Part | undefined;
  students: readonly Student[];
};
const idsOf = (students: readonly Student[], number: number) =>
  students.filter((one) => one.number === number).map(({ id }) => id);
/** The grades of a request, each with everybody it may be of. */
const givenIn = ({ marks, doubts }: Reading, students: readonly Student[]) => [
  ...marks.map(({ number, value }) => ({ number, value, students: idsOf(students, number) })),
  ...doubts.map(({ numbers, value }) => ({
    number: numbers[0]!,
    value,
    students: numbers.flatMap((number) => idsOf(students, number)),
  })),
];
type Given = ReturnType<typeof givenIn>;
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
/** A longer one is seldom only "abre as notas": it may ask something else. */
const PLAIN_WORDS = 6;
/** What a request says: what the robot understands alone or, when it does not, what Claude reads in it,
 * which may first ask to see the students of other classes. */
async function readIn(
  /** What was said, and the same without the class. */
  { text, request, isSpoken }: { text: string; request: string; isSpoken: boolean },
  aim: Aim,
  { known, before }: { known: Known; before: AssistantRequestV1['before'] },
  signal: AbortSignal,
) {
  const own = understand(request, aim.students, aim.term, aim.part, isSpoken);
  const { reading } = own;
  const isGrades = reading && reading.marks.length + reading.doubts.length > 0;
  const isShort = (request.match(/\p{L}+/gu) ?? []).length <= PLAIN_WORDS;
  // Only the class to open was said, or all of it was understood: nobody else has to read it.
  const isRead = reading
    ? reading.unread === null && (isGrades || (reading.booking ?? reading.open) !== null || isShort)
    : isOnTheWay(request);
  if (isRead) return { ...own, asked: null };
  const ask = (look?: readonly string[]) =>
    askClaude(askedOf({ text, isSpoken }, { ...aim, part: own.part }, known, before, look), signal);
  let asked = await ask();
  if (asked.state === 'read' && asked.reading.look.length) asked = await ask(asked.reading.look);
  if (asked.state !== 'read') return { ...own, asked };
  return {
    reading: readingOf(asked.reading),
    part: partOf(aim.target.id, asked.reading.part ?? '') ?? own.part,
    asked,
  };
}
/** An answer that comes at once is not seen to be one. */
const unhurried = () => soon(reducedMotion() ? 0 : 900);
/** What to say when nothing can be done with a request, for now or as it was said. */
function lostLine(
  reading: Reading | null,
  asked: Awaited<ReturnType<typeof askClaude>> | null,
  text: string,
): string | null {
  // What the robot understands alone goes on, whatever happens to the rest.
  if (reading?.unread === null) return null;
  if (asked?.state === 'over')
    return `${leftLine(asked.left)} As notas eu continuo entendendo: “Davi tirou 8”.`;
  if (asked?.state === 'offline')
    return 'Sem internet: não consegui ler o pedido. Tente de novo daqui a pouco.';
  if (asked?.state === 'away') return 'Não consegui ler o pedido agora. Tente de novo.';
  if (!reading) return `Não entendi. ${HOW}`;
  const said = text.length > SHORT ? reading.unread : text;
  const what = said ? `“${said}”` : 'o pedido';
  return `Não entendi ${what}, então não lancei nada. ${HOW}`;
}
/** The class and the trimester a reading is for; none when it says neither. */
const classFor = ({ booking, open }: Reading): SchoolClass | undefined => {
  const chosen = booking?.class ?? open?.class;
  return SCHOOL.classes.find(({ id }) => id === chosen);
};
/** Why what was asked for cannot open, or not with these grades. */
function shutLine({ open }: Reading, given: Given, shown: ClassTerm): string | null {
  const term = open?.term ?? null;
  if (given.length && term !== null && term !== shown.id)
    return `Abra antes o ${term}º trimestre: as notas vão no que está na tela.`;
  return term === 4 && SCHOOL.recovery.state === 'ahead'
    ? 'A recuperação final ainda não abriu.'
    : null;
}
/** Why the grades of a request cannot go in: with one that cannot, none does. */
function refusalOf(given: Given, { target, term, part }: Aim): string | null {
  if (!given.length) return null;
  if (!SCHOOL.assistant.grades) return 'A escola desligou o lançamento de notas por aqui.';
  if (!takesGrades(term, target))
    return `O ${term.name} do ${target.label} não recebe notas agora.`;
  const nobody = given.filter((one) => !one.students.length).map(({ number }) => `${number}`);
  if (nobody.length)
    return `O ${target.label} não tem o número ${together.format(nobody)}, então não lancei nada.`;
  if (!part) return `O ${term.name} do ${target.label} ainda não tem avaliação.`;
  return part.max === null ? `Diga antes, na tabela, quanto vale ${part.name}.` : null;
}
/** The grades that wait in another class or assessment come first. */
function firstLine(before: Shown | null, given: Given, { found }: Reading, aim: Aim) {
  if (!before || !(given.length + found.length)) return null;
  const isHere = before.group === aim.target.id && (!given.length || before.part === aim.part!.id);
  if (isHere) return null;
  const name = partOf(before.group, before.part)?.name;
  return `Antes, grave ou descarte as notas de ${name} do ${classOf(before.group).label} que esperam.`;
}

export function useAssistant({
  grades,
  group,
  termOf,
  part,
  page,
  now,
  booked,
  onOpen,
  onSave,
  onUndo,
  onBook,
}: {
  grades: Grades;
  group: SchoolClass;
  /** The trimester in sight, as each class has it. */
  termOf: (group: string) => ClassTerm;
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
  }) => void;
  /** Whether any of them was another before. */
  onSave: (group: string, part: string, marks: ReadonlyMap<string, Mark>) => boolean;
  onUndo?: () => void;
  /** Books what was asked for the class's lesson, or gives it back, and says so with how to go back on
   * it; without that, it could not. Without a class, what is given back is of any. */
  onBook: (
    booking: Omit<NonNullable<Reading['booking']>, 'class'>,
    group: SchoolClass | null,
  ) => { line: string; undo?: NonNullable<Answer['action']> };
}) {
  const [shown, setShown] = useState(shownBefore);
  const [answer, setAnswer] = useState<Answer>(REST);
  /** What is on the page now, for a request that was asked a moment before. */
  const latest = useRef(shown);
  const show = (next: Shown | null) => {
    latest.current = next;
    keepShown(next);
    setShown(next);
  };
  const call = useRef<AbortController | null>(null);
  /** What was just talked about: the next question may be of it. */
  const talk = useRef<AssistantRequestV1['before']>([]);
  const [left, setLeft] = useState(SCHOOL.asks);
  useEffect(() => () => call.current?.abort(), []);
  /** Another class or trimester was chosen while a request was read: its answer is not of this one. */
  useEffect(() => {
    if (answer.kind === 'reading') close();
  }, [group.id, termOf(group.id).id]);

  const rest = () => setAnswer(REST);
  /** Closes the answer in sight. The grades that wait go on waiting. */
  const close = () => {
    call.current?.abort();
    const { current } = latest;
    show(waits(current) ? { ...current, found: EMPTY.found } : null);
    rest();
  };
  /** The teacher does not want the grades that wait. */
  const drop = () => {
    call.current?.abort();
    show(null);
    rest();
  };
  const save = () => {
    const { current } = latest;
    if (!current?.marks.size) return;
    const isNew = onSave(current.group, current.part, current.marks);
    const left = { ...current, marks: EMPTY.marks, found: EMPTY.found, from: 0 };
    show(waits(left) ? left : null);
    const { size } = current.marks;
    const part = partOf(current.group, current.part)!;
    const whole = grades[current.group]!.every(({ id, marks: held }) => {
      const mark = current.marks.has(id) ? current.marks.get(id) : held[part.id];
      return (mark ?? null) !== null;
    });
    if (!isNew) return setAnswer({ kind: 'said', line: 'Essas notas já estavam lançadas.' });
    const done = [...current.marks.values()].every((mark) => mark === null) ? 'apagada' : 'lançada';
    setAnswer({
      kind: 'saved',
      line: `${count(size)} ${done}${size === 1 ? '' : 's'}`,
      mood: whole ? 'award' : 'cheer',
    });
  };
  const undo = () => {
    if (!onUndo) return setAnswer({ kind: 'said', line: 'Não há nada para desfazer.' });
    onUndo();
    setAnswer({
      kind: 'said',
      line: 'Desfeito: as notas voltaram a ser como eram.',
      mood: 'back',
    });
  };
  /** The last grade of an assessment was typed by hand: that is worth a star too. */
  const finished = ({ id, label }: SchoolClass, at: string) =>
    setAnswer({
      kind: 'said',
      line: `${partOf(id, at)?.name ?? 'Avaliação'} do ${label}: todas as notas lançadas.`,
      mood: 'award',
    });
  const tell = ({ line, label, act }: Tip, mood: Mood = 'show') =>
    setAnswer({ kind: 'said', line, mood, tip: true, action: { label, act } });
  /** Something the robot has to say of itself. */
  const note = (line: string, mood: Mood, read = false) =>
    setAnswer({ kind: 'said', line, mood, tip: true, read });

  /** Whether it was one of the short answers, already obeyed. */
  const answers = (wanted: string): boolean => {
    const { current } = latest;
    if (current?.marks.size && says(YES, wanted)) save();
    else if (waits(current) && says(NO, wanted)) drop();
    else if (says(BACK, wanted)) undo();
    else if (says(THANKS, wanted)) setAnswer({ kind: 'said', line: 'De nada!', mood: 'cheer' });
    else return false;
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
  const aimAt = (target: SchoolClass): Aim => {
    const students = grades[target.id]!;
    const term = termOf(target.id);
    return { target, term, part: usualPart(target, students, term), students };
  };
  const remember = (asked: string, said: string) => {
    if (said) talk.current = [...talk.current.slice(-2), { asked, said }];
  };
  /** Whether it was understood: the grades of a request, or the page or the booking it asks for. */
  const ask = async (
    text: string,
    {
      answer: rehearsed,
      isSpoken = false,
    }: { answer?: NonNullable<Example['answer']>; isSpoken?: boolean } = {},
  ): Promise<boolean> => {
    call.current?.abort();
    const wanted = bare(text);
    if (!wanted) return false;
    if (answers(wanted)) return true;
    const fail = (line: string) => {
      setAnswer({ kind: 'failed', line });
      return false;
    };
    const { group: target, label, rest: request } = classIn(text, group);
    if (!target) return fail(`${label} não é uma turma sua.`);
    const aim = aimAt(target);
    setAnswer({ kind: 'reading', line: 'Entendendo' });
    const control = new AbortController();
    call.current = control;
    const known = { grades, termOf, now, booked };
    const [{ reading: read, part: at, asked }] = await Promise.all([
      rehearsed
        ? { ...aim, reading: rehearsed(), asked: null }
        : readIn({ text, request, isSpoken }, aim, { known, before: talk.current }, control.signal),
      unhurried(),
    ]);
    if (control.signal.aborted) return false;
    // Only the class to open was said.
    if (!read && !asked && request !== text) {
      const open = { class: target.id, student: null, term: null };
      onOpen({ group: target.id, page: pageFor({ ...NOTHING, open }, false) });
      close();
      return true;
    }
    const lost = lostLine(read, asked, text.trim());
    if (asked && 'left' in asked) setLeft(asked.left);
    if (lost !== null) return fail(lost);
    const line = citedIn(read!.line, target);
    if (asked) remember(text.trim(), line);
    const reading = { ...read!, line: withNames(line, grades) };
    const why = put(reading, { ...aim, part: at }, request !== text);
    return why === null || fail(why);
  };
  /** Does what was understood; why not, when it cannot. */
  const put = (reading: Reading, aim: Aim, isClassSaid: boolean): string | null => {
    const { booking, marks, doubts } = reading;
    const other = classFor(reading);
    if (booking) {
      const isAny = booking.gives && !other && !isClassSaid;
      return book(booking, isAny ? null : (other ?? aim.target));
    }
    // Grades are of the class they were said of, whatever else is to be opened.
    const isElsewhere = other && other !== aim.target && !marks.length && !doubts.length;
    return land(reading, isElsewhere ? aimAt(other) : aim);
  };
  /** Books what was asked for a lesson of the class, or gives it back; why not, when it could not. */
  const book = (
    booking: NonNullable<Reading['booking']>,
    target: SchoolClass | null,
  ): string | null => {
    if (!SCHOOL.assistant.bookings) return 'A escola desligou as reservas por aqui.';
    const { line, undo: action } = onBook(booking, target);
    if (!action) return line;
    setAnswer({ kind: 'said', line, mood: booking.gives ? 'back' : 'project', action });
    return null;
  };
  /** Puts what was understood on the page: grades and students in their places, and where to look. When
   * a grade cannot go in none does, and why is what comes back. */
  const land = (reading: Reading, aim: Aim): string | null => {
    const { target, part: at, students } = aim;
    const given = givenIn(reading, students);
    const before = waits(latest.current) ? latest.current : null;
    const why =
      shutLine(reading, given, aim.term) ??
      refusalOf(given, aim) ??
      firstLine(before, given, reading, aim);
    if (why !== null) return why;

    const list = given.flatMap(({ students: who, value }) =>
      who.length === 1 ? [[who[0]!, value] as const] : [],
    );
    const doubts = given.filter(({ students: who }) => who.length > 1);
    const found = new Map(
      reading.found.flatMap(({ number, text: detail }) =>
        idsOf(students, number).map((id) => [id, detail] as const),
      ),
    );
    const inPlace = given.length + found.size > 0;
    const start: Shown = before ?? { ...EMPTY, group: target.id, part: at?.id ?? '' };
    if (inPlace)
      show({
        ...withGrades(start, list),
        doubts: [...start.doubts, ...doubts],
        found,
        from: list.length ? start.marks.size : 0,
      });
    else if (!before) show(null);
    const goes = pageFor(reading, inPlace);
    onOpen({
      group: target.id,
      page: goes,
      lens: reading.lens ?? undefined,
      part: list.length ? at?.id : undefined,
      student: idsOf(students, reading.open?.student ?? 0)[0],
      term: reading.open?.term ?? undefined,
    });
    if (given.length) rest();
    else tellFound(reading, aim, { isFound: found.size > 0, goes });
    return null;
  };
  /** The page asked for or, without one, where it is seen: grades in the room or in the sheet, and a
   * class, or a student beside it, in the room when no page of a class is open. */
  const pageFor = ({ page: asked, lens, open }: Reading, inPlace: boolean): Page | undefined => {
    const isAway = !['sala', 'mapa', 'notas'].includes(page);
    const opens = (open?.class ?? open?.student ?? null) !== null;
    const isInRoom = lens !== null || (opens && isAway) || (inPlace && page !== 'notas');
    return asked ?? (isInRoom ? 'sala' : undefined);
  };
  /** Says what was found, or that the page or the lens asked for is there. */
  const tellFound = (
    reading: Reading,
    { target, term, students }: Aim,
    { isFound, goes }: { isFound: boolean; goes: Page | undefined },
  ) => {
    const line = reading.lens === 'ajuda' ? helpLine(target, students, term) : reading.line;
    const stays = reading.lens !== null || isFound;
    const opened = SCHOOL.terms.find(({ id }) => id === reading.open?.term);
    setAnswer({
      kind: 'said',
      line: line || (opened ? `${target.label}, ${opened.name}.` : 'Pronto.'),
      mood: gestureOf(reading),
      stays,
      goes,
      // A page that opens is its own answer.
      read: !stays && reading.page === null && line !== '',
    });
  };

  /** The teacher touched the student a name is of or, without one, gave up on that grade. */
  const choose = (student: string | null) => {
    const { current } = latest;
    const [doubt, ...doubts] = current?.doubts ?? [];
    if (!current || !doubt) return;
    const next = withGrades({ ...current, doubts }, student ? [[student, doubt.value]] : []);
    show(waits(next) ? next : null);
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
    shown,
    /** Grades wait: the class may not change under them. */
    isWaiting: waits(shown),
    answer,
    ask,
    save,
    drop,
    close,
    undo,
    rest,
    choose,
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
 * sheet the grade that cannot go in. What it told of a page goes with it. */
export function useInSight({ shown, answer, close }: Assistant, page: string, phone: boolean) {
  /** While the request is read or its answer is on the page. */
  const held = shown !== null || (answer.kind !== 'rest' && !answer.tip);
  useEffect(() => {
    if (phone && page === 'sala' && held)
      document.querySelector('.tr-room')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [phone, page, held]);
  useEffect(() => {
    if (page === answer.goes) return;
    if (answer.tip || answer.read || (page !== 'sala' && answer.stays)) close();
  }, [page]);
  const wrong = shown?.wrong.size ?? 0;
  useEffect(() => {
    if (page === 'notas' && wrong && !answer.line)
      document
        .querySelector('[data-waiting="wrong"]')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [page, wrong, answer.line]);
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
      <DeskGroupV1 label="Uma por uma">
        <ul className="tr-list ta-list">
          {listed.map((student) => {
            const over = shown.wrong.get(student.id);
            const before = saved.find(({ id }) => id === student.id);
            const old = before ? markOf(before, shown.part) : null;
            const note = old === null ? `nº ${student.number}` : `era ${written(old)}`;
            return (
              <li key={student.id} data-mark-column="conferir" data-wrong={over !== undefined}>
                <DeskPersonV1
                  photo={<Face student={student} size="sm" />}
                  name={student.name}
                  note={
                    over === undefined ? note : `${pointsText(over)} passa de ${pointsText(max)}`
                  }
                />
                <MarkField
                  student={student}
                  mark={over ?? shown.marks.get(student.id)!}
                  max={max}
                  onMark={(who, value) => onSetMark(who, shown.part, value)}
                />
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
export function gestureOf({ lens, found, page, open }: Reading): Mood | undefined {
  if (lens && LENS_GESTURES[lens]) return LENS_GESTURES[lens];
  if (found.length) {
    // Who is almost there is a look into what is to come.
    if (found.every(({ text }) => /^[−-]/u.test(text))) return 'foresee';
    return found.every(({ text }) => text.includes('falta')) ? 'call' : 'seek';
  }
  return page || open ? 'lead' : undefined;
}

/** How the robot takes what is going on, and the word on its chest. */
function moodOf({ shown, answer }: Assistant, open: boolean, listening: boolean): [Mood, string?] {
  if (listening) return ['hear'];
  const waiting = shown?.marks.size ?? 0;
  const wrong = shown?.wrong.size ?? 0;
  if (answer.kind === 'reading') return ['think'];
  if (answer.kind === 'failed') return ['sorry', '?'];
  if (answer.kind === 'said') {
    const found = shown?.found.size ?? 0;
    return [answer.mood ?? 'show', found ? String(found) : undefined];
  }
  if (answer.kind === 'saved') return [answer.mood ?? 'cheer', 'OK'];
  if (shown?.doubts.length) return ['ask', '?'];
  if (waiting + wrong) return ['check', String(waiting || wrong)];
  return [open ? 'listen' : 'rest'];
}

type Row = ReactNode;
const readingRow = ({ answer, close }: Assistant): Row => (
  <>
    <p>
      <strong>{answer.line}</strong> o seu pedido
    </p>
    <Button size="sm" variant="ghost" onPress={close}>
      Parar
    </Button>
  </>
);
const doubtRow = (
  { choose }: Assistant,
  students: readonly Student[],
  { value }: Shown['doubts'][number],
): Row => {
  const names = new Set(students.map(firstName));
  const who = names.size === 1 ? `qual ${[...names][0]}` : 'quem';
  return (
    <>
      <p>
        <strong>
          {value === null
            ? `De ${who} é a nota para apagar?`
            : `${who.charAt(0).toUpperCase()}${who.slice(1)} tirou ${written(value)}?`}
        </strong>{' '}
        Toque no aluno certo
      </p>
      <Button size="sm" variant="ghost" onPress={() => choose(null)}>
        Nenhum
      </Button>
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
const waitingRow = ({ drop, save }: Assistant, { group, part, marks, wrong }: Shown): Row => {
  const { name, term } = partOf(group, part)!;
  let next = `${name}, ${term}º tri`;
  if (wrong.size)
    next = marks.size ? `${wrong.size} para corrigir` : 'Toque no aluno ou diga a nota certa';
  return (
    <>
      <p>
        <strong>
          {marks.size
            ? `${count(marks.size)} do ${classOf(group).label}`
            : `${count(wrong.size)} para corrigir`}
        </strong>{' '}
        {next}
      </p>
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
const saidRow = ({ answer, close, rest }: Assistant): Row => {
  const { kind, line, action, stays, read } = answer;
  return (
    <>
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
      {kind === 'said' && !stays && !read ? <TimeLeft key={line} leaves onEnd={rest} /> : null}
    </>
  );
};
/** What stands over the field now: what it understood, asks or did; nothing at rest. */
function rowOf(assistant: Assistant, grades: Grades): Row {
  const { shown, answer } = assistant;
  if (answer.kind === 'reading') return readingRow(assistant);
  if (answer.kind === 'saved') return savedRow(assistant);
  if (answer.kind !== 'rest') return saidRow(assistant);
  const [doubt] = shown?.doubts ?? [];
  if (doubt)
    return doubtRow(
      assistant,
      grades[shown!.group]!.filter(({ id }) => doubt.students.includes(id)),
      doubt,
    );
  return shown && assistant.isWaiting ? waitingRow(assistant, shown) : null;
}

const UNHEARD: Record<Unheard, string> = {
  touch: 'Segure o microfone enquanto fala e solte para enviar.',
  silence: 'Não ouvi nada. Segure o microfone e fale de novo.',
  dropped: 'Áudio cancelado. Nada foi enviado.',
  let: 'Microfone liberado. Segure de novo para falar.',
  refused: 'Sem a permissão não dá para ouvir. Segure o microfone para pedir de novo.',
  blocked:
    'O navegador bloqueou o microfone. Libere no ícone ao lado do endereço do site e segure de novo.',
  unavailable: 'Este navegador não consegue ouvir. Escreva o pedido aqui.',
  offline: 'Sem internet não dá para ouvir. Escreva ou tente de novo daqui a pouco.',
  taken: 'Outro aplicativo está usando o microfone. Feche-o e segure de novo.',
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
  cut: 'check',
};
/** Why it was not heard, when it is for the teacher to do something: it waits to be read. */
const TO_READ: ReadonlySet<Unheard> = new Set(['blocked', 'offline', 'taken', 'cut']);
/** The browser's listening is not the school's: only when the school says yes. */
const DICTATION = SCHOOL.assistant.voice ? browserDictation() : null;
/** How long after the page opens the robot says hello. */
const GREETS_AFTER = 1600;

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

/** One field, always in the same place, with the class's robot at its end. What it understood, asks
 * or did comes right over it. */
export function AssistantBar({
  assistant,
  grades,
  examples,
  tips,
  greets,
}: Readonly<{
  assistant: Assistant;
  grades: Grades;
  examples: readonly Example[];
  /** What the robot has to tell when it is touched, and once by itself. */
  tips: readonly Tip[];
  greets: boolean;
}>) {
  const { shown, answer } = assistant;
  const [text, setText] = useState('');
  /** The suggestions only come when the field is touched: at rest they would be over the students. */
  const [open, setOpen] = useState(false);
  const typing = useRef(0);
  const field = useRef<HTMLTextAreaElement>(null);
  const reading = answer.kind === 'reading';
  useEffect(() => () => clearInterval(typing.current), []);

  /** Each thing is told once before any comes again. */
  const told = useRef(new Set<string>());
  const tellNext = (mood?: Mood, hello = '') => {
    if (tips.every(({ id }) => told.current.has(id))) told.current.clear();
    const tip = tips.find(({ id }) => !told.current.has(id));
    if (!tip) return false;
    told.current.add(tip.id);
    assistant.tell({ ...tip, line: hello + tip.line }, mood);
    return true;
  };
  /** A greeting comes back with what is most pressing now. */
  const greet = () => {
    const hello = `Oi, ${SCHOOL.teacher.first}! `;
    if (!tellNext('greet', hello))
      assistant.note(`${hello}Pergunte das suas turmas ou diga as notas.`, 'greet');
  };
  const send = async (request: string, isSpoken = false) => {
    if (!request.trim() || reading) return;
    setOpen(false);
    field.current?.blur();
    if (says(HELLO, bare(request))) {
      setText('');
      return greet();
    }
    const example = examples.find((one) => plain(one.text) === plain(request.trim()));
    // What was not understood stays there, to be put right or sent again.
    if (await assistant.ask(request, { answer: example?.answer, isSpoken })) setText('');
    else setText(request);
  };
  const voice = useVoice(DICTATION, {
    write: setText,
    send: (said) => void send(said, true),
    unheard: (why) => assistant.note(UNHEARD[why], UNHEARD_MOODS[why], TO_READ.has(why)),
  });
  const submit = () => (voice.listening ? voice.finish(false) : void send(text));
  /** A suggestion is written as the teacher would, and then goes by itself. */
  const show = (example: Example) => {
    clearInterval(typing.current);
    if (!example.answer) {
      setText(example.text);
      field.current?.focus();
      return;
    }
    setOpen(false);
    if (reducedMotion()) {
      setText(example.text);
      void send(example.text);
      return;
    }
    let at = 0;
    typing.current = window.setInterval(() => {
      at += 2;
      setText(example.text.slice(0, at));
      if (at < example.text.length) return;
      clearInterval(typing.current);
      window.setTimeout(() => void send(example.text), 350);
    }, 34);
  };
  /** Closed, the answer goes with what was written for it. */
  const close = () => {
    setText('');
    assistant.close();
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      setOpen(false);
      if (voice.listening) return voice.finish(true);
      close();
    }
    if (event.key !== 'Enter' || event.shiftKey) return;
    event.preventDefault();
    submit();
  };

  const busy = shown !== null || (answer.kind !== 'rest' && !answer.tip);
  const hello = useRef(tellNext);
  hello.current = tellNext;
  const quiet = useRef(true);
  quiet.current = answer.kind === 'rest' && shown === null && !text && !open;
  const greeted = useRef(false);
  useEffect(() => {
    if (!greets || greeted.current) return;
    const timer = setTimeout(() => {
      greeted.current = true;
      if (quiet.current) hello.current('greet');
    }, GREETS_AFTER);
    return () => clearTimeout(timer);
  }, [greets]);
  const [mood, word] = moodOf(assistant, open, voice.listening || voice.asking);

  const types = examples.some(({ id }) => id === LAUNCH);
  const hint =
    examples.find(({ answer: ready }) => ready)?.label.toLowerCase() ??
    (types ? 'Davi tirou 8, o 4 tirou 7…' : 'quem precisa de ajuda?');
  let placeholder = shown?.marks.size
    ? 'Corrigir: “Davi tirou 5” ou “o 4 tirou 5”'
    : `Peça: “${hint}”`;
  if (voice.listening) placeholder = 'Ouvindo…';
  let row = rowOf({ ...assistant, close }, grades);
  let step: string = row ? answer.kind : 'nada';
  if (voice.asking) [row, step] = [<AskingRow key="pedindo" />, 'pedindo'];
  if (voice.listening) [row, step] = [<ListeningRow key="ouvindo" voice={voice} />, 'ouvindo'];
  if (reading) step = 'lendo';

  return (
    <section
      className="ta"
      aria-label="Pedir ao portal"
      data-reading={reading}
      data-row={row !== null}
      onBlur={(event) => event.currentTarget.contains(event.relatedTarget) || setOpen(false)}
    >
      {open && !row && !text ? (
        <Suggestions examples={examples} ending={leftLine(assistant.left)} onShow={show} />
      ) : null}
      <div className="ta-box">
        {reading ? (
          <svg className="ta-running" aria-hidden="true">
            <rect width="100%" height="100%" pathLength="100" />
          </svg>
        ) : null}
        <div className="ta-answer" data-on={row !== null} aria-live="polite" aria-atomic="true">
          <div key={step}>{row}</div>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <textarea
            id="pedido"
            ref={field}
            rows={1}
            maxLength={LONGEST}
            value={text}
            readOnly={reading || voice.listening}
            aria-label="Peça ao portal"
            placeholder={placeholder}
            onFocus={() => setOpen(true)}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={onKey}
          />
          {voice.listening || (voice.offered && !text.trim() && !reading) ? (
            <MicButton voice={voice} />
          ) : (
            <button
              type="submit"
              className="ta-send"
              aria-label="Enviar"
              disabled={reading || !text.trim()}
            >
              <ArrowUp size={18} strokeWidth={2.4} />
            </button>
          )}
        </form>
        <Robot
          mood={mood}
          word={word}
          label="Robô da turma: toque para ele contar algo"
          onTouch={() => busy || tellNext()}
        />
      </div>
    </section>
  );
}

/** The example of grades to type: there while the class takes one. */
const LAUNCH = 'lancar';
/** What is worth asking about this class now: only what has an answer, the three most useful. */
export function examplesFor(
  group: SchoolClass,
  students: Student[],
  term: ClassTerm,
): readonly Example[] {
  const { label } = group;
  const who = (
    id: string,
    ask: string,
    many: (found: number) => string,
    detail: (student: Student) => string | false,
  ): Example[] => {
    const found = students.flatMap((student) => {
      const text = detail(student);
      return text ? [{ number: student.number, text }] : [];
    });
    if (!found.length) return [];
    const line = many(found.length);
    return [
      { id, label: ask, text: ask, answer: () => ({ ...NOTHING, page: 'sala', found, line }) },
    ];
  };
  const next = SCHOOL.assistant.grades ? partToType(students, term) : undefined;
  const grades = next &&
    withoutMark(students, next) > 0 &&
    takesGrades(term, group) && {
      id: LAUNCH,
      label: `Lançar ${next.name}`,
      text: `${next.name} do ${label}: `,
    };
  return [
    ...(grades ? [grades] : []),
    ...who(
      'quase',
      `Quem está quase nos ${pointsText(term.min)}?`,
      (many) => `${count(many, 'aluno')} a ${NEAR} pontos ou menos de ${pointsText(term.min)}.`,
      (student) =>
        almostThere(student, term) && `−${pointsText(standingOf(student, term).missing)}`,
    ),
    ...who(
      'faltas',
      'Quem mais faltou?',
      (many) => `${count(many, 'aluno')} com mais de 2 faltas no mês.`,
      ({ absences }) => absences !== null && absences > 2 && `${absences} faltas`,
    ),
    ...who(
      'nao-fez',
      'Quem deixou de fazer?',
      (many) => `${count(many, 'aluno')} com alguma avaliação sem fazer.`,
      (student) =>
        term.parts
          .filter(({ id }) => markOf(student, id) === 'NF')
          .map(({ name }) => name)
          .join(', '),
    ),
  ].slice(0, 3);
}
