import { Button, Drawer, Popover, Surface } from '@heroui/react';
import {
  Armchair,
  Bell,
  CalendarDays,
  House,
  LayoutGrid,
  LogOut,
  School,
  Table2,
} from 'lucide-react';
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { SCHOOL_LOGO_SRC_V1 } from '../../shared/brand/school-mark-v1';
import { DeskChoiceV1 } from '../../shared/ui/desk-v1';
import { Entrance } from '../entrance';
import { GradesPhone } from '../grades';
import {
  CLASSES,
  classOf,
  clock,
  DAY_NAMES,
  LESSONS,
  lessonsOn,
  NOTICES,
  TERMS,
  TODAY,
  type Grades,
  type Mark,
  type MarkId,
  type SchoolClass,
  type Student,
  type Term,
} from '../sample-data';
import { SUBJECTS, subjectObjects } from '../subjects';
import { Choices, ClosedTerm, toneOf } from '../ui';
import {
  AssistantBar,
  examplesFor,
  ReviewPanel,
  useAssistant,
  withShown,
  type Shown,
} from './assistant';
import { placeFor, nameOf, useBookings } from './bookings';
import { ClassRing, MarkBars } from './charts';
import { Classroom } from './classroom';
import { Finder } from './finder';
import { ClassPanel, StudentPanel, type SetMark } from './panels';
import { planOf, ROOM_VIEW } from './plans';
import type { Flying } from './school-map';
import { SCHOOL_MODEL, SCHOOL_ROOMS } from './school-rooms';
import { useSeating, type Seating } from './seating';
import { SeatingMap } from './seating-map';
import { Sheet } from './sheet';
import { withoutMark, type Lens } from './standing';
import { tipsFor } from './tips';
import { Today } from './today';
import { nextLesson, Week } from './week';
import './home.css';

/** The 3D comes only when it is opened. */
const SchoolMap = lazy(() => import('./school-map'));

const TABS = [
  ['hoje', 'Hoje', House],
  ['sala', 'Sala', Armchair],
  ['mapa', 'Mapa de Sala', LayoutGrid],
  ['notas', 'Notas', Table2],
  ['semana', 'Semana', CalendarDays],
] as const;
/** The school seen from above is a page too, so the phone's own back leaves it, but none of the bar's. */
type Tab = (typeof TABS)[number][0] | 'escola';
const LENSES: { id: Lens; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'ajuda', label: 'Precisam de ajuda' },
  { id: 'falta', label: 'Falta nota' },
  { id: 'regua', label: 'Régua' },
];
/** The same students in a trimester that has not opened: no grade yet. */
const NOT_OPEN: Grades = Object.fromEntries(
  CLASSES.map((group) => [
    group.id,
    group.students.map((student) => ({
      ...student,
      marks: { atividades: null, avaliacao: null, simulado: null },
    })),
  ]),
);
const SUBJECT_IDS = [...new Set(CLASSES.map((group) => group.subject))];
/** With many classes the subject is chosen on its own. */
const BY_SUBJECT = CLASSES.length > 8;
const TERM_OPTIONS = TERMS.map(({ name }, index) => ({
  id: String(index),
  name,
  node: (
    <span>
      {name.slice(0, 6)}
      <span>{name.slice(6)}</span>
    </span>
  ),
}));
const SUBJECT_OPTIONS = SUBJECT_IDS.map((id) => ({
  id,
  name: SUBJECTS[id].name,
  node: (
    <>
      <img src={subjectObjects(id)} alt="" />
      {SUBJECTS[id].name}
    </>
  ),
}));

const PHONE = matchMedia('(max-width: 759px)');
/** The pictures of the rooms the camera can fly to. */
const landingPlans = (phone: boolean) =>
  Object.keys(SCHOOL_ROOMS).map((room) => planOf(Number(room), phone ? 'phone' : 'door'));
const usePhone = () =>
  useSyncExternalStore(
    (changed) => {
      PHONE.addEventListener('change', changed);
      return () => PHONE.removeEventListener('change', changed);
    },
    () => PHONE.matches,
  );
const go = (tab: Tab | '') => {
  location.hash = tab;
};
/** The page in the address; an unknown one is the first. None is the door. */
const tabNow = (): Tab | null => {
  const hash = location.hash.slice(1);
  if (!hash) return null;
  if (hash === 'escola' && SCHOOL_MODEL) return hash;
  return TABS.find(([id]) => id === hash)?.[0] ?? 'hoje';
};
const lessonAt = (now: number) => {
  const lessons = lessonsOn(TODAY.weekday);
  return {
    current: lessons.find(({ start, end }) => start <= now && now < end),
    next: lessons.find(({ start }) => start > now),
  };
};
/** When the class is seen: now, or the day and time of its next lesson. */
const whenOf = (group: string, now: number) => {
  const { current } = lessonAt(now);
  if (current?.group.id === group)
    return { text: `Em aula agora, até ${clock(current.end)}`, now: true };
  const next = LESSONS.filter((lesson) => lesson.group.id === group).find(
    ({ weekday, end }) => weekday * 1440 + end > TODAY.weekday * 1440 + now,
  );
  if (!next) return { text: '', now: false };
  const day = next.weekday === TODAY.weekday ? 'hoje' : DAY_NAMES[next.weekday]!.split('-')[0];
  return { text: `Próxima aula ${day}, ${clock(next.start)}`, now: false };
};

/** One mark typed, or all of a request: they go back together. */
type Change = { group: string; mark: MarkId; values: ReadonlyMap<string, Mark> };
const applied = (grades: Grades, { group, mark, values }: Change): Grades => ({
  ...grades,
  [group]: grades[group]!.map((item) =>
    values.has(item.id)
      ? { ...item, marks: { ...item.marks, [mark]: values.get(item.id)! } }
      : item,
  ),
});
/** The grades and what each change replaced, the last thirty, so the teacher can go back. */
function useGrades() {
  const [{ grades, changes }, setState] = useState(() => ({
    grades: Object.fromEntries(CLASSES.map((group) => [group.id, group.students])) as Grades,
    changes: [] as Change[],
  }));
  const setMarks = useCallback(
    (group: string, mark: MarkId, values: ReadonlyMap<string, Mark>) =>
      setState((before) => {
        const old = new Map(
          before.grades[group]!.filter(
            ({ id, marks }) => values.has(id) && values.get(id) !== marks[mark],
          ).map(({ id, marks }) => [id, marks[mark]]),
        );
        if (!old.size) return before;
        const last = before.changes.at(-1);
        // The digits of one mark are one change.
        const same =
          last?.group === group &&
          last.mark === mark &&
          last.values.size === 1 &&
          old.size === 1 &&
          last.values.has([...old.keys()][0]!);
        return {
          grades: applied(before.grades, { group, mark, values }),
          changes: same
            ? before.changes
            : [...before.changes.slice(-29), { group, mark, values: old }],
        };
      }),
    [],
  );
  const undo = () =>
    setState((before) => {
      const last = before.changes.at(-1);
      if (!last) return before;
      return { grades: applied(before.grades, last), changes: before.changes.slice(0, -1) };
    });
  const forget = () => setState((before) => ({ ...before, changes: [] }));
  return { grades, setMarks, undo: changes.length ? undo : undefined, forget };
}

function Notices() {
  return (
    <Popover>
      <Button
        isIconOnly
        size="sm"
        variant="ghost"
        className="tp-bell"
        aria-label="Avisos da escola"
      >
        <Bell size={17} />
        <i aria-hidden="true" />
      </Button>
      <Popover.Content placement="bottom end">
        <Popover.Dialog className="tp-notices">
          <Popover.Heading>Avisos da escola</Popover.Heading>
          {NOTICES.map((notice) => (
            <article key={notice.id}>
              <strong>{notice.title}</strong>
              <time>{notice.when}</time>
              <p>{notice.detail}</p>
            </article>
          ))}
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}

function Tabs({ tab, short = false }: Readonly<{ tab: Tab; short?: boolean }>) {
  return TABS.map(([id, name, Icon]) => (
    <button
      key={id}
      type="button"
      aria-current={id === tab ? 'page' : undefined}
      onClick={() => go(id)}
    >
      <Icon aria-hidden="true" />
      {short ? name.split(' ')[0] : name}
      {id === tab ? <i aria-hidden="true" /> : null}
    </button>
  ));
}

/** The class buttons: the subject's objects, and what is happening or missing in each. */
const classOptions = (classes: SchoolClass[], grades: Grades, term: Term, current?: string) =>
  classes.map((group) => {
    const missing = term.week ? withoutMark(grades[group.id]!, 'avaliacao') : 0;
    let badge: ReactNode = null;
    if (group.id === current) badge = <em data-now="true">Agora</em>;
    else if (missing) badge = <em title={`Faltam ${missing} notas da 1ª avaliação`}>{missing}</em>;
    return {
      id: group.id,
      name: `${group.label}, ${SUBJECTS[group.subject].name}`,
      node: (
        <>
          {BY_SUBJECT ? null : <img src={subjectObjects(group.subject)} alt="" />}
          <p>
            {group.label}
            <small>{SUBJECTS[group.subject].name}</small>
          </p>
          {badge}
        </>
      ),
    };
  });

/** Beside the sheet while no student is open: the class in numbers and the keys that help. */
function SheetPanel({
  students,
  term,
  onMark,
}: Readonly<{ students: Student[]; term: Term; onMark: (mark: MarkId) => void }>) {
  return (
    <aside className="desk-panel ts-panel" aria-label="A turma em números">
      <h2>A turma no trimestre</h2>
      <ClassRing students={students} term={term} />
      <h2>Por avaliação</h2>
      <MarkBars students={students} onMark={onMark} />
      <ul aria-label="Para digitar rápido">
        <li>
          <kbd>75</kbd> vira 7,5 sozinho
        </li>
        <li>
          <kbd>Enter</kbd> vai para o próximo aluno
        </li>
        <li>
          <kbd>N</kbd> marca “Não fez”
        </li>
      </ul>
    </aside>
  );
}

type ClassPageProps = Readonly<{
  group: SchoolClass;
  students: Student[];
  term: Term;
  phone: boolean;
  mark: MarkId;
  onMark: (mark: MarkId) => void;
  studentId: string | null;
  onStudent: (id: string | null) => void;
  /** Who sits where, as the teacher arranged it. */
  seating: Seating;
  /** The open student's marks, if one is. */
  studentPanel: ReactNode;
}>;

/** The class in its room, with how it is, or the open student, at the side. */
function ClassroomPage({
  group,
  students,
  term,
  phone,
  mark,
  onMark,
  studentId,
  onStudent,
  studentPanel,
  seating,
  when,
  lens,
  onLens,
  shown,
  review,
}: ClassPageProps &
  Readonly<{
    when: { text: string; now: boolean };
    lens: Lens;
    onLens: (lens: Lens) => void;
    shown: Shown | null;
    /** The grades that wait, one by one, in place of how the class is. */
    review: ReactNode;
  }>) {
  /** Whose name the mouse is over in the panel. */
  const [pointed, setPointed] = useState<string | null>(null);
  let side = studentPanel;
  if (!term.week)
    side = (
      <Surface className="tr-closed">
        <ClosedTerm term={term} />
      </Surface>
    );
  else if (review && (phone || !side)) side = review;
  else if (phone || !side)
    side = (
      <ClassPanel
        group={group}
        students={students}
        term={term}
        mark={mark}
        onMark={onMark}
        lens={lens}
        onLens={(next) => {
          onLens(next);
          if (phone) scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onPoint={setPointed}
        onStudent={(id) => {
          setPointed(null);
          onStudent(id);
        }}
        onSheet={() => go('notas')}
      />
    );
  return (
    <section className="tr-hero desk">
      <div className="tr-scene">
        <header>
          <h1 key={group.id} className="tr-letters">
            {group.label}
          </h1>
          <div className="tr-about">
            <strong>{SUBJECTS[group.subject].name}</strong>
            <p data-now={when.now}>{when.text}</p>
            {group.room ? <p>Sala {group.room}</p> : null}
          </div>
          {term.week ? (
            <div className="tr-lenses" data-off={shown !== null}>
              <DeskChoiceV1
                label="Ver na sala"
                strong
                items={LENSES}
                value={lens}
                onChange={onLens}
              />
            </div>
          ) : null}
        </header>
        <Classroom
          key={String(phone)}
          group={group}
          students={students}
          seating={seating}
          term={term}
          lens={lens}
          mark={mark}
          chosen={studentId}
          pointed={pointed}
          onStudent={onStudent}
          phone={phone}
          shown={shown}
        />
      </div>
      <div className="tr-side dark">{side}</div>
    </section>
  );
}

/** The class's grades: the sheet or, on a phone, also one student at a time. */
function GradesPage({
  group,
  students,
  term,
  phone,
  mark,
  onMark,
  onStudent,
  studentPanel,
  oneByOne,
  onOneByOne,
  onSetMark,
  onUndo,
  shown,
}: ClassPageProps &
  Readonly<{
    shown: Shown | null;
    oneByOne: boolean;
    onOneByOne: (on: boolean) => void;
    onSetMark: SetMark;
    onUndo?: () => void;
  }>) {
  if (oneByOne)
    return (
      <GradesPhone
        key={`${group.id}-${mark}`}
        students={students}
        mark={mark}
        onMarkId={onMark}
        onMark={(student, value) => onSetMark(student, mark, value)}
        onBack={() => onOneByOne(false)}
      />
    );
  if (!term.week)
    return (
      <div className="ts">
        <section className="ts-sheet ts-closed">
          <ClosedTerm term={term} />
        </section>
      </div>
    );
  /** The column of an assessment, from its bars. */
  const goTo = (id: MarkId) => {
    onMark(id);
    const fields = document.querySelectorAll<HTMLInputElement>(
      `.ts-sheet [data-mark-column="${id}"] .tp-field`,
    );
    ([...fields].find(({ value }) => !value) ?? fields[0])?.focus();
  };
  return (
    <div className="ts">
      <Sheet
        key={group.id}
        group={group}
        students={students}
        term={term}
        phone={phone}
        onSetMark={onSetMark}
        onStudent={onStudent}
        onMark={onMark}
        onUndo={onUndo}
        onOneByOne={() => onOneByOne(true)}
        shown={shown}
      />
      {phone ? null : (
        <div className="tr-side dark">
          {studentPanel ?? <SheetPanel students={students} term={term} onMark={goTo} />}
        </div>
      )}
    </div>
  );
}

/**
 * The teachers' portal opening on the lesson of now, on stage, with the classroom, the grade sheet
 * and the week in their own pages. Drawing only: invented people, nothing saved.
 */
export function HomePortal({ now }: Readonly<{ now: number }>) {
  const phone = usePhone();
  const [tab, setTab] = useState(tabNow);
  const { grades: saved, setMarks, undo, forget } = useGrades();
  const [classId, setClassId] = useState(() => {
    const { current, next } = lessonAt(now);
    return (current ?? next)?.group.id ?? CLASSES[0]!.id;
  });
  const [termAt, setTermAt] = useState('0');
  const [mark, setMark] = useState<MarkId>('avaliacao');
  const [lens, setLens] = useState<Lens>('todos');
  const [studentId, setStudentId] = useState<string | null>(null);
  const [oneByOne, setOneByOne] = useState(false);
  /** The page the school was opened from: the class chosen there opens on it. */
  const cameFrom = useRef<Tab>('sala');
  /** The camera is on its way over the school to this room or from it, with the room's page over it. */
  const [flying, setFlying] = useState<Flying | null>(null);
  /** Where in the flight it is: the page and the school change places at each end. */
  const [flight, setFlight] = useState<'in' | 'down' | 'out' | null>(null);
  /** The room the school rises from, when that room has no flight of its own. */
  const [risesFrom, setRisesFrom] = useState<number>();
  /** The class whose room it flew to: its picture does not come closer again. */
  const [flownTo, setFlownTo] = useState('');
  const bars = useRef<HTMLElement>(null);
  useEffect(() => {
    const change = () => {
      const next = tabNow();
      setTab(next);
      if (next !== 'sala') {
        setFlying(null);
        setFlight(null);
      }
      setStudentId(null);
      setOneByOne(false);
      scrollTo(0, 0);
    };
    addEventListener('hashchange', change);
    return () => removeEventListener('hashchange', change);
  }, []);
  const inside = tab !== null;
  useLayoutEffect(() => {
    const element = bars.current;
    if (!element) return;
    const watch = new ResizeObserver(() =>
      document.documentElement.style.setProperty('--bars', `${element.offsetHeight}px`),
    );
    watch.observe(element);
    return () => watch.disconnect();
  }, [inside]);
  const group = classOf(classId);
  const seating = useSeating(group);
  const bookings = useBookings();
  /** The lesson chosen in the week. */
  const [lesson, setLesson] = useState(() => nextLesson(now));
  const term = TERMS[Number(termAt)]!;
  const assistant = useAssistant({
    grades: saved,
    group,
    term,
    mark,
    page: tab ?? 'hoje',
    onOpen: (to) => {
      if (to.group !== classId) {
        setClassId(to.group);
        forget();
      }
      if (to.mark) setMark(to.mark);
      setLens(to.lens ?? 'todos');
      setStudentId(to.student ?? null);
      if (to.page && to.page !== tab) go(to.page);
    },
    onSave: setMarks,
    onUndo: undo,
    onBook: (wish, target, weekday) => {
      const place = placeFor(bookings, wish, { group: target.id, weekday, now });
      const on = weekday === null ? 'esta semana' : `na ${DAY_NAMES[weekday]!.split('-')[0]}`;
      if (place === 'none') return { line: `O ${target.label} não tem mais aula sua ${on}.` };
      if (place === 'taken')
        return { line: `Já está tudo reservado nas aulas do ${target.label} ${on}.` };
      bookings.book(place.resource, place.lesson, true);
      setLesson(place.lesson);
      go('semana');
      const day = DAY_NAMES[place.lesson.weekday]!.split('-')[0];
      return {
        line: `Reservado: ${nameOf(place.resource)} para o ${target.label}, ${day}, ${clock(place.lesson.start)}.`,
        undo: () => bookings.book(place.resource, place.lesson, false),
      };
    },
  });
  const { shown: asked } = assistant;
  /** While the request is read or its answer is on the page. */
  const held = asked !== null || (assistant.answer.kind !== 'rest' && !assistant.answer.tip);
  useEffect(() => {
    if (phone && tab === 'sala' && held)
      document.querySelector('.tr-room')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [phone, tab, held]);
  const { answer, drop } = assistant;
  useEffect(() => {
    if (answer.tip || (tab !== 'sala' && answer.stays)) drop();
  }, [tab]);
  /** The grade that cannot go in is brought to sight in the sheet. */
  const wrong = asked?.wrong.size ?? 0;
  useEffect(() => {
    if (tab === 'notas' && wrong && !assistant.answer.line)
      document
        .querySelector('[data-waiting="wrong"]')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [tab, wrong, assistant.answer.line]);
  if (!tab) return <Entrance now={now} onEnter={() => go('hoje')} />;

  /** With the grades that wait already in their places. */
  const grades = withShown(saved, asked);
  const setMarkHere: SetMark = (student, id, value) => {
    if (assistant.waits(classId, id)) return assistant.fix(student, value);
    const waiting = saved[classId]!.filter(({ marks }) => marks[id] === null);
    setMarks(classId, id, new Map([[student, value]]));
    if (value !== null && waiting.length === 1 && waiting[0]!.id === student)
      assistant.finished(group.label, id);
  };
  const here = asked?.group === classId ? asked : null;
  const shown = term.week ? grades : NOT_OPEN;
  const students = shown[group.id]!;
  const classes = BY_SUBJECT ? CLASSES.filter(({ subject }) => subject === group.subject) : CLASSES;
  const current = lessonAt(now).current?.group.id;
  const typing = phone && tab === 'notas' && oneByOne && term.week !== null;
  const besideRoom = !phone && (tab === 'sala' || tab === 'notas');
  /** The day and the week are of every class. */
  const everyClass = tab === 'hoje' || tab === 'semana' || tab === 'escola';

  const pickClass = (id: string) => {
    setClassId(id);
    setStudentId(null);
    forget();
    if (lens === 'regua') setLens('todos');
  };
  const pickLens = (next: Lens) => {
    setLens(next);
    setStudentId(null);
  };
  const openStudent = (id: string, student: string) => {
    pickClass(id);
    setStudentId(student);
  };
  const openClassroom = (id: string, next: Lens = 'todos') => {
    pickClass(id);
    setLens(next);
    go('sala');
  };
  const openGrades = (id: string) => {
    pickClass(id);
    go('notas');
  };
  const student = students.find(({ id }) => id === studentId);
  const studentPanel = student ? (
    <StudentPanel
      group={group}
      student={student}
      students={students}
      term={term}
      onSetMark={setMarkHere}
      onStudent={setStudentId}
      onClose={besideRoom ? () => setStudentId(null) : undefined}
    />
  ) : null;
  const subjectChoices = BY_SUBJECT ? (
    <Choices
      label="Matéria"
      className="tp-choices--subjects"
      value={group.subject}
      options={SUBJECT_OPTIONS}
      onChange={(subject) => {
        const same = CLASSES.filter((item) => item.subject === subject);
        pickClass((same.find(({ label }) => label === group.label) ?? same[0]!).id);
      }}
    />
  ) : undefined;
  const termChoices = (
    <Choices
      label="Trimestre"
      className="tp-choices--terms"
      value={termAt}
      options={TERM_OPTIONS}
      onChange={(next) => {
        setTermAt(next);
        pickLens('todos');
      }}
    />
  );
  const finder = (
    <Finder grades={grades} onClass={(id) => openClassroom(id)} onStudent={openStudent} />
  );

  /** The room's own picture, for the camera to fly to; none while the class has no room. */
  const landingOf = ({ room }: SchoolClass) =>
    // The preview's other ways of seeing a room have their own cameras.
    room === undefined || (!phone && ROOM_VIEW !== 'door')
      ? null
      : { plan: planOf(room, phone ? 'phone' : 'door'), phone };
  const openSchool = () => {
    if (flying) return;
    cameFrom.current = tab === 'hoje' ? 'sala' : tab;
    const from = tab === 'sala' && !held ? landingOf(group) : null;
    if (from) {
      pickLens('todos');
      setFlownTo(classId);
      setFlying({ way: 'out', ...from });
      return;
    }
    setRisesFrom(tab === 'sala' ? group.room : undefined);
    go('escola');
  };
  const schoolButton = SCHOOL_MODEL ? (
    <Button
      size="sm"
      className="sm-open"
      isIconOnly={!everyClass}
      aria-label="Ver as turmas na escola"
      data-waiting={flying?.way === 'out' && !flight}
      onPress={openSchool}
    >
      <School size={16} aria-hidden="true" />
      {everyClass ? 'Na escola' : null}
    </Button>
  ) : null;

  const shared = {
    group,
    students,
    term,
    phone,
    mark,
    studentId,
    studentPanel,
    seating: seating.seating,
  };
  let page: ReactNode;
  if (tab === 'sala')
    page = (
      <ClassroomPage
        key={termAt}
        {...shared}
        when={whenOf(classId, now)}
        lens={lens}
        onLens={pickLens}
        onMark={setMark}
        onStudent={(id) =>
          id && here?.doubt?.students.includes(id) ? assistant.choose(id) : setStudentId(id)
        }
        shown={here}
        review={
          here && here.marks.size + here.wrong.size > 0 ? (
            <ReviewPanel
              group={group}
              students={students}
              saved={saved[classId]!}
              shown={here}
              onSetMark={setMarkHere}
            />
          ) : null
        }
      />
    );
  else if (tab === 'notas')
    page = (
      <GradesPage
        {...shared}
        oneByOne={typing}
        onOneByOne={setOneByOne}
        onMark={setMark}
        onStudent={setStudentId}
        onSetMark={setMarkHere}
        onUndo={undo && assistant.undo}
        shown={here}
      />
    );
  else if (tab === 'mapa')
    page = (
      <SeatingMap key={group.label} group={group} students={students} phone={phone} {...seating} />
    );
  else if (tab === 'escola') page = null;
  else if (tab === 'semana')
    page = (
      <Week
        now={now}
        phone={phone}
        picked={lesson}
        bookings={bookings}
        onPick={setLesson}
        onClassroom={openClassroom}
      />
    );
  else
    page = (
      <Today
        now={now}
        grades={shown}
        term={term}
        classes={classes}
        subjects={subjectChoices}
        school={schoolButton}
        finder={phone ? finder : null}
        onPick={pickClass}
        onClassroom={openClassroom}
        onGrades={openGrades}
        onWeek={() => go('semana')}
        onStudent={openStudent}
      />
    );
  const examples = examplesFor(group, students, term);
  const almost = examples.find(({ id }) => id === 'quase');
  const tips = tipsFor({
    now,
    page: tab,
    group,
    grades: shown,
    term,
    onClassroom: openClassroom,
    onGrades: openGrades,
    onStudent: (id, who) => {
      openStudent(id, who);
      go('sala');
    },
    onWeek: () => go('semana'),
    onAlmost: () => almost && void assistant.ask(almost.text, almost.answer),
  });
  /** Over the page of the room it lands on, until the room is in sight. */
  const school =
    SCHOOL_MODEL && (tab === 'escola' || (flying && tab === 'sala')) ? (
      <Suspense fallback={null}>
        <SchoolMap
          key={group.subject}
          classes={classes}
          open={group}
          current={current}
          subjects={subjectChoices}
          onClass={(id) => {
            pickClass(id);
            go(cameFrom.current);
          }}
          plans={landingPlans(phone)}
          flying={flying}
          risesFrom={risesFrom}
          onFly={(to) => {
            const landing = cameFrom.current === 'sala' ? landingOf(to) : null;
            if (!landing) return false;
            pickClass(to.id);
            setLens('todos');
            setFlownTo(to.id);
            setFlying({ way: 'in', ...landing });
            setFlight('in');
            go('sala');
            return true;
          }}
          onTakeOff={() => setFlight('out')}
          onLanded={() => {
            if (flying?.way === 'out') return go('escola');
            setFlight('down');
            setTimeout(() => {
              setFlying(null);
              setFlight(null);
            }, 300);
          }}
          onClose={() => (history.length > 1 ? history.back() : go('sala'))}
        />
      </Suspense>
    ) : null;
  return (
    <div
      className="tp-app tr"
      data-page={tab}
      data-flight={flight ?? undefined}
      data-flown={flownTo === classId}
      data-typing={typing}
      style={toneOf(group.subject)}
    >
      <header className="th-top shell-topbar" ref={bars}>
        {typing ? null : (
          <div className="th-bar">
            <button
              type="button"
              className="th-brand"
              aria-label="Portal do Professor"
              onClick={() => go('hoje')}
            >
              <img src={SCHOOL_LOGO_SRC_V1} alt="" width={32} height={32} />
              <span>Portal do Professor</span>
            </button>
            {phone ? null : (
              <>
                <nav className="th-tabs" aria-label="Páginas">
                  <Tabs tab={tab} />
                </nav>
                {finder}
                {termChoices}
              </>
            )}
            <Notices />
            <Button isIconOnly size="sm" variant="ghost" aria-label="Sair" onPress={() => go('')}>
              <LogOut size={17} />
            </Button>
          </div>
        )}
        {typing || (everyClass && !phone) ? null : (
          <div className="tp-where" data-subjects={BY_SUBJECT && !everyClass}>
            {everyClass ? null : (
              <>
                {subjectChoices}
                {schoolButton}
                <Choices
                  label="Turma"
                  className="tp-choices--classes tr-classes"
                  options={classOptions(classes, saved, term, current)}
                  value={classId}
                  onChange={pickClass}
                />
              </>
            )}
            {phone && tab !== 'mapa' && tab !== 'escola' ? termChoices : null}
          </div>
        )}
      </header>

      <main>
        {page}
        {school}
      </main>
      {typing || tab === 'escola' ? null : (
        <AssistantBar
          assistant={assistant}
          grades={grades}
          examples={examples}
          tips={tips}
          greets={tab === 'hoje'}
        />
      )}
      {phone && !typing ? (
        <nav className="tp-bar" aria-label="Páginas">
          <Tabs tab={tab} short />
        </nav>
      ) : null}
      <Drawer.Backdrop
        isOpen={!besideRoom && studentPanel !== null && !typing}
        onOpenChange={(open) => !open && setStudentId(null)}
      >
        <Drawer.Content placement={phone ? 'bottom' : 'right'}>
          <Drawer.Dialog className="desk tr-drawer" aria-label="Ficha do aluno">
            {phone ? <Drawer.Handle /> : null}
            <Drawer.CloseTrigger aria-label="Fechar" />
            <Drawer.Body>{studentPanel}</Drawer.Body>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </div>
  );
}
