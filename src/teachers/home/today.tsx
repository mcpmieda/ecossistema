import { Button } from '@heroui/react';
import {
  Armchair,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronRight,
  Plus,
  Shuffle,
  Table2,
} from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import morning from '../assets/escola-manha.webp';
import night from '../assets/escola-noite.webp';
import afternoon from '../assets/escola-tarde.webp';
import { greetingAt, lightAt } from '../entrance';
import { MarkField } from '../grades';
import type { Grades } from '../portal';
import {
  classOf,
  CLASSES,
  clock,
  DAY_NAMES,
  DEADLINES,
  lessonsOn,
  MARKS,
  NOTICES,
  TEACHER,
  TODAY,
  type Lesson,
  type Mark,
  type MarkId,
  type SchoolClass,
  type Student,
  type Term,
} from '../sample-data';
import { SUBJECTS, subjectPhoto } from '../subjects';
import { ClassPhoto, ClosedTerm, Face, toneOf } from '../ui';
import books from './assets/livros.webp';
import mug from './assets/caneca.webp';
import roomDark from './assets/sala-computador-escura.webp';
import roomLight from './assets/sala-computador.webp';
import { LiveTile, Scoreboard, Tile } from './live-tile';
import { SEATS } from './seats';
import {
  byShare,
  firstName,
  plural,
  reducedMotion,
  short,
  standingOf,
  withoutMark,
  type Lens,
} from './standing';

/** With more classes than this the tiles get smaller and say less. */
const MANY_CLASSES = 8;
const FIRST_TEST = MARKS.find(({ id }) => id === 'avaliacao')!;
type SetMarkIn = (group: string, student: string, mark: MarkId, value: Mark) => void;
type Pending = { group: SchoolClass; count: number; of: number };

/** The room in miniature: the whole class and then, in the dark, only who needs help. */
function LiveClassroom({
  group,
  students,
  term,
  onOpen,
}: Readonly<{
  group: SchoolClass;
  students: Student[];
  term: Term;
  onOpen: (lens: Lens) => void;
}>) {
  const [focus, setFocus] = useState(false);
  useEffect(() => {
    if (reducedMotion()) return;
    const timer = setInterval(() => !document.hidden && setFocus((on) => !on), 5200);
    return () => clearInterval(timer);
  }, []);
  const seated = students.map((student, index) => {
    const [x, y] = SEATS.desk.seats[index]!;
    return { id: student.id, standing: standingOf(student, term), x, y };
  });
  const needHelp = seated.filter(({ standing }) => standing.needsHelp);
  const holes = needHelp
    .map(({ x, y }) => `radial-gradient(4.6% 7.4% at ${x}% ${y + 1}%, transparent 40%, #000 100%)`)
    .join(',');
  return (
    <button
      type="button"
      className="th-room"
      data-focus={focus}
      style={toneOf(group.subject)}
      onClick={() => onOpen(focus ? 'ajuda' : 'todos')}
      aria-label={`Abrir a sala do ${group.label}: ${needHelp.length} precisam de ajuda`}
    >
      <span className="th-room__text" aria-hidden="true">
        <strong key={String(focus)}>
          {focus
            ? plural(needHelp.length, 'precisa de ajuda', 'precisam de ajuda')
            : `Sala do ${group.label}`}
        </strong>
        <small>
          {focus
            ? 'A luz cai em quem está com dificuldade'
            : `${SUBJECTS[group.subject].name}, ${students.length} alunos`}
        </small>
      </span>
      <span className="th-room__scene" aria-hidden="true">
        <img src={roomLight} alt="" />
        <img
          src={roomDark}
          alt=""
          className="th-room__dark"
          style={{ maskImage: holes || undefined }}
        />
        {seated.map(({ id, standing, x, y }) => (
          <i
            key={id}
            data-level={standing.level}
            data-help={standing.needsHelp}
            style={{ left: `${x}%`, top: `${y}%` }}
          />
        ))}
      </span>
      <ArrowUpRight className="th-arrow" aria-hidden="true" />
    </button>
  );
}

/** The first test typed without leaving the page, one student at a time, for the class nearest to
 * being done. The class and the student stay put while a mark is typed: only Enter, Próximo or a
 * face in the queue changes them. */
function QuickMarks({
  group,
  students,
  onSetMark,
  onSheet,
  onHold,
}: Readonly<{
  group: SchoolClass | undefined;
  students: Student[];
  onSetMark: SetMarkIn;
  onSheet: () => void;
  /** Keeps the class in place, or lets the page choose it again. */
  onHold: (group: string | null) => void;
}>) {
  /** "class/student": the same student is in the class of each subject. */
  const [chosen, setChosen] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const waiting = students.filter(({ marks }) => marks.avaliacao === null);
  const student = students.find(({ id }) => `${group?.id}/${id}` === chosen) ?? waiting[0];
  if (!group || !student)
    return (
      <Tile title="Lançar aqui" className="th-quick">
        <p className="th-done">
          <Check aria-hidden="true" />
          Tudo lançado na 1ª avaliação.
        </p>
      </Tile>
    );
  const done = students.length - waiting.length;
  const show = (id: string | null) => {
    setChosen(id && `${group.id}/${id}`);
    onHold(id && group.id);
    requestAnimationFrame(() => box.current?.querySelector('input')?.focus());
  };
  const next = () => {
    const at = students.indexOf(student);
    const others = [...students.slice(at + 1), ...students.slice(0, at)];
    show(others.find(({ marks }) => marks.avaliacao === null)?.id ?? null);
  };
  const keyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || !(event.target instanceof HTMLInputElement)) return;
    event.preventDefault();
    event.stopPropagation();
    next();
  };
  const queue = waiting.filter((item) => item !== student).slice(0, 6);
  return (
    <Tile
      title="Lançar aqui"
      note={`1ª avaliação, ${group.label}`}
      className="th-quick"
      action={
        <button type="button" className="th-link" onClick={onSheet}>
          Abrir a tabela
        </button>
      }
    >
      <div className="th-quick__student" ref={box} onKeyDownCapture={keyDown}>
        <Face name={student.name} tint={student.number} size="sm" />
        <p key={student.id}>
          <strong>{student.name}</strong>
          <span>vale {short(FIRST_TEST.max)}</span>
        </p>
        <MarkField
          key={`${group.id}-${student.id}`}
          student={student}
          mark={student.marks.avaliacao}
          max={FIRST_TEST.max}
          onMark={(id, value) => {
            setChosen(`${group.id}/${id}`);
            onHold(group.id);
            onSetMark(group.id, id, 'avaliacao', value);
          }}
        />
        <Button isIconOnly aria-label="Próximo aluno" onPress={next}>
          <ChevronRight size={20} />
        </Button>
      </div>
      {queue.length ? (
        <div className="th-quick__queue">
          <span>Depois</span>
          {queue.map(({ id, name, number }) => (
            <button
              key={id}
              type="button"
              title={name}
              aria-label={`Lançar ${name}`}
              onClick={() => show(id)}
            >
              <Face name={name} tint={number} size="sm" />
            </button>
          ))}
        </div>
      ) : null}
      <p className="th-quick__count">
        <i style={{ '--share': done / students.length } as CSSProperties} />
        <span>
          {done} de {students.length}
        </span>
      </p>
    </Tile>
  );
}

/** Each half of the day on the scale of the real clock. */
const SHIFTS = [
  { name: 'Manhã', start: 7 * 60, end: 11 * 60 + 45 },
  { name: 'Tarde', start: 13 * 60 + 15, end: 18 * 60 },
];
const lessonState = (lesson: Lesson, now: number) => {
  if (lesson.end <= now) return 'past';
  return lesson.start <= now ? 'now' : 'next';
};
function DayLine({
  now,
  lessons,
  onClass,
}: Readonly<{ now: number; lessons: Lesson[]; onClass: (id: string) => void }>) {
  return (
    <div className="th-day">
      {SHIFTS.map(({ name, start, end }) => {
        const at = (minute: number) => ((minute - start) / (end - start)) * 100;
        const first = Math.ceil(start / 60);
        const hours = Array.from(
          { length: Math.floor(end / 60) - first + 1 },
          (_, index) => first + index,
        );
        return (
          <section key={name} className="th-shift" aria-label={name}>
            {hours.map((hour) => (
              <span key={hour} style={{ left: `${at(hour * 60)}%` }}>
                {hour}h
              </span>
            ))}
            {lessons
              .filter((lesson) => lesson.start >= start - 5 && lesson.end <= end + 5)
              .map((lesson) => (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => onClass(lesson.group.id)}
                  data-when={lessonState(lesson, now)}
                  style={{
                    ...toneOf(lesson.group.subject),
                    left: `${at(lesson.start)}%`,
                    width: `${at(lesson.end) - at(lesson.start)}%`,
                  }}
                  aria-label={`${lesson.group.label}, ${SUBJECTS[lesson.group.subject].name}, ${clock(lesson.start)} às ${clock(lesson.end)}`}
                >
                  <strong>{lesson.group.label}</strong>
                  <small>{clock(lesson.start)}</small>
                </button>
              ))}
            {now >= start && now <= end ? (
              <i className="th-now" style={{ left: `${at(now)}%` }}>
                <b>{clock(now)}</b>
              </i>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}

const FIRST_REMINDERS = [
  { id: 1, text: 'Levar os mapas para o 8º A', done: false },
  { id: 2, text: 'Corrigir a redação do 7º D', done: true },
];
/** The teacher's own notes. Kept only while the page is open: nothing is stored in the browser. */
function Reminders() {
  const [list, setList] = useState(FIRST_REMINDERS);
  const [text, setText] = useState('');
  const add = (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim()) return;
    setList([{ id: Date.now(), text: text.trim(), done: false }, ...list].slice(0, 6));
    setText('');
  };
  return (
    <Tile
      title="Meus lembretes"
      note={list.filter(({ done }) => !done).length || undefined}
      className="th-reminders"
    >
      <ul>
        {list.map((item) => (
          <li key={item.id} data-done={item.done}>
            <label>
              <input
                type="checkbox"
                checked={item.done}
                onChange={() =>
                  setList(
                    list.map((other) =>
                      other.id === item.id ? { ...other, done: !other.done } : other,
                    ),
                  )
                }
              />
              <i aria-hidden="true">{item.done ? <Check /> : null}</i>
              {item.text}
            </label>
          </li>
        ))}
      </ul>
      <form onSubmit={add}>
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Anotar algo"
          aria-label="Anotar algo"
          maxLength={60}
        />
        <Button isIconOnly size="sm" type="submit" aria-label="Guardar lembrete">
          <Plus size={17} />
        </Button>
      </form>
      <img src={mug} alt="" />
    </Tile>
  );
}

/** The day in two sentences: the lessons and what is still to be typed. */
function summaryOf(now: number, term: Term, pending: Pending[]): string {
  const lessons = lessonsOn(TODAY.weekday);
  const current = lessons.find(({ start, end }) => start <= now && now < end);
  const coming = lessons.filter(({ start }) => start > now);
  const left = plural(coming.length, 'aula', 'aulas');
  let day = `As ${lessons.length} aulas de hoje já passaram.`;
  if (current)
    day = [
      `Você está com o ${current.group.label} até ${clock(current.end)}`,
      ...(coming.length ? [`e ainda tem ${left} hoje`] : []),
    ]
      .join(' ')
      .concat('.');
  else if (coming[0]) day = `Você ainda tem ${left} hoje, a próxima às ${clock(coming[0].start)}.`;
  let marks = 'As notas da 1ª avaliação estão todas lançadas.';
  const total = pending.reduce((sum, { count }) => sum + count, 0);
  if (!term.week) marks = `O ${term.name} abre em ${term.day}.`;
  else if (pending[0])
    marks = `Faltam ${total} notas da 1ª avaliação. O ${pending[0].group.label} é o mais perto de fechar: só ${plural(pending[0].count, 'nota', 'notas')}.`;
  return `${day} ${marks}`;
}

/** The lesson under way, or the next one, turning to the one after it. */
function LessonTile({
  now,
  onClassroom,
}: Readonly<{ now: number; onClassroom: (id: string) => void }>) {
  const lessons = lessonsOn(TODAY.weekday);
  const current = lessons.find(({ start, end }) => start <= now && now < end);
  const coming = lessons.find(({ start }) => start > now);
  const lesson = current ?? coming ?? lessonsOn(TODAY.weekday + 1)[0]!;
  const hours = ({ start, end }: Lesson) => `${clock(start)} às ${clock(end)}`;
  const face = (item: Lesson, tag: string, children: ReactNode) => ({
    id: item.id,
    node: (
      <span className="th-photo" style={toneOf(item.group.subject)}>
        <img src={subjectPhoto(item.group.subject)} alt="" />
        <em data-now={item === current}>{tag}</em>
        <strong>{item.group.label}</strong>
        <span>{SUBJECTS[item.group.subject].name}</span>
        {children}
      </span>
    ),
  });
  const faces = current
    ? [
        face(
          current,
          'Agora',
          <>
            <i
              style={
                {
                  '--share': (now - current.start) / (current.end - current.start),
                } as CSSProperties
              }
            />
            <small>
              Faltam {Math.max(1, Math.ceil(current.end - now))} min, até {clock(current.end)}
            </small>
          </>,
        ),
        ...(coming ? [face(coming, 'Depois', <small>{hours(coming)}</small>)] : []),
      ]
    : [face(lesson, coming ? 'A seguir' : 'Amanhã', <small>{hours(lesson)}</small>)];
  return (
    <LiveTile
      className="th-lesson"
      style={toneOf(lesson.group.subject)}
      label={`${current ? 'Aula de agora' : 'Próxima aula'}: ${lesson.group.label}, ${hours(lesson)}`}
      onOpen={(id) => onClassroom((coming?.id === id ? coming : lesson).group.id)}
      every={7000}
      delay={1500}
      faces={faces}
    />
  );
}

/** One class: its photo, then how many marks it waits for, then who needs help. */
function ClassTile({
  group,
  students,
  term,
  now,
  small,
  delay,
  onClassroom,
  onGrades,
}: Readonly<{
  group: SchoolClass;
  students: Student[];
  term: Term;
  now: boolean;
  small: boolean;
  delay: number;
  onClassroom: (id: string, lens?: Lens) => void;
  onGrades: (id: string) => void;
}>) {
  const missing = term.week ? withoutMark(students, 'avaliacao') : 0;
  const needHelp = term.week
    ? students.filter((student) => standingOf(student, term).needsHelp).length
    : 0;
  const count = (id: string, value: number, text: string) => ({
    id,
    node: (
      <span className="th-count" data-alert={id === 'ajuda'}>
        <small>{group.label}</small>
        <strong>{value}</strong>
        <b>{text}</b>
      </span>
    ),
  });
  return (
    <LiveTile
      className="th-class"
      style={toneOf(group.subject)}
      label={`${group.label}, ${SUBJECTS[group.subject].name}: ${missing || 'nenhuma'} por lançar, ${needHelp} precisam de ajuda`}
      every={7000}
      delay={delay}
      onOpen={(face) => {
        if (face === 'notas') onGrades(group.id);
        else onClassroom(group.id, face === 'ajuda' ? 'ajuda' : 'todos');
      }}
      faces={[
        {
          id: 'capa',
          node: (
            <span className="th-photo">
              <img src={subjectPhoto(group.subject)} alt="" data-crop={group.crop} />
              {now ? <em data-now="true">Agora</em> : null}
              <strong>{group.label}</strong>
              {small ? null : <span>{SUBJECTS[group.subject].name}</span>}
            </span>
          ),
        },
        ...(missing ? [count('notas', missing, small ? 'sem nota' : 'por lançar')] : []),
        ...(needHelp ? [count('ajuda', needHelp, small ? 'em alerta' : 'precisam de ajuda')] : []),
      ]}
    />
  );
}

/** What only the teacher can do: the marks to type and the student missing the most lessons. */
function NeedsYou({
  term,
  pending,
  grades,
  classes,
  onGrades,
  onStudent,
}: Readonly<{
  term: Term;
  pending: Pending[];
  grades: Grades;
  classes: SchoolClass[];
  onGrades: (id: string) => void;
  onStudent: (group: string, student: string) => void;
}>) {
  const [absentee] = classes
    .flatMap((group) => grades[group.id]!.map((student) => ({ group, student })))
    .filter(({ student }) => student.absences >= 6)
    .sort((a, b) => b.student.absences - a.student.absences);
  return (
    <Tile
      title="Precisa de você"
      note={pending.length + (absentee ? 1 : 0) || undefined}
      className="th-needs"
    >
      {term.week ? (
        <ul>
          {pending.slice(0, absentee ? 3 : 4).map(({ group, count, of }) => (
            <li key={group.id}>
              <ClassPhoto group={{ ...group, crop: 0 }} />
              <p>
                <strong>
                  {plural(count, 'nota', 'notas')} do {group.label}
                </strong>
                <span>
                  {SUBJECTS[group.subject].name}, {of - count} de {of} lançadas
                </span>
              </p>
              <Button size="sm" onPress={() => onGrades(group.id)}>
                Lançar
              </Button>
            </li>
          ))}
          {absentee ? (
            <li>
              <Face name={absentee.student.name} tint={absentee.student.number} size="sm" />
              <p>
                <strong>{absentee.student.name}</strong>
                <span>
                  {absentee.group.label}, {absentee.student.absences} faltas no mês
                </span>
              </p>
              <Button
                size="sm"
                variant="secondary"
                onPress={() => onStudent(absentee.group.id, absentee.student.id)}
              >
                Ver
              </Button>
            </li>
          ) : null}
          {pending.length || absentee ? null : <li className="th-none">Nada espera por você.</li>}
        </ul>
      ) : (
        <ClosedTerm term={term} />
      )}
    </Tile>
  );
}

/** The two numbers of the trimester: the marks to type and the days it still has. */
function NumberTiles({
  term,
  pending,
  onGrades,
  onWeek,
}: Readonly<{
  term: Term;
  pending: Pending[];
  onGrades: () => void;
  onWeek: () => void;
}>) {
  const total = pending.reduce((sum, { count }) => sum + count, 0);
  const [nearest] = pending;
  const [deadline] = DEADLINES;
  const face = (id: string, title: string, children: ReactNode) => ({
    id,
    node: (
      <span className="th-number">
        <small>{title}</small>
        {children}
      </span>
    ),
  });
  return (
    <>
      <LiveTile
        className="th-gold"
        label={`${total} notas por lançar`}
        onOpen={onGrades}
        delay={600}
        faces={[
          face(
            'total',
            'Notas por lançar',
            <>
              <Scoreboard value={total} />
              <b>
                {pending.length ? `em ${plural(pending.length, 'turma', 'turmas')}` : 'tudo em dia'}
              </b>
            </>,
          ),
          ...(nearest
            ? [
                face(
                  'perto',
                  'Mais perto de fechar',
                  <>
                    <strong>{nearest.group.label}</strong>
                    <b>{nearest.count === 1 ? 'falta 1 nota' : `faltam ${nearest.count} notas`}</b>
                    <img src={books} alt="" />
                  </>,
                ),
              ]
            : []),
        ]}
      />
      <LiveTile
        className="th-term"
        label={`${term.days} dias, ${term.day}`}
        onOpen={onWeek}
        delay={2600}
        faces={[
          face(
            'dias',
            term.week ? 'Dias para fechar' : 'Dias para abrir',
            <>
              <Scoreboard value={term.days} />
              <b>{term.day}</b>
            </>,
          ),
          face(
            'semana',
            term.name,
            <>
              <strong>{term.week ? `Semana ${term.week}` : 'Ainda não abriu'}</strong>
              <span className="th-weeks">
                {Array.from({ length: term.weeks }, (_, week) => (
                  <i key={week} data-past={week < (term.week ?? 0)} />
                ))}
              </span>
              <b>de {term.weeks} semanas</b>
            </>,
          ),
          ...(deadline
            ? [
                face(
                  'prazo',
                  'Próximo prazo',
                  <>
                    <strong>{deadline.title}</strong>
                    <b>
                      {deadline.day} de {deadline.month}
                    </b>
                  </>,
                ),
              ]
            : []),
        ]}
      />
    </>
  );
}

/** The faces of who needs help in the chosen class, each with what is missing. */
function HelpTile({
  group,
  students,
  term,
  onAll,
  onStudent,
}: Readonly<{
  group: SchoolClass;
  students: Student[];
  term: Term;
  onAll: () => void;
  onStudent: (id: string) => void;
}>) {
  const needHelp = term.week
    ? students
        .map((student) => ({ student, standing: standingOf(student, term) }))
        .filter(({ standing }) => standing.needsHelp)
        .sort((a, b) => byShare(a.standing, b.standing))
    : [];
  return (
    <Tile
      title="Precisam de ajuda"
      note={group.label}
      className="th-help"
      action={
        needHelp.length > 8 ? (
          <button type="button" className="th-link" onClick={onAll}>
            Ver os {needHelp.length}
          </button>
        ) : null
      }
    >
      {needHelp.length ? (
        <ul>
          {needHelp.slice(0, 8).map(({ student, standing }) => (
            <li key={student.id}>
              <button
                type="button"
                onClick={() => onStudent(student.id)}
                aria-label={`${student.name}, ${standing.reason}`}
              >
                <Face name={student.name} tint={student.number} />
                <span>{firstName(student)}</span>
                <small>
                  {standing.level === 'below'
                    ? `−${short(standing.missing)}`
                    : `${student.absences} faltas`}
                </small>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="th-none">
          {term.week ? 'Ninguém por enquanto.' : 'Aparece quando houver notas.'}
        </p>
      )}
    </Tile>
  );
}

/** The page the teacher opens on: the day in tiles, each one press away from what it shows. */
export function Today({
  now,
  grades,
  term,
  classId,
  classes,
  subjects,
  phone,
  onClassroom,
  onGrades,
  onWeek,
  onStudent,
  onSetMark,
  onDraw,
}: Readonly<{
  now: number;
  grades: Grades;
  term: Term;
  classId: string;
  classes: SchoolClass[];
  /** The choice of subject, for whoever has the same class in more than one. */
  subjects?: ReactNode;
  phone: boolean;
  onClassroom: (group: string, lens?: Lens) => void;
  onGrades: (group: string) => void;
  onWeek: () => void;
  onStudent: (group: string, student: string) => void;
  onSetMark: SetMarkIn;
  onDraw: () => void;
}>) {
  const [heldClass, setHeldClass] = useState<string | null>(null);
  const light = lightAt(now);
  const lessons = lessonsOn(TODAY.weekday);
  const current = lessons.find(({ start, end }) => start <= now && now < end);
  const next =
    current ?? lessons.find(({ start }) => start > now) ?? lessonsOn(TODAY.weekday + 1)[0]!;
  const group = classOf(classId);
  const students = grades[group.id]!;
  const pending: Pending[] = term.week
    ? classes
        .map((item) => ({
          group: item,
          count: withoutMark(grades[item.id]!, 'avaliacao'),
          of: grades[item.id]!.length,
        }))
        .filter(({ count }) => count)
        .sort((a, b) => a.count - b.count)
    : [];
  const quick = CLASSES.find(({ id }) => id === heldClass) ?? pending[0]?.group;
  const gradesOf = pending[0]?.group.id ?? classId;
  const many = classes.length > MANY_CLASSES;
  return (
    <div className="th-grid" data-open={Boolean(term.week)} data-many={many}>
      <section className="th-hello" data-light={light}>
        <div>
          <p>
            {DAY_NAMES[TODAY.weekday]},{' '}
            {TODAY.date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}
          </p>
          <h1>
            {greetingAt(now)}, {TEACHER.first}
          </h1>
          <p className="th-hello__summary">{summaryOf(now, term, pending)}</p>
          <nav aria-label="Atalhos">
            <Button size="sm" onPress={() => onClassroom(next.group.id)}>
              <Armchair size={15} aria-hidden="true" />
              Abrir a sala
            </Button>
            <Button size="sm" variant="secondary" onPress={() => onGrades(gradesOf)}>
              <Table2 size={15} aria-hidden="true" />
              Lançar notas
            </Button>
            <Button size="sm" variant="secondary" onPress={onWeek}>
              <CalendarDays size={15} aria-hidden="true" />
              Ver a semana
            </Button>
          </nav>
        </div>
        <img src={{ manha: morning, tarde: afternoon, noite: night }[light]} alt="" />
      </section>

      <LessonTile now={now} onClassroom={onClassroom} />
      <NeedsYou
        term={term}
        pending={pending}
        grades={grades}
        classes={classes}
        onGrades={onGrades}
        onStudent={onStudent}
      />
      <NumberTiles
        term={term}
        pending={pending}
        onGrades={() => onGrades(gradesOf)}
        onWeek={onWeek}
      />

      <Tile
        title="Seu dia"
        note={plural(lessons.length, 'aula', 'aulas')}
        className="th-agenda"
        action={
          <button type="button" className="th-link" onClick={onWeek}>
            Semana inteira
          </button>
        }
      >
        <DayLine now={now} lessons={lessons} onClass={onClassroom} />
      </Tile>

      {term.week ? (
        <>
          <LiveClassroom
            group={group}
            students={students}
            term={term}
            onOpen={(lens) => onClassroom(group.id, lens)}
          />
          <QuickMarks
            group={quick}
            students={quick ? grades[quick.id]! : []}
            onSetMark={onSetMark}
            onHold={setHeldClass}
            onSheet={() => onGrades(quick?.id ?? classId)}
          />
        </>
      ) : null}

      <Tile
        title="Suas turmas"
        note={subjects ? undefined : classes.length}
        className="th-classes"
        action={subjects}
      >
        <div>
          {classes.map((item, index) => (
            <ClassTile
              key={item.id}
              group={item}
              students={grades[item.id]!}
              term={term}
              now={current?.group.id === item.id}
              small={many}
              delay={900 + index * 700}
              onClassroom={onClassroom}
              onGrades={onGrades}
            />
          ))}
        </div>
      </Tile>

      <HelpTile
        group={group}
        students={students}
        term={term}
        onAll={() => onClassroom(group.id, 'ajuda')}
        onStudent={(id) => onStudent(group.id, id)}
      />

      <Tile title="Mural" note="escola" className="th-board">
        <ul>
          {NOTICES.map(({ id, title, detail }) => (
            <li key={id}>
              <strong>{title}</strong>
              <span>{detail}</span>
            </li>
          ))}
          {DEADLINES.slice(0, phone ? 2 : 1).map(({ id, day, month, title, detail }) => (
            <li key={`prazo-${id}`} data-deadline="true">
              <time>
                <b>{day}</b>
                {month}
              </time>
              <p>
                <strong>{title}</strong>
                <span>{detail}</span>
              </p>
            </li>
          ))}
        </ul>
      </Tile>

      <button type="button" className="th-draw" onClick={onDraw}>
        <Shuffle aria-hidden="true" />
        <strong>Sortear aluno</strong>
        <span>do {group.label}, na sala em 3D</span>
      </button>
      <Reminders />
    </div>
  );
}
