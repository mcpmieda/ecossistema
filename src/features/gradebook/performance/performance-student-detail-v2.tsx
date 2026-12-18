import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { Button, Drawer } from '@heroui/react';
import { RotateCcw } from 'lucide-react';
import { CellButtonV1 } from '../../../shared/ui/cell-button-v1';
import { useGridNavigationV1 } from '../../../shared/ui/grid-navigation-v1';
import { ZoomableStudentPhotoV1 } from '../../student-photos/student-photo-zoom-v1';
import '../../student-portal-admin/shared/student-avatar-v1.css';
import type {
  PerformanceCellV2,
  PerformancePeriodV2,
  PerformanceReadyV2,
  PerformanceRowV2,
} from '../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import { GranularStatusV1 } from '../../../shared/grades/granular-status-v1';
import { specialStudentV1 } from '../../../gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1';
import { resolveStudentMarkPresentationV1 } from '../../../gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1';
import { ReadingTraceV1 } from '../shared/reading-trace-v1';
import { GradeMark, GradeValue, gradeText } from './performance-display-v2';
import {
  PreviousCouncilChipV2,
  YearResultChipV2,
  cellMarkV2,
  componentToneV2,
  marksToneV2,
  recoveryToneV2,
} from './performance-grid-v2';
import { yearResultV2 } from './performance-result-matrix-v2';

type Detail = Extract<PerformanceReadyV2, { operation: 'student-detail' | 'cell-detail' }>;
type TermV2 = 1 | 2 | 3;
/** Where a component's breakdown opens: a trimester, the whole year at its top, or its recovery. */
type FocusV2 = PerformancePeriodV2 | 'recovery';
/** `term`: the trimester the breakdown opens on, or its whole year ('annual') at its top. */
type OpenComponentV2 = (studentId: number, offerId: number, term?: TermV2 | 'annual') => void;

type DetailLineV2 = {
  readonly id: number;
  /** The colour of the line (`marksToneV2`, `componentToneV2`); without one it stays white. */
  readonly tone: string | null;
  readonly cells: readonly ReactNode[];
};
/** A table of the panel, built as the list of students (`PerformanceGridV2`): native, with HeroUI's
 * classes, the grid's keyboard and each line in the colour of its marks. `children`: drawn over
 * it, on its edge (the line that points it out). */
function DetailTableV2({
  label,
  className,
  columns,
  lines,
  children,
}: Readonly<{
  label: string;
  className: string;
  columns: readonly { readonly id: string; readonly label: ReactNode }[];
  lines: readonly DetailLineV2[];
  children?: ReactNode;
}>) {
  const id = useId();
  const navigation = useGridNavigationV1();
  return (
    <div className={`table-root table-root--primary ${className}`} data-slot="table">
      <table
        ref={navigation.ref}
        role="grid"
        aria-label={label}
        data-slot="table-content"
        className="table__content"
        onFocus={navigation.onFocus}
        onBlur={navigation.onBlur}
        onKeyDown={navigation.onKeyDown}
      >
        <thead data-slot="table-header" className="table__header">
          <tr role="row">
            {columns.map((column) => (
              <th
                key={column.id}
                role="columnheader"
                tabIndex={-1}
                data-slot="table-column"
                className="table__column"
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody data-slot="table-body" className="table__body">
          {lines.map((line) => (
            <tr
              key={line.id}
              role="row"
              tabIndex={-1}
              data-slot="table-row"
              data-key={line.id}
              data-situation={line.tone ?? undefined}
              data-tinted={line.tone !== null || undefined}
              aria-labelledby={`${id}-${line.id}`}
              className="table__row performance-line"
            >
              {line.cells.map((cell, index) => (
                <td
                  key={columns[index]!.id}
                  id={index === 0 ? `${id}-${line.id}` : undefined}
                  role={index === 0 ? 'rowheader' : 'gridcell'}
                  tabIndex={-1}
                  data-slot="table-cell"
                  className="table__cell"
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {children}
    </div>
  );
}

type YearLineV2 = {
  readonly offerId: number;
  readonly label: string;
  readonly tone: string | null;
  readonly terms: readonly PerformanceCellV2[];
  readonly total: PerformanceCellV2 | undefined;
};
/** A table of the year: each component's trimesters and its total; `trace`, the line round it. */
function YearTableV2({
  label,
  heading,
  lines,
  visibleTerms,
  studentId,
  openComponent,
  trace,
}: Readonly<{
  label: string;
  heading: string;
  lines: readonly YearLineV2[];
  visibleTerms: readonly (0 | 1 | 2)[];
  studentId: number;
  openComponent: OpenComponentV2;
  trace?: ReactNode;
}>) {
  const grade = (line: YearLineV2, name: string, term: TermV2 | 'annual') => {
    const cell = term === 'annual' ? line.total : line.terms[term - 1];
    return (
      <CellButtonV1
        tabIndex={-1}
        className="performance-mark-button performance-detail-table__grade"
        aria-label={`${line.label}, ${name}`}
        onClick={() => openComponent(studentId, line.offerId, term)}
      >
        {cell ? <GradeMark cell={cell} /> : <span className="performance-grade">—</span>}
      </CellButtonV1>
    );
  };
  return (
    <DetailTableV2
      label={label}
      className="performance-detail-table"
      columns={[
        { id: 'component', label: heading },
        ...visibleTerms.map((index) => ({
          id: `term-${index}`,
          label: (
            <>
              {index + 1}º <span className="performance-detail-table__long">trimestre</span>
              <span className="performance-detail-table__short" aria-hidden="true">
                tri
              </span>
            </>
          ),
        })),
        { id: 'total', label: 'Total' },
      ]}
      lines={lines.map((line) => ({
        id: line.offerId,
        tone: line.tone,
        cells: [
          <CellButtonV1
            key="component"
            tabIndex={-1}
            className="h-auto whitespace-normal text-left"
            onClick={() => openComponent(studentId, line.offerId, 'annual')}
          >
            {line.label}
          </CellButtonV1>,
          ...visibleTerms.map((index) =>
            grade(line, `${index + 1}º trimestre`, (index + 1) as TermV2),
          ),
          grade(line, 'total do ano', 'annual'),
        ],
      }))}
    >
      {trace}
    </DetailTableV2>
  );
}
/** Whether a component had a recovery in some trimester (one that applies, or R/R). */
const hadRecoveryV2 = (terms: readonly PerformanceCellV2[]) =>
  terms.some((cell) => cell.recoveryApplicable === true || cell.state === 'repeat-failure');
/** The student's whole year: the grades by trimester and, under them, the recoveries, in the same
 * columns. A component with no recovery in any trimester is not listed in the second. */
function StudentYearV2({
  detail,
  openComponent,
}: Readonly<{
  detail: Extract<Detail, { operation: 'student-detail' }>;
  openComponent: OpenComponentV2;
}>) {
  const visibleTerms = ([0, 1, 2] as const).filter((index) =>
    detail.trajectory.some((offering) => offering.terms[index].valueMilli !== null),
  );
  if (!visibleTerms.length) return <p className="text-sm text-muted">Nenhuma nota lançada.</p>;
  const label = (index: number) => detail.offers[index]!.subject.label;
  const grades = detail.trajectory.map((offering, index) => {
    // The component's total of the year, as the matrix of the year shows it.
    const total = detail.row.cells.find((item) => item.offerId === offering.offerId);
    return {
      offerId: offering.offerId,
      label: label(index),
      tone: componentToneV2(total, offering.recovery?.total),
      terms: offering.terms,
      total,
    };
  });
  const recoveries = detail.trajectory.flatMap((offering, index) =>
    offering.recovery && hadRecoveryV2(offering.recovery.terms)
      ? [{ ...grades[index]!, ...offering.recovery }]
      : [],
  );
  const table = { visibleTerms, studentId: detail.row.student.id, openComponent };
  return (
    <>
      <YearTableV2
        {...table}
        label="Notas do aluno por trimestre"
        heading="Componente"
        lines={grades}
      />
      {recoveries.length ? (
        <YearTableV2
          {...table}
          label="Recuperação do aluno por trimestre"
          heading="Recuperação"
          lines={recoveries}
        />
      ) : null}
    </>
  );
}

/**
 * A component's year as a timeline: a stop for each trimester and, when it had one, the recovery
 * (by trimester and the total after it, in the table of the student's year), each in the colour of
 * its marks. A trimester the class has not started yet waits, faded.
 */
function ComponentYearV2({
  detail,
  focusPeriod,
  focusedTerm,
  openComponent,
}: Readonly<{
  detail: CellDetailV2;
  focusPeriod: FocusV2;
  /** The trimester or the recovery the panel opens on, to bring it into view and point it out. */
  focusedTerm: RefObject<HTMLElement | null>;
  openComponent: OpenComponentV2;
}>) {
  const recoveries = detail.terms.map((term) => term.recovery);
  return (
    <ol className="performance-timeline">
      {detail.terms.map((term) => {
        const waiting = term.classGraded === false;
        return (
          <li
            key={term.term}
            className="performance-timeline__stop"
            data-situation={
              waiting ? undefined : (marksToneV2([cellMarkV2(term.regular)]) ?? undefined)
            }
            data-waiting={waiting || undefined}
          >
            <section
              aria-label={`${term.term}º trimestre`}
              ref={(element) => {
                if (term.term === focusPeriod) focusedTerm.current = element;
              }}
              className="relative rounded-xl"
            >
              {term.term === focusPeriod ? (
                <TermTraceV2
                  key={`${detail.student.id}:${detail.offer.id}:${focusPeriod}`}
                  card={focusedTerm}
                />
              ) : null}
              <div className="performance-timeline__head mb-4 gap-4">
                <span className="performance-timeline__node" aria-hidden="true">
                  {term.term}º
                </span>
                <h3 className="text-lg font-semibold">{term.term}º trimestre</h3>
                {waiting ? null : (
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted">Nota do trimestre</span>
                    <GradeValue cell={term.regular} />
                  </div>
                )}
              </div>
              <AssessmentsV2 term={term} detail={detail} />
            </section>
          </li>
        );
      })}
      {/* The recovery closes a year whose trimesters the class has all started. */}
      {hadRecoveryV2(recoveries) && detail.terms.every((term) => term.classGraded !== false) ? (
        <li
          className="performance-timeline__stop"
          // Its total went below the minimum: as the student's year colours it.
          data-situation={recoveryToneV2(detail.recoveryTotal) ?? 'withdrawn'}
        >
          <section
            aria-label="Recuperação"
            ref={(element) => {
              if (focusPeriod === 'recovery') focusedTerm.current = element;
            }}
          >
            <div className="performance-timeline__head mb-4">
              <span className="performance-timeline__node" aria-hidden="true">
                <RotateCcw size={14} strokeWidth={2.4} />
              </span>
              <h3 className="text-lg font-semibold">Recuperação</h3>
            </div>
            <YearTableV2
              label="Recuperação por trimestre"
              heading="Componente"
              visibleTerms={[0, 1, 2]}
              studentId={detail.student.id}
              openComponent={openComponent}
              lines={[
                {
                  offerId: detail.offer.id,
                  label: detail.offer.subject.label,
                  tone: recoveryToneV2(detail.recoveryTotal) ?? 'withdrawn',
                  terms: recoveries,
                  total: detail.recoveryTotal,
                },
              ]}
              // Opened on the recovery: the line goes round the component's table.
              trace={
                focusPeriod === 'recovery' ? (
                  <TermTraceV2
                    key={`${detail.student.id}:${detail.offer.id}:recovery`}
                    card={focusedTerm}
                  />
                ) : null
              }
            />
          </section>
        </li>
      ) : null}
    </ol>
  );
}

/** The student's result of the year and, beside it, whether the previous Conselho approved them
 * (all year, as the dot of the lists). */
function YearOutcomeV2({ row }: Readonly<{ row: PerformanceRowV2 | null }>) {
  if (row === null) return null;
  return (
    <>
      <YearResultChipV2 result={yearResultV2('annual', row)} />
      {row.student.previousCouncil ? <PreviousCouncilChipV2 /> : null}
    </>
  );
}

/** How long the line runs round the trimester asked for before it closes and fades. */
const TERM_TRACE_MS_V2 = 900;
/** The trimester asked for, pointed out as the panel opens on it: the line of the Boletim e ficha
 * once round its border (`card`), from when the panel stops sliding in. */
function TermTraceV2({ card }: Readonly<{ card: RefObject<HTMLElement | null> }>) {
  const [active, setActive] = useState(false);
  useEffect(() => {
    let timer = 0;
    let left = Number.NaN;
    const settle = () => {
      const now = card.current?.getBoundingClientRect().left ?? Number.NaN;
      if (now === left && now < window.innerWidth) {
        setActive(true);
        timer = window.setTimeout(() => setActive(false), TERM_TRACE_MS_V2);
        return;
      }
      left = now;
      frame = window.requestAnimationFrame(settle);
    };
    let frame = window.requestAnimationFrame(settle);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [card]);
  return <ReadingTraceV1 active={active} share={null} />;
}

type CellDetailV2 = Extract<Detail, { operation: 'cell-detail' }>;
type InstrumentV2 = CellDetailV2['terms'][number]['instruments'][number];
/** What an assessment says of itself for `marksToneV2`: at the year's minimum or above, in
 * proportion to its own maximum, or below it; not done; null with no mark. */
function assessmentMarkV2(
  { notDone, valueMilli, maximumMilli }: InstrumentV2,
  detail: CellDetailV2,
): 'at-or-above' | 'below' | 'not-done' | null {
  if (notDone) return 'not-done';
  const meets = resolveStudentMarkPresentationV1({
    valueMilli,
    maximumMilli,
    minimumApprovalMilli: detail.context.minimumApprovalMilli,
    special: specialStudentV1(detail.student.status),
  });
  if (meets === null) return null;
  return meets ? 'at-or-above' : 'below';
}
/** An assessment's mark in the chip of the grades' table, in the colour of what it says. */
function AssessmentGradeV2({
  instrument,
  mark,
}: Readonly<{ instrument: InstrumentV2; mark: ReturnType<typeof assessmentMarkV2> }>) {
  const { notDone, valueMilli } = instrument;
  if (notDone || valueMilli === 0)
    return <GranularStatusV1 notDone={notDone} zero={valueMilli === 0} />;
  return (
    <span className="performance-grade" data-level={mark ?? undefined}>
      {gradeText(valueMilli)}
      {mark === 'below' ? <span className="sr-only"> (abaixo do mínimo)</span> : null}
    </span>
  );
}
const ASSESSMENT_COLUMNS_V2 = [
  { id: 'activity', label: 'Avaliação / atividade' },
  { id: 'grade', label: 'Nota' },
  { id: 'maximum', label: 'Máximo' },
];
/** A trimester's assessments, each line in the colour of its mark. */
function AssessmentsV2({
  term,
  detail,
}: Readonly<{ term: CellDetailV2['terms'][number]; detail: CellDetailV2 }>) {
  return (
    <DetailTableV2
      label={`Avaliações do ${term.term}º trimestre`}
      className="performance-detail-marks"
      columns={ASSESSMENT_COLUMNS_V2}
      lines={term.instruments
        .filter((instrument) => instrument.slot !== 3 || term.showParallel === true)
        .map((instrument) => {
          const mark = assessmentMarkV2(instrument, detail);
          return {
            id: instrument.slot,
            tone: mark === null ? null : marksToneV2([mark]),
            cells: [
              instrument.label,
              <AssessmentGradeV2 key="grade" instrument={instrument} mark={mark} />,
              <span key="maximum" className="tabular-nums text-muted">
                {gradeText(instrument.maximumMilli)}
              </span>,
            ],
          };
        })}
    />
  );
}

export function PerformanceStudentDetailV2({
  detail,
  focusPeriod,
  openComponent,
  yearRow = null,
  onYear,
}: {
  readonly detail: Detail;
  /** The student's line in the class' grades, for the result of the year in the breakdown of one
   * component (the whole student's detail has its own). */
  readonly yearRow?: PerformanceRowV2 | null;
  /** The whole year of the student, from the breakdown of one component. */
  readonly onYear?: () => void;
  readonly focusPeriod: FocusV2;
  /** `term` asks the breakdown to open on that trimester instead of the period in view. */
  readonly openComponent: OpenComponentV2;
}) {
  const drawerBody = useRef<HTMLDivElement | null>(null);
  const focusedTerm = useRef<HTMLElement | null>(null);
  const focusSpacer = useRef<HTMLDivElement | null>(null);
  const student = detail.operation === 'student-detail' ? detail.row.student : detail.student;
  const operation = detail.operation;
  const cell = operation === 'cell-detail';
  const offerId = detail.operation === 'cell-detail' ? detail.offer.id : null;
  useLayoutEffect(() => {
    const body = drawerBody.current;
    const target = focusedTerm.current;
    const spacer = focusSpacer.current;
    if (operation !== 'cell-detail' || focusPeriod === 'annual') return;
    if (body === null || target === null || spacer === null) return;
    // The first measure comes once the panel is laid out, still before the screen is painted: it
    // places the trimester, so the panel is never shown at its top and then moved. A trimester
    // goes to the top, with room added under it when the panel ends first; the recovery, the
    // last, only as far as the panel goes, the trimester before it in sight.
    const observer = new ResizeObserver(() => {
      observer.disconnect();
      spacer.style.height = '0px';
      const top =
        body.scrollTop + target.getBoundingClientRect().top - body.getBoundingClientRect().top - 20;
      if (focusPeriod !== 'recovery')
        spacer.style.height = `${Math.max(0, top - (body.scrollHeight - body.clientHeight))}px`;
      body.scrollTop = top;
    });
    observer.observe(target);
    return () => {
      observer.disconnect();
      spacer.style.height = '0px';
    };
  }, [operation, student.id, offerId, focusPeriod]);
  return (
    <>
      <Drawer.Header className="border-b border-separator pb-5 pr-10">
        {/* In a component's breakdown the photo is as tall as the lines beside it, from the name
            to the component and its teacher. */}
        <div className={`flex min-w-0 gap-4 ${cell ? 'items-start' : 'items-center'}`}>
          <ZoomableStudentPhotoV1
            name={student.name}
            decorative
            size="lg"
            className={`pa-student-avatar shrink-0 ${cell ? 'performance-detail-photo' : 'size-16'}`}
            frameClassName={cell ? 'performance-detail-photo-frame' : undefined}
            fallbackTone={student.id % 6}
            subject={{
              source: 'gradebook',
              academicYear: detail.context.year,
              studentIds: [student.id],
            }}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <Drawer.Heading className="break-words text-2xl font-bold tracking-tight">
                {student.name}
              </Drawer.Heading>
              {cell && onYear ? (
                <Button size="sm" variant="secondary" className="shrink-0" onPress={onYear}>
                  Ver ano completo
                </Button>
              ) : null}
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-semibold">
              {detail.classGroup.name ?? detail.classGroup.label}
              <YearOutcomeV2 row={detail.operation === 'student-detail' ? detail.row : yearRow} />
              {student.status === null ? null : (
                <span className="text-sm font-normal text-muted">{student.statusLabel}</span>
              )}
            </p>
            {detail.operation === 'cell-detail' ? (
              <p className="mt-1 text-sm">
                {detail.offer.subject.label} · {detail.offer.teacher.label}
              </p>
            ) : null}
          </div>
        </div>
        {/* The photo is only changed on the student's record in Painel do Aluno; the Banco de
            notas shows it, and opens it big. */}
      </Drawer.Header>
      <Drawer.Body ref={drawerBody} className="flex min-w-0 flex-col gap-5 pt-5">
        {detail.operation === 'student-detail' ? (
          <StudentYearV2 detail={detail} openComponent={openComponent} />
        ) : (
          <ComponentYearV2
            detail={detail}
            focusPeriod={focusPeriod}
            focusedTerm={focusedTerm}
            openComponent={openComponent}
          />
        )}
        <div ref={focusSpacer} aria-hidden="true" className="shrink-0" />
      </Drawer.Body>
    </>
  );
}
