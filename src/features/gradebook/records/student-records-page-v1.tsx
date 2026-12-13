import './student-records-v1.css';
import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  Fragment,
  type ReactNode,
  type RefObject,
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
import { Printer } from 'lucide-react';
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
import { StudentRecordSheetV1, situationLabelV1, situationToneV1 } from './student-record-sheet-v1';
import { StudentReportCardV1, type ReportCardOptionsV1 } from './student-report-card-v1';
import { ReferenceDateFieldV1 } from './reference-date-v1';
import { useStudentRecordsV1, type StudentSheetV1 } from './use-student-records-v1';
import { readSessionViewV1, writeSessionViewV1 } from '../../../shared/ui/session-view-v1';

const FAILURE_V1: Record<StudentRecordsFailureV1, string> = {
  'invalid-request': 'A leitura não pôde ser concluída. Atualize a tela e tente de novo.',
  'not-authorized': 'Sua sessão não possui autorização para ler as fichas.',
  'not-found': 'A turma não foi encontrada neste ano letivo.',
  unavailable: 'As fichas estão temporariamente indisponíveis. Tente de novo em instantes.',
  'scope-too-large': 'Há alunos demais na turma para ler de uma vez.',
};
/** The situations, always all of them and each in its place (two to a line), whatever the
 * classes on screen have: the ones no student has are there, faded, until one comes. Any other
 * situation (a rare one) comes after them, only while some student has it. */
const SITUATIONS_V1: readonly (readonly [string, readonly string[]])[] = [
  ['Em curso', ['EM CURSO']],
  ['Em recuperação', ['EM RECUPERAÇÃO']],
  ['Aprovado direto', ['APROVADO DIRETO']],
  ['Aprovado pela recuperação', ['APROVADO PELA RECUPERAÇÃO']],
  ['Aprovado pelo conselho', ['APROVADO PELO CONSELHO']],
  [
    'Reprovado',
    ['REPROVADO APÓS RECUPERAÇÃO', 'REPROVADO PELO CONSELHO', 'REPROVADO PELO CONSELHO ANTERIOR'],
  ],
  ['Reprovado pelo regimento', ['REPROVADO PELO REGIMENTO']],
  ['Reprovado por falta', ['REPROVADO POR FALTA', 'REPROVADO POR NÃO COMPARECIMENTO']],
  ['Assistido', ['ASSISTIDO']],
  ['Transferido', ['TRANSFERIDO']],
  ['Desistente', ['DESISTENTE']],
];
const FIXED_SITUATIONS_V1 = new Set(SITUATIONS_V1.map(([group]) => group));
const GROUP_OF_V1 = new Map(
  SITUATIONS_V1.flatMap(([group, situations]) => situations.map((item) => [item, group] as const)),
);
const groupOfV1 = (situation: string) => GROUP_OF_V1.get(situation) ?? situationLabelV1(situation);
/** The sheets behind the one on top, on each side, while the list has them. */
const DEPTHS_V1 = [2, 1] as const;
const sheetKeyV1 = (sheet: StudentSheetV1) => `${sheet.classGroup.id}:${sheet.student.id}`;
const plainV1 = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('pt-BR');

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
  sheet: StudentSheetV1;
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
  sheets: readonly StudentSheetV1[];
  current: StudentSheetV1 | undefined;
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
 * data is on its way (a class, a search, the data read again) both wait, spinning, and print only
 * what has all arrived. */
function PrintButtonsV1({
  current,
  batch,
  loading,
  busy,
  one,
  onPrint,
}: Readonly<{
  current: StudentSheetV1 | undefined;
  batch: readonly StudentSheetV1[];
  loading: boolean;
  busy: boolean;
  /** What the first button prints: the sheet or the report card on top. */
  one: string;
  onPrint: (sheets: readonly StudentSheetV1[]) => void;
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
}: Readonly<{
  counts: readonly (readonly [string, number])[];
  groups: ReadonlySet<string>;
  reading: boolean;
  onToggle: (group: string) => void;
}>) {
  return (
    <fieldset className="records-situations" aria-label="Situação" aria-busy={reading}>
      {counts.map(([group, count]) => (
        <button
          key={group}
          type="button"
          className="records-chip"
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
type TracePhaseV1 = 'idle' | 'start' | 'run' | 'close' | 'fade';
/** How much of the border is drawn in each moment: as far as what has arrived (the share of the
 * classes read), creeping on towards the end when there is no share to tell. */
function traceDrawnV1(phase: TracePhaseV1, share: number | null) {
  if (phase === 'idle' || phase === 'start') return 0;
  if (phase === 'run') return share === null ? 0.9 : 0.06 + 0.86 * share;
  return 1;
}
const TRACE_EASE_V1: Record<TracePhaseV1, string> = {
  idle: 'none',
  start: 'none',
  run: 'stroke-dashoffset 600ms ease-out',
  close: 'stroke-dashoffset 400ms ease-in-out',
  fade: 'opacity 350ms ease',
};
/** The card's own measure, and its corner, for the line to follow its border. */
function useTraceBoxV1(svg: RefObject<SVGSVGElement | null>) {
  const [box, setBox] = useState({ width: 0, height: 0, radius: 0 });
  useLayoutEffect(() => {
    const node = svg.current;
    const card = node?.parentElement;
    if (!node || !card) return;
    const measure = () => {
      const style = getComputedStyle(card);
      const radius =
        Number.parseFloat(style.borderTopLeftRadius) - Number.parseFloat(style.borderTopWidth);
      setBox({ width: node.clientWidth, height: node.clientHeight, radius: Math.max(radius, 0) });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [svg]);
  return box;
}
/** Data on its way (a class, every class, a search, the data read again): a line drawing the
 * card's border from its top left corner round, as far as what has arrived; once all of it is in,
 * the line closes and fades. It lies on the card's edge and moves nothing. */
function ReadingTraceV1({ active, share }: Readonly<{ active: boolean; share: number | null }>) {
  const svg = useRef<SVGSVGElement>(null);
  const { width, height, radius } = useTraceBoxV1(svg);
  const [phase, setPhase] = useState<TracePhaseV1>('idle');
  const was = useRef(false);
  useEffect(() => {
    const before = was.current;
    was.current = active;
    if (active) {
      // Drawn from nothing: the line is laid at its start, and goes on from the next frame.
      setPhase('start');
      let frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => setPhase('run'));
      });
      return () => cancelAnimationFrame(frame);
    }
    if (!before) return;
    setPhase('close');
    const fade = window.setTimeout(() => setPhase('fade'), 450);
    const idle = window.setTimeout(() => setPhase('idle'), 850);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(idle);
    };
  }, [active]);
  // The line is drawn inside the card's frame, along it: half its width in from the edge.
  const inset = 1;
  const w = Math.max(width - 2 * inset, 0);
  const h = Math.max(height - 2 * inset, 0);
  const r = Math.min(Math.max(radius - inset, 0), w / 2, h / 2);
  const length = 2 * (w + h) - 8 * r + 2 * Math.PI * r;
  const drawn = traceDrawnV1(phase, share);
  // With no share to tell, the line creeps on slowly; with one, it follows each class read.
  const ease =
    phase === 'run' && share === null
      ? 'stroke-dashoffset 3s cubic-bezier(0.2, 0.6, 0.3, 1)'
      : TRACE_EASE_V1[phase];
  return (
    <svg ref={svg} className="records-trace" aria-hidden="true" data-phase={phase}>
      {width > 0 ? (
        <rect
          x={inset}
          y={inset}
          width={w}
          height={h}
          rx={r}
          style={{
            strokeDasharray: `${length} ${length}`,
            strokeDashoffset: length * (1 - drawn),
            transition: ease,
          }}
        />
      ) : null}
    </svg>
  );
}
/** How many students each situation has, in the classes on screen: every situation of the list,
 * in its order, with none or some; another one only while some student has it (or it is chosen). */
function situationCountsV1(sheets: readonly StudentSheetV1[], groups: ReadonlySet<string>) {
  const result = new Map<string, number>(SITUATIONS_V1.map(([group]) => [group, 0]));
  for (const sheet of sheets) {
    const group = groupOfV1(sheet.student.situation);
    result.set(group, (result.get(group) ?? 0) + 1);
  }
  return [...result].filter(
    ([group, count]) => FIXED_SITUATIONS_V1.has(group) || count > 0 || groups.has(group),
  );
}

/** What the list, the filters and the pile show: the sheets read or, while another class is on
 * its way with nothing of it read yet, the ones before it. The parts stay where they are and only
 * their data changes when the class comes. */
function useSheetsOnScreenV1(sheets: readonly StudentSheetV1[], waiting: boolean) {
  const fresh = sheets.length > 0 || !waiting;
  const [held, setHeld] = useState(sheets);
  if (fresh && held !== sheets) setHeld(sheets);
  return fresh ? sheets : held;
}

/** Whether a student is listed: of a situation chosen (or any), and with the name searched. */
function listedV1(sheet: StudentSheetV1, groups: ReadonlySet<string>, wanted: string) {
  return (
    (!groups.size || groups.has(groupOfV1(sheet.student.situation))) &&
    (!wanted || plainV1(sheet.student.name).includes(wanted))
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
  sheets: readonly StudentSheetV1[];
  current: StudentSheetV1 | undefined;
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
/** The sheet on top; behind it, fanned out, the students before it at the left and after it at
 * the right. While the class is read, a blank sheet holds its place: nothing moves when it comes. */
function SheetPileV1({
  sheets,
  position,
  current,
  waiting,
  kind,
  render,
}: Readonly<{
  sheets: readonly StudentSheetV1[];
  position: number;
  current: StudentSheetV1 | undefined;
  waiting: boolean;
  kind: KindV1;
  render: (sheet: StudentSheetV1) => ReactNode;
}>) {
  if (!current && !waiting) return <p className="records-empty">Nenhum aluno com esses filtros.</p>;
  if (!current)
    return (
      <output className="records-preview" data-kind={kind}>
        <span className="sr-only">Lendo as fichas</span>
        <div className="records-preview__paper">
          {/* The sheet's parts in place while they are read: the letterhead, the student, the
              grades, the chart and the attendance. */}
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
        {render(current)}
      </div>
    </div>
  );
}

/** One report card of the list: the first ones at once (they unfold from the pile), the others once
 * they come near the screen, and kept drawn after that. Until then, a blank sheet of its size. */
function ListedReportV1({
  sheet,
  eager,
  render,
}: Readonly<{
  sheet: StudentSheetV1;
  eager: boolean;
  render: (sheet: StudentSheetV1) => ReactNode;
}>) {
  const [near, nearRef] = useNearScreenV1(eager);
  return (
    <div ref={nearRef} id={`report-${sheetKeyV1(sheet)}`} className="records-reports__item">
      {near ? render(sheet) : <div className="report-page" />}
    </div>
  );
}
/** The report cards drawn with the list: more than the screen shows, even on a phone. */
const EAGER_REPORTS_V1 = 6;

/** Every report card listed, one under the other; each is drawn once it comes near the screen. */
function ReportListV1({
  sheets,
  waiting,
  render,
}: Readonly<{
  sheets: readonly StudentSheetV1[];
  waiting: boolean;
  render: (sheet: StudentSheetV1) => ReactNode;
}>) {
  if (!sheets.length)
    return waiting ? null : <p className="records-empty">Nenhum aluno com esses filtros.</p>;
  return (
    <div className="records-reports">
      {sheets.map((sheet, index) => (
        <ListedReportV1
          key={sheetKeyV1(sheet)}
          sheet={sheet}
          eager={index < EAGER_REPORTS_V1}
          render={render}
        />
      ))}
    </div>
  );
}

/** Ficha or Boletim: the same students, the same reading. */
type KindV1 = 'sheet' | 'report';
/** The choices of this page, kept with the person's profile (session-view-v1), on any computer:
 * Ficha or Boletim, the report card's colour, terms, cards on screen and print date, and the
 * Ficha's reference date. The notice is the school's, in the database. */
const KIND_KEY_V1 = 'records-kind';
const REPORT_KEY_V1 = 'records-report';
type ProfileOptionsV1 = Omit<ReportCardOptionsV1, 'notice' | 'noticeSize'> & {
  readonly all: boolean;
  /** The day the Ficha is dated with (yyyy-mm-dd); empty for today. */
  readonly referenceDate: string;
};
const REPORT_DEFAULT_V1: ProfileOptionsV1 = {
  mono: false,
  upTo: 3,
  printedOn: '',
  all: false,
  referenceDate: '',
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
    referenceDate: typeof item.referenceDate === 'string' ? item.referenceDate : '',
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
/** The report cards' "Avisos e informações" and its letter size: read once from the database, the
 * school's for every operator, and kept there a moment after the last change. */
function useReportNoticeV1(wanted: boolean) {
  const [value, setValue] = useState<NoticeV1>({ notice: '', size: 'medium' });
  const pending = useRef<{ timer: number; value: NoticeV1 } | null>(null);
  const save = useCallback((next: NoticeV1) => {
    void fetch(NOTICE_ROUTE_V1, {
      method: 'PUT',
      credentials: 'same-origin',
      keepalive: true,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ contractVersion: 1, ...next }),
    }).catch(() => undefined);
  }, []);
  useEffect(() => {
    if (!wanted) return;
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
        if (read.success && read.data.state === 'ready' && !pending.current)
          setValue({ notice: read.data.notice, size: read.data.size });
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [wanted]);
  // Whatever is still waiting goes when the page closes.
  useEffect(
    () => () => {
      if (!pending.current) return;
      window.clearTimeout(pending.current.timer);
      save(pending.current.value);
    },
    [save],
  );
  const change = useCallback(
    (next: NoticeV1) => {
      setValue(next);
      if (pending.current) window.clearTimeout(pending.current.timer);
      pending.current = {
        value: next,
        timer: window.setTimeout(() => {
          pending.current = null;
          save(next);
        }, 700),
      };
    },
    [save],
  );
  return [value, change] as const;
}

/** The students on screen: every report card one under the other, or the pile. */
function SheetsV1({
  all,
  ...pile
}: Readonly<{
  sheets: readonly StudentSheetV1[];
  position: number;
  current: StudentSheetV1 | undefined;
  waiting: boolean;
  kind: KindV1;
  all: boolean;
  render: (sheet: StudentSheetV1) => ReactNode;
}>) {
  if (all) return <ReportListV1 sheets={pile.sheets} waiting={pile.waiting} render={pile.render} />;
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

/* Um a um ↔ Todos: the report cards in sight fly to their places in the other view, the first to
   the top of the pile and the ones under it to the sheets behind it (and back), as the browser's
   view transition moves pictures of them; only these few, the rest of the page changes at once. */
const FOLD_NAMES_V1 = 4;
const FOLD_PREFIX_V1 = 'records-fold-';
const inSightV1 = (element: Element) => {
  const box = element.getBoundingClientRect();
  return box.bottom > 0 && box.top < window.innerHeight;
};
/** The report cards listed in sight, from the top. */
const listedInSightV1 = () =>
  [...document.querySelectorAll('.records-reports__item')]
    .filter(inSightV1)
    .slice(0, FOLD_NAMES_V1);
/** The pile, top first, then the sheets after it, nearest first. */
const pileV1 = () =>
  [
    document.querySelector('.records-preview__paper'),
    document.querySelector(".records-deck__behind[data-side='after'][data-depth='1']"),
    document.querySelector(".records-deck__behind[data-side='after'][data-depth='2']"),
  ].filter((element) => element !== null);
function nameFoldV1(elements: readonly Element[]) {
  for (const element of document.querySelectorAll<HTMLElement>('.records-page [style]'))
    if (element.style.viewTransitionName.startsWith(FOLD_PREFIX_V1))
      element.style.viewTransitionName = '';
  elements.forEach((element, index) => {
    (element as HTMLElement).style.viewTransitionName = FOLD_PREFIX_V1 + index;
  });
}
/** What scrolls the list: the nearest scrolling box around it, or the page. */
function scrollerOfV1(start: Element | null): Element {
  for (let element = start?.parentElement; element && element !== document.body;) {
    const overflow = getComputedStyle(element).overflowY;
    if (
      (overflow === 'auto' || overflow === 'scroll') &&
      element.scrollHeight > element.clientHeight
    )
      return element;
    element = element.parentElement;
  }
  return document.scrollingElement ?? document.documentElement;
}
/** Back to the top, smoothly; resolves once there (or after a while, whatever happened). */
function scrollTopV1(scroller: Element) {
  return new Promise<void>((resolve) => {
    const target = scroller === document.scrollingElement ? document : scroller;
    const done = () => {
      window.clearTimeout(timer);
      target.removeEventListener('scrollend', done);
      resolve();
    };
    const timer = window.setTimeout(done, 900);
    target.addEventListener('scrollend', done);
    scroller.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
/** The latest fold asked for: a click during one starts the next from where the page is. */
let foldingV1 = 0;
/** Even where the system asks for less motion (owner decision of 09/12/2026). */
async function foldV1(toAll: boolean, apply: () => void) {
  const fold = ++foldingV1;
  if (!document.startViewTransition) {
    apply();
    return;
  }
  if (!toAll) {
    const scroller = scrollerOfV1(document.querySelector('.records-reports'));
    if (scroller.scrollTop > 0) await scrollTopV1(scroller);
    if (fold !== foldingV1) return;
  }
  nameFoldV1(toAll ? pileV1() : listedInSightV1());
  const root = document.documentElement;
  root.dataset.recordsFold = toAll ? 'out' : 'in';
  const transition = document.startViewTransition(() => {
    // Another click came before this fold began: only the last one changes the page.
    if (fold !== foldingV1) return;
    flushSync(apply);
    nameFoldV1(toAll ? listedInSightV1() : pileV1());
  });
  void transition.finished.finally(() => {
    if (fold !== foldingV1) return;
    delete root.dataset.recordsFold;
    nameFoldV1([]);
  });
}

type RenderV1 = (sheet: StudentSheetV1, qr?: string | null) => ReactNode;

/** The report cards' QR for paper: each student's Portal login, read only when printing (the
 * screen shows a QR that opens nothing). A student without one, or a Portal that does not answer,
 * goes to paper without it. Kept only while the print is open. */
async function requestReportQrsV1(sheets: readonly StudentSheetV1[], signal: AbortSignal) {
  const qrs = new Map<number, string>();
  const ids = [...new Set(sheets.map((sheet) => sheet.student.id))];
  for (let start = 0; start < ids.length; start += 200) {
    const response = await fetch('/api/gradebook/report-card-qr', {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      signal,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ contractVersion: 1, studentIds: ids.slice(start, start + 200) }),
    });
    const parsed = reportCardQrResultV1.safeParse(await response.json().catch(() => null));
    if (parsed.success) for (const card of parsed.data.cards) qrs.set(card.studentId, card.qr);
  }
  return qrs;
}

/** The QR of the report cards going to paper; undefined while they are read. */
function usePrintQrsV1(sheets: readonly StudentSheetV1[], wanted: boolean) {
  const [qrs, setQrs] = useState<ReadonlyMap<number, string> | undefined>(() =>
    wanted ? undefined : new Map(),
  );
  useEffect(() => {
    if (!wanted) return;
    const controller = new AbortController();
    requestReportQrsV1(sheets, controller.signal).then(
      (read) => setQrs(read),
      () => controller.signal.aborted || setQrs(new Map()),
    );
    return () => controller.abort();
  }, [sheets, wanted]);
  return qrs;
}

/** The sheets going to paper, as the screen last read them. They are laid out apart from the
 * screen, and the print opens once every photo is in place (or after a while, without the ones
 * that did not come); report cards first wait for their QR. */
function PrintJobV1({
  sheets,
  kind,
  render,
  onDone,
}: Readonly<{
  sheets: readonly StudentSheetV1[];
  kind: KindV1;
  render: RenderV1;
  onDone: () => void;
}>) {
  const qrs = usePrintQrsV1(sheets, kind === 'report');
  return qrs ? (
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
  const [notice, setNotice] = useReportNoticeV1(report);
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
  const referenceDate = stored.referenceDate;
  const setReferenceDate = useCallback(
    (value: string) => setStored({ ...stored, referenceDate: value }),
    [setStored, stored],
  );
  const render = useCallback<RenderV1>(
    (sheet, qr) =>
      report ? (
        <StudentReportCardV1 sheet={sheet} options={options} qr={qr} />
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
    render,
    /** What the first print button prints. */
    one: report ? 'Imprimir boletim' : 'Imprimir ficha',
  };
}

export function StudentRecordsPageV1({ isActive = true }: { readonly isActive?: boolean } = {}) {
  const [search, setSearch] = useState('');
  const wanted = plainV1(search.trim());
  // A search looks in every class: the one chosen first, the others under it.
  const state = useStudentRecordsV1(isActive, wanted !== '');
  const [groups, setGroups] = useState<ReadonlySet<string>>(new Set());
  // The students marked for the batch; with none marked, the batch is everyone listed.
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [currentKey, setCurrentKey] = useState<string | null>(null);
  const [printing, setPrinting] = useState<readonly StudentSheetV1[] | null>(null);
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
    render,
    one,
  } = useDocumentV1();
  // Um a um or Todos as clicked, marked at once; the report cards follow with their motion.
  const [wantAll, setWantAll] = useState<boolean | null>(null);

  const sheets = useSheetsOnScreenV1(state.sheets, state.pending);
  const counts = useMemo(() => situationCountsV1(sheets, groups), [sheets, groups]);
  const [listed, elsewhere] = useMemo(() => {
    const matches = (sheet: StudentSheetV1) => listedV1(sheet, groups, wanted);
    return [sheets.filter(matches), wanted ? state.others.filter(matches) : []] as const;
  }, [sheets, state.others, groups, wanted]);
  const shown = useMemo(() => [...listed, ...elsewhere], [listed, elsewhere]);
  const current = shown.find((sheet) => sheetKeyV1(sheet) === currentKey) ?? shown[0];
  // Nothing on screen yet (the area just opened): the students' places wait as placeholders.
  const reading = state.pending && sheets.length === 0;
  // Any data on its way: the card's border is drawn and the print waits for all of it.
  const loading = state.pending || state.refreshing || state.searching > 0;
  const share = state.total > 1 && state.waiting > 0 ? 1 - state.waiting / state.total : null;
  const position = current ? shown.indexOf(current) : -1;
  // The class of the student on screen is the first read again when the data changes.
  const prefer = state.prefer;
  const currentClass = current?.classGroup.id ?? null;
  useEffect(() => prefer(currentClass), [prefer, currentClass]);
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
  const endPrint = useRef(() => setPrinting(null)).current;

  return (
    <section aria-labelledby="records-heading" className="records-page">
      <h2 id="records-heading" className="sr-only">
        Boletim e ficha
      </h2>
      {state.failure ? <FailureV1 failure={state.failure} onRetry={state.retry} /> : null}

      <div className="records-body" data-kind={kind}>
        <div className="records-main">
          {kind === 'report' ? (
            <ReportToolsV1
              options={options}
              all={wantAll ?? allReports}
              onOptions={setOptions}
              onAll={(all) => {
                setWantAll(all);
                void foldV1(all, () => {
                  // Folding, the first card listed goes on top of the pile.
                  if (!all && shown[0]) setCurrentKey(sheetKeyV1(shown[0]));
                  setAllReports(all);
                  setWantAll(null);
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
              position={position}
              current={current}
              waiting={state.pending}
              kind={kind}
              all={reportsAll}
              render={render}
            />
          )}
        </div>

        <div className="records-side">
          <ReadingTraceV1 active={loading} share={share} />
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
          <ClassChipsV1 classes={state.classes} selected={state.selected} onSelect={state.select} />
          <div className="records-side__tools">
            <SituationsV1
              counts={counts}
              groups={groups}
              reading={reading}
              onToggle={(group) => setGroups(toggleV1(groups, group))}
            />
            <PrintButtonsV1
              current={current}
              batch={batch}
              loading={loading}
              busy={printing !== null}
              one={one}
              onPrint={setPrinting}
            />
          </div>

          {state.selected === null ? null : (
            <aside className="records-list" aria-label="Alunos">
              <SearchField aria-label="Buscar aluno" value={search} onChange={setSearch}>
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
        <PrintJobV1 sheets={printing} kind={kind} render={render} onDone={endPrint} />
      ) : null}
    </section>
  );
}
