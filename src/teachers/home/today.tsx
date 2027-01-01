import { Button } from '@heroui/react';
import { Check, Plus } from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from 'react';
import { greetingAt, lightAt } from '../entrance';
import {
  clock,
  comingLessons,
  DAY_NAMES,
  lessonsToday,
  longDay,
  pointsText,
  SCHOOL,
  takesGrades,
  whenIs,
  type ClassTerm,
  type Coming,
  type Grades,
  type Lesson,
  type SchoolClass,
  type Student,
} from '../school';
import { SchoolPicture } from '../school-picture';
import { inPlaceOf, saveChange } from '../server';
import { subjectName, subjectObjects } from '../subjects';
import { Face } from '../ui';
import mug from './assets/caneca.webp';
import { drawFacts, factsOf } from './facts';
import { LiveTile } from './live-tile';
import { LitRoom, Stage, type Act, type Scene } from './stage';
import { byShare, firstName, standingOf, stillToType, type Lens, type Standing } from './standing';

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
function timeOf(coming: Coming, now: number): { tag: string; hours: string } {
  const { lesson, away } = coming;
  const hours = `${clock(lesson.start)} às ${clock(lesson.end)}`;
  if (away) return { tag: whenIs(coming), hours };
  const state = lessonState(lesson, now);
  if (state !== 'now') return { tag: state === 'past' ? 'Já foi' : 'Hoje', hours };
  const left = Math.max(1, Math.ceil(lesson.end - now));
  return {
    tag: 'Agora',
    hours: `${left === 1 ? 'Falta' : 'Faltam'} ${left} min, até ${clock(lesson.end)}`,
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
}: Readonly<{ now: number; lessons: Lesson[]; shown?: Lesson; onLesson: (id: string) => void }>) {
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
                  aria-label={`${lesson.group.label}, ${subjectName(lesson.group.subject)}, ${clock(lesson.start)} às ${clock(lesson.end)}`}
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

/** What fits in the tile. */
const REMINDERS = 6;
/** The school does not have them as they are here, whatever page is open. */
let areAway = false;
/** The teacher's own notes. */
function Reminders() {
  const [list, setList] = useState(() =>
    SCHOOL.reminders.map((reminder, id) => ({ id, ...reminder })),
  );
  const [text, setText] = useState('');
  const [isAway, setAway] = useState(areAway);
  const next = useRef(SCHOOL.reminders.length);
  const keep = async (now: typeof list) => {
    setList(now);
    SCHOOL.reminders = now.map(({ text: note, done }) => ({ text: note, done }));
    const change = { operation: 'reminders', reminders: SCHOOL.reminders } as const;
    areAway = (await saveChange(change).catch(() => null))?.state !== 'saved';
    setAway(areAway);
  };
  useEffect(() => {
    if (areAway) void keep(list);
  }, []);
  useEffect(() => {
    if (!isAway) return;
    const again = () => void keep(list);
    addEventListener('online', again);
    return () => removeEventListener('online', again);
  }, [isAway, list]);
  // A new one takes the place of the oldest that is done, never of one still to do.
  const room = list.length < REMINDERS ? list : list.filter(({ done }) => !done);
  const isFull = room.length === REMINDERS;
  const add = (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim() || isFull) return;
    next.current += 1;
    const others = [...list];
    if (list.length === REMINDERS) others.splice(list.map(({ done }) => done).lastIndexOf(true), 1);
    void keep([{ id: next.current, text: text.trim(), done: false }, ...others]);
    setText('');
  };
  const change = (id: number) =>
    void keep(list.map((item) => (item.id === id ? { ...item, done: !item.done } : item)));
  return (
    <Part title="Meus lembretes" className="th-notes">
      {/* They are only of the teacher (BN-DEC-157). */}
      <ul data-robot="off">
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
          placeholder={isFull ? 'Marque um como feito' : 'Anotar algo'}
          aria-label="Anotar algo"
          disabled={isFull}
          maxLength={60}
        />
        <Button isIconOnly size="sm" type="submit" aria-label="Guardar lembrete">
          <Plus size={17} />
        </Button>
      </form>
      {isAway ? <output>Sem conexão: ainda não foi guardado</output> : null}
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
  term: ClassTerm;
  now: boolean;
  every: number;
  delay: number;
  onClassroom: (id: string, lens?: Lens) => void;
  onGrades: (id: string) => void;
}>) {
  const missing = stillToType(group, students, term);
  const needHelp = students.filter((student) => standingOf(student, term).needsHelp).length;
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
      label={`${group.label}, ${subjectName(group.subject)}: ${missing || 'nenhuma'} por lançar, ${needHelp} em alerta`}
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
              <span>{subjectName(group.subject)}</span>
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
            <Face student={student} size="sm" />
            <span>{firstName(student)}</span>
            <small>
              {standing.level === 'below'
                ? `−${pointsText(standing.missing)}`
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
  termOf,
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
  /** The trimester chosen, as each class has it. */
  termOf: (group: string) => ClassTerm;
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
  const [{ chosen, before }, setOnStage] = useState<{ chosen?: string; before?: Coming }>({});
  const [order] = useState(drawFacts);
  const lessons = lessonsToday();
  const current = lessons.find(({ start, end }) => start <= now && now < end);
  const ahead = comingLessons(now);
  const picked = lessons.find(({ id }) => id === chosen);
  const day = ahead.find(({ away }) => away === 0)?.day ?? '';
  const coming: Coming | undefined = picked ? { lesson: picked, day, away: 0 } : ahead[0];
  const light = lightAt(now);
  const facts = factsOf({
    now,
    order,
    grades,
    termOf,
    onClassroom,
    onGrades,
    onStudent,
    onWeek,
  }).map((fact): Scene => ({
    ...fact,
    look: 'escola',
    picture: <SchoolPicture light={light} className="th-object th-school" />,
  }));
  const actOf = (seen: Coming): Act => {
    const { group } = seen.lesson;
    const term = termOf(group.id);
    const students = grades[group.id]!;
    const { tag, hours } = timeOf(seen, now);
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
            <em data-now={seen.lesson === current}>{tag}</em>
            <h2>
              <span>{group.label}, </span>
              {subjectName(group.subject)}
            </h2>
            <p>{hours}</p>
            <div>
              <Button size="sm" onPress={() => onClassroom(group.id)}>
                Abrir a sala
              </Button>
              <Button size="sm" variant="secondary" onPress={() => onGrades(group.id)}>
                {takesGrades(term, group) ? 'Lançar' : 'Ver'} notas
              </Button>
            </div>
          </>
        ),
      },
      ...(needHelp.length
        ? [
            {
              id: 'ajuda',
              look: 'ajuda',
              big: String(needHelp.length),
              name: 'em alerta',
              picture: <LitRoom group={group} students={students} term={term} />,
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
    return { id: `${seen.day} ${seen.lesson.id} ${term.name}`, scenes, facts };
  };
  return (
    <div className="th-page">
      <Stage
        act={coming ? actOf(coming) : { id: 'escola', scenes: [], facts }}
        past={before && actOf(before)}
        light={light}
        chosen={chosen !== undefined}
      >
        <h1>
          {greetingAt(now)}, {SCHOOL.teacher.first}
        </h1>
        <p>
          {DAY_NAMES[SCHOOL.today.weekday]}, {longDay(SCHOOL.today.date)}, {clock(now)}
        </p>
      </Stage>
      {lessons.length ? (
        <DayLine
          now={now}
          lessons={lessons}
          shown={coming?.away === 0 ? coming.lesson : undefined}
          onLesson={(id) => {
            setOnStage({ chosen: id, before: coming });
            onPick(lessons.find((item) => item.id === id)!.group.id);
          }}
        />
      ) : null}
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
                term={termOf(item.id)}
                now={current?.group.id === item.id}
                every={TURN_MS * classes.length}
                delay={TURN_MS * (index + 1)}
                onClassroom={onClassroom}
                onGrades={onGrades}
              />
            ))}
          </div>
        </Part>
        {inPlaceOf() ? null : <Reminders />}
      </div>
    </div>
  );
}
