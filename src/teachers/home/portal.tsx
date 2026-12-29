import { Avatar, Button, Drawer, Popover, Surface } from '@heroui/react';
import {
  Armchair,
  Bell,
  CalendarDays,
  House,
  LayoutGrid,
  LogOut,
  School,
  Table2,
  X,
} from 'lucide-react';
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { teacherPhotoSrcV1, type TeachersPortalV1 } from '../../../shared/teachers/portal-v1';
import { goToHashV1, useBackClosesOverlayV1 } from '../../platform/back-closes-overlay-v1';
import { SCHOOL_LOGO_SRC_V1 } from '../../shared/brand/school-mark-v1';
import { DeskChoiceV1 } from '../../shared/ui/desk-v1';
import { GradesPhone } from '../grades';
import {
  classOf,
  classTerm,
  clock,
  comingLessons,
  isMissing,
  isoOf,
  lessonsToday,
  SCHOOL,
  shortDay,
  takesGrades,
  termNow,
  whenIs,
  type ClassTerm,
  type Grades,
  type Part,
  type SchoolClass,
  type Student,
} from '../school';
import { readAgain, REFUSALS, saveChange } from '../server';
import { subjectName, subjectObjects } from '../subjects';
import { Choices, ClosedTerm, toneOf } from '../ui';
import { ActivityDialog, AssessmentsDialog, type ClassHere } from './activity';
import { Answers } from './answered';
import {
  AssistantBar,
  examplesFor,
  ReviewPanel,
  useAssistant,
  withMark,
  withShown,
  type Shown,
} from './assistant';
import { nameOf, placeFor, useBookings } from './bookings';
import { stoppedLine } from './changes';
import { recoveryTerm, type Place } from './keeper';
import { ClassRing, MarkBars } from './charts';
import { Classroom } from './classroom';
import { Finder } from './finder';
import { HistoryDrawer, WHOLE_CLASS, type HistoryOf } from './history';
import type { Here, Undo } from './history-undo';
import { useClearOfKeyboard } from './keyboard';
import { offerAt } from './offers';
import { usePageMenu } from './page-menu';
import { ClassPanel, StudentPanel, type SetMark } from './panels';
import { planOf, ROOM_VIEW } from './plans';
import { Recoveries } from './recoveries';
import { Saving } from './saving';
import { StuckGrades } from './stuck';
import type { Flying } from './school-map';
import { useSeating, type Seating } from './seating';
import { SeatingMap } from './seating-map';
import { isTeachers, Sheet } from './sheet';
import { partToType, stillToType, type Lens } from './standing';
import { tipsFor } from './tips';
import { Today } from './today';
import { useGrades, type Tell } from './use-grades';
import { useWayOut } from './way-out';
import { nextLesson, Week, type Deadline } from './week';
import './home.css';

/** The 3D comes by itself while nobody is waiting for anything, or when it is opened. */
let SchoolMapHere: SchoolMap | undefined;
const bringSchool = async () => {
  const school = await import('./school-map');
  SchoolMapHere = school.default;
  return school;
};
type SchoolMap = Awaited<ReturnType<typeof bringSchool>>['default'];
/** Drawn at once when it is there: React's own waiting would hold it back a moment more. */
function useSchoolMap(isAsked: boolean): SchoolMap | undefined {
  const [found, setFound] = useState<SchoolMap>();
  const known = found ?? SchoolMapHere;
  useEffect(() => {
    if (isAsked && !known)
      bringSchool().then(
        (school) => setFound(() => school.default),
        () => setFound(() => NoSchool),
      );
  }, [isAsked]);
  return known;
}
/** Its files did not come. A flight is over before it begins, and the classes are on the bar. */
const NoSchool: SchoolMap = ({ flying, onLanded, onClose }) => {
  useEffect(() => void (flying && onLanded()), [flying]);
  return (
    <p className="tp-alert" role="alert">
      A escola não abriu. Confira a internet e atualize a página.
      <Button isIconOnly size="sm" variant="ghost" aria-label="Fechar a escola" onPress={onClose}>
        <X size={16} />
      </Button>
    </p>
  );
};
/** A pause this long and nothing else to do: time to have the school ready. */
const PAUSE_MS = 1500;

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
const SUBJECT_IDS = [...new Set(SCHOOL.classes.map((group) => group.subject))];
/** With many classes the subject is chosen on its own. */
const BY_SUBJECT = SCHOOL.classes.length > 8;
const TERM_OPTIONS = SCHOOL.terms.map(({ id, name }) => ({
  id: String(id),
  name,
  node: (
    <span>
      {id}º<span> tri</span>
      <span>mestre</span>
    </span>
  ),
}));
/** Beside the trimesters, in the grades page. */
const RECOVERY = {
  id: 'recuperacao',
  name: 'Recuperação final',
  node: (
    <span>
      Recup<span>eração</span>
    </span>
  ),
};
const SUBJECT_OPTIONS = SUBJECT_IDS.map((id) => ({
  id,
  name: subjectName(id),
  node: (
    <>
      <img src={subjectObjects(id)} alt="" />
      {subjectName(id)}
    </>
  ),
}));

const PHONE = matchMedia('(max-width: 759px)');
/** Back on the page after this long, the school is read again: this same teacher may have typed on
 * another device, and the teacher of another class for who came from it. */
const AGAIN_MS = 60_000;
const usePhone = () =>
  useSyncExternalStore(
    (changed) => {
      PHONE.addEventListener('change', changed);
      return () => PHONE.removeEventListener('change', changed);
    },
    () => PHONE.matches,
  );
const go = (tab: Tab) => {
  if (tab !== tabNow()) goToHashV1(`#${tab}`);
};
const LEAVING = 'Aperte Voltar outra vez para sair do portal.';
/** The page in the address; an unknown one, or none, is the first. */
const tabNow = (): Tab => {
  const hash = location.hash.slice(1);
  if (hash === 'escola') return hash;
  return TABS.find(([id]) => id === hash)?.[0] ?? 'hoje';
};
const currentLesson = (now: number) =>
  lessonsToday().find(({ start, end }) => start <= now && now < end);
/** When the class is seen: now, or the day and time of its next lesson. */
const whenOf = (group: string, now: number) => {
  const current = currentLesson(now);
  if (current?.group.id === group)
    return { text: `Em aula agora, até ${clock(current.end)}`, now: true };
  const next = comingLessons(now).find(({ lesson }) => lesson.group.id === group);
  if (!next) return { text: '', now: false };
  return {
    text: `Próxima aula: ${whenIs(next).toLowerCase()}, ${clock(next.lesson.start)}`,
    now: false,
  };
};
/** As many classes as are named one by one. */
const FEW_CLASSES = 4;
/** What closes next: the teacher's activities, each with its classes, and the trimester. */
function deadlinesOf(parts: Readonly<Record<string, readonly Part[]>>): Deadline[] {
  const today = isoOf(SCHOOL.today.date);
  const found = new Map<string, Deadline & { labels: string[] }>();
  for (const { id, label } of SCHOOL.classes)
    for (const { name, kind, to } of parts[id]!) {
      if (kind !== 'atividade' || !to || to < today) continue;
      const key = `${to} ${name}`;
      const same = found.get(key);
      const labels = [...(same?.labels ?? []), label];
      const detail = labels.length > FEW_CLASSES ? `${labels.length} turmas` : labels.join(', ');
      found.set(key, { id: key, day: to, title: name, detail, labels });
    }
  const closing = SCHOOL.terms.flatMap(({ id, name, state, closesOn }) =>
    state === 'open' && closesOn
      ? [
          {
            id: `trimestre ${id}`,
            day: closesOn,
            title: `Fecha o ${name}`,
            detail: 'Último dia para notas',
          },
        ]
      : [],
  );
  return [...found.values(), ...closing].sort((a, b) => a.day.localeCompare(b.day)).slice(0, 3);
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
        {SCHOOL.notices.length ? <i aria-hidden="true" /> : null}
      </Button>
      <Popover.Content placement="bottom end">
        <Popover.Dialog className="tp-notices">
          <Popover.Heading>Avisos da escola</Popover.Heading>
          {SCHOOL.notices.map(({ id, text, until }) => (
            <article key={id}>
              <p>{text}</p>
              <time dateTime={until}>até {shortDay(until)}</time>
            </article>
          ))}
          {SCHOOL.notices.length ? null : <p>Nenhum aviso agora.</p>}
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
const classOptions = (
  classes: SchoolClass[],
  grades: Grades,
  termOf: (group: string) => ClassTerm,
  current?: string,
) =>
  classes.map((group) => {
    const missing = stillToType(grades[group.id]!, termOf(group.id));
    let badge: ReactNode = null;
    if (group.id === current) badge = <em data-now="true">Agora</em>;
    else if (missing) badge = <em title={`Faltam ${missing} notas`}>{missing}</em>;
    return {
      id: group.id,
      name: `${group.label}, ${subjectName(group.subject)}`,
      node: (
        <>
          {BY_SUBJECT ? null : <img src={subjectObjects(group.subject)} alt="" />}
          <p data-class={group.id}>
            {group.label}
            <small>{subjectName(group.subject)}</small>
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
}: Readonly<{ students: Student[]; term: ClassTerm; onMark: (part: string) => void }>) {
  return (
    <aside className="desk-panel ts-panel" aria-label="A turma em números">
      <h2>A turma no trimestre</h2>
      <ClassRing students={students} term={term} />
      <h2>Por avaliação</h2>
      <MarkBars students={students} term={term} onMark={onMark} />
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
  term: ClassTerm;
  phone: boolean;
  /** The assessment the teacher is at; none while the trimester has none. */
  part: Part | undefined;
  onMark: (part: string) => void;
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
  part,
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
  if (term.state === 'ahead')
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
        part={part}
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
            <strong>{subjectName(group.subject)}</strong>
            <p data-now={when.now}>{when.text}</p>
            {group.room ? <p>Sala {group.room}</p> : null}
          </div>
          {term.state !== 'ahead' ? (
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
          part={part}
          chosen={studentId}
          pointed={pointed}
          onStudent={onStudent}
          phone={phone}
          shown={shown}
        />
      </div>
      <div className="tr-side dark" data-student={studentPanel ? studentId : undefined}>
        {side}
      </div>
    </section>
  );
}

/** The class's grades: the sheet or, on a phone, also one student at a time. */
function GradesPage({
  group,
  students,
  term,
  phone,
  part,
  onMark,
  studentId,
  onStudent,
  studentPanel,
  oneByOne,
  onOneByOne,
  onSetMark,
  onVersions,
  onHistory,
  onUndo,
  onPart,
  gone,
  onSettle,
  saving,
  shown,
}: ClassPageProps &
  Readonly<{
    shown: Shown | null;
    gone: Student[];
    onSettle?: (student: string) => void;
    /** The assessment typed one student at a time, on a phone. */
    oneByOne: Part | undefined;
    onOneByOne: (part: string | null) => void;
    onSetMark: SetMark;
    /** What a grade was before and, of the class, all that changed, and who did it. */
    onVersions: (student: Student, part: Part) => void;
    onHistory: () => void;
    onUndo?: () => void;
    /** Opens what is the teacher's to change in a column or, without one, a new activity. */
    onPart: (part?: Part) => void;
    saving: ReactNode;
  }>) {
  if (oneByOne)
    return (
      <GradesPhone
        key={`${group.id}-${oneByOne.id}`}
        group={group.id}
        students={students}
        term={term}
        part={oneByOne}
        saving={saving}
        onPart={onOneByOne}
        onMark={(student, value) => onSetMark(student, oneByOne.id, value)}
        onVersions={onVersions}
        onBack={() => onOneByOne(null)}
      />
    );
  if (term.state === 'ahead')
    return (
      <div className="ts">
        <section className="ts-sheet ts-closed">
          <ClosedTerm term={term} />
        </section>
      </div>
    );
  /** The column of an assessment, from its bars. */
  const goTo = (id: string) => {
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
        onHistory={onHistory}
        onPart={onPart}
        gone={gone}
        onSettle={onSettle}
        saving={saving}
        onOneByOne={() => onOneByOne(part!.id)}
        shown={shown}
      />
      {phone ? null : (
        <div className="tr-side dark" data-student={studentPanel ? studentId : undefined}>
          {studentPanel ?? <SheetPanel students={students} term={term} onMark={goTo} />}
        </div>
      )}
    </div>
  );
}

/**
 * The teachers' portal opening on the lesson of now, on stage, with the classroom, the grade sheet
 * and the week in their own pages.
 */
export function HomePortal({
  now,
  onLeave,
}: Readonly<{
  /** The minute of the day. */
  now: number;
  onLeave: () => void;
}>) {
  const phone = usePhone();
  useClearOfKeyboard();
  const [tab, setTab] = useState(tabNow);
  /** What the teacher is told, over the page, until they close it. */
  const [told, setTold] = useState<{ line: string; isNews: boolean } | null>(null);
  const tell: Tell = (line, isNews = false) => setTold({ line, isNews });
  const {
    grades: saved,
    parts,
    saving,
    setMarks,
    setParts,
    undo,
    forget,
    ...marks
  } = useGrades(tell);
  const [classId, setClassId] = useState(
    () => (nextLesson(now)?.lesson.group ?? SCHOOL.classes[0]!).id,
  );
  const [term, setTerm] = useState(termNow);
  /** The grades page is on the final recoveries, once they opened. */
  const [recovers, setRecovers] = useState(SCHOOL.recovery.state === 'open');
  const recovering = recovers && tab === 'notas' && SCHOOL.recovery.state !== 'ahead';
  const termOf = useMemo(() => {
    const terms = new Map(SCHOOL.classes.map(({ id }) => [id, classTerm(term, parts[id]!)]));
    return (id: string) => terms.get(id)!;
  }, [term, parts]);
  const [partId, setPartId] = useState<string | null>(null);
  const [lens, setLens] = useState<Lens>('todos');
  const [studentId, setStudentId] = useState<string | null>(null);
  /** The assessment typed one student at a time: only the teacher changes it. */
  const [oneByOne, setOneByOne] = useState<string | null>(null);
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
  /** The student who opens with the page the teacher is going to. */
  const coming = useRef<string | null>(null);
  useEffect(() => {
    const change = () => {
      const next = tabNow();
      setTab(next);
      if (next !== 'sala') {
        setFlying(null);
        setFlight(null);
      }
      setStudentId(coming.current);
      coming.current = null;
      setOneByOne(null);
      scrollTo(0, 0);
    };
    addEventListener('hashchange', change);
    return () => removeEventListener('hashchange', change);
  }, []);
  useLayoutEffect(() => {
    const element = bars.current;
    if (!element) return;
    const watch = new ResizeObserver(() =>
      document.documentElement.style.setProperty('--bars', `${element.offsetHeight}px`),
    );
    watch.observe(element);
    return () => watch.disconnect();
  }, []);
  const group = classOf(classId);
  const here = termOf(classId);
  const gone = marks.gone[classId]!.filter(
    ({ move }) => move?.way === 'to' && move.term === here.id,
  );
  const seating = useSeating(group, saved[classId]!);
  const bookings = useBookings(tell);
  const renew = useRef<(portal: TeachersPortalV1) => void>(undefined);
  useEffect(() => {
    let read = Date.now();
    const back = async () => {
      if (document.visibilityState === 'hidden' || Date.now() - read < AGAIN_MS) return;
      read = Date.now();
      const portal = await readAgain();
      if (portal) renew.current?.(portal);
    };
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, []);
  /** The lesson chosen in the week. */
  const [lesson, setLesson] = useState(() => nextLesson(now));
  const part =
    [...here.parts, here.parallel].find((item) => item?.id === partId) ??
    partToType(saved[classId]!, here);
  /** The history that is open, of the whole class or of something in it, and the one it came from. */
  const [past, setPast] = useState<readonly HistoryOf[]>([]);
  const openPast = (of: HistoryOf) => setPast([of]);
  const showVersions = (student: Student, part: Part) => openPast({ student, part });
  /** The column open to change, or a new activity. */
  const [changing, setChanging] = useState<{ part?: Part } | null>(null);
  const assistant = useAssistant({
    grades: saved,
    group,
    termOf,
    part,
    page: tab,
    onOpen: (to) => {
      if (to.group !== classId) {
        setClassId(to.group);
        forget();
      }
      if (to.part) setPartId(to.part);
      setLens(to.lens ?? 'todos');
      setStudentId(null);
      if (to.page && to.page !== tab) go(to.page);
    },
    onSave: setMarks,
    onUndo: undo,
    onBook: (wish, target, weekday) => {
      const place = placeFor(bookings, wish, { group: target.id, weekday, now });
      if (place === 'none') return { line: `O ${target.label} não tem aula sua nesse dia.` };
      if (place === 'taken')
        return { line: `Já está tudo reservado nas próximas aulas do ${target.label}.` };
      bookings.book(place.resource, place, true);
      setLesson(place);
      go('semana');
      return {
        line: `Reservado: ${nameOf(place.resource)} para o ${target.label}, ${whenIs(place).toLowerCase()}, ${clock(place.lesson.start)}.`,
        undo: () => bookings.book(place.resource, place, false),
      };
    },
  });
  const { shown: asked } = assistant;
  useEffect(() => {
    renew.current = (portal) => !assistant.isWaiting && marks.renew(portal) && bookings.renew();
  });
  /** While the request is read or its answer is on the page. */
  const held = asked !== null || (assistant.answer.kind !== 'rest' && !assistant.answer.tip);
  useEffect(() => {
    if (phone && tab === 'sala' && held)
      document.querySelector('.tr-room')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [phone, tab, held]);
  const { answer, close } = assistant;
  useEffect(() => {
    if (answer.tip || answer.read || (tab !== 'sala' && answer.stays)) close();
  }, [tab]);
  /** The grade that cannot go in is brought to sight in the sheet. */
  const wrong = asked?.wrong.size ?? 0;
  useEffect(() => {
    if (tab === 'notas' && wrong && !assistant.answer.line)
      document
        .querySelector('[data-waiting="wrong"]')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [tab, wrong, assistant.answer.line]);

  /** With the grades that wait already in their places. */
  const grades = withShown(saved, asked);
  const setMarkHere: SetMark = (student, id, value) => {
    if (assistant.has(classId, id, student)) return assistant.fix(student, value);
    // The robot's "Desfazer" is of what it saved, not of what is typed after it.
    if (answer.kind === 'saved') assistant.rest();
    const typed = [...here.parts, here.parallel].find((item) => item?.id === id)!;
    const waiting = saved[classId]!.filter((item) => isMissing(item, typed));
    setMarks(classId, id, new Map([[student, value]]));
    // With the grades of the other class it may go over what the part is worth.
    const both = [...saved[classId]!, ...gone].find((item) => item.id === student && item.move);
    const line = both && stoppedLine(withMark(both, id, value), here);
    if (line && line !== stoppedLine(both, here)) tell(line);
    if (value !== null && waiting.length === 1 && waiting[0]!.id === student)
      assistant.finished(group, id);
  };
  const shownHere = asked?.group === classId ? asked : null;
  const placeName = ({ group: id, part: what, student: who }: Place) => {
    const recovery = recoveryTerm(what);
    const everyone = [
      ...(saved[id] ?? []),
      ...(marks.gone[id] ?? []),
      ...(marks.recoveries[id] ?? []),
    ];
    const found = everyone.find((item) => item.id === who);
    return [
      SCHOOL.classes.find((item) => item.id === id)?.label ?? 'Outra turma',
      // The whole name: two of the class may have the first and the last ones alike.
      found?.name ?? 'aluno que saiu da turma',
      recovery
        ? `recuperação do ${recovery}º trimestre`
        : (parts[id]?.find((item) => item.id === what)?.name ?? 'avaliação apagada'),
    ].join(' · ');
  };
  const students = grades[group.id]!;
  const classes = BY_SUBJECT
    ? SCHOOL.classes.filter(({ subject }) => subject === group.subject)
    : SCHOOL.classes;
  const current = currentLesson(now)?.group.id;
  const typedPart =
    phone && tab === 'notas' && takesGrades(here, group)
      ? [...here.parts, here.parallel].find((item) => item?.id === oneByOne)
      : undefined;
  const typing = typedPart !== undefined;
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
  /** Touched on the page: who a grade is of, while the robot asks, or the student to open. */
  const pickStudent = (id: string | null) =>
    id && shownHere?.doubts[0]?.students.includes(id) ? assistant.choose(id) : setStudentId(id);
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
  const listed = [students, gone].find((list) => list.some(({ id }) => id === studentId));
  const student = listed?.find(({ id }) => id === studentId);
  const studentPanel = student ? (
    <StudentPanel
      group={group}
      student={student}
      students={listed!}
      term={here}
      onSetMark={setMarkHere}
      onVersions={showVersions}
      onStudent={setStudentId}
      onClose={besideRoom ? () => setStudentId(null) : undefined}
    />
  ) : null;
  /** Goes back on one change of the history; what went wrong, if it did. */
  const goBack = async (undo: Undo): Promise<string | null> => {
    if (undo.kind === 'mark') return marks.goBack(undo.place, undo.to);
    if (undo.kind === 'seats')
      return (await seating.onArrange(undo.seats)) ? null : 'Não deu para desfazer. Tente de novo.';
    const answer = await saveChange(undo.change).catch(() => null);
    if (answer?.state !== 'saved')
      return answer ? REFUSALS[answer.reason] : 'Sem conexão: não deu para desfazer.';
    if (answer.parts) setParts(answer.parts);
    else {
      const portal = await readAgain();
      if (portal) renew.current?.(portal);
    }
    return null;
  };
  const inPlace: Here = { group, term: here, valueAt: marks.valueAt };
  useBackClosesOverlayV1();
  useWayOut(
    () => {
      if (tabNow() !== 'hoje') location.replace('#hoje');
      tell(LEAVING, true);
    },
    () => told?.line === LEAVING && setTold(null),
  );
  const takes = takesGrades(here, group);
  const { page: root, ...pageMenu } = usePageMenu(
    (target) =>
      offerAt(target, {
        group: everyClass ? null : group,
        term: here,
        students: [...students, ...gone, ...((recovering && marks.recoveries[classId]) || [])],
        onHistory: openPast,
        onStudent: recovering ? undefined : pickStudent,
        onPart: takes && !recovering ? (chosen) => setChanging({ part: chosen }) : undefined,
        isTeachers,
        onUndo: undo && assistant.undo,
        onClass: (id, where) => {
          pickClass(id);
          if (where === 'historico') openPast(WHOLE_CLASS);
          else go(where);
        },
      }),
    tell,
  );
  const subjectChoices = BY_SUBJECT ? (
    <Choices
      label="Matéria"
      className="tp-choices--subjects"
      value={group.subject}
      options={SUBJECT_OPTIONS}
      onChange={(subject) => {
        const same = SCHOOL.classes.filter((item) => item.subject === subject);
        pickClass((same.find(({ label }) => label === group.label) ?? same[0]!).id);
      }}
    />
  ) : undefined;
  const termChoices = (
    <Choices
      label="Trimestre"
      className="tp-choices--terms"
      value={recovering ? RECOVERY.id : String(term.id)}
      options={
        tab === 'notas' && SCHOOL.recovery.state !== 'ahead'
          ? [...TERM_OPTIONS, RECOVERY]
          : TERM_OPTIONS
      }
      onChange={(next) => {
        forget();
        setRecovers(next === RECOVERY.id);
        setTerm(SCHOOL.terms.find(({ id }) => String(id) === next) ?? SCHOOL.terms.at(-1)!);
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
  const isSchoolOpen = tab === 'escola' || (flying !== null && tab === 'sala');
  const SchoolMap = useSchoolMap(isSchoolOpen);
  /** Where it may fly from here: to every room of the classes or, from one of them, out of it. */
  const landings = tab === 'escola' ? classes.map(landingOf) : [landingOf(group)];
  useEffect(() => {
    if ((tab !== 'hoje' && tab !== 'sala' && tab !== 'escola') || flying) return;
    // Whoever asked the browser to spend little gets it when it is asked for.
    if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    const plans = landings.flatMap((landing) => (landing ? [landing.plan] : []));
    const prepare = () =>
      void bringSchool()
        .then(({ prepareSchool }) => prepareSchool(plans))
        .catch(() => undefined);
    // With the school open, the next thing is to go into one of its rooms.
    const pause = tab === 'escola' ? 0 : PAUSE_MS;
    const timer = setTimeout(() => (window.requestIdleCallback ?? setTimeout)(prepare), pause);
    return () => clearTimeout(timer);
  }, [tab, classId, phone, flying]);
  const openSchool = () => {
    if (flying) return;
    cameFrom.current = tab === 'hoje' ? 'sala' : tab;
    const free = asked === null && answer.kind !== 'reading';
    const from = tab === 'sala' && free ? landingOf(group) : null;
    if (from) {
      pickLens('todos');
      setFlownTo(classId);
      setFlying({ way: 'out', ...from });
      return;
    }
    setRisesFrom(tab === 'sala' ? group.room : undefined);
    go('escola');
  };
  const schoolButton = (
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
  );

  const shared = {
    group,
    students,
    term: here,
    phone,
    part,
    studentId,
    studentPanel,
    seating: seating.seating,
  };
  let page: ReactNode;
  if (tab === 'sala')
    page = (
      <ClassroomPage
        key={term.id}
        {...shared}
        when={whenOf(classId, now)}
        lens={lens}
        onLens={pickLens}
        onMark={setPartId}
        onStudent={pickStudent}
        shown={shownHere}
        review={
          shownHere && shownHere.marks.size + shownHere.wrong.size > 0 ? (
            <ReviewPanel
              group={group}
              students={students}
              saved={saved[classId]!}
              shown={shownHere}
              onSetMark={setMarkHere}
            />
          ) : null
        }
      />
    );
  else if (recovering)
    page = (
      <div className="ts ts-alone">
        <Recoveries
          key={group.id}
          group={group}
          students={marks.recoveries[group.id]}
          phone={phone}
          saving={<Saving state={saving} onComeIn={marks.comeIn} />}
          onAsk={() => void marks.askRecoveries(group.id)}
          onSet={(student, term, mark) => marks.setRecovery(group.id, student, term, mark)}
          onHistory={() => openPast(WHOLE_CLASS)}
        />
      </div>
    );
  else if (tab === 'notas')
    page = (
      <GradesPage
        {...shared}
        oneByOne={typedPart}
        onOneByOne={setOneByOne}
        onMark={setPartId}
        onStudent={pickStudent}
        onSetMark={setMarkHere}
        onVersions={showVersions}
        onHistory={() => openPast(WHOLE_CLASS)}
        onUndo={undo && assistant.undo}
        onPart={(chosen) => setChanging({ part: chosen })}
        gone={gone}
        onSettle={saving.kind === 'saved' ? (id) => void marks.settle(classId, id) : undefined}
        saving={<Saving state={saving} onComeIn={marks.comeIn} />}
        shown={shownHere}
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
        deadlines={deadlinesOf(parts)}
        onPick={setLesson}
        onClassroom={openClassroom}
      />
    );
  else
    page = (
      <Today
        now={now}
        grades={grades}
        termOf={termOf}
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
  /** The window of a column, with the teacher's other classes where the same can be done. */
  const partWindow = ({ part: chosen }: { part?: Part }) => {
    const inClass = (item: SchoolClass): ClassHere => ({
      group: item,
      students: [...saved[item.id]!, ...marks.gone[item.id]!],
      term: termOf(item.id),
    });
    const window = {
      here: inClass(group),
      others: SCHOOL.classes
        .filter((item) => item !== group && item.subject === group.subject)
        .filter((item) => takesGrades(here, item))
        .map(inClass),
      onSaved: setParts,
      onClose: () => setChanging(null),
    };
    return chosen && chosen.kind !== 'atividade' ? (
      <AssessmentsDialog {...window} />
    ) : (
      <ActivityDialog part={chosen} {...window} />
    );
  };
  const examples = examplesFor(group, students, here);
  const almost = examples.find(({ id }) => id === 'quase');
  const tips = tipsFor({
    now,
    page: tab,
    group,
    grades,
    termOf,
    onClassroom: openClassroom,
    onGrades: openGrades,
    onStudent: (id, who) => {
      openStudent(id, who);
      if (tab === 'sala') return;
      coming.current = who;
      go('sala');
    },
    onWeek: () => go('semana'),
    onAlmost: () => almost && void assistant.ask(almost.text, almost.answer),
  });
  /** Over the page of the room it lands on, until the room is in sight. */
  const school =
    SchoolMap && isSchoolOpen ? (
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
          // The signs start to leave before the room's page is drawn, which takes a phone a moment.
          requestAnimationFrame(() => setTimeout(() => go('sala')));
          return true;
        }}
        onTakeOff={() => setFlight('out')}
        onLanded={() => {
          if (flying?.way === 'out') return go('escola');
          setFlight('down');
          setTimeout(() => {
            setFlying(null);
            setFlight(null);
          }, 250);
        }}
        onClose={() => (history.length > 1 ? history.back() : go('sala'))}
      />
    ) : null;
  return (
    <Answers value={saving}>
      <div
        ref={root}
        className="tp-app tr"
        data-page={tab}
        data-flight={flight ?? undefined}
        data-flown={flownTo === classId}
        data-typing={typing}
        style={toneOf(group.subject)}
        onContextMenu={pageMenu.onContextMenu}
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
              {saving.kind === 'saved' || tab === 'notas' ? null : (
                <Saving state={saving} onComeIn={marks.comeIn} />
              )}
              <Notices />
              <Avatar size="sm" className="th-me">
                <Avatar.Image
                  src={teacherPhotoSrcV1(SCHOOL.teacher.oid)}
                  alt={SCHOOL.teacher.name}
                />
                <Avatar.Fallback>{SCHOOL.teacher.initials}</Avatar.Fallback>
              </Avatar>
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                aria-label="Sair"
                onPress={async () => (await marks.finish()) && onLeave()}
              >
                <LogOut size={17} />
              </Button>
            </div>
          )}
          {typing || (everyClass && !phone) ? null : (
            <div
              className="tp-where"
              data-subjects={BY_SUBJECT && !everyClass}
              data-full={classes.length % 8 === 0}
            >
              {everyClass ? null : (
                <>
                  {subjectChoices}
                  {schoolButton}
                  <Choices
                    label="Turma"
                    className="tp-choices--classes tr-classes"
                    options={classOptions(classes, saved, termOf, current)}
                    value={classId}
                    onChange={pickClass}
                  />
                </>
              )}
              {phone && tab !== 'mapa' && tab !== 'escola' ? termChoices : null}
            </div>
          )}
        </header>

        {saving.stuck.length ? (
          <StuckGrades items={saving.stuck} nameOf={placeName} onDecide={marks.decide} />
        ) : null}
        {told ? (
          <p className="tp-alert" role="alert" data-news={told.isNews}>
            {told.line}
            <Button
              isIconOnly
              size="sm"
              variant="ghost"
              aria-label="Fechar aviso"
              onPress={() => setTold(null)}
            >
              <X size={16} />
            </Button>
          </p>
        ) : null}
        <main>
          {page}
          {school}
        </main>
        {changing ? partWindow(changing) : null}
        {past.length ? (
          <HistoryDrawer
            here={inPlace}
            recovers={recovering}
            of={past.at(-1)!}
            isInside={past.length > 1}
            phone={phone}
            onRead={() => marks.askHistory(group.id)}
            onUndo={goBack}
            onOf={(of) => setPast(of === past[0] ? [of] : [past[0]!, of])}
            onClose={() => setPast([])}
          />
        ) : null}
        {pageMenu.menu}
        {typing || !SCHOOL.assistant.on ? null : (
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
    </Answers>
  );
}
