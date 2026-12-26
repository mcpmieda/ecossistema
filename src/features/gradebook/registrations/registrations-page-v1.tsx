import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertDialog,
  Button,
  Chip,
  Skeleton,
  ToggleButton,
  ToggleButtonGroup,
} from '@heroui/react';
import {
  ArrowDownAZ,
  Check,
  Circle,
  CircleDashed,
  ClipboardCheck,
  Printer,
  UserRoundCheck,
  Users,
  X,
} from 'lucide-react';
import { useGradebookYear } from '../../../platform/gradebook-year-context';
import { publishRegistrationsPendingV1 } from '../../../platform/registrations-pending-v1';
import { notifyLiveChangeV1 } from '../../../shared/live-data/live-refresh-v1';
import { useLiveRefreshV1 } from '../../../shared/live-data/use-live-refresh-v1';
import type {
  PreviousCouncilClassV1,
  PreviousCouncilStudentV1,
} from '../../../../shared/gradebook-contracts/registrations/previous-council-v1';
import type {
  RegistrationsResponseV1,
  RegistrationsStudentV1,
  SchoolMarkV1,
} from '../../../../shared/gradebook-contracts/registrations/registrations-v1';
import { STUDENT_STATUS_LABELS_V1 } from '../../../../shared/gradebook-contracts/student-status-v1';
import { isReportYearV1 } from '../../../../shared/student-identity/report-year-v1';
import { LinkedStudentPhotoAvatarV1 } from '../../student-photos/linked-student-photo-avatar-v1';
import '../../student-portal-admin/shared/student-avatar-v1.css';
import { CardPileV1, CardsBehindV1 } from '../shared/card-pile-v1';
import { ClassButtonsV1 } from '../shared/class-buttons-v1';
import { createStampedMemoryV1, readThroughV1 } from '../performance/performance-memory-v1';
import { requestRegistrationsV1 } from './registrations-client-v1';
import { RetryV1 } from './retry-v1';
import { ReorganizeRollV1, RollPaperV1, type RollV1 } from './roll-call-v1';
import { SchoolMarksV1 } from './school-marks-v1';
import './registrations-v1.css';

type ValueV1 = PreviousCouncilStudentV1['value'];
type MarkV1 = Pick<PreviousCouncilStudentV1, 'value' | 'inherited'>;
type RosterV1 = {
  readonly classId: number;
  readonly students: readonly RegistrationsStudentV1[];
};
/** Who the previous Conselho is asked about: who is "Não reprova" or Assistido never goes to one. */
const askedV1 = (students: RosterV1['students']) => students.filter((item) => !item.mark);
type ReadyV1 = Extract<RegistrationsResponseV1, { state: 'ready' }>;
/** The classes of each year and the students of each class (year:class), kept in the page's memory
 * with the gradebook's stamp known before they were read: coming back to Cadastros reads again
 * only what changed. What this page writes takes what was kept of it away. */
const KEPT_CLASSES_V1 = createStampedMemoryV1<ReadyV1>();
const KEPT_STUDENTS_V1 = createStampedMemoryV1<ReadyV1>();
const studentsKeyV1 = (year: number, classId: number) => `${year}:${classId}`;
/** Nothing of Cadastros kept any more (tests start from nothing). */
export function forgetRegistrationsV1(): void {
  KEPT_CLASSES_V1.forget();
  KEPT_STUDENTS_V1.forget();
}
/** The class on screen, as its button has it, with its students. */
function openClassV1(
  year: number,
  classes: readonly PreviousCouncilClassV1[] | null,
  roster: RosterV1 | null,
) {
  if (!classes || !roster) return undefined;
  const position = classes.findIndex(({ id }) => id === roster.classId);
  const item = classes[position];
  return item && { key: `${year}:${item.id}`, item, position, students: roster.students };
}
/** The class Cadastros opens on: the one on screen while someone in it still has no mark, else the
 * first of the year with someone. With nobody left, it stays as it is. */
function classToOpenV1(classes: readonly PreviousCouncilClassV1[], current: number | null) {
  const pending = classes.filter((item) => item.registered < item.total);
  return (pending.find((item) => item.id === current) ?? pending[0])?.id ?? current;
}
/** A write that did not go through, to send again as it was: one student's, or the whole class's
 * (no student). */
type UnsavedV1 = { readonly studentId: number | null; readonly value: ValueV1 };

/** The two marks, in the order of their columns. */
const MARKS_V1 = [
  { key: 'yes', value: true, column: 'Aprovado', label: 'Aprovado no conselho anterior' },
  { key: 'no', value: false, column: 'Não aprovado', label: 'Não aprovado no conselho anterior' },
] as const;

/** One or many, in words. */
const countedV1 = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;

/** Complete when every active student is registered, none when nobody is, partial in between; a
 * class without active students has no state. */
function coverageV1(item: Pick<PreviousCouncilClassV1, 'total' | 'registered'>) {
  if (item.total === 0) return undefined;
  if (item.registered === item.total) return 'complete';
  return item.registered === 0 ? 'none' : 'partial';
}

/** Where the class stands, inside its button, as the Conselho's count: how many students are still
 * without a mark, or a check once none is. The button itself says it aloud. */
function ClassCoverageV1({ item }: Readonly<{ item: PreviousCouncilClassV1 }>) {
  const coverage = coverageV1(item);
  if (!coverage) return null;
  return (
    <span className="registrations-tally" data-coverage={coverage} aria-hidden="true">
      {coverage === 'complete' ? (
        <Check size={12} strokeWidth={3.5} />
      ) : (
        <>
          <Circle size={6} fill="currentColor" />
          {item.total - item.registered}
        </>
      )}
    </span>
  );
}

/** The class on screen in numbers, under the classes. */
function SummaryV1({ students }: Readonly<{ students: RosterV1['students'] }>) {
  const asked = askedV1(students);
  const marked = (value: ValueV1) => asked.filter((item) => item.value === value).length;
  const counts = [
    { count: students.length, one: 'aluno', many: 'alunos', icon: <Users size={15} /> },
    { count: marked(true), one: 'aprovado', many: 'aprovados', icon: <Check size={15} /> },
    { count: marked(false), one: 'não aprovado', many: 'não aprovados', icon: <X size={15} /> },
    {
      count: marked(null),
      one: 'sem cadastro',
      many: 'sem cadastro',
      icon: <CircleDashed size={15} />,
      pending: true,
    },
  ];
  return (
    <fieldset className="registrations-summary" aria-label="Resumo da turma">
      {counts.map((item) => (
        <div
          key={item.many}
          className="registrations-kpi"
          data-tone={item.pending ? 'pending' : undefined}
        >
          <span className="registrations-kpi__icon" aria-hidden="true">
            {item.icon}
          </span>
          <div>
            <strong>{item.count}</strong>
            <span>{item.count === 1 ? item.one : item.many}</span>
          </div>
        </div>
      ))}
    </fieldset>
  );
}

/** The head of a column, with the button that gives its mark to the whole class: the few who
 * differ are then marked one by one on the other side. Once every student has it, the same button
 * takes back the marks made by hand; the ones of the year before stay. */
function ColumnV1({
  mark,
  students,
  disabled,
  onPress,
}: Readonly<{
  mark: (typeof MARKS_V1)[number];
  students: RosterV1['students'];
  disabled: boolean;
  onPress: () => void;
}>) {
  const all = students.every((item) => item.value === mark.value);
  const byHand = students.some((item) => !item.inherited);
  const action = all && byHand ? 'Desmarcar todos' : 'Marcar todos';
  return (
    <div className="registrations-column">
      <span>{mark.column}</span>
      <Button
        size="sm"
        variant="secondary"
        className="registrations-all"
        aria-label={`${action}: ${mark.label}`}
        isDisabled={disabled || (all && !byHand)}
        onPress={onPress}
      >
        {action}
      </Button>
    </div>
  );
}

/** The class as a card, in the shape of the Conselho's: who it is at the top and, under it, a line
 * for each student with the two marks in columns. */
function ClassCardV1({
  item,
  students,
  year,
  held,
  writing,
  printing,
  reorganizable,
  onMark,
  onMarkAll,
  onPrint,
  onReorganize,
  onSchoolMarks,
}: Readonly<{
  item: PreviousCouncilClassV1;
  students: RosterV1['students'];
  year: number;
  /** Another class is being read: this one stays as it is until that one comes. */
  held: boolean;
  /** The whole class is being written. */
  writing: boolean;
  /** Its list is on the way to paper. */
  printing: boolean;
  /** Not in a year whose numbers are not the school's to change. */
  reorganizable: boolean;
  onMark: (studentId: number, value: ValueV1) => void;
  onMarkAll: (value: boolean) => void;
  onPrint: () => void;
  onReorganize: () => void;
  onSchoolMarks: () => void;
}>) {
  const asked = askedV1(students);
  const registered = asked.filter((student) => student.value !== null).length;
  const coverage = coverageV1({ total: asked.length, registered });
  return (
    <article
      className="registrations-card"
      data-coverage={coverage}
      aria-label={item.name}
      aria-busy={writing || undefined}
      inert={held || undefined}
    >
      <header className="registrations-card__header">
        <span className="registrations-card__badge" aria-hidden="true">
          {item.label}
        </span>
        <div className="registrations-card__name">
          <strong>{item.name}</strong>
          <span>Conselho anterior</span>
        </div>
        {coverage ? (
          <span className="registrations-card__status">
            <strong>
              {coverage === 'complete' ? <Check size={14} strokeWidth={3} /> : null}
              {`${registered} de ${countedV1(asked.length, 'cadastrado', 'cadastrados')}`}
            </strong>
          </span>
        ) : null}
        <div className="registrations-card__actions">
          <Button
            size="sm"
            variant="secondary"
            isPending={printing}
            isDisabled={students.length === 0}
            onPress={onPrint}
          >
            <Printer size={16} aria-hidden="true" />
            Imprimir lista
          </Button>
          {reorganizable ? (
            <Button size="sm" variant="secondary" isDisabled={writing} onPress={onReorganize}>
              <ArrowDownAZ size={16} aria-hidden="true" />
              Reorganizar chamada
            </Button>
          ) : null}
          {/* Up to 2026 the Relação says it. */}
          {isReportYearV1(year) ? (
            <Button
              size="sm"
              variant="secondary"
              isDisabled={writing || students.length === 0}
              onPress={onSchoolMarks}
            >
              <UserRoundCheck size={16} aria-hidden="true" />
              Não reprova e Assistido
            </Button>
          ) : null}
        </div>
      </header>
      <div className="registrations-sheet__head">
        <span>{countedV1(students.length, 'aluno', 'alunos')}</span>
        {MARKS_V1.map((mark) => (
          <ColumnV1
            key={mark.key}
            mark={mark}
            students={asked}
            disabled={writing}
            onPress={() => onMarkAll(mark.value)}
          />
        ))}
      </div>
      <ul className="registrations-rows">
        {students.map((student) => (
          <li
            key={student.id}
            className="registrations-row"
            data-mark={
              student.mark ? undefined : MARKS_V1.find((mark) => mark.value === student.value)?.key
            }
          >
            <span className="registrations-row__student">
              <span className="registrations-row__number">{student.number}</span>
              <LinkedStudentPhotoAvatarV1
                decorative
                size="sm"
                className="pa-student-avatar"
                fallbackTone={student.id % 6}
                subject={{ source: 'gradebook', academicYear: year, studentIds: [student.id] }}
              />
              <span className="registrations-row__name">{student.name}</span>
            </span>
            {student.mark ? (
              <Chip size="sm" variant="soft" color="accent" className="registrations-row__mark">
                <Chip.Label>{STUDENT_STATUS_LABELS_V1[student.mark]}</Chip.Label>
              </Chip>
            ) : (
              <ToggleButtonGroup
                aria-label={`Conselho anterior: ${student.name}`}
                className="registrations-marks"
                isDetached
                isDisabled={writing}
                selectionMode="single"
                disallowEmptySelection={student.inherited}
                selectedKeys={student.value === null ? [] : [student.value ? 'yes' : 'no']}
                onSelectionChange={(keys) => {
                  const [key] = [...keys];
                  onMark(student.id, key === undefined ? null : key === 'yes');
                }}
              >
                {MARKS_V1.map((mark) => (
                  <ToggleButton
                    key={mark.key}
                    id={mark.key}
                    isIconOnly
                    size="sm"
                    variant="ghost"
                    aria-label={mark.label}
                  >
                    {mark.value ? <Check strokeWidth={2.75} /> : <X />}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            )}
          </li>
        ))}
      </ul>
    </article>
  );
}

/** Nothing to show yet: no class chosen, or none in the year. */
function EmptyV1({ classes }: Readonly<{ classes: readonly PreviousCouncilClassV1[] | null }>) {
  if (!classes) return null;
  return (
    <div className="grid min-h-64 place-items-center p-8 text-center">
      <div>
        <ClipboardCheck size={72} strokeWidth={1.3} className="mx-auto mb-4 text-muted" />
        <strong className="text-lg">
          {classes.length ? 'Escolha uma turma para abrir os cadastros' : 'Nenhuma turma neste ano'}
        </strong>
      </div>
    </div>
  );
}

/** Asked before a whole class changes marks already made in the other column. */
function ConfirmV1({
  asking,
  onClose,
  onConfirm,
}: Readonly<{
  asking: { readonly value: boolean; readonly count: number } | null;
  onClose: () => void;
  onConfirm: (value: boolean) => void;
}>) {
  return (
    <AlertDialog.Backdrop isOpen={asking !== null} onOpenChange={(open) => !open && onClose()}>
      <AlertDialog.Container size="sm" placement="center">
        <AlertDialog.Dialog>
          <AlertDialog.Header>
            <AlertDialog.Heading>
              {`Trocar a marcação de ${countedV1(asking?.count ?? 0, 'aluno', 'alunos')}?`}
            </AlertDialog.Heading>
          </AlertDialog.Header>
          <AlertDialog.Footer>
            <Button variant="secondary" onPress={onClose}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              onPress={() => {
                if (asking) onConfirm(asking.value);
                onClose();
              }}
            >
              Marcar todos
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  );
}

/** Cadastros: who the previous year's Conselho approved (BN-DEC-070), who is "Não reprova" or
 * Assistido (BN-DEC-139) and the roll call. */
export function RegistrationsPageV1({ isActive = true }: Readonly<{ isActive?: boolean }>) {
  const scope = useGradebookYear();
  if (!scope?.year) return null;
  return (
    <RegistrationsV1
      key={`${scope.epoch}:${scope.year}`}
      year={scope.year}
      isActive={isActive}
      onAuthorizationLost={scope.clearAuthorization}
    />
  );
}

function RegistrationsV1({
  year,
  isActive,
  onAuthorizationLost,
}: Readonly<{ year: number; isActive: boolean; onAuthorizationLost: () => void }>) {
  const [classes, setClasses] = useState<readonly PreviousCouncilClassV1[] | null>(null);
  const [reorganizable, setReorganizable] = useState(false);
  // The count on the tab follows what is on screen: the reading and each mark.
  useEffect(() => {
    if (classes) publishRegistrationsPendingV1(classes);
  }, [classes]);
  const [classId, setClassId] = useState<number | null>(null);
  // The class read last: while another is read it stays on screen, as in the Conselho.
  const [roster, setRoster] = useState<RosterV1 | null>(null);
  const [failure, setFailure] = useState(false);
  const [unsaved, setUnsaved] = useState<UnsavedV1 | null>(null);
  const [writing, setWriting] = useState(false);
  const [asking, setAsking] = useState<{ value: boolean; count: number } | null>(null);
  const [reorganizing, setReorganizing] = useState(false);
  const [marking, setMarking] = useState(false);
  const [paper, setPaper] = useState<RollV1 | 'reading' | 'failed' | null>(null);
  // The newest reading wins (a class chosen while the list still loads); a refresh waits for the
  // writes still on their way.
  const sequence = useRef(0);
  const saving = useRef(0);
  // The class chosen now, for a write that ends after another class was chosen.
  const chosen = useRef(classId);
  chosen.current = classId;
  // Cadastros was just opened (or come back to): the class to open is chosen once, from the list as
  // it is then; from there on the person chooses.
  const opening = useRef(true);
  // What is on screen now: a reading leaves it as it is while the data has not changed, and the
  // answer of a write does not go over another press.
  const shown = useRef({ classes, roster });
  shown.current = { classes, roster };

  const select = useCallback(
    (id: number | null) => {
      opening.current = false;
      setClassId(id);
      setUnsaved(null);
      setPaper((current) => (current === 'failed' ? null : current));
      if (id === null) setRoster(null);
      // A class read before is on screen at once; the reading that follows checks it.
      const kept = id === null ? undefined : KEPT_STUDENTS_V1.get(studentsKeyV1(year, id));
      if (kept?.operation === 'students')
        setRoster({ classId: kept.classId, students: kept.students });
    },
    [year],
  );
  const load = useCallback(async () => {
    const ticket = ++sequence.current;
    const alive = () => ticket === sequence.current;
    const refused = (answer: RegistrationsResponseV1 | 'current') =>
      answer !== 'current' && answer.state === 'not-authorized';
    const list = await readThroughV1<ReadyV1, RegistrationsResponseV1>(
      KEPT_CLASSES_V1,
      { year, key: String(year), remembered: shown.current.classes !== null },
      alive,
      () => requestRegistrationsV1({ contractVersion: 1, operation: 'classes', year }),
    );
    if (list === 'dropped') return;
    if (refused(list)) {
      onAuthorizationLost();
      return;
    }
    if (list !== 'current' && (list.state !== 'ready' || list.operation !== 'classes')) {
      setFailure(true);
      return;
    }
    const known = list === 'current' ? (shown.current.classes ?? []) : list.classes;
    if (list !== 'current') {
      setClasses(list.classes);
      setReorganizable(list.reorganizable);
    }
    const open = opening.current ? classToOpenV1(known, classId) : classId;
    opening.current = false;
    if (open !== classId) {
      // Its students are read next, as with a class chosen.
      select(open);
      return;
    }
    const read =
      classId === null
        ? 'current'
        : await readThroughV1<ReadyV1, RegistrationsResponseV1>(
            KEPT_STUDENTS_V1,
            {
              year,
              key: studentsKeyV1(year, classId),
              remembered: shown.current.roster?.classId === classId,
            },
            alive,
            () =>
              requestRegistrationsV1({
                contractVersion: 1,
                operation: 'students',
                year,
                classId,
                marked: true,
              }),
          );
    if (read === 'dropped') return;
    if (refused(read)) {
      onAuthorizationLost();
      return;
    }
    setFailure(false);
    if (read === 'current') return;
    if (read.state === 'ready' && read.operation === 'students')
      setRoster({ classId: read.classId, students: read.students });
    else setFailure(true);
  }, [year, classId, select, onAuthorizationLost]);
  useEffect(() => {
    if (isActive) void load();
    else opening.current = true;
  }, [isActive, load]);
  useLiveRefreshV1(load, {
    enabled: isActive,
    canRefresh: () => saving.current === 0,
  });

  /** What was kept of the class this page just wrote to, or of every one (null), is no longer what
   * the database has. */
  const wrote = (id: number | null) => {
    KEPT_CLASSES_V1.drop(String(year));
    if (id === null) KEPT_STUDENTS_V1.forget();
    else KEPT_STUDENTS_V1.drop(studentsKeyV1(year, id));
    notifyLiveChangeV1('gradebook');
    notifyLiveChangeV1('portal');
  };

  /** The class's count on its button: what its students say now. */
  const recount = (id: number, change: (item: PreviousCouncilClassV1) => PreviousCouncilClassV1) =>
    setClasses((list) =>
      list ? list.map((item) => (item.id === id ? change(item) : item)) : list,
    );

  /** The class as an answer to a write brings it: on its button and on screen. */
  const readBack = (id: number, students: RosterV1['students']) => {
    const asked = askedV1(students);
    recount(id, (item) => ({
      ...item,
      total: asked.length,
      registered: asked.filter((student) => student.value !== null).length,
    }));
    setRoster((current) => (current?.classId === id ? { classId: id, students } : current));
    wrote(id);
  };

  /** Shown at once; written next; put back as it was if the write fails. */
  const save = async (studentId: number, value: ValueV1) => {
    if (!roster || roster.classId !== classId) return;
    const id = roster.classId;
    const before = roster.students.find((item) => item.id === studentId);
    if (!before || before.value === value) return;
    const asked: MarkV1 = { value, inherited: false };
    const apply = (next: MarkV1, previous: MarkV1) => {
      setRoster((current) =>
        current?.classId === id
          ? {
              ...current,
              students: current.students.map((item) =>
                item.id === studentId
                  ? { ...item, value: next.value, inherited: next.inherited }
                  : item,
              ),
            }
          : current,
      );
      // One more or one less registered.
      const step = Number(next.value !== null) - Number(previous.value !== null);
      if (step !== 0) recount(id, (item) => ({ ...item, registered: item.registered + step }));
    };
    apply(asked, before);
    setUnsaved(null);
    saving.current += 1;
    const response = await requestRegistrationsV1({
      contractVersion: 1,
      operation: 'save',
      year,
      studentId,
      value,
    });
    saving.current -= 1;
    if (response.state === 'not-authorized') onAuthorizationLost();
    if (response.state !== 'ready' || response.operation !== 'save') {
      apply(before, asked);
      if (chosen.current === id) setUnsaved({ studentId, value });
      return;
    }
    // A mark taken back leaves the one the year before gives, when it gives one.
    const now = shown.current.roster?.students.find((item) => item.id === studentId)?.value;
    if (response.inherited && (now === undefined || now === value)) apply(response, asked);
    wrote(id);
  };

  /** The whole class in one write; the class reads again as the server left it. */
  const saveClass = async (value: ValueV1) => {
    if (!roster || roster.classId !== classId || writing) return;
    const id = roster.classId;
    setUnsaved(null);
    setWriting(true);
    saving.current += 1;
    const response = await requestRegistrationsV1({
      contractVersion: 1,
      operation: 'save-class',
      year,
      classId: id,
      value,
      marked: true,
    });
    saving.current -= 1;
    setWriting(false);
    if (response.state === 'not-authorized') onAuthorizationLost();
    if (response.state !== 'ready' || response.operation !== 'save-class') {
      if (chosen.current === id) setUnsaved({ studentId: null, value });
      return;
    }
    readBack(id, response.students);
  };

  /** "Não reprova", Assistido or neither, on one student; the class reads again as the server left
   * it, since the previous Conselho is no longer asked about who is marked. */
  const saveMark = async (studentId: number, mark: SchoolMarkV1 | null): Promise<boolean> => {
    setWriting(true);
    saving.current += 1;
    const response = await requestRegistrationsV1({
      contractVersion: 1,
      operation: 'mark',
      year,
      studentId,
      mark,
    });
    saving.current -= 1;
    setWriting(false);
    if (response.state === 'not-authorized') onAuthorizationLost();
    if (response.state !== 'ready' || response.operation !== 'mark') return false;
    readBack(response.classId, response.students);
    return true;
  };

  /** Every student in one mark; pressed with the whole class already in it, the marks made by hand
   * go (one more press gives them back, so nothing is asked). Marks in the other column are asked
   * about first: they would change. */
  const markAll = (value: boolean) => {
    if (!roster) return;
    const asked = askedV1(roster.students);
    const marked = asked.filter((item) => item.value === value).length;
    const other = asked.filter((item) => item.value === !value).length;
    if (marked === asked.length) void saveClass(null);
    else if (other > 0) setAsking({ value, count: other });
    else void saveClass(value);
  };

  /** The class as the database has it now goes to paper. */
  const print = async (id: number) => {
    setPaper('reading');
    const response = await requestRegistrationsV1({
      contractVersion: 1,
      operation: 'roll',
      year,
      classId: id,
    });
    if (response.state === 'not-authorized') onAuthorizationLost();
    setPaper(response.state === 'ready' && response.operation === 'roll' ? response : 'failed');
  };
  const printed = useCallback(() => setPaper(null), []);

  const open = openClassV1(year, classes, roster);
  const roll = typeof paper === 'object' ? paper : null;
  return (
    <section aria-labelledby="registrations-heading" className="registrations-page min-w-0">
      <h2 id="registrations-heading" className="sr-only">
        Cadastros
      </h2>
      <div className="registrations-layout">
        <aside className="registrations-side min-w-0">
          {classes ? (
            <ClassButtonsV1
              label="Turmas dos cadastros"
              classes={classes.map((item) => ({
                id: item.id,
                label: item.label,
                description: `${item.label}, ${item.name}: ${item.registered} de ${item.total} cadastrados`,
                extra: <ClassCoverageV1 item={item} />,
              }))}
              selectedId={classId}
              disabled={writing}
              onSelect={select}
            />
          ) : (
            <Skeleton className="registrations-side__skeleton" />
          )}
          {open ? <SummaryV1 students={open.students} /> : null}
        </aside>
        <div className="registrations-main">
          {failure ? (
            <RetryV1 message="Não foi possível carregar." onRetry={() => void load()} />
          ) : null}
          {unsaved ? (
            <RetryV1
              message="Não foi possível salvar."
              onRetry={() =>
                void (unsaved.studentId === null
                  ? saveClass(unsaved.value)
                  : save(unsaved.studentId, unsaved.value))
              }
            />
          ) : null}
          {paper === 'failed' && open ? (
            <RetryV1
              message="Não foi possível imprimir."
              onRetry={() => void print(open.item.id)}
            />
          ) : null}
          {classId === null ? (
            <EmptyV1 classes={classes} />
          ) : (
            <div className="registrations-stage">
              <div className="registrations-deck">
                {/* Nothing in its place while the first class is read: it arrives as the
                    others do. */}
                <CardPileV1 identity={open?.key ?? 'loading'}>
                  {open ? (
                    <>
                      <CardsBehindV1
                        position={open.position}
                        count={classes?.length ?? 0}
                        className="registrations-card__behind"
                      />
                      <ClassCardV1
                        item={open.item}
                        students={open.students}
                        year={year}
                        held={open.item.id !== classId}
                        writing={writing}
                        printing={paper !== null && paper !== 'failed'}
                        reorganizable={reorganizable}
                        onMark={(studentId, value) => void save(studentId, value)}
                        onMarkAll={markAll}
                        onPrint={() => void print(open.item.id)}
                        onReorganize={() => setReorganizing(true)}
                        onSchoolMarks={() => setMarking(true)}
                      />
                    </>
                  ) : null}
                </CardPileV1>
              </div>
            </div>
          )}
        </div>
      </div>
      <ConfirmV1
        asking={asking}
        onClose={() => setAsking(null)}
        onConfirm={(value) => void saveClass(value)}
      />
      {reorganizing && open ? (
        <ReorganizeRollV1
          year={year}
          classId={open.item.id}
          onClose={() => setReorganizing(false)}
          onDone={(id) => {
            setReorganizing(false);
            wrote(id);
            void load();
          }}
          onAuthorizationLost={onAuthorizationLost}
        />
      ) : null}
      {marking && open ? (
        <SchoolMarksV1
          name={open.item.name}
          students={open.students}
          writing={writing}
          onMark={saveMark}
          onClose={() => setMarking(false)}
        />
      ) : null}
      {roll ? (
        <RollPaperV1
          name={classes?.find((item) => item.id === roll.classId)?.name ?? ''}
          roll={roll}
          onDone={printed}
        />
      ) : null}
    </section>
  );
}
