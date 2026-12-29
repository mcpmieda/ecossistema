import { Button } from '@heroui/react';
import { Check, Plus } from 'lucide-react';
import { useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { greetingAt, lightAt } from '../entrance';
import type { Grades } from '../portal';
import {
  clock,
  DAY_NAMES,
  lessonsOn,
  TEACHER,
  TODAY,
  type Lesson,
  type SchoolClass,
  type Student,
  type Term,
} from '../sample-data';
import { SUBJECTS, subjectObjects } from '../subjects';
import { Face } from '../ui';
import mug from './assets/caneca.webp';
import morning from './assets/escola-manha.webp';
import night from './assets/escola-noite.webp';
import afternoon from './assets/escola-tarde.webp';
import { drawFacts, factsOf } from './facts';
import { LiveTile } from './live-tile';
import { LitRoom, Stage, type Act, type Scene } from './stage';
import {
  byShare,
  firstName,
  short,
  standingOf,
  withoutMark,
  type Lens,
  type Standing,
} from './standing';

const SCHOOLS = { manha: morning, tarde: afternoon, noite: night } as const;
/** The live tiles take turns: one of them changes at a time. */
const TURN_MS = 5000;
/** The faces that fit in one line. */
const HELP_SHOWN = 5;
/** With more classes than this the tiles get smaller. */
const MANY_CLASSES = 8;

/** A part of the page: its name and what it holds. */
function Part({
  title,
  action,
  className,
  children,
}: Readonly<{
  title: string;
  action?: ReactNode;
  className: string;
  children: ReactNode;
}>) {
  return (
    <section className={`th-part ${className}`}>
      <header>
        <h2>{title}</h2>
        {action}
      </header>
      {children}
    </section>
  );
}

const lessonState = (lesson: Lesson, now: number) => {
  if (lesson.end <= now) return 'past';
  return lesson.start <= now ? 'now' : 'next';
};
/** How much of a lesson has gone by, from 0 to 1. */
const doneShare = ({ start, end }: Lesson, now: number) =>
  Math.min(1, Math.max(0, (now - start) / (end - start)));
/** When a lesson is, against the clock. */
function timeOf(lesson: Lesson, now: number): { tag: string; hours: string } {
  const hours = `${clock(lesson.start)} às ${clock(lesson.end)}`;
  if (lesson.weekday !== TODAY.weekday) return { tag: 'Amanhã', hours };
  const state = lessonState(lesson, now);
  if (state !== 'now') return { tag: state === 'past' ? 'Já foi' : 'Hoje', hours };
  const left = Math.max(1, Math.ceil(lesson.end - now));
  return {
    tag: 'Agora',
    hours: `${left === 1 ? 'Falta 1' : `Faltam ${left}`} min, até ${clock(lesson.end)}`,
  };
}

/** The day at the foot of the stage, like the bar of a film: a thin line for each half of it, the
 * lessons on it at the real times and a dot where the day is. A lesson chosen here goes on stage. */
const SHIFTS = [
  { name: 'Manhã', start: 7 * 60, end: 11 * 60 + 45 },
  { name: 'Tarde', start: 13 * 60 + 15, end: 18 * 60 },
];
function DayLine({
  now,
  lessons,
  shown,
  onLesson,
}: Readonly<{ now: number; lessons: Lesson[]; shown: Lesson; onLesson: (id: string) => void }>) {
  return (
    <section className="th-day" aria-label="Seu dia">
      {SHIFTS.map(({ name, start, end }) => {
        const at = (minute: number) => ((minute - start) / (end - start)) * 100;
        const gone = Math.min(100, Math.max(0, at(now)));
        return (
          <div key={name} className="th-shift" style={{ '--gone': `${gone}%` } as CSSProperties}>
            {lessons
              .filter((lesson) => lesson.start >= start - 5 && lesson.end <= end + 5)
              .map((lesson) => (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => onLesson(lesson.id)}
                  aria-pressed={lesson === shown}
                  title={`${clock(lesson.start)} às ${clock(lesson.end)}`}
                  aria-label={`${lesson.group.label}, ${SUBJECTS[lesson.group.subject].name}, ${clock(lesson.start)} às ${clock(lesson.end)}`}
                  data-when={lessonState(lesson, now)}
                  style={
                    {
                      left: `${at(lesson.start)}%`,
                      width: `${at(lesson.end) - at(lesson.start)}%`,
                      '--done': `${doneShare(lesson, now) * 100}%`,
                    } as CSSProperties
                  }
                >
                  <strong>{lesson.group.label}</strong>
                </button>
              ))}
            {gone > 0 && gone < 100 ? <i aria-hidden="true" /> : null}
          </div>
        );
      })}
    </section>
  );
}

const FIRST_REMINDERS = [
  { id: 1, text: 'Levar os mapas para o 8A', done: false },
  { id: 2, text: 'Corrigir a redação do 7D', done: true },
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
  const change = (id: number) =>
    setList(list.map((item) => (item.id === id ? { ...item, done: !item.done } : item)));
  return (
    <Part title="Meus lembretes" className="th-notes">
      <ul>
        {list.map(({ id, text: note, done }) => (
          <li key={id} data-done={done}>
            <label>
              <input type="checkbox" checked={done} onChange={() => change(id)} />
              <i aria-hidden="true">{done ? <Check /> : null}</i>
              {note}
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
    </Part>
  );
}

/** One class: its subject's objects, then how many marks it waits for, then who needs help. */
function ClassTile({
  group,
  students,
  term,
  now,
  every,
  delay,
  onClassroom,
  onGrades,
}: Readonly<{
  group: SchoolClass;
  students: Student[];
  term: Term;
  now: boolean;
  every: number;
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
        <strong>{value}</strong>
        <b>{text}</b>
        <small>{group.label}</small>
      </span>
    ),
  });
  return (
    <LiveTile
      label={`${group.label}, ${SUBJECTS[group.subject].name}: ${missing || 'nenhuma'} por lançar, ${needHelp} em alerta`}
      every={every}
      delay={delay}
      onOpen={(face) => {
        if (face === 'notas') onGrades(group.id);
        else onClassroom(group.id, face === 'ajuda' ? 'ajuda' : 'todos');
      }}
      faces={[
        {
          id: 'capa',
          node: (
            <span className="th-poster">
              <img src={subjectObjects(group.subject)} alt="" />
              {now ? <em>Agora</em> : null}
              <strong>{group.label}</strong>
              <span>{SUBJECTS[group.subject].name}</span>
            </span>
          ),
        },
        ...(missing ? [count('notas', missing, 'sem nota')] : []),
        ...(needHelp ? [count('ajuda', needHelp, 'em alerta')] : []),
      ]}
    />
  );
}

/** Who needs help the most, each with what is missing. */
function HelpFaces({
  needHelp,
  onStudent,
}: Readonly<{
  needHelp: { student: Student; standing: Standing }[];
  onStudent: (id: string) => void;
}>) {
  return (
    <ul className="th-faces">
      {needHelp.slice(0, HELP_SHOWN).map(({ student, standing }) => (
        <li key={student.id}>
          <button
            type="button"
            onClick={() => onStudent(student.id)}
            aria-label={`${student.name}, ${standing.reason}`}
          >
            <Face name={student.name} tint={student.number} size="sm" />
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
  );
}

/** The page the teacher opens on: the lesson of now on stage, the day on its line and, under them,
 * the classes and the teacher's own notes. */
export function Today({
  now,
  grades,
  term,
  classes,
  subjects,
  school,
  finder,
  onPick,
  onClassroom,
  onGrades,
  onWeek,
  onStudent,
}: Readonly<{
  now: number;
  grades: Grades;
  term: Term;
  /** Those in the tiles: all of them or, for whoever has the same class in more than one subject, the
   * ones of the subject chosen in `subjects`. */
  classes: SchoolClass[];
  subjects?: ReactNode;
  /** Opens the school, where each class is in its room. */
  school: ReactNode;
  /** On a phone, whose top bar has no room for it. */
  finder: ReactNode;
  /** The class on stage is the one the other pages open on. */
  onPick: (group: string) => void;
  onClassroom: (group: string, lens?: Lens) => void;
  onGrades: (group: string) => void;
  onWeek: () => void;
  onStudent: (group: string, student: string) => void;
}>) {
  /** The lesson the teacher put on stage, and the one it took the place of; without one, the lesson
   * of now or the next. */
  const [{ chosen, before }, setOnStage] = useState<{ chosen?: string; before?: Lesson }>({});
  const [order] = useState(drawFacts);
  const lessons = lessonsOn(TODAY.weekday);
  const current = lessons.find(({ start, end }) => start <= now && now < end);
  const lesson =
    lessons.find(({ id }) => id === chosen) ??
    current ??
    lessons.find(({ start }) => start > now) ??
    lessonsOn(TODAY.weekday + 1)[0]!;
  const light = lightAt(now);
  const facts = factsOf({
    order,
    grades,
    term,
    onClassroom,
    onGrades,
    onStudent,
    onWeek,
  }).map((fact): Scene => ({
    ...fact,
    look: 'escola',
    picture: <img className="th-object" src={SCHOOLS[light]} alt="" />,
  }));
  const actOf = (shown: Lesson): Act => {
    const { group } = shown;
    const students = grades[group.id]!;
    const { tag, hours } = timeOf(shown, now);
    const needHelp = students
      .map((student) => ({ student, standing: standingOf(student, term) }))
      .filter(({ standing }) => standing.needsHelp)
      .sort((a, b) => byShare(a.standing, b.standing));
    const scenes: Scene[] = [
      {
        id: 'aula',
        look: 'aula',
        big: group.label,
        name: tag.toLowerCase(),
        picture: (
          <img className="th-object" src={subjectObjects(group.subject)} alt="" decoding="async" />
        ),
        children: (
          <>
            <em data-now={shown === current}>{tag}</em>
            <h2>
              <span>{group.label}, </span>
              {SUBJECTS[group.subject].name}
            </h2>
            <p>{hours}</p>
            <div>
              <Button size="sm" onPress={() => onClassroom(group.id)}>
                Abrir a sala
              </Button>
              <Button size="sm" variant="secondary" onPress={() => onGrades(group.id)}>
                Lançar notas
              </Button>
            </div>
          </>
        ),
      },
      ...(term.week
        ? [
            {
              id: 'ajuda',
              look: 'ajuda',
              big: String(needHelp.length),
              name: 'em alerta',
              picture: <LitRoom students={students} term={term} />,
              children: (
                <>
                  <h2>em alerta no {group.label}</h2>
                  <HelpFaces needHelp={needHelp} onStudent={(id) => onStudent(group.id, id)} />
                  <Button size="sm" onPress={() => onClassroom(group.id, 'ajuda')}>
                    Ver na sala
                  </Button>
                </>
              ),
            } satisfies Scene,
          ]
        : []),
    ];
    return { id: `${shown.id} ${term.name}`, scenes, facts };
  };
  return (
    <div className="th-page">
      <Stage
        act={actOf(lesson)}
        past={before && actOf(before)}
        light={light}
        chosen={chosen !== undefined}
      >
        <h1>
          {greetingAt(now)}, {TEACHER.first}
        </h1>
        <p>
          {DAY_NAMES[TODAY.weekday]},{' '}
          {TODAY.date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}, {clock(now)}
        </p>
      </Stage>
      <DayLine
        now={now}
        lessons={lessons}
        shown={lesson}
        onLesson={(id) => {
          setOnStage({ chosen: id, before: lesson });
          onPick(lessons.find((item) => item.id === id)!.group.id);
        }}
      />
      <div className="th-work" data-many={classes.length > MANY_CLASSES}>
        {finder}
        <Part
          title="Suas turmas"
          className="th-classes"
          action={
            <>
              {school}
              {subjects}
            </>
          }
        >
          <div>
            {classes.map((item, index) => (
              <ClassTile
                key={item.id}
                group={item}
                students={grades[item.id]!}
                term={term}
                now={current?.group.id === item.id}
                every={TURN_MS * classes.length}
                delay={TURN_MS * (index + 1)}
                onClassroom={onClassroom}
                onGrades={onGrades}
              />
            ))}
          </div>
        </Part>
        <Reminders />
      </div>
    </div>
  );
}
