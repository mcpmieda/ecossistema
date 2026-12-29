import { Button } from '@heroui/react';
import { ArrowUp, ClipboardCheck, PencilLine, TriangleAlert, X } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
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
  isMissing,
  markOf,
  pointsText,
  takesGrades,
  type ClassTerm,
  type Grades,
  type Mark,
  type Part,
  type SchoolClass,
  type Student,
} from '../school';
import { Face } from '../ui';
import { browserDictation, type Dictation } from './dictation';
import type { SetMark } from './panels';
import type { Mood } from './robot/moods';
import { Robot } from './robot/robot';
import { reducedMotion } from './device';
import { firstName, partToType, standingOf, withoutMark, type Lens } from './standing';
import { TimeLeft } from './time-left';
import { almostThere, NEAR, type Tip } from './tips';
import {
  classIn,
  guess,
  instructions,
  marksSoFar,
  NOTHING,
  plain,
  read,
  withoutNames,
  type Page,
  type Reading,
} from './understand';
import { ListeningRow, MicButton, useVoice, type Unheard } from './voice';
import './assistant.css';

/** What a request puts on the page itself. The grades are seen where they will be, and are only the
 * class's when the teacher says so. */
export type Shown = {
  group: string;
  part: string;
  marks: ReadonlyMap<string, Mark>;
  /** Grades that cannot go in as they were said. */
  wrong: ReadonlyMap<string, number>;
  /** Who a name may be of, until the teacher touches one, and the grade waiting for them. */
  doubt: { students: readonly string[]; value?: Mark } | null;
  /** Who answers a question, and with what. */
  found: ReadonlyMap<string, string>;
  /** How many were already in sight before the last ones came. */
  from: number;
};
const EMPTY = {
  marks: new Map(),
  wrong: new Map(),
  doubt: null,
  found: new Map(),
  from: 0,
} as const;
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

type Answer = {
  kind: 'rest' | 'reading' | 'saved' | 'said' | 'failed';
  line: string;
  /** How the robot tells it, when it is not in the usual way. */
  mood?: Mood;
  /** Something the robot told by itself: it goes with the page it was told on. */
  tip?: boolean;
  /** What can be done about it. */
  action?: { label: string; act: () => void };
  /** The answer is in the room itself, and stays while the teacher looks at it. */
  stays?: boolean;
  /** All of the answer is the line: it waits for whoever asked to read it and close it. */
  read?: boolean;
};
const REST: Answer = { kind: 'rest', line: '' };

type Sample = (
  input: string,
  options: {
    signal: AbortSignal;
    cache: false;
    modelTier: 'quick';
    onText: (update: { text: string }) => void;
  },
) => Promise<{ text: string; truncated: boolean }>;
/** What the page this demonstration is in lends it; nothing when it is opened by itself. */
const lent = <T,>(name: string): Promise<T | null> => {
  const { claude } = window as { claude?: { use: (name: string) => Promise<T | null> } };
  return claude ? claude.use(name).catch(() => null) : Promise.resolve(null);
};
const sampling = lent<Sample>('sample');
const dictating = lent<Dictation>('dictation').then((dictation) => dictation ?? browserDictation());
const soon = (ms: number) => new Promise<null>((done) => setTimeout(() => done(null), ms));

type Example = {
  id: string;
  label: string;
  text: string;
  /** Stands in when Claude cannot be reached. Without one it only starts the request, for the
   * teacher to finish. */
  answer?: () => Reading;
};
const count = (many: number, one = 'nota') => `${many} ${one}${many === 1 ? '' : 's'}`;

const YES = /^(sim|ok|isso|pode|grav|salv|confirm)/u;
const NO = /^(nao|descart|cancel|esquec|deixa)/u;
const BACK = /^(desfa|volta)/u;

const NOT_UNDERSTOOD =
  'Não entendi. Diga o número ou o nome e a nota: “1 tirou 8, Davi tirou 7,5”.';
/** Asks Claude, when the page has it: what it read and how long it took, or why it could not. */
async function askClaude(
  prompt: string,
  signal: AbortSignal,
  onText: (so: string) => void,
): Promise<{ reading: Reading | null; seconds?: number; trouble?: string }> {
  const claude = await Promise.race([sampling, soon(4000)]);
  if (!claude || signal.aborted) return { reading: null };
  const from = performance.now();
  try {
    const { text } = await claude(prompt, {
      signal,
      cache: false,
      modelTier: 'quick',
      onText: ({ text: so }) => onText(so),
    });
    return { reading: read(text), seconds: (performance.now() - from) / 1000 };
  } catch (error) {
    const trouble =
      (error as { code?: string }).code === 'not_granted'
        ? 'Sem a permissão para usar o Claude, só os exemplos funcionam aqui.'
        : 'O Claude não respondeu agora. Tente de novo daqui a pouco.';
    return { reading: null, trouble };
  }
}
/** The grades that wait, as Claude is told of them: by number, never by name. */
const waitingOf = ({ part, marks }: Shown, students: readonly Student[]) =>
  `${part}: ${students
    .filter(({ id }) => marks.has(id))
    .map(({ id, number }) => `${number}=${marks.get(id) ?? 'apagar'}`)
    .join(', ')}`;
function helpLine({ label }: SchoolClass, students: readonly Student[], term: ClassTerm): string {
  const many = students.filter((one) => standingOf(one, term).needsHelp).length;
  if (!many) return `Ninguém do ${label} precisa de ajuda agora.`;
  return `${count(many, 'aluno')} do ${label} ${many === 1 ? 'precisa' : 'precisam'} de ajuda.`;
}

export function useAssistant({
  grades,
  group,
  termOf,
  part,
  page,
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
  onOpen: (to: {
    group: string;
    page?: Page;
    lens?: Lens;
    part?: string;
    student?: string;
  }) => void;
  onSave: (group: string, part: string, marks: ReadonlyMap<string, Mark>) => void;
  onUndo?: () => void;
  /** Books what was asked for the class's lesson and says so, with how to give it back; without that,
   * it could not. */
  onBook: (
    wish: NonNullable<Reading['booking']>['wish'],
    group: SchoolClass,
    weekday: number | null,
  ) => { line: string; undo?: () => void };
}) {
  const [shown, setShown] = useState<Shown | null>(null);
  const [answer, setAnswer] = useState<Answer>(REST);
  /** Seconds Claude took, or null when the answer was a rehearsed one. */
  const [took, setTook] = useState<number | null>(null);
  const call = useRef<AbortController | null>(null);
  const asked = useRef(0);
  useEffect(() => () => call.current?.abort(), []);

  const rest = () => setAnswer(REST);
  const drop = () => {
    call.current?.abort();
    setShown(null);
    rest();
  };
  const save = () => {
    if (!shown?.marks.size) return;
    onSave(shown.group, shown.part, shown.marks);
    setShown(shown.wrong.size ? { ...shown, ...EMPTY, wrong: shown.wrong } : null);
    const { size } = shown.marks;
    const part = partOf(shown.group, shown.part)!;
    const whole = grades[shown.group]!.every(
      (student) => shown.marks.has(student.id) || !isMissing(student, part),
    );
    setAnswer({
      kind: 'saved',
      line: `${count(size)} ${size === 1 ? 'gravada' : 'gravadas'}`,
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
  const note = (line: string, mood: Mood) => setAnswer({ kind: 'said', line, mood, tip: true });
  /** Puts grades with the ones that wait: each in its place, or apart when it is over the most. */
  const add = (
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

  const ask = async (text: string, rehearsed?: Example['answer']) => {
    call.current?.abort();
    const wanted = plain(text.trim());
    if (!wanted) return;
    if (shown?.marks.size && YES.test(wanted)) return save();
    if (shown && NO.test(wanted)) return drop();
    if (BACK.test(wanted)) return undo();

    const target = classIn(text, group);
    const students = grades[target.id]!;
    const term = termOf(target.id);
    /** The one chosen on the page or, in another class, the one it is at. */
    const usual = target.id === group.id ? part : partToType(students, term);
    const byNumber = new Map(students.map((student) => [student.number, student.id]));
    const known = (list: Reading['marks']) =>
      list.flatMap(({ number, value }) => {
        const id = byNumber.get(number);
        return id ? [[id, value] as const] : [];
      });
    // What was said before of the same class waits together with this: "o 12 é 6, não 9".
    const kept =
      shown?.group === target.id && shown.marks.size + shown.wrong.size > 0 ? shown : null;
    const start = (at: string): Shown =>
      kept?.part === at ? { ...kept, doubt: null } : { ...EMPTY, group: target.id, part: at };
    if (target.id !== group.id) onOpen({ group: target.id });
    if (!kept) setShown(null);
    setTook(null);
    setAnswer({ kind: 'reading', line: 'Entendendo' });

    const control = new AbortController();
    call.current = control;
    let seen = kept ? kept.marks.size : 0;
    const request = withoutNames(text, students);
    const heard = await askClaude(
      instructions({
        request,
        group: target,
        students,
        term,
        part: (kept && partOf(target.id, kept.part)) ?? usual,
        page,
        waiting: kept ? waitingOf(kept, students) : '',
      }),
      control.signal,
      (so) => {
        const list = known(marksSoFar(so));
        const said = /"avaliacao"\s*:\s*"(\w+)"/u.exec(so)?.[1];
        const at = term.parts.find(({ id }) => id === said)?.id;
        if (list.length <= seen || !at) return;
        setShown({ ...add(start(at), list), from: seen });
        seen = list.length;
      },
    );
    if (control.signal.aborted) return;
    if (heard.seconds !== undefined) {
      // The first time also counts the wait for the permission.
      asked.current += 1;
      if (asked.current > 1) setTook(heard.seconds);
    }
    let { reading } = heard;
    if (!reading) {
      await soon(reducedMotion() ? 0 : 900);
      if (control.signal.aborted) return;
      reading = rehearsed?.() ?? guess(request, students, term);
    }
    if (!reading) {
      if (!kept) setShown(null);
      setAnswer({ kind: 'failed', line: heard.trouble ?? NOT_UNDERSTOOD });
      return;
    }

    if (reading.booking) setAnswer(booked(reading.booking, target));
    else land(reading, { target, term, usual, students, byNumber, known, kept, start, seen });
  };
  const booked = (
    { wish, weekday }: NonNullable<Reading['booking']>,
    target: SchoolClass,
  ): Answer => {
    const { line, undo: act } = onBook(wish, target, weekday);
    if (!act) return { kind: 'failed', line };
    return { kind: 'said', line, mood: 'project', action: { label: 'Devolver', act } };
  };
  /** Puts what was understood on the page: grades and students in their places, and where to look. */
  const land = (
    reading: Reading,
    {
      target,
      term,
      usual,
      students,
      byNumber,
      known,
      kept,
      start,
      seen,
    }: {
      target: SchoolClass;
      term: ClassTerm;
      usual: Part | undefined;
      students: Student[];
      byNumber: ReadonlyMap<number, string>;
      known: (list: Reading['marks']) => (readonly [string, Mark])[];
      /** The grades said before that still wait. */
      kept: Shown | null;
      start: (at: string) => Shown;
      /** How many of the grades were already in sight. */
      seen: number;
    },
  ) => {
    const said = [...term.parts, term.parallel].find((one) => one?.id === reading.part);
    const at = said?.id ?? kept?.part ?? usual?.id;
    const list = at && takesGrades(term, target) ? known(reading.marks) : [];
    if (reading.marks.length && !list.length) {
      setShown(null);
      setAnswer({
        kind: 'failed',
        line: `O ${term.name} do ${target.label} não recebe notas agora.`,
      });
      return;
    }
    const doubt = (reading.doubt?.numbers ?? []).flatMap((number) => byNumber.get(number) ?? []);
    const found = new Map(
      reading.found.flatMap(({ number, text: detail }) => {
        const id = byNumber.get(number);
        return id ? [[id, detail] as const] : [];
      }),
    );
    const inPlace = list.length + doubt.length + found.size > 0;
    if (inPlace)
      setShown({
        ...add(start(at ?? ''), list),
        doubt: doubt.length ? { students: doubt, value: reading.doubt?.value } : null,
        found,
        from: list.length ? seen : 0,
      });
    else if (!kept) setShown(null);
    // Grades are seen in the room or in the sheet; from another page, in the room.
    const where = inPlace && page !== 'notas' ? 'sala' : undefined;
    onOpen({
      group: target.id,
      page: reading.page ?? (reading.lens ? 'sala' : where),
      lens: reading.lens ?? undefined,
      part: list.length ? at : undefined,
      student: reading.file === null ? undefined : byNumber.get(reading.file),
    });
    if (list.length || doubt.length) return rest();
    const line = reading.lens === 'ajuda' ? helpLine(target, students, term) : reading.line;
    const stays = reading.lens !== null || found.size > 0;
    setAnswer({
      kind: 'said',
      line: line || 'Pronto.',
      mood: gestureOf(reading),
      stays,
      // A page that opens is its own answer.
      read: !stays && reading.page === null && line !== '',
    });
  };

  /** The teacher touched one of the students a name may be of. */
  const choose = (student: string) => {
    if (!shown?.doubt) return;
    const { value } = shown.doubt;
    const next = { ...shown, doubt: null };
    if (value === undefined) {
      setShown(null);
      onOpen({ group: shown.group, student });
    } else setShown(add(next, [[student, value]]));
  };
  /** A grade typed by hand while others of the same assessment wait goes with them. */
  const waits = (id: string, at: string) =>
    shown?.group === id && shown.part === at && shown.marks.size + shown.wrong.size > 0;
  const fix = (student: string, value: Mark) =>
    setShown((before) => before && add(before, [[student, value]]));

  return {
    shown,
    answer,
    took,
    ask,
    save,
    drop,
    undo,
    rest,
    choose,
    waits,
    fix,
    finished,
    tell,
    note,
  };
}
type Assistant = ReturnType<typeof useAssistant>;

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
  const listed = [
    ...students.filter(({ id }) => shown.wrong.has(id)),
    ...students.filter(({ id }) => shown.marks.has(id)),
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
                  photo={<Face name={student.name} tint={student.number} size="sm" />}
                  name={student.name}
                  note={
                    over === undefined ? note : `${pointsText(over)} passa de ${pointsText(max)}`
                  }
                />
                <MarkField
                  student={student}
                  mark={over === undefined ? shown.marks.get(student.id)! : null}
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
export function gestureOf({ lens, found, file, page }: Reading): Mood | undefined {
  if (lens && LENS_GESTURES[lens]) return LENS_GESTURES[lens];
  if (found.length) {
    // Who is almost there is a look into what is to come.
    if (found.every(({ text }) => /^[−-]/u.test(text))) return 'foresee';
    return found.every(({ text }) => text.includes('falta')) ? 'call' : 'seek';
  }
  if (file !== null) return 'seek';
  return page ? 'lead' : undefined;
}

/** How the robot takes what is going on, and the word on its chest. */
function moodOf({ shown, answer }: Assistant, open: boolean, listening: boolean): [Mood, string?] {
  if (listening) return ['hear'];
  const waiting = shown?.marks.size ?? 0;
  const wrong = shown?.wrong.size ?? 0;
  if (answer.kind === 'reading') return waiting ? ['work', String(waiting)] : ['think'];
  if (shown?.doubt) return ['ask', '?'];
  if (answer.kind === 'saved') return [answer.mood ?? 'cheer', 'OK'];
  if (waiting + wrong) return ['check', String(waiting || wrong)];
  if (answer.kind === 'failed') return ['sorry', '?'];
  if (answer.kind === 'said') {
    const found = shown?.found.size ?? 0;
    return [answer.mood ?? 'show', found ? String(found) : undefined];
  }
  return [open ? 'listen' : 'rest'];
}

type Row = ReactNode;
const readingRow = ({ shown, answer, drop }: Assistant): Row => {
  const waiting = shown?.marks.size ?? 0;
  return (
    <>
      <p>
        <strong>{waiting ? count(waiting) : answer.line}</strong>
        {waiting ? ' lendo o resto' : ' o seu pedido'}
      </p>
      <Button size="sm" variant="ghost" onPress={drop}>
        Parar
      </Button>
    </>
  );
};
const doubtRow = ({ drop }: Assistant, student: Student, value?: Mark): Row => (
  <>
    <p>
      <strong>
        Qual {firstName(student)}
        {value === undefined ? '?' : ` tirou ${written(value)}?`}
      </strong>{' '}
      Toque no aluno certo
    </p>
    <Button size="sm" variant="ghost" onPress={drop}>
      Cancelar
    </Button>
  </>
);
const savedRow = ({ shown, answer, undo, rest }: Assistant): Row => {
  const wrong = shown?.wrong.size ?? 0;
  const worth = `Já ${answer.line.startsWith('1 ') ? 'vale' : 'valem'} no portal`;
  return (
    <>
      <p>
        <strong>{answer.line}</strong> {wrong ? `${count(wrong)} para corrigir` : worth}
      </p>
      <Button size="sm" variant="secondary" onPress={undo}>
        Desfazer
      </Button>
      <TimeLeft key={answer.line} onEnd={rest} />
    </>
  );
};
const waitingRow = ({ drop, save }: Assistant, { group, marks, wrong }: Shown): Row => {
  let next = 'Confira e grave';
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
const saidRow = ({ answer, drop, rest }: Assistant): Row => {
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
      <Button isIconOnly size="sm" variant="ghost" aria-label="Fechar" onPress={drop}>
        <X size={16} />
      </Button>
      {kind === 'said' && !stays && !read ? <TimeLeft key={line} onEnd={rest} /> : null}
    </>
  );
};
/** What stands over the field now: what it understood, asks or did; nothing at rest. */
function rowOf(assistant: Assistant, grades: Grades): Row {
  const { shown, answer } = assistant;
  if (answer.kind === 'reading') return readingRow(assistant);
  const { doubt } = shown ?? {};
  const doubted = doubt && grades[shown!.group]!.find(({ id }) => id === doubt.students[0]);
  if (doubted) return doubtRow(assistant, doubted, doubt.value);
  if (answer.kind === 'saved') return savedRow(assistant);
  if (shown && shown.marks.size + shown.wrong.size) return waitingRow(assistant, shown);
  return answer.kind === 'rest' ? null : saidRow(assistant);
}

const UNHEARD: Record<Unheard, string> = {
  touch: 'Segure o microfone enquanto fala e solte para enviar.',
  silence: 'Não ouvi nada. Segure o microfone e fale de novo.',
  dropped: 'Áudio cancelado. Nada foi enviado.',
  refused: 'Este navegador não liberou o microfone. Escreva o pedido aqui.',
};
const UNHEARD_MOODS: Record<Unheard, Mood> = {
  touch: 'hear',
  silence: 'sorry',
  dropped: 'back',
  refused: 'sorry',
};
/** How long after the page opens the robot says hello. */
const GREETS_AFTER = 1600;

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
  const { shown, answer, took } = assistant;
  const [text, setText] = useState('');
  /** The suggestions only come when the field is touched: at rest they would be over the students. */
  const [open, setOpen] = useState(false);
  const typing = useRef(0);
  const field = useRef<HTMLTextAreaElement>(null);
  const reading = answer.kind === 'reading';
  useEffect(() => () => clearInterval(typing.current), []);

  const send = async (request: string, rehearsed?: Example['answer']) => {
    if (!request.trim() || reading) return;
    setOpen(false);
    field.current?.blur();
    await assistant.ask(request, rehearsed);
    setText('');
  };
  const voice = useVoice(dictating, {
    write: setText,
    send: (said) => void send(said),
    unheard: (why) => assistant.note(UNHEARD[why], UNHEARD_MOODS[why]),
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
      void send(example.text, example.answer);
      return;
    }
    let at = 0;
    typing.current = window.setInterval(() => {
      at += 2;
      setText(example.text.slice(0, at));
      if (at < example.text.length) return;
      clearInterval(typing.current);
      window.setTimeout(() => void send(example.text, example.answer), 350);
    }, 34);
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      setOpen(false);
      if (voice.listening) return voice.finish(true);
      assistant.drop();
    }
    if (event.key !== 'Enter' || event.shiftKey) return;
    event.preventDefault();
    submit();
  };

  /** Each thing is told once before any comes again. */
  const told = useRef(new Set<string>());
  const tellNext = (mood?: Mood) => {
    if (tips.every(({ id }) => told.current.has(id))) told.current.clear();
    const tip = tips.find(({ id }) => !told.current.has(id));
    if (!tip) return;
    told.current.add(tip.id);
    assistant.tell(tip, mood);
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
  const [mood, word] = moodOf(assistant, open, voice.listening);

  const hint = examples.find(({ answer: ready }) => ready)?.label.toLowerCase() ?? '1 tirou 8…';
  let placeholder = shown?.marks.size ? 'Corrigir: “o 4 tirou 5”' : `Peça: “${hint}”`;
  if (voice.listening) placeholder = 'Ouvindo…';
  const row = voice.listening ? <ListeningRow voice={voice} /> : rowOf(assistant, grades);

  return (
    <section
      className="ta"
      aria-label="Pedir ao portal"
      data-reading={reading}
      data-row={row !== null}
      onBlur={(event) => event.currentTarget.contains(event.relatedTarget) || setOpen(false)}
    >
      {open && !row && !text && examples.length ? (
        // The field keeps the focus, and a phone its keyboard, while one is touched.
        <div className="ta-examples" onPointerDown={(event) => event.preventDefault()}>
          {examples.map((example) => (
            <button key={example.id} type="button" onClick={() => show(example)}>
              {example.label}
            </button>
          ))}
        </div>
      ) : null}
      <div className="ta-box">
        {reading ? (
          <svg className="ta-running" aria-hidden="true">
            <rect width="100%" height="100%" pathLength="100" />
          </svg>
        ) : null}
        <div className="ta-answer" data-on={row !== null} role="status">
          <div
            key={reading ? 'lendo' : voice.listening ? 'ouvindo' : (row && answer.kind) || 'nada'}
          >
            {row}
          </div>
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
            value={text}
            readOnly={reading || voice.listening}
            aria-label="Peça ao portal"
            placeholder={placeholder}
            onFocus={() => setOpen(true)}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={onKey}
          />
          {took === null ? null : (
            <small title="Quanto o Claude levou">{took.toFixed(1).replace('.', ',')} s</small>
          )}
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
  const next = partToType(students, term);
  const grades = next &&
    withoutMark(students, next) > 0 &&
    takesGrades(term, group) && {
      id: 'lancar',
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
