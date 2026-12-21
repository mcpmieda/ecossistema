import './student-records-v1.css';
import {
  memo,
  useCallback,
  useDeferredValue,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  Fragment,
  type ReactNode,
} from 'react';
import { createPortal, flushSync } from 'react-dom';
import {
  Alert,
  Button,
  Checkbox,
  Input,
  Label,
  SearchField,
  Skeleton,
  Spinner,
  Tabs,
  TextArea,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
} from '@heroui/react';
import { Broom, Printer } from 'lucide-react';
import { AWAITING_COUNCIL_V2 } from '../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import type { StudentRecordsFailureV1 } from '../../../../shared/gradebook-contracts/records/student-records-v1';
import { reportCardQrResultV1 } from '../../../../shared/student-portal-contracts/report-card-qr-v1';
import {
  REPORT_CARD_NOTICE_MAX_V1,
  reportCardNoticeResponseSchemaV1,
  type ReportCardNoticeSizeV1,
} from '../../../../shared/gradebook-contracts/records/report-card-notice-v1';
import {
  LinkedStudentPhotoAvatarV1,
  useNearScreenV1,
} from '../../student-photos/linked-student-photo-avatar-v1';
import '../../student-portal-admin/shared/student-avatar-v1.css';
import '../shared/class-buttons-v1.css';
import { ReadingTraceV1 } from '../shared/reading-trace-v1';
import { StudentRecordSheetV1, situationLabelV1, situationToneV1 } from './student-record-sheet-v1';
import { StudentReportCardV1, type ReportCardOptionsV1 } from './student-report-card-v1';
import { ReferenceDateFieldV1 } from './reference-date-v1';
import { useStudentRecordsV1 } from './use-student-records-v1';
import {
  askSealsV1,
  knownSealsV1,
  readForCardsV1,
  sheetsForPrintV1,
  subscribeSealsV1,
  type StudentEntryV1,
  type StudentSheetV1,
} from './student-records-read-v1';
import { readSessionViewV1, writeSessionViewV1 } from '../../../shared/ui/session-view-v1';

const FAILURE_V1: Record<StudentRecordsFailureV1, string> = {
  'invalid-request': 'A leitura não pôde ser concluída. Atualize a tela e tente de novo.',
  'not-authorized': 'Sua sessão não possui autorização para ler as fichas.',
  'not-found': 'A turma não foi encontrada neste ano letivo.',
  unavailable: 'As fichas estão temporariamente indisponíveis. Tente de novo em instantes.',
  'scope-too-large': 'Há alunos demais na turma para ler de uma vez.',
};
/** The situations, always all of them and each in its place, whatever the classes on screen have:
 * the ones no student has are there, faded, until one comes. In two columns, the first has the
 * year under way, the ways of passing and the enrolments that end it (`LEFT_SITUATIONS_V1`); the
 * second, what is still to be decided and the ways of failing. Any other situation (a rare one)
 * comes after them, only while some student has it. */
const SITUATIONS_V1: readonly (readonly [string, readonly string[]])[] = [
  ['Em curso', ['EM CURSO']],
  ['Aprovado direto', ['APROVADO DIRETO']],
  ['Aprovado pela recuperação', ['APROVADO PELA RECUPERAÇÃO']],
  ['Aprovado pelo conselho', ['APROVADO PELO CONSELHO']],
  ['Assistido', ['ASSISTIDO']],
  ['Transferido', ['TRANSFERIDO']],
  ['Desistente', ['DESISTENTE']],
  ['Em recuperação', ['EM RECUPERAÇÃO']],
  ['Aguardando conselho', [AWAITING_COUNCIL_V2]],
  ['Reprovado', ['REPROVADO APÓS RECUPERAÇÃO', 'REPROVADO PELO CONSELHO']],
  ['Reprovado pelo regimento', ['REPROVADO PELO REGIMENTO']],
  // Missed the recovery (N/C); failed for absence is the Conselho's, for who did not attend classes.
  ['Reprovado por N/C', ['REPROVADO POR NÃO COMPARECIMENTO']],
  ['Reprovado por falta', ['REPROVADO POR FALTA']],
];
const LEFT_SITUATIONS_V1 = new Set(SITUATIONS_V1.slice(0, 7).map(([group]) => group));
const FIXED_SITUATIONS_V1 = new Set(SITUATIONS_V1.map(([group]) => group));
const GROUP_OF_V1 = new Map([
  ...SITUATIONS_V1.flatMap(([group, situations]) =>
    situations.map((item) => [item, group] as const),
  ),
  // A rare one, by the name the Desempenho gives it: a special student passes without the grades
  // deciding it ('APROVADO' alone).
  ['APROVADO', 'Aluno especial'] as const,
]);
const groupOfV1 = (situation: string) => GROUP_OF_V1.get(situation) ?? situationLabelV1(situation);
/** The sheets behind the one on top, on each side, while the list has them. */
const DEPTHS_V1 = [2, 1] as const;
const sheetKeyV1 = (sheet: StudentEntryV1) => `${sheet.classGroup.id}:${sheet.student.id}`;
const plainV1 = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('pt-BR');
/** Each name as the search compares it, made once (the page's memory, as the names). */
const PLAIN_NAMES_V1 = new Map<string, string>();
function plainNameV1(name: string) {
  let plain = PLAIN_NAMES_V1.get(name);
  if (plain === undefined) {
    plain = plainV1(name);
    PLAIN_NAMES_V1.set(name, plain);
  }
  return plain;
}

const toggleV1 = <T,>(set: ReadonlySet<T>, value: T): ReadonlySet<T> => {
  const next = new Set(set);
  if (!next.delete(value)) next.add(value);
  return next;
};

/** A student of the list: redrawn only when its own row changes, not at every click on the page. */
const StudentRowV1 = memo(function StudentRowV1({
  sheet,
  isCurrent,
  inBatch,
  withClass,
  onOpen,
  onToggle,
}: Readonly<{
  sheet: StudentEntryV1;
  isCurrent: boolean;
  inBatch: boolean;
  withClass: boolean;
  onOpen: (key: string) => void;
  onToggle: (key: string) => void;
}>) {
  const key = sheetKeyV1(sheet);
  return (
    <li className="records-row" data-current={isCurrent || undefined}>
      <Checkbox
        aria-label={`Incluir ${sheet.student.name} no lote`}
        isSelected={inBatch}
        onChange={() => onToggle(key)}
      >
        <Checkbox.Content>
          <Checkbox.Control>
            <Checkbox.Indicator />
          </Checkbox.Control>
        </Checkbox.Content>
      </Checkbox>
      <button
        type="button"
        className="records-row__open"
        aria-current={isCurrent || undefined}
        onClick={() => onOpen(key)}
      >
        <LinkedStudentPhotoAvatarV1
          decorative
          size="sm"
          className="pa-student-avatar"
          fallbackTone={sheet.student.id % 6}
          subject={{
            source: 'gradebook',
            academicYear: sheet.year,
            studentIds: [sheet.student.id],
          }}
        />
        <span className="records-row__text">
          <span className="records-row__name">{sheet.student.name}</span>
          <span
            className="records-row__detail"
            data-tone={situationToneV1(sheet.student.situation)}
          >
            {withClass ? `${sheet.classGroup.label} · ` : ''}
            {situationLabelV1(sheet.student.situation)}
          </span>
        </span>
      </button>
    </li>
  );
});

/** Every class one click away, "Todas" before them: framed buttons, as the Conselho's and the
 * Cadastros' classes (class-buttons-v1). */
function ClassChipsV1({
  classes,
  selected,
  onSelect,
}: Readonly<{
  classes: readonly { id: number; label: string }[] | null;
  selected: number | 'all' | null;
  onSelect: (choice: number | 'all') => void;
}>) {
  return (
    <fieldset className="records-classes" aria-label="Turma">
      {classes?.length ? (
        <button
          type="button"
          className="class-button records-class records-class--all"
          data-selected={selected === 'all' || undefined}
          aria-pressed={selected === 'all'}
          onClick={() => onSelect('all')}
        >
          <span className="class-button__label">Todas</span>
        </button>
      ) : null}
      {classes?.map((item) => (
        <button
          key={item.id}
          type="button"
          className="class-button records-class"
          data-selected={selected === item.id || undefined}
          aria-pressed={selected === item.id}
          title={item.label}
          onClick={() => onSelect(item.id)}
        >
          <span className="class-button__label">{item.label}</span>
        </button>
      ))}
    </fieldset>
  );
}
function FailureV1({
  failure,
  onRetry,
}: Readonly<{ failure: StudentRecordsFailureV1; onRetry: () => void }>) {
  return (
    <Alert status="danger" role="alert">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>{FAILURE_V1[failure]}</Alert.Title>
        <div className="mt-2">
          <Button size="sm" variant="outline" onPress={onRetry}>
            Tentar de novo
          </Button>
        </div>
      </Alert.Content>
    </Alert>
  );
}
/** The students of one part of the list. */
function StudentRowsV1({
  sheets,
  current,
  picked,
  withClass,
  onOpen,
  onToggle,
}: Readonly<{
  sheets: readonly StudentEntryV1[];
  current: StudentEntryV1 | undefined;
  picked: ReadonlySet<string>;
  withClass: boolean;
  onOpen: (key: string) => void;
  onToggle: (key: string) => void;
}>) {
  return (
    <ul>
      {sheets.map((sheet) => {
        const key = sheetKeyV1(sheet);
        return (
          <StudentRowV1
            key={key}
            sheet={sheet}
            isCurrent={sheet === current}
            inBatch={picked.has(key)}
            withClass={withClass}
            onOpen={onOpen}
            onToggle={onToggle}
          />
        );
      })}
    </ul>
  );
}
/** The printer's icon, or a spinner in its place while data is on its way. */
function PrintIconV1({ loading }: Readonly<{ loading: boolean }>) {
  return loading ? (
    <Spinner size="sm" color="current" className="records-bar__spinner" />
  ) : (
    <Printer className="size-4" />
  );
}
/** Printing the sheet on top, or the batch: the students chosen, else all those listed. While any
 * data is on its way (a class, a search, the data read again, the sheets going to paper) both wait,
 * spinning, and print only what has all arrived. */
function PrintButtonsV1({
  current,
  batch,
  loading,
  busy,
  one,
  onPrint,
}: Readonly<{
  current: StudentEntryV1 | undefined;
  batch: readonly StudentEntryV1[];
  loading: boolean;
  busy: boolean;
  /** What the first button prints: the sheet or the report card on top. */
  one: string;
  onPrint: (entries: readonly StudentEntryV1[]) => void;
}>) {
  return (
    <div className="records-bar__print" aria-busy={loading}>
      <Button
        size="sm"
        variant="primary"
        isPending={loading}
        isDisabled={busy || !current}
        onPress={() => current && onPrint([current])}
      >
        <PrintIconV1 loading={loading} />
        {one}
      </Button>
      <Button
        size="sm"
        variant="outline"
        isPending={loading}
        isDisabled={busy || !batch.length}
        onPress={() => batch.length > 0 && onPrint(batch)}
      >
        <PrintIconV1 loading={loading} />
        {`Imprimir lote · ${batch.length}`}
      </Button>
    </div>
  );
}
/** The situations, to list only some: every one of them in its place, those no student of the
 * classes on screen has faded and closed until one comes (one chosen stays open, to be let go),
 * and only the counts change as the data arrives. A choice stays from one class to the next. */
function SituationsV1({
  counts,
  groups,
  reading,
  onToggle,
  onClear,
}: Readonly<{
  counts: readonly (readonly [string, number])[];
  groups: ReadonlySet<string>;
  reading: boolean;
  onToggle: (group: string) => void;
  onClear: () => void;
}>) {
  return (
    <fieldset className="records-situations" aria-label="Situação" aria-busy={reading}>
      {counts.map(([group, count]) => (
        <button
          key={group}
          type="button"
          className="records-chip"
          data-side={LEFT_SITUATIONS_V1.has(group) ? 'left' : undefined}
          data-tone={situationToneV1(group.toLocaleUpperCase('pt-BR'))}
          data-empty={count === 0 || undefined}
          aria-pressed={groups.has(group)}
          disabled={count === 0 && !groups.has(group)}
          title={group}
          onClick={() => onToggle(group)}
        >
          <span>{group}</span>
          <b>{count}</b>
        </button>
      ))}
      {/* Always in its place, faded while no situation is chosen. */}
      <button
        type="button"
        className="records-chip records-situations__clear"
        disabled={groups.size === 0}
        onClick={onClear}
      >
        <Broom size={11} aria-hidden="true" />
        <span>Limpar</span>
      </button>
    </fieldset>
  );
}
/** The students' lines while the class is read: as tall as theirs, so nothing moves when they come. */
function StudentRowsSkeletonV1() {
  return (
    <ul aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => (
        <li key={index} className="records-row records-row--skeleton">
          <Skeleton className="records-row__check-skeleton" />
          <span className="records-row__open">
            <Skeleton className="pa-student-avatar rounded-full" />
            <span className="records-row__text">
              <Skeleton className="records-row__name-skeleton" />
              <Skeleton className="records-row__detail-skeleton" />
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
const batchLabelV1 = (chosen: number, listed: number) =>
  chosen ? `${chosen} de ${listed} no lote` : `Todos os ${listed} no lote`;
/** The whole list in the batch, or the students chosen: how many, and a box for all of them. */
function BatchHeadV1({
  chosen,
  listed,
  reading,
  onAll,
}: Readonly<{ chosen: number; listed: number; reading: boolean; onAll: (all: boolean) => void }>) {
  return (
    <div className="records-list__head">
      <Checkbox
        isSelected={chosen === listed && listed > 0}
        isIndeterminate={chosen > 0 && chosen < listed}
        isDisabled={!listed}
        onChange={onAll}
      >
        <Checkbox.Content>
          <Checkbox.Control>
            <Checkbox.Indicator />
          </Checkbox.Control>
          {reading ? (
            <Skeleton className="records-list__label-skeleton" />
          ) : (
            <span>{batchLabelV1(chosen, listed)}</span>
          )}
        </Checkbox.Content>
      </Checkbox>
    </div>
  );
}
/** How the search in the other classes goes: still reading, or some class could not be read. */
function SearchStateV1({ searching, missed }: Readonly<{ searching: boolean; missed: boolean }>) {
  if (searching) return <span>Buscando…</span>;
  return missed ? <span role="alert">Nem todas as turmas foram lidas</span> : null;
}
/** How many students each situation has, in the classes on screen: every situation of the list,
 * in its order, with none or some; another one only while some student has it (or it is chosen). */
function situationCountsV1(sheets: readonly StudentEntryV1[], groups: ReadonlySet<string>) {
  const result = new Map<string, number>(SITUATIONS_V1.map(([group]) => [group, 0]));
  for (const sheet of sheets) {
    const group = groupOfV1(sheet.student.situation);
    result.set(group, (result.get(group) ?? 0) + 1);
  }
  return [...result].filter(
    ([group, count]) => FIXED_SITUATIONS_V1.has(group) || count > 0 || groups.has(group),
  );
}

/** What the list, the filters and the pile show: the students read or, while another class is on
 * its way with nothing of it read yet, the ones before it. The parts stay where they are and only
 * their data changes when the class comes. */
function useSheetsOnScreenV1(sheets: readonly StudentEntryV1[], waiting: boolean) {
  const fresh = sheets.length > 0 || !waiting;
  const [held, setHeld] = useState(sheets);
  if (fresh && held !== sheets) setHeld(sheets);
  return fresh ? sheets : held;
}

/** Whether a student is listed: of a situation chosen (or any), and with the name searched. */
function listedV1(sheet: StudentEntryV1, groups: ReadonlySet<string>, wanted: string) {
  return (
    (!groups.size || groups.has(groupOfV1(sheet.student.situation))) &&
    (!wanted || plainNameV1(sheet.student.name).includes(wanted))
  );
}
/** A search in one class: the students found in the other classes, under it, as they are read. */
function OtherClassesV1({
  sheets,
  current,
  picked,
  searching,
  missed,
  onOpen,
  onToggle,
}: Readonly<{
  sheets: readonly StudentEntryV1[];
  current: StudentEntryV1 | undefined;
  picked: ReadonlySet<string>;
  searching: boolean;
  missed: boolean;
  onOpen: (key: string) => void;
  onToggle: (key: string) => void;
}>) {
  if (!sheets.length && !searching && !missed) return null;
  return (
    <>
      <p className="records-list__group">
        Outras turmas
        <SearchStateV1 searching={searching} missed={missed} />
      </p>
      <StudentRowsV1
        sheets={sheets}
        current={current}
        picked={picked}
        withClass
        onOpen={onOpen}
        onToggle={onToggle}
      />
    </>
  );
}
/** What draws the students: the list of them, and each one's sheet once its class's are read. */
type DrawnV1 = {
  readonly sheets: readonly StudentEntryV1[];
  readonly sheetOf: (entry: StudentEntryV1) => StudentSheetV1 | undefined;
  readonly waiting: boolean;
  readonly render: (sheet: StudentSheetV1) => ReactNode;
};

/** A sheet's parts in place while they are read: the letterhead, the student, the grades, the chart
 * and the attendance. */
function SheetSkeletonV1({ kind }: Readonly<{ kind: KindV1 }>) {
  return (
    <div
      className={`${kind === 'report' ? 'report-page' : 'record-page'} records-sheet-skeleton`}
      aria-hidden="true"
    >
      <Skeleton className="records-sheet-skeleton__band" />
      <Skeleton className="records-sheet-skeleton__title" />
      <Skeleton className="records-sheet-skeleton__student" />
      <Skeleton className="records-sheet-skeleton__grades" />
      <Skeleton className="records-sheet-skeleton__chart" />
      <Skeleton className="records-sheet-skeleton__attendance" />
    </div>
  );
}

/** The sheet on top; behind it, fanned out, the students before it at the left and after it at
 * the right. While its class is read, a blank sheet holds its place: nothing moves when it comes. */
function SheetPileV1({
  sheets,
  sheetOf,
  position,
  current,
  waiting,
  kind,
  render,
}: Readonly<DrawnV1 & { position: number; current: StudentEntryV1 | undefined; kind: KindV1 }>) {
  if (!current && !waiting) return <p className="records-empty">Nenhum aluno com esses filtros.</p>;
  const top = current && sheetOf(current);
  if (!current || !top)
    return (
      <output className="records-preview" data-kind={kind}>
        <span className="sr-only">Lendo as fichas</span>
        <div className="records-preview__paper">
          <SheetSkeletonV1 kind={kind} />
        </div>
      </output>
    );
  const sides = DEPTHS_V1.flatMap((depth) => [
    position >= depth ? (['before', depth] as const) : null,
    position + depth < sheets.length ? (['after', depth] as const) : null,
  ]).filter((side) => side !== null);
  return (
    <div className="records-preview" data-kind={kind}>
      {sides.map(([side, depth]) => (
        <div
          key={`${side}${depth}`}
          className="records-deck__behind"
          data-side={side}
          data-depth={depth}
          aria-hidden="true"
        />
      ))}
      <div key={sheetKeyV1(current)} className="records-preview__paper">
        {render(top)}
      </div>
    </div>
  );
}

/** How far ahead of the screen a listed report card is drawn: six screens (about 36 cards on a
 * phone), so a quick scroll there meets cards, not blank sheets. */
const REPORT_AHEAD_V1 = `${Math.round((globalThis.innerHeight || 800) * 6)}px`;
/** One report card of the list: the first ones at once (they unfold from the pile), the others once
 * they come near the screen, and kept drawn after that; near, it asks for its class's sheets
 * (`onNear`). Far from the screen, a blank sheet of its size; near and with its class still being
 * read, the sheet's parts in place. Drawn again only when its own data changes, not at each click
 * or key on the page. */
const ListedReportV1 = memo(function ListedReportV1({
  entry,
  sheet,
  eager,
  render,
  onNear,
}: Readonly<{
  entry: StudentEntryV1;
  sheet: StudentSheetV1 | undefined;
  eager: boolean;
  render: (sheet: StudentSheetV1) => ReactNode;
  onNear: (classId: number) => void;
}>) {
  const [near, nearRef] = useNearScreenV1(eager, REPORT_AHEAD_V1);
  const classId = entry.classGroup.id;
  useEffect(() => {
    if (near) onNear(classId);
  }, [near, classId, onNear]);
  const blank = near ? <SheetSkeletonV1 kind="report" /> : <div className="report-page" />;
  return (
    <div ref={nearRef} id={`report-${sheetKeyV1(entry)}`} className="records-reports__item">
      {near && sheet ? render(sheet) : blank}
    </div>
  );
});
/** The report cards drawn with the list: the ones that fit on the screen, by a card's size there (at
 * most 46rem wide, 200 by 71,75: `.report-page`). */
const eagerReportsV1 = () =>
  Math.ceil(window.innerHeight / ((Math.min(window.innerWidth, 736) * 71.75) / 200));

/** Every report card listed, one under the other; each is drawn once it comes near the screen. The
 * list comes with the first ones, and the rest of it right after, without holding the screen: every
 * class together has hundreds of them. */
function ReportListV1({
  sheets,
  sheetOf,
  waiting,
  render,
  onNear,
}: Readonly<DrawnV1 & { onNear: (classId: number) => void }>) {
  const [eager] = useState(eagerReportsV1);
  const placed = useDeferredValue(sheets.length, eager);
  if (!sheets.length)
    return waiting ? null : <p className="records-empty">Nenhum aluno com esses filtros.</p>;
  return (
    <div className="records-reports">
      {sheets.slice(0, placed).map((sheet, index) => (
        <ListedReportV1
          key={sheetKeyV1(sheet)}
          entry={sheet}
          sheet={sheetOf(sheet)}
          eager={index < eager}
          render={render}
          onNear={onNear}
        />
      ))}
    </div>
  );
}

/** Ficha or Boletim: the same students, the same reading. */
type KindV1 = 'sheet' | 'report';
/** The choices of this page, kept with the person's profile (session-view-v1), on any computer:
 * Ficha or Boletim, the report card's colour, terms, cards on screen and print date. The notice and
 * the Ficha's reference date are the school's, in the database. */
const KIND_KEY_V1 = 'records-kind';
const REPORT_KEY_V1 = 'records-report';
type ProfileOptionsV1 = Omit<ReportCardOptionsV1, 'notice' | 'noticeSize'> & {
  readonly all: boolean;
};
const REPORT_DEFAULT_V1: ProfileOptionsV1 = {
  mono: false,
  upTo: 3,
  printedOn: '',
  all: false,
};
const kindOfV1 = (value: unknown): KindV1 | null =>
  value === 'sheet' || value === 'report' ? value : null;
function reportOptionsOfV1(value: unknown): ProfileOptionsV1 | null {
  const item = value as Partial<ProfileOptionsV1> | null;
  if (
    typeof item !== 'object' ||
    item === null ||
    typeof item.mono !== 'boolean' ||
    (item.upTo !== 1 && item.upTo !== 2 && item.upTo !== 3) ||
    typeof item.printedOn !== 'string'
  )
    return null;
  return {
    mono: item.mono,
    upTo: item.upTo,
    printedOn: item.printedOn,
    all: item.all === true,
  };
}
/** A choice of the person's profile: read once, written at each change. */
function useProfileViewV1<T>(key: string, fallback: T, parse: (value: unknown) => T | null) {
  const [value, setValue] = useState<T>(() => readSessionViewV1(key, parse) ?? fallback);
  const change = useCallback(
    (next: T) => {
      setValue(next);
      writeSessionViewV1(key, next);
    },
    [key],
  );
  return [value, change] as const;
}

const NOTICE_ROUTE_V1 = '/api/gradebook/report-card-notice';
type NoticeV1 = { readonly notice: string; readonly size: ReportCardNoticeSizeV1 };
type SchoolChoicesV1 = NoticeV1 & { readonly referenceDate: string };
/** Keeps one of the school's choices: the notice with its size, or the Ficha's date. */
function keepSchoolChoiceV1(choice: NoticeV1 | { readonly referenceDate: string }) {
  void fetch(NOTICE_ROUTE_V1, {
    method: 'PUT',
    credentials: 'same-origin',
    keepalive: true,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ contractVersion: 1, ...choice }),
  }).catch(() => undefined);
}
/** The school's choices of Boletim e ficha, the same for every operator, read once from the
 * database: the report cards' "Avisos e informações" and its letter size, kept a moment after the
 * last change, and the Ficha's reference date, kept at once. */
function useSchoolChoicesV1() {
  const [value, setValue] = useState<SchoolChoicesV1>({
    notice: '',
    size: 'medium',
    referenceDate: '',
  });
  const pending = useRef<{ timer: number; value: NoticeV1 } | null>(null);
  /** The date was changed here before the reading arrived: the reading does not put it back. */
  const dated = useRef(false);
  useEffect(() => {
    const controller = new AbortController();
    void fetch(NOTICE_ROUTE_V1, {
      credentials: 'same-origin',
      cache: 'no-store',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    })
      .then((response) => response.json())
      .then((body: unknown) => {
        const read = reportCardNoticeResponseSchemaV1.safeParse(body);
        if (!read.success || read.data.state !== 'ready') return;
        const { notice, size, referenceDate } = read.data;
        setValue((current) => ({
          ...(pending.current ? current : { notice, size }),
          referenceDate: dated.current ? current.referenceDate : referenceDate,
        }));
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);
  // Whatever is still waiting goes when the page closes.
  useEffect(
    () => () => {
      if (!pending.current) return;
      window.clearTimeout(pending.current.timer);
      keepSchoolChoiceV1(pending.current.value);
    },
    [],
  );
  const changeNotice = useCallback((next: NoticeV1) => {
    setValue((current) => ({ ...current, ...next }));
    if (pending.current) window.clearTimeout(pending.current.timer);
    pending.current = {
      value: next,
      timer: window.setTimeout(() => {
        pending.current = null;
        keepSchoolChoiceV1(next);
      }, 700),
    };
  }, []);
  const changeDate = useCallback((referenceDate: string) => {
    dated.current = true;
    setValue((current) => ({ ...current, referenceDate }));
    keepSchoolChoiceV1({ referenceDate });
  }, []);
  return { value, changeNotice, changeDate };
}

/** The students on screen: every report card one under the other, or the pile. */
function SheetsV1({
  all,
  onNear,
  ...pile
}: Readonly<
  DrawnV1 & {
    position: number;
    current: StudentEntryV1 | undefined;
    kind: KindV1;
    all: boolean;
    onNear: (classId: number) => void;
  }
>) {
  if (all)
    return (
      <ReportListV1
        sheets={pile.sheets}
        sheetOf={pile.sheetOf}
        waiting={pile.waiting}
        render={pile.render}
        onNear={onNear}
      />
    );
  return <SheetPileV1 {...pile} />;
}

/** The texts every report card carries, written once, always in sight over the cards. */
function ReportTextsV1({
  options,
  onChange,
}: Readonly<{
  options: ReportCardOptionsV1;
  onChange: (next: ReportCardOptionsV1) => void;
}>) {
  return (
    <div className="records-report__texts">
      {/* The box grows with the text, so all of it is in sight. */}
      <TextField
        className="records-report__field records-report__field--notice"
        value={options.notice}
        onChange={(notice) => onChange({ ...options, notice })}
      >
        <Label className="text-xs text-muted">Avisos e informações</Label>
        <TextArea
          rows={1}
          placeholder="Atenção: o período de férias…"
          maxLength={REPORT_CARD_NOTICE_MAX_V1}
        />
      </TextField>
      <TextField
        className="records-report__field records-report__field--printedOn"
        value={options.printedOn}
        onChange={(printedOn) => onChange({ ...options, printedOn })}
      >
        <Label className="text-xs text-muted">Data de impressão</Label>
        <Input placeholder="Hoje" maxLength={10} />
      </TextField>
    </div>
  );
}

/** The last term shown by each "Ocultar" button; none pressed shows the three. */
const UP_TO_V1: Readonly<Record<string, 1 | 2>> = { '1': 1, '2': 2 };

/** The report card's own choices: colour, one card or all of them, the terms shown, the texts. */
function ReportToolsV1({
  options,
  all,
  onOptions,
  onAll,
}: Readonly<{
  options: ReportCardOptionsV1;
  all: boolean;
  onOptions: (next: ReportCardOptionsV1) => void;
  onAll: (all: boolean) => void;
}>) {
  return (
    <div className="records-report">
      <ToggleButtonGroup
        aria-label="Cores do boletim"
        size="sm"
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={[options.mono ? 'mono' : 'color']}
        onSelectionChange={(keys) => onOptions({ ...options, mono: [...keys][0] === 'mono' })}
      >
        <ToggleButton id="color">Colorido</ToggleButton>
        <ToggleButton id="mono">P&amp;B</ToggleButton>
      </ToggleButtonGroup>
      <ToggleButtonGroup
        aria-label="Boletins na tela"
        size="sm"
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={[all ? 'all' : 'one']}
        onSelectionChange={(keys) => onAll([...keys][0] === 'all')}
      >
        <ToggleButton id="one">Um a um</ToggleButton>
        <ToggleButton id="all">Todos</ToggleButton>
      </ToggleButtonGroup>
      <ToggleButtonGroup
        aria-label="Trimestres ocultos"
        size="sm"
        selectionMode="single"
        selectedKeys={options.upTo === 3 ? [] : [String(options.upTo)]}
        onSelectionChange={(keys) =>
          onOptions({ ...options, upTo: UP_TO_V1[String([...keys][0])] ?? 3 })
        }
      >
        <ToggleButton id="1">Ocultar II tri</ToggleButton>
        <ToggleButton id="2">Ocultar III tri</ToggleButton>
      </ToggleButtonGroup>
      <ToggleButtonGroup
        aria-label="Tamanho da letra dos avisos"
        size="sm"
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={[options.noticeSize]}
        onSelectionChange={(keys) =>
          onOptions({ ...options, noticeSize: [...keys][0] as ReportCardNoticeSizeV1 })
        }
      >
        <ToggleButton id="small">Letra pequena</ToggleButton>
        <ToggleButton id="medium">Média</ToggleButton>
        <ToggleButton id="large">Grande</ToggleButton>
      </ToggleButtonGroup>
      <ReportTextsV1 options={options} onChange={onOptions} />
    </div>
  );
}

/** Another student: the sheet on top goes onto the pile at one side and the next rises from the
 * other, the way the list goes, as the Conselho's cards do (the browser's view transition; at once
 * without it). It moves even where the system asks for less motion (owner decision of 09/12/2026). */
function slideV1(forward: boolean, apply: () => void) {
  document.documentElement.dataset.recordsStep = forward ? 'next' : 'previous';
  if (!document.startViewTransition) apply();
  else document.startViewTransition(() => flushSync(apply));
}

/* Um a um ↔ Todos: the report cards in sight go to their places in the other view, the first to
   the top of the pile and the ones under it to the sheets behind it (and back). The other view is
   on screen at once and its own cards move, from where the ones before them were: nothing waits for
   the browser to take pictures of the page, and the motion costs it no layout. As a pile of paper
   does: a card turns and shrinks as it goes, a card folded keeps its face until it lies under the
   pile, and the sheets at the left come out from under the top card once it is there. */
const FOLD_CARDS_V1 = 4;
const FOLD_MS_V1 = 340;
/** One card after the other, never two leaving the pile at once. */
const FOLD_STEP_MS_V1 = 40;
const FOLD_EASE_V1 = 'cubic-bezier(0.32, 0.72, 0, 1)';
/** Folding, the part of its way after which a card under the pile becomes the plain sheet there. */
const FOLD_FACE_V1 = 0.7;
/** The report cards listed in sight, from the top. The first is the one in sight: an edge left at
 * the top is not, a third of it (of the screen, for one taller than it) is. */
function listedInSightV1() {
  const found: HTMLElement[] = [];
  for (const element of document.querySelectorAll<HTMLElement>('.records-reports__item')) {
    const box = element.getBoundingClientRect();
    if (box.top >= window.innerHeight || found.length === FOLD_CARDS_V1) break;
    const shown = Math.min(box.bottom, window.innerHeight) - Math.max(box.top, 0);
    const first = Math.min(box.height, window.innerHeight) / 3;
    if (shown > 0 && (found.length > 0 || shown >= first)) found.push(element);
  }
  return found;
}
/** The pile, top first, then the sheets after it, nearest first. */
const pileV1 = () =>
  [
    document.querySelector<HTMLElement>('.records-preview__paper'),
    document.querySelector<HTMLElement>(".records-deck__behind[data-side='after'][data-depth='1']"),
    document.querySelector<HTMLElement>(".records-deck__behind[data-side='after'][data-depth='2']"),
  ].filter((element) => element !== null);
type PlaceV1 = { x: number; y: number; width: number; transform: string };
/** Where a card is: the middle of its box as laid out, its width, and its own transform (a sheet
 * behind is turned and shrunk about its middle and moved aside). In the middle of a motion too. */
function placeV1(element: HTMLElement): PlaceV1 {
  const box = element.getBoundingClientRect();
  // The browser gives a sheet's own transform as matrix(a, b, c, d, e, f); `none` is no transform.
  const own = getComputedStyle(element).transform;
  const [a = 1, b = 0, c = 0, d = 1, e = 0, f = 0] = own.startsWith('matrix(')
    ? own.slice(7, -1).split(',').map(Number)
    : [];
  return {
    x: box.left + box.width / 2 - e,
    y: box.top + box.height / 2 - f,
    width: element.offsetWidth || box.width,
    transform: `matrix(${a}, ${b}, ${c}, ${d}, ${e}, ${f})`,
  };
}
/** The transform that shows a card laid out at `at` where `place` is, turned as it is there. */
const seatV1 = (place: PlaceV1, at: PlaceV1) =>
  `translate(${place.x - at.x}px, ${place.y - at.y}px) ${place.transform} scale(${place.width / at.width})`;
/** Even where the system asks for less motion (owner decision of 09/12/2026). The page stays where
 * it is: folding, the card in sight goes on top of the pile. */
function foldV1(toAll: boolean, apply: () => void) {
  // A browser without motion in scripts changes the view at once.
  if (typeof Element.prototype.animate !== 'function') {
    apply();
    return;
  }
  const leaving = toAll ? pileV1() : listedInSightV1();
  const from = leaving.map(placeV1);
  // Folding, each card going under the pile takes its face along: the sheet there is plain.
  const faces = toAll
    ? []
    : leaving.map((element) => element.firstElementChild?.cloneNode(true) ?? null);
  flushSync(apply);
  const timing = (delay: number): KeyframeAnimationOptions => ({
    duration: FOLD_MS_V1,
    delay,
    easing: FOLD_EASE_V1,
    fill: 'backwards',
  });
  const arriving = toAll ? listedInSightV1() : pileV1();
  const motions = arriving.flatMap((element, index) => {
    const start = from[index] ?? from.at(-1);
    if (!start) return [];
    const end = placeV1(element);
    // The first above the rest while they cross.
    element.style.zIndex = String(FOLD_CARDS_V1 - index);
    const motion = element.animate(
      [{ transform: seatV1(start, end) }, { transform: end.transform }],
      timing(index * FOLD_STEP_MS_V1),
    );
    const face = index > 0 ? faces[index] : null;
    if (face) {
      const cover = document.createElement('div');
      cover.className = 'records-fold-face';
      cover.setAttribute('aria-hidden', 'true');
      cover.appendChild(face);
      element.appendChild(cover);
      const fade = cover.animate(
        [{ opacity: 1 }, { opacity: 1, offset: FOLD_FACE_V1 }, { opacity: 0 }],
        { ...timing(index * FOLD_STEP_MS_V1), easing: 'linear', fill: 'both' },
      );
      void fade.finished.finally(() => cover.remove());
    }
    return [motion.finished];
  });
  // The order they crossed in holds till the last one lands, all at once: one sheet back in its
  // place under the pile while the one behind it still had its order of the way would come over it.
  void Promise.allSettled(motions).then(() =>
    arriving.forEach((element) => element.style.removeProperty('z-index')),
  );
  if (toAll) return;
  // The sheets at the left, the students before the one on top, come out from under it once it
  // lies on the pile; till then nothing shows of them.
  const paper = arriving[0];
  if (!paper) return;
  const top = placeV1(paper);
  document
    .querySelectorAll<HTMLElement>(".records-deck__behind[data-side='before']")
    .forEach((element) => {
      const end = placeV1(element);
      element.animate(
        [
          { transform: seatV1(top, end), opacity: 0 },
          { transform: seatV1(top, end), opacity: 1, offset: 0.01 },
          { transform: end.transform, opacity: 1 },
        ],
        timing(FOLD_MS_V1),
      );
    });
}

type RenderV1 = (sheet: StudentSheetV1, qr?: string | null) => ReactNode;
type DrawV1 = (sheet: StudentSheetV1, qr?: string | null, seals?: number) => ReactNode;

/** The list grows as its sheets are read: the students that come within a moment go together. */
const SEALS_GATHER_MS_V1 = 300;
/** The report cards of a list whose counts are asked before the others': about a screen of them. */
const SEALS_FIRST_V1 = 12;
const idsOfV1 = (entries: readonly StudentEntryV1[]) =>
  [...new Set(entries.map((entry) => entry.student.id))].sort((a, b) => a - b);
/** The counts of the students listed: those on screen (`first`) asked at once, a short reading of
 * their own, and the rest of the list after them. */
function useReportSealsV1(
  entries: readonly StudentEntryV1[],
  first: readonly StudentEntryV1[],
  wanted: boolean,
) {
  const seals = useSyncExternalStore(subscribeSealsV1, knownSealsV1, knownSealsV1);
  const ids = useMemo(() => (wanted ? idsOfV1(entries).join(',') : ''), [entries, wanted]);
  const firstIds = useMemo(() => (wanted ? idsOfV1(first).join(',') : ''), [first, wanted]);
  useEffect(() => {
    if (firstIds) void askSealsV1(firstIds.split(',').map(Number));
  }, [firstIds]);
  useEffect(() => {
    if (!ids) return;
    const timer = window.setTimeout(
      () => void askSealsV1(ids.split(',').map(Number)),
      SEALS_GATHER_MS_V1,
    );
    return () => window.clearTimeout(timer);
  }, [ids]);
  return seals;
}
/** Whether the counts of the report cards going to paper are known (or could not be read). */
function usePrintSealsV1(entries: readonly StudentEntryV1[], wanted: boolean) {
  const [ready, setReady] = useState(!wanted);
  useEffect(() => {
    if (!wanted) return;
    let stopped = false;
    void askSealsV1(idsOfV1(entries)).then(() => stopped || setReady(true));
    return () => {
      stopped = true;
    };
  }, [entries, wanted]);
  return ready;
}

/** The report cards' QR for paper: each student's Portal login, read only when printing (the
 * screen shows a QR that opens nothing). A student without one, or a Portal that does not answer,
 * goes to paper without it. Kept only while the print is open. */
function usePrintQrsV1(sheets: readonly StudentEntryV1[], wanted: boolean) {
  const [qrs, setQrs] = useState<ReadonlyMap<number, string> | undefined>(() =>
    wanted ? undefined : new Map(),
  );
  useEffect(() => {
    if (!wanted) return;
    const controller = new AbortController();
    readForCardsV1(
      '/api/gradebook/report-card-qr',
      idsOfV1(sheets),
      (body) => {
        const parsed = reportCardQrResultV1.safeParse(body);
        return parsed.success ? parsed.data.cards.map((card) => [card.studentId, card.qr]) : [];
      },
      controller.signal,
    ).then(
      (read) => setQrs(read),
      () => controller.signal.aborted || setQrs(new Map()),
    );
    return () => controller.abort();
  }, [sheets, wanted]);
  return qrs;
}

/** The sheets of the students going to paper, as the database has them now (what is in memory
 * with the stamp of now is not read again). They are laid out apart from the screen, and the
 * print opens once every photo is in place (or after a while, without the ones that did not
 * come); report cards first wait for their QR. A class that cannot be read prints nothing. */
function PrintJobV1({
  entries,
  kind,
  render,
  onDone,
  onFailure,
}: Readonly<{
  entries: readonly StudentEntryV1[];
  kind: KindV1;
  render: RenderV1;
  onDone: () => void;
  onFailure: (failure: StudentRecordsFailureV1, entries: readonly StudentEntryV1[]) => void;
}>) {
  const qrs = usePrintQrsV1(entries, kind === 'report');
  const sealsKnown = usePrintSealsV1(entries, kind === 'report');
  const [sheets, setSheets] = useState<readonly StudentSheetV1[] | null>(null);
  useEffect(() => {
    let stopped = false;
    void sheetsForPrintV1(entries).then((read) => {
      if (stopped) return;
      if (typeof read === 'string') onFailure(read, entries);
      else if (read.length) setSheets(read);
      else onDone();
    });
    return () => {
      stopped = true;
    };
  }, [entries, onDone, onFailure]);
  return qrs && sealsKnown && sheets ? (
    <PrintSheetsV1 sheets={sheets} kind={kind} render={render} qrs={qrs} onDone={onDone} />
  ) : null;
}

function PrintSheetsV1({
  sheets,
  kind,
  render,
  qrs,
  onDone,
}: Readonly<{
  sheets: readonly StudentSheetV1[];
  kind: KindV1;
  render: RenderV1;
  qrs: ReadonlyMap<number, string>;
  onDone: () => void;
}>) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const deadline = Date.now() + 15_000;
    let timer = 0;
    // The letterhead still being read has no picture yet: its place is empty.
    const waiting = () =>
      root.current?.querySelector('.record-sheet__letterhead:empty') != null ||
      [...(root.current?.querySelectorAll('.student-photo-avatar[data-photo], img') ?? [])].some(
        (node) => {
          const image = node instanceof HTMLImageElement ? node : node.querySelector('img');
          return !image?.complete;
        },
      );
    const print = () => {
      if (waiting() && Date.now() < deadline) {
        timer = window.setTimeout(print, 120);
        return;
      }
      document.documentElement.classList.add('record-printing');
      window.print();
    };
    const done = () => {
      document.documentElement.classList.remove('record-printing');
      onDone();
    };
    window.addEventListener('afterprint', done);
    timer = window.setTimeout(print, 120);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('afterprint', done);
      document.documentElement.classList.remove('record-printing');
    };
  }, [onDone]);
  return createPortal(
    <div
      ref={root}
      className={kind === 'report' ? 'record-print record-print--reports' : 'record-print'}
    >
      {sheets.map((sheet) => (
        <Fragment key={sheetKeyV1(sheet)}>
          {render(sheet, qrs.get(sheet.student.id) ?? null)}
        </Fragment>
      ))}
    </div>,
    document.body,
  );
}

/** Ficha or Boletim, kept in the browser: how each student is drawn, and the report card's choices. */
function useDocumentV1() {
  const [kind, setKind] = useProfileViewV1<KindV1>(KIND_KEY_V1, 'sheet', kindOfV1);
  const [stored, setStored] = useProfileViewV1(REPORT_KEY_V1, REPORT_DEFAULT_V1, reportOptionsOfV1);
  const report = kind === 'report';
  const school = useSchoolChoicesV1();
  const notice = school.value;
  const setNotice = school.changeNotice;
  const options = useMemo<ReportCardOptionsV1>(
    () => ({
      mono: stored.mono,
      upTo: stored.upTo,
      printedOn: stored.printedOn,
      notice: notice.notice,
      noticeSize: notice.size,
    }),
    [stored, notice],
  );
  const setOptions = useCallback(
    ({ notice: text, noticeSize: size, ...rest }: ReportCardOptionsV1) => {
      setStored({ ...stored, ...rest });
      if (text !== notice.notice || size !== notice.size) setNotice({ notice: text, size });
    },
    [setStored, setNotice, notice, stored],
  );
  const allReports = stored.all;
  const setAllReports = useCallback(
    (all: boolean) => setStored({ ...stored, all }),
    [setStored, stored],
  );
  const referenceDate = notice.referenceDate;
  const setReferenceDate = school.changeDate;
  const draw = useCallback<DrawV1>(
    (sheet, qr, seals) =>
      report ? (
        <StudentReportCardV1 sheet={sheet} options={options} qr={qr} seals={seals} />
      ) : (
        <StudentRecordSheetV1 sheet={sheet} referenceDate={referenceDate} />
      ),
    [report, options, referenceDate],
  );
  return {
    kind,
    setKind,
    options,
    setOptions,
    allReports,
    setAllReports,
    referenceDate,
    setReferenceDate,
    /** Every report card on screen at once. */
    reportsAll: report && allReports,
    draw,
    /** What the first print button prints. */
    one: report ? 'Imprimir boletim' : 'Imprimir ficha',
  };
}

/** The report cards after the last one near the screen whose classes are read ahead of it. */
const REPORTS_AHEAD_V1 = 40;
/** The classes whose sheets the page draws: the one of the student on top first and, with every
 * report card on screen (`all`), the classes listed whose cards came near the screen (`near`) and
 * those of the cards right after them, read before they are reached: a long list (a search, every
 * class) reads what is seen and a little ahead of it, never all of it at once. */
function drawnClassesV1(
  top: StudentEntryV1 | undefined,
  all: boolean,
  listed: readonly StudentEntryV1[],
  near: ReadonlySet<number>,
): readonly number[] {
  if (!top) return [];
  let last = -1;
  if (all)
    listed.forEach((item, index) => {
      if (near.has(item.classGroup.id)) last = index;
    });
  const seen = listed.slice(0, last < 0 ? 0 : last + 1 + REPORTS_AHEAD_V1);
  return [...new Set([top, ...seen].map((item) => item.classGroup.id))];
}

/** What goes to paper: the students asked for while their print is open, and the print that could
 * not read a class, to be asked for again. */
function usePrintingV1() {
  const [printing, setPrinting] = useState<readonly StudentEntryV1[] | null>(null);
  const [unprinted, setUnprinted] = useState<{
    readonly failure: StudentRecordsFailureV1;
    readonly entries: readonly StudentEntryV1[];
  } | null>(null);
  const [actions] = useState(() => ({
    print(entries: readonly StudentEntryV1[]) {
      setUnprinted(null);
      setPrinting(entries);
    },
    endPrint: () => setPrinting(null),
    failPrint(failure: StudentRecordsFailureV1, entries: readonly StudentEntryV1[]) {
      setUnprinted({ failure, entries });
      setPrinting(null);
    },
    forgetPrint: () => setUnprinted(null),
  }));
  return { printing, unprinted, ...actions };
}

/** The failure the page tells, and what asks again: one of the readings first; then the print
 * that could not read a class. */
function failureOnScreenV1(
  state: Pick<ReturnType<typeof useStudentRecordsV1>, 'failure' | 'retry'>,
  unprinted: ReturnType<typeof usePrintingV1>['unprinted'],
  print: (entries: readonly StudentEntryV1[]) => void,
) {
  if (state.failure || !unprinted) return { failure: state.failure, retry: state.retry };
  return { failure: unprinted.failure, retry: () => print(unprinted.entries) };
}

/** What is on its way, for the parts that say so. */
function loadingOfV1(state: ReturnType<typeof useStudentRecordsV1>, onScreen: number) {
  // Data asked for on its way (a class, its sheets, a search): the card's border is drawn and the
  // print waits. The silent reading again of what changed shows nothing and holds nothing: what
  // goes to paper is checked by the print itself.
  const asked = state.pending || state.reading || state.searching > 0;
  return {
    // Nothing on screen yet (the area just opened): the students' places wait as placeholders.
    reading: state.pending && onScreen === 0,
    asked,
    share: state.share,
  };
}

export function StudentRecordsPageV1({ isActive = true }: { readonly isActive?: boolean } = {}) {
  const [search, setSearch] = useState('');
  // The box takes each key at once; the list and the cards follow it without holding the keys.
  const wanted = plainV1(useDeferredValue(search).trim());
  // From the click on the search on, the other classes' lists are read, for the name typed.
  const [seeking, setSeeking] = useState(false);
  // A search looks in every class: the one chosen first, the others under it.
  const state = useStudentRecordsV1(isActive, wanted !== '', seeking);
  const [groups, setGroups] = useState<ReadonlySet<string>>(new Set());
  // The students marked for the batch; with none marked, the batch is everyone listed.
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [currentKey, setCurrentKey] = useState<string | null>(null);
  const { printing, unprinted, print, endPrint, failPrint, forgetPrint } = usePrintingV1();
  const {
    kind,
    setKind,
    options,
    setOptions,
    allReports,
    setAllReports,
    referenceDate,
    setReferenceDate,
    reportsAll,
    draw,
    one,
  } = useDocumentV1();

  const sheets = useSheetsOnScreenV1(state.entries, state.pending);
  const counts = useMemo(() => situationCountsV1(sheets, groups), [sheets, groups]);
  const [listed, elsewhere] = useMemo(() => {
    const matches = (sheet: StudentEntryV1) => listedV1(sheet, groups, wanted);
    return [sheets.filter(matches), wanted ? state.others.filter(matches) : []] as const;
  }, [sheets, state.others, groups, wanted]);
  const shown = useMemo(() => [...listed, ...elsewhere], [listed, elsewhere]);
  const current = shown.find((sheet) => sheetKeyV1(sheet) === currentKey) ?? shown[0];
  const seals = useReportSealsV1(
    useMemo(() => [...shown, ...(printing ?? [])], [shown, printing]),
    // On screen: the first cards of the list, or the one on top of the pile.
    useMemo(
      () =>
        (reportsAll ? shown : shown.filter((item) => item === current)).slice(0, SEALS_FIRST_V1),
      [reportsAll, shown, current],
    ),
    kind === 'report',
  );
  const render = useCallback<RenderV1>(
    (sheet, qr) => draw(sheet, qr, seals.get(sheet.student.id)),
    [draw, seals],
  );
  const { reading, asked, share } = loadingOfV1(state, sheets.length);
  const position = current ? shown.indexOf(current) : -1;
  // The sheets the page draws are read; with every report card on screen, as they come near it.
  const [near, setNear] = useState<ReadonlySet<number>>(() => new Set());
  const nearClass = useCallback(
    (classId: number) => setNear((ids) => (ids.has(classId) ? ids : new Set(ids).add(classId))),
    [],
  );
  const need = state.need;
  const drawn = drawnClassesV1(current, reportsAll, shown, near).join(',');
  useEffect(() => need(drawn), [need, drawn]);
  // The list's order and the sheet on top, for opening a student without redrawing every row.
  const order = useRef({ keys: [] as string[], at: -1 });
  // Before the page is painted, so that a click never meets the order of the list before it.
  useLayoutEffect(() => {
    order.current = { keys: shown.map(sheetKeyV1), at: position };
  }, [shown, position]);
  // Every report card on screen: a student of the list is found among them, not raised on a pile.
  const listing = useRef(reportsAll);
  useLayoutEffect(() => {
    listing.current = reportsAll;
  }, [reportsAll]);
  const open = useCallback((key: string) => {
    if (listing.current) {
      setCurrentKey(key);
      document.getElementById(`report-${key}`)?.scrollIntoView({ block: 'center' });
      return;
    }
    const { keys, at } = order.current;
    const to = keys.indexOf(key);
    if (to === at) return;
    slideV1(to > at, () => setCurrentKey(key));
  }, []);
  const chosen = shown.filter((sheet) => picked.has(sheetKeyV1(sheet)));
  const batch = chosen.length ? chosen : shown;
  // Only a search in one class has the other classes under it.
  const apart = wanted !== '' && state.selected !== 'all';
  const classLabel = state.classes?.find((item) => item.id === state.selected)?.label;
  const toggleInBatch = useCallback(
    (key: string) => setPicked((current) => toggleV1(current, key)),
    [],
  );
  const { select } = state;
  const selectClass = useCallback(
    (choice: number | 'all') => {
      forgetPrint();
      select(choice);
    },
    [forgetPrint, select],
  );
  const { failure, retry } = failureOnScreenV1(state, unprinted, print);

  return (
    <section aria-labelledby="records-heading" className="records-page">
      <h2 id="records-heading" className="sr-only">
        Boletim e ficha
      </h2>
      {failure ? <FailureV1 failure={failure} onRetry={retry} /> : null}

      <div className="records-body" data-kind={kind}>
        <div className="records-main">
          {kind === 'report' ? (
            <ReportToolsV1
              options={options}
              all={allReports}
              onOptions={setOptions}
              onAll={(all) => {
                // Folding, the card in sight (the first listed when none is) goes on top of the
                // pile; read before the page changes.
                const inSight = listedInSightV1()[0]?.id.replace(/^report-/u, '');
                const top = shown.find((sheet) => sheetKeyV1(sheet) === inSight) ?? shown[0];
                foldV1(all, () => {
                  if (!all && top) setCurrentKey(sheetKeyV1(top));
                  setAllReports(all);
                });
              }}
            />
          ) : (
            <div className="records-sheet-tools">
              <ReferenceDateFieldV1 value={referenceDate} onChange={setReferenceDate} />
            </div>
          )}
          {state.selected === null ? null : (
            <SheetsV1
              sheets={shown}
              sheetOf={state.sheetOf}
              position={position}
              current={current}
              waiting={state.pending}
              kind={kind}
              all={reportsAll}
              render={render}
              onNear={nearClass}
            />
          )}
        </div>

        <div className="records-side">
          <ReadingTraceV1 active={asked} share={share} />
          <Tabs
            className="records-kind"
            selectedKey={kind}
            onSelectionChange={(key) => setKind(key === 'report' ? 'report' : 'sheet')}
          >
            <Tabs.ListContainer>
              <Tabs.List aria-label="Documento" className="w-full">
                <Tabs.Tab id="sheet" className="flex-1">
                  Ficha
                  <Tabs.Indicator />
                </Tabs.Tab>
                <Tabs.Tab id="report" className="flex-1">
                  Boletim
                  <Tabs.Indicator />
                </Tabs.Tab>
              </Tabs.List>
            </Tabs.ListContainer>
          </Tabs>
          <ClassChipsV1 classes={state.classes} selected={state.selected} onSelect={selectClass} />
          <div className="records-side__tools">
            <SituationsV1
              counts={counts}
              groups={groups}
              reading={reading}
              onToggle={(group) => setGroups(toggleV1(groups, group))}
              onClear={() => setGroups(new Set())}
            />
            <PrintButtonsV1
              current={current}
              batch={batch}
              loading={asked}
              busy={printing !== null}
              one={one}
              onPrint={print}
            />
          </div>

          {state.selected === null ? null : (
            <aside className="records-list" aria-label="Alunos">
              <SearchField
                aria-label="Buscar aluno"
                value={search}
                onChange={setSearch}
                onFocus={() => setSeeking(true)}
              >
                <SearchField.Group>
                  <SearchField.SearchIcon />
                  <SearchField.Input placeholder="Buscar aluno" />
                  <SearchField.ClearButton />
                </SearchField.Group>
              </SearchField>
              <BatchHeadV1
                chosen={chosen.length}
                listed={shown.length}
                reading={reading}
                onAll={(all) => setPicked(all ? new Set(shown.map(sheetKeyV1)) : new Set())}
              />
              <div className="records-list__rows">
                {apart ? <p className="records-list__group">{classLabel}</p> : null}
                {reading ? <StudentRowsSkeletonV1 /> : null}
                <StudentRowsV1
                  sheets={listed}
                  current={current}
                  picked={picked}
                  withClass={state.selected === 'all'}
                  onOpen={open}
                  onToggle={toggleInBatch}
                />
                {apart ? (
                  <OtherClassesV1
                    sheets={elsewhere}
                    current={current}
                    picked={picked}
                    searching={state.searching > 0}
                    missed={state.missed > 0}
                    onOpen={open}
                    onToggle={toggleInBatch}
                  />
                ) : null}
              </div>
            </aside>
          )}
        </div>
      </div>
      {printing ? (
        <PrintJobV1
          entries={printing}
          kind={kind}
          render={render}
          onDone={endPrint}
          onFailure={failPrint}
        />
      ) : null}
    </section>
  );
}
