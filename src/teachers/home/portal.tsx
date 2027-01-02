import { Button, Drawer } from '@heroui/react';
import { X } from 'lucide-react';
import {
  createContext,
  lazy,
  Suspense,
  use,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from 'react';
import type { TeachersPortalV1 } from '../../../shared/teachers/portal-v1';
import { useBackClosesOverlayV1 } from '../../platform/back-closes-overlay-v1';
import {
  classOf,
  classTerm,
  classYear,
  clock,
  comingLessons,
  isMissing,
  lessonsToday,
  recoversIn,
  SCHOOL,
  takesGrades,
  termNow,
  whenIs,
  type Part,
  type ClassTerm,
  type SchoolClass,
  type Student,
  type Term,
} from '../school';
import { FILE_EXAMPLES } from '../cloud/robot/hand';
import { readAgain, REFUSALS, saveChange } from '../server';
import { openYear } from '../session';
import { subjectName } from '../subjects';
import { toneOf } from '../ui';
import { ActivityDialog, AssessmentsDialog, type ClassHere } from './activity';
import { Answers, WithAnswers } from './answered';
import {
  AssistantBar,
  examplesFor,
  ReviewPanel,
  useAssistant,
  useInSight,
  withMark,
  withShown,
} from './assistant';
import {
  heldFor,
  nameOf,
  otherFor,
  placeFor,
  useBookings,
  type Free,
  type Place as Booked,
} from './bookings';
import { stoppedLine } from './changes';
import { ClassBar, classesBeside, SubjectChoices, TermChoices, type TermPicked } from './class-bar';
import { ClassroomPage, GradesPage } from './class-pages';
import { find, Finder } from './finder';
import { HistoryDrawer, WHOLE_CLASS, type HistoryOf } from './history';
import type { Here, Undo } from './history-undo';
import { recoveryTerm, type KeeperState, type Place } from './keeper';
import { useClearOfKeyboard } from './keyboard';
import { LessonPage } from './lesson/lesson-page';
import { useLesson, type Lesson } from './lesson/use-lesson';
import { AnswerPage } from './composed/answer-page';
import { useTermAsked } from './living/page';
import { fromTop } from './moves';
import { offerAt } from './offers';
import { usePageMenu } from './page-menu';
import { go, ROBOT, tabNow, type Tab } from './pages';
import type { SetMark } from './panels';
import { Recoveries } from './recoveries';
import { Saving } from './saving';
import { SchoolButton, useSchoolFlight } from './school-flight';
import { bringRoom } from './plans';
import { useSeating, type Arrangement } from './seating';
import { SeatingMap } from './seating-map';
import { isTeachers } from './sheet';
import { partToType, type Lens } from './standing';
import { steady } from './steady';
import { StuckGrades } from './stuck';
import { StudentCards } from './student-cards';
import { tipsFor } from './tips';
import { Today } from './today';
import { MainBar, Tabs, useBarsHeight } from './top-bar';
import { YEAR_TERM } from './reading';
import { filesDone, useFilesDone } from './files-done';
import { useNotebook } from './notebook';
import { UNSENT, useGrades, type Tell } from './use-grades';
import { useYear } from './use-year';
import { useWayOut } from './way-out';
import { agendaNow, inAgenda, lessonIn, nextLesson, Week } from './week';
import './home.css';

/** Brought when somebody goes there. */
const CloudPage = lazy(async () => ({
  default: (await import('../cloud/cloud-page')).CloudPage,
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
const LEAVING = 'Aperte Voltar outra vez para sair do portal.';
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
/** The map of a class or, while the robot asks whether it is to sit another way, that one: nobody is moved by hand
 * meanwhile. */
const asAsked = (
  seating: ReturnType<typeof useSeating>,
  { id }: SchoolClass,
  plan: { group: string; seats: Arrangement } | undefined,
) =>
  plan?.group === id
    ? {
        ...seating,
        arrangement: plan.seats,
        onMove: () => undefined,
        onUndo: undefined,
        onAlphabetical: undefined,
      }
    : seating;
/** The pages where the students sit as their godparent put them, and the school the camera goes in from. */
const WITH_SEATS = new Set<Tab>(['escola', 'sala', 'mapa']);
/** Reads the school again for who comes back to the portal, or opens one of the pages above, and gives a
 * way to read it now. */
function useReadAgain(renew: (portal: TeachersPortalV1) => void, page: Tab): () => Promise<void> {
  const latest = useRef(renew);
  useEffect(() => {
    latest.current = renew;
  });
  const read = async () => {
    const portal = await readAgain();
    if (portal) latest.current(portal);
  };
  const last = useRef<number | null>(null);
  useEffect(() => {
    last.current ??= Date.now();
    const back = () => {
      if (document.visibilityState === 'hidden' || Date.now() - last.current! < AGAIN_MS) return;
      last.current = Date.now();
      void read();
    };
    if (WITH_SEATS.has(page)) back();
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, [page]);
  return read;
}

type ToldLine = { line: string; isNews: boolean };
/** That a grade was not sent is not told any more once they all were. */
const afterAnswer =
  ({ kind }: KeeperState) =>
  (told: ToldLine | null) =>
    kind === 'saved' && told && Object.values(UNSENT).includes(told.line) ? null : told;
/** What the teacher is told, over the page, until they close it. */
function Told({ told, onClose }: Readonly<{ told: ToldLine; onClose: () => void }>) {
  return (
    <p className="tp-alert" role="alert" data-news={told.isNews}>
      {told.line}
      <Button isIconOnly size="sm" variant="ghost" aria-label="Fechar aviso" onPress={onClose}>
        <X size={16} />
      </Button>
    </p>
  );
}
/** The grades that did not go in, and what the teacher is told. */
function Alerts({
  told,
  nameOf,
  onDecide,
  onClose,
}: Readonly<{ told: ToldLine | null; onClose: () => void }> &
  Pick<ComponentProps<typeof StuckGrades>, 'nameOf' | 'onDecide'>) {
  return (
    <>
      <WithAnswers read={({ stuck }) => stuck}>
        {(stuck) =>
          stuck.length ? <StuckGrades items={stuck} nameOf={nameOf} onDecide={onDecide} /> : null
        }
      </WithAnswers>
      {told ? <Told told={told} onClose={onClose} /> : null}
    </>
  );
}

/** The cards of the open student: what is in the drawer changes without the drawer itself being drawn again. */
const StudentPanel = createContext<ReactNode>(null);
function OpenStudent() {
  const panel = use(StudentPanel);
  /** It goes away with what was in it. */
  const last = useRef(panel);
  if (panel) last.current = panel;
  return last.current;
}
/** What is around it, which does not change as the cards pass. */
const DrawerFrame = steady(function DrawerFrame({
  isOpen,
  student,
  phone,
  hasRobot,
  onClose,
}: Readonly<{
  isOpen: boolean;
  /** Whoever it opened on. */
  student: string | null;
  phone: boolean;
  /** On a phone it is over it, and needs a place to stand. */
  hasRobot: boolean;
  onClose: () => void;
}>) {
  /** It comes out of whoever was touched in the room. */
  const from = useMemo(() => {
    const seat = document.querySelector(`.tr-students [data-student="${student}"]`);
    const { left = 0, top = 0, width = 0 } = seat?.getBoundingClientRect() ?? {};
    return seat ? { '--from': `${left + width / 2}px ${top}px` } : {};
  }, [isOpen]);
  return (
    <Drawer.Backdrop
      className="sc-backdrop"
      isOpen={isOpen}
      onOpenChange={(open) => open || onClose()}
    >
      <Drawer.Content placement={phone ? 'bottom' : 'right'}>
        <Drawer.Dialog
          className="desk tr-drawer"
          data-robot={phone && hasRobot}
          aria-label="Ficha do aluno"
          style={from as CSSProperties}
        >
          {phone ? <Drawer.Handle /> : null}
          <OpenStudent />
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  );
});
/** The open student, over a page that has no place beside it. */
function StudentDrawer({
  panel,
  student,
  ...frame
}: Readonly<{ panel: ReactNode }> & ComponentProps<typeof DrawerFrame>) {
  /** Whom it opened on: the cards pass inside it, and it stays as it is. */
  const first = useRef(student);
  first.current = student && (first.current ?? student);
  return (
    <StudentPanel value={panel}>
      <DrawerFrame student={first.current} {...frame} />
    </StudentPanel>
  );
}

/** What was written for a lesson is a document too: the robot is small over it. */
const isOnSheet = (tab: Tab, { sheet }: Lesson) => tab === 'folha' && sheet.length > 0;
/** The assessment that is typed one student at a time, where that is done and while the class takes grades. */
const typedOf = (isHere: boolean, here: ClassTerm, group: SchoolClass, id: string | null) =>
  isHere && takesGrades(here, group)
    ? [...here.parts, here.parallel].find((item) => item?.id === id)
    : undefined;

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
  /** A file is over the page, and the robot makes way for it. */
  const [isOverFile, setOverFile] = useState(false);
  const [told, setTold] = useState<ToldLine | null>(null);
  const tell: Tell = (line, isNews = false) => setTold({ line, isNews });
  const notebook = useNotebook(filesDone);
  useFilesDone(notebook);
  const { grades: saved, parts, answers, setMarks, setParts, ...marks } = useGrades(tell, notebook);
  useEffect(() => answers.hear(() => setTold(afterAnswer(answers.now()))), [answers]);
  const [classId, setClassId] = useState(
    () => (nextLesson(now)?.lesson.group ?? SCHOOL.classes[0]!).id,
  );
  const [term, setTerm] = useState(termNow);
  /** The whole year is seen in the place of a trimester; `term` goes on being where grades go. */
  const [isYear, setIsYear] = useState(false);
  const yearOf = useYear(isYear, classId, saved);
  /** The grades page is on the final recoveries, once they opened. */
  const [recovers, setRecovers] = useState(SCHOOL.recovery.state === 'open');
  const recovering = recovers && tab === 'notas' && SCHOOL.recovery.state !== 'ahead';
  const trimesterOf = useMemo(() => {
    const terms = new Map(SCHOOL.classes.map(({ id }) => [id, classTerm(term, parts[id]!)]));
    return (id: string) => terms.get(id)!;
  }, [term, parts]);
  /** What is seen of a class: the trimester or the year. */
  const termOf = useMemo(() => {
    if (!isYear) return trimesterOf;
    const years = new Map(SCHOOL.classes.map(({ id }) => [id, classYear(parts[id]!, yearOf(id))]));
    return (id: string) => years.get(id)!;
  }, [isYear, trimesterOf, parts, yearOf]);
  const [partId, setPartId] = useState<string | null>(null);
  const [lens, setLens] = useState<Lens>('todos');
  const [studentId, setStudentId] = useState<string | null>(null);
  /** The assessment typed one student at a time: only the teacher changes it. */
  const [oneByOne, setOneByOne] = useState<string | null>(null);
  const bars = useBarsHeight();
  /** The student who opens with the page the teacher is going to. */
  const coming = useRef<string | null>(null);
  /** The student the room was opened to show: the light is on them, and no card is over it. */
  const [sought, setSought] = useState<string | null>(null);
  const group = classOf(classId);
  const here = termOf(classId);
  const left = marks.gone[classId]!;
  const gone = useMemo(
    () => (isYear ? [] : left.filter(({ move }) => move?.way === 'to' && move.term === here.id)),
    [left, isYear, here.id],
  );
  const seating = useSeating(group, saved[classId]!);
  const latestSeating = useRef(seating);
  latestSeating.current = seating;
  const bookings = useBookings(tell, notebook);
  /** The day chosen in the agenda, with a lesson of it. */
  const [agenda, setAgenda] = useState(() => agendaNow(now));
  const showLesson = (lesson: Booked) => setAgenda({ day: lesson.day, lesson });
  const part =
    [...here.parts, here.parallel].find((item) => item?.id === partId) ??
    partToType(saved[classId]!, here);
  /** The history that is open, of the whole class or of something in it, and the one it came from. It is of one class
   * (`classId`), and is shut when another one comes to the page. */
  const [opened, setOpened] = useState<{ classId: string; past: readonly HistoryOf[] }>({
    classId,
    past: [],
  });
  const past = opened.classId === classId ? opened.past : [];
  const setPast = (all: readonly HistoryOf[], id = classId) =>
    setOpened({ classId: id, past: all });
  useEffect(() => {
    if (opened.classId !== classId) setPast([]);
  }, [classId]);
  const openPast = (of: HistoryOf, id?: string) => setPast([of], id);
  const showVersions = (student: Pick<Student, 'id' | 'name'>, part: Part) =>
    openPast({ student, part });
  /** The column open to change, or a new activity. */
  const [changing, setChanging] = useState<{ part?: Part } | null>(null);
  const lesson = useLesson();
  const assistant = useAssistant({
    grades: saved,
    group,
    termOf: trimesterOf,
    isYear,
    part,
    page: tab,
    now,
    booked: bookings.mine,
    onOpen: (to) => {
      // The school is seen from where the teacher is, and they come back to it as it was.
      if (to.page === 'escola') return flight.open();
      if (to.isFromTop) fromTop();
      if (to.group !== classId) showClass(to.group, to.page);
      // Over an answer that stays, it is that one that is asked again in the other trimester.
      const pick = to.page ? pickTerm : atTop.pickTerm;
      if (to.term)
        pick(to.term === YEAR_TERM ? 'year' : SCHOOL.terms.find(({ id }) => id === to.term));
      if (to.part) setPartId(to.part);
      setLens(to.lens ?? 'todos');
      setStudentId(to.student ?? null);
      const lesson = to.lessons && lessonIn(to.lessons);
      if (to.lessons)
        setAgenda((at) => ({
          lesson: lesson ?? at.lesson,
          day: inAgenda(to.lessons!.day),
          isAsked: true,
        }));
      if (!to.page || to.page === tab) return;
      coming.current = to.student ?? null;
      if (tab === 'escola' && to.page === 'sala' && !to.lens) flight.enter(classOf(to.group));
      else go(to.page);
    },
    onSave: setMarks,
    onSaveMany: marks.setManyMarks,
    onParts: setParts,
    lesson,
    student: studentId,
    onNear: ({ room }) => bringRoom(phone, room),
    seating: seating.arrangement,
    onSeats: async (seats) =>
      (await seating.onArrange(seats)) ? () => latestSeating.current.onUndo?.() : null,
    onSeatsBack: seating.onUndo,
    notebook,
    onBook: ({ wish, weekday, date, gives }, group) => {
      const about = ({ resource, ...place }: (typeof bookings.mine)[number]) =>
        `${resource.name}, ${place.lesson.group.label}, ${whenIs(place).toLowerCase()}, ${clock(place.lesson.start)}`;
      if (gives) {
        const [held, ...others] = heldFor(bookings, wish, {
          group: group?.id,
          weekday,
          date,
          now,
        });
        go('semana');
        if (!held) return { line: 'Você não tem essa reserva.' };
        if (others.length)
          return { line: `Você tem ${others.length + 1} reservas assim. Diga o dia ou a turma.` };
        bookings.book(held.resource.id, held, false);
        showLesson(held);
        return {
          line: `Devolvido: ${about(held)}.`,
          undo: {
            label: 'Reservar de novo',
            act: () => bookings.book(held.resource.id, held, true),
          },
        };
      }
      const { id, label } = group!;
      const when = { group: id, weekday, date, now };
      const found = placeFor(bookings, wish, when);
      if (found === 'none')
        return {
          line: `O ${label} não tem aula sua ${weekday === null && !date ? 'nos próximos dias' : 'nesse dia'}.`,
        };
      const other = otherFor(bookings, wish, when, found);
      const place = found === 'taken' ? other : found;
      if (!place) return { line: `Já está tudo reservado nas próximas aulas do ${label}.` };
      const wished = nameOf(wish) || (wish === 'sala' ? 'Sala de vídeo' : 'Projetor');
      const isTaken =
        found === 'taken' && `${wished} sem horário livre nas próximas aulas do ${label}. `;
      const told = (free: Free) =>
        `${nameOf(free.resource)} para o ${label}, ${whenIs(free).toLowerCase()}, ${clock(free.lesson.start)}`;
      const wayTo = (free: Free, name: string) => ({
        label: name,
        book: () =>
          bookings.book(free.resource, free, true)
            ? {
                line: `Reservado: ${told(free)}.`,
                undo: {
                  label: 'Devolver',
                  act: () => bookings.book(free.resource, free, false),
                },
              }
            : { line: `${nameOf(free.resource)} acabou de ser reservado por outra pessoa.` },
      });
      showLesson(place);
      go('semana');
      return {
        line: `${isTaken || ''}${told(place)}. Posso reservar?`,
        ways: [
          wayTo(place, 'Sim, reservar'),
          ...(other && other !== place ? [wayTo(other, `Reservar ${nameOf(other.resource)}`)] : []),
        ],
      };
    },
  });
  const { shown: asked, answer } = assistant;
  const readNow = useReadAgain(
    (portal) => !assistant.isWaiting && marks.renew(portal) && bookings.renew(),
    tab,
  );
  useInSight(assistant, tab, phone, studentId);

  /** With the grades that wait already in their places. */
  const grades = withShown(saved, asked);
  const setMarkHere: SetMark = (student, id, value) => {
    if (assistant.has(classId, id, student)) return assistant.fix(student, value);
    // The robot's "Desfazer" is of what it saved, not of what is typed after it.
    if (answer.kind === 'saved') assistant.rest();
    const typed = [...here.parts, here.parallel].find((item) => item?.id === id)!;
    const waiting = saved[classId]!.filter((item) => isMissing(item, typed));
    setMarks(classId, id, new Map([[student, value]]), true);
    // With the grades of the other class it may go over what the part is worth.
    const both = [...saved[classId]!, ...gone].find((item) => item.id === student && item.move);
    const line = both && stoppedLine(withMark(both, id, value), here);
    if (line && line !== stoppedLine(both, here)) tell(line);
    if (value !== null && waiting.length === 1 && waiting[0]!.id === student)
      assistant.finished(group, id);
  };
  const placeName = ({ group: id, part: what, student: who }: Place) => {
    const own = SCHOOL.classes.find((item) => item.id === id);
    // Typed on this device in the page of another year, or before the class went to another teacher.
    if (!own) return 'Turma de outro ano, ou que não é mais sua';
    const recovery = recoveryTerm(what);
    const everyone = [
      ...(saved[id] ?? []),
      ...(marks.gone[id] ?? []),
      ...(marks.recoveries[id] ?? []),
    ];
    const found = everyone.find((item) => item.id === who);
    const typedIn = parts[id]?.find((item) => item.id === what);
    let about = 'avaliação apagada';
    if (typedIn) about = `${typedIn.name}, ${typedIn.term}º trimestre`;
    if (recovery) about = `recuperação do ${recovery}º trimestre`;
    return [
      `${own.label} ${subjectName(own.subject)}`,
      // The whole name: two of the class may have the first and the last ones alike.
      found?.name ?? 'aluno que saiu da turma',
      about,
    ].join(' · ');
  };
  const students = grades[group.id]!;
  const classes = classesBeside(group);
  const current = currentLesson(now)?.group.id;
  const typedPart = typedOf(phone && tab === 'notas', here, group, oneByOne);
  const typing = typedPart !== undefined;
  const hasRobot = !typing && SCHOOL.assistant.on;
  const besideRoom = !phone && ['sala', 'notas'].includes(tab);
  /** The day and the week are of every class. */
  const isOfClass = ![
    'hoje',
    'semana',
    'calendario',
    'nuvem',
    'escola',
    'resposta',
    'folha',
  ].includes(tab);

  /** The page is of another class: from its room, the camera goes over the school to the other. */
  const showClass = (id: string, page: Tab = tab) => {
    if (page !== tab || !flight.slide(classOf(id))) setClassId(id);
  };
  const pickClass = (id: string) => {
    // What the robot said was of the class that was there.
    assistant.close();
    setStudentId(null);
    setSought(null);
    if (lens === 'regua') setLens('todos');
    showClass(id);
  };
  const pickLens = (next: Lens) => {
    setLens(next);
    setStudentId(null);
  };
  /** The final recoveries come after the last trimester. */
  const pickTerm = (next: TermPicked) => {
    setIsYear(next === 'year');
    setRecovers(!next);
    setTerm(next === 'year' ? termNow() : (next ?? SCHOOL.terms.at(-1)!));
    pickLens('todos');
  };
  /** From the year, a student in one of its trimesters. */
  const openTerm = (next: Term, student: string | null = studentId) => {
    pickTerm(next);
    setStudentId(student);
  };
  /** Touched on the page: who a grade is of, while the robot asks, or the student to open. */
  const pickStudent = (id: string | null) =>
    id && shownHere?.doubts[0]?.students.includes(id) ? assistant.choose([id]) : setStudentId(id);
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
  const atTop = useTermAsked(tab, { term, isYear, pickTerm }, assistant);
  const terms = (
    <TermChoices
      tab={tab}
      term={atTop.term}
      isYear={atTop.isYear}
      recovering={recovering}
      onChange={atTop.pickTerm}
    />
  );
  const subjects = <SubjectChoices group={group} onChange={pickClass} />;
  const flight = useSchoolFlight({
    tab,
    phone,
    group,
    classes,
    current,
    subjects,
    lit: answer.rooms,
    asked,
    isReading: answer.kind === 'reading',
    onPick: pickClass,
    onClass: setClassId,
    // It is turned with the rooms lit, and a touch out of it puts them out.
    onAway: () => answer.rooms && assistant.close(),
  });
  const openId = flight.still(studentId);
  const shownHere = flight.still(asked?.group === classId ? asked : null);
  const listed = [students, gone].find((list) => list.some(({ id }) => id === openId));
  const student = listed?.find(({ id }) => id === openId);
  /** On a phone it is over the whole page, the robot's box too. */
  const isOverSheet = isOnSheet(tab, lesson);
  const isOverCard = phone && !typing && student !== undefined && !past.length && changing === null;
  const studentPanel = student ? (
    <StudentCards
      group={group}
      student={student}
      students={listed!}
      term={here}
      onTerm={openTerm}
      onSetMark={setMarkHere}
      onVersions={showVersions}
      onStudent={setStudentId}
      yearAbsences={yearOf(classId).absences}
      onClose={() => setStudentId(null)}
    />
  ) : null;
  /** Goes back on one change of the history; what went wrong, if it did. */
  const goBack = async (undo: Undo): Promise<string | null> => {
    if (undo.kind === 'mark') return marks.goBack(undo.place, undo.to);
    if (undo.kind === 'seats')
      return (await seating.onArrange({ seats: undo.seats, sharing: [] }))
        ? null
        : 'Não deu para desfazer. Tente de novo.';
    const answer = await saveChange(undo.change).catch(() => null);
    if (answer?.state !== 'saved')
      return answer ? REFUSALS[answer.reason] : 'Sem conexão: não deu para desfazer.';
    if (answer.parts) setParts(answer.parts);
    else await readNow();
    return null;
  };
  const inPlace: Here = { group, term: trimesterOf(classId), valueAt: marks.valueAt };
  useBackClosesOverlayV1();
  useWayOut(
    () => {
      if (tabNow() !== 'hoje') location.replace('#hoje');
      tell(LEAVING, true);
    },
    () => told?.line === LEAVING && setTold(null),
  );
  const takes = takesGrades(here, group);
  /** The last grades changed in what is seen here have a button. */
  const undoHere = assistant.undoAt([...here.parts, here.parallel]);
  const { page: root, ...pageMenu } = usePageMenu(
    (target) =>
      offerAt(target, {
        group: isOfClass ? group : null,
        term: here,
        students: [...students, ...gone, ...((recovering && marks.recoveries[classId]) || [])],
        onHistory: (of) => openPast(of),
        onStudent: recovering ? undefined : pickStudent,
        onPart: takes && !recovering ? (chosen) => setChanging({ part: chosen }) : undefined,
        isTeachers,
        onUndo: undoHere,
        onClass: (id, where) => {
          pickClass(id);
          if (where === 'historico') openPast(WHOLE_CLASS, id);
          else go(where);
        },
      }),
    tell,
  );
  const finder = (
    <Finder
      onFind={(wanted) => find(wanted, grades)}
      onClass={(id) => openClassroom(id)}
      onStudent={openStudent}
    />
  );

  /** How many times the robot was called from the icon. It answers once the page is there: what it says goes with the
   * page before. */
  const [calls, setCalls] = useState(() => Number(location.hash === ROBOT));
  useEffect(() => {
    if (!calls) return;
    // Called again, the address changes again.
    history.replaceState(history.state, '', '#hoje');
    const how = SCHOOL.assistant.voice ? 'Segure o microfone e fale, ou escreva' : 'Escreva';
    assistant.note(`Oi! ${how} aqui o que você quer.`, 'greet', true);
  }, [calls]);
  const stopFlight = useRef(flight.stop);
  stopFlight.current = flight.stop;
  useEffect(() => {
    const change = () => {
      const next = tabNow();
      setTab(next);
      if (location.hash === ROBOT) setCalls((before) => before + 1);
      if (next !== 'sala') {
        stopFlight.current();
        setSought(null);
      }
      setStudentId(coming.current);
      coming.current = null;
      setOneByOne(null);
      scrollTo(0, 0);
    };
    addEventListener('hashchange', change);
    return () => removeEventListener('hashchange', change);
  }, []);
  const schoolButton = (
    <SchoolButton isShort={isOfClass} isWaiting={flight.isTakingOff} onPress={flight.open} />
  );

  const shared = {
    group,
    students,
    term: here,
    phone,
    part,
    studentId: openId,
    studentPanel,
    seating: seating.seating,
  };
  const savingIn = (takesAny: boolean) => (
    <WithAnswers read={(now) => now}>
      {(now) => <Saving state={now} isClosed={!takesAny} onComeIn={marks.comeIn} />}
    </WithAnswers>
  );
  /** The school is of its own (`flight.school`), and over the room's page while it flies. */
  const pageNow = () => {
    switch (tab) {
      case 'hoje':
        return (
          <Today
            now={now}
            grades={grades}
            termOf={termOf}
            classes={classes}
            subjects={subjects}
            school={schoolButton}
            finder={phone ? finder : null}
            onPick={pickClass}
            onClassroom={openClassroom}
            onGrades={openGrades}
            onWeek={() => go('semana')}
            onStudent={openStudent}
          />
        );
      case 'folha':
        return (
          <LessonPage
            lesson={lesson}
            phone={phone}
            onUsual={assistant.usualTitle}
            onAsk={assistant.askLesson}
            onClose={() => void assistant.closeLesson()}
          />
        );
      case 'resposta':
        return (
          <AnswerPage
            known={assistant.known}
            onAsk={(text) => void assistant.ask(text)}
            onOpen={(id, page, who, of) => {
              pickClass(id);
              if (of) pickTerm(SCHOOL.terms.find((one) => one.id === of));
              const isSought = phone && page === 'sala';
              coming.current = isSought ? null : who;
              setStudentId(coming.current);
              if (isSought) setSought(who);
              go(page);
            }}
          />
        );
      case 'sala':
        return (
          <ClassroomPage
            {...shared}
            when={whenOf(classId, now)}
            lens={lens}
            lensNow={flight.still(lens) ?? 'todos'}
            onLens={pickLens}
            onMark={setPartId}
            onStudent={pickStudent}
            sought={sought}
            onFound={() => setSought(null)}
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
      case 'mapa':
        return (
          <SeatingMap
            key={group.label}
            group={group}
            students={students}
            phone={phone}
            {...asAsked(seating, group, assistant.answer.plan)}
          />
        );
      case 'notas':
        return recovering ? (
          <div className="ts ts-alone">
            <Recoveries
              key={group.id}
              group={group}
              students={marks.recoveries[group.id]}
              phone={phone}
              saving={savingIn(recoversIn(group))}
              onAsk={() => void marks.askRecoveries(group.id)}
              onAgain={() => marks.forgetRecoveries(group.id)}
              onSet={(student, term, mark) => marks.setRecovery(group.id, student, term, mark)}
              onHistory={() => openPast(WHOLE_CLASS)}
            />
          </div>
        ) : (
          <GradesPage
            {...shared}
            onTerm={openTerm}
            oneByOne={typedPart}
            onOneByOne={setOneByOne}
            onMark={setPartId}
            onStudent={pickStudent}
            onSetMark={setMarkHere}
            onVersions={showVersions}
            onHistory={() => openPast(WHOLE_CLASS)}
            onUndo={undoHere}
            onPart={(chosen) => setChanging({ part: chosen })}
            gone={gone}
            onSettle={(id) => void marks.settle(classId, id)}
            saving={savingIn(takes)}
            shown={shownHere}
          />
        );
      case 'semana':
      case 'calendario':
        return (
          <Week
            isYear={tab === 'calendario'}
            now={now}
            phone={phone}
            at={agenda}
            bookings={bookings}
            parts={parts}
            onAt={setAgenda}
            onClassroom={openClassroom}
          />
        );
      case 'nuvem':
        return (
          <Suspense fallback={null}>
            <CloudPage phone={phone} onTell={tell} onOver={setOverFile} />
          </Suspense>
        );
      case 'escola':
        return null;
    }
  };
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
  // Every class is counted for them: only when something of it changes.
  const examples: ReturnType<typeof examplesFor> = useMemo(
    () => (tab === 'nuvem' ? FILE_EXAMPLES : examplesFor(assistant.known)),
    [saved, termOf, group, tab],
  );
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
    onAlmost: () => almost && void assistant.ask(almost.text, { action: almost.action }),
  });
  return (
    <Answers value={answers}>
      <div
        ref={root}
        className="tp-app tr"
        data-page={tab}
        data-flight={flight.flight ?? undefined}
        data-flown={flight.hasFlown}
        data-leaving={flight.isLeaving}
        data-typing={typing}
        data-robot={hasRobot}
        data-covered={isOverCard}
        style={toneOf(group.subject)}
        onContextMenu={pageMenu.onContextMenu}
      >
        <header className="th-top shell-topbar" ref={bars}>
          {typing ? null : (
            <>
              <MainBar
                tab={tab}
                phone={phone}
                notices={SCHOOL.notices}
                onComeIn={marks.comeIn}
                onYear={async (year) => (await marks.finish()) && openYear(year)}
                onLeave={async () => (await marks.finish()) && onLeave()}
              >
                {phone ? null : (
                  <>
                    {finder}
                    {terms}
                  </>
                )}
              </MainBar>
              <ClassBar
                tab={tab}
                phone={phone}
                isOfClass={isOfClass}
                group={flight.chosen}
                grades={saved}
                termOf={termOf}
                current={current}
                terms={terms}
                onChange={pickClass}
              >
                {schoolButton}
              </ClassBar>
            </>
          )}
        </header>

        <Alerts
          told={told}
          nameOf={placeName}
          onDecide={marks.decide}
          onClose={() => setTold(null)}
        />
        <main>
          {pageNow()}
          {flight.school}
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
        {hasRobot ? (
          <AssistantBar
            assistant={assistant}
            grades={grades}
            examples={examples}
            tips={tips}
            isInCorner={isOverFile || isOverCard || isOverSheet}
            isOverCard={isOverCard}
          />
        ) : null}
        {phone && !typing && !isOverFile && !isOverSheet ? (
          <nav className="tp-bar" aria-label="Páginas">
            <Tabs tab={tab} short />
          </nav>
        ) : null}
        <StudentDrawer
          panel={studentPanel}
          isOpen={!besideRoom && !typing && studentPanel !== null}
          student={openId}
          phone={phone}
          hasRobot={hasRobot}
          onClose={() => setStudentId(null)}
        />
      </div>
    </Answers>
  );
}
