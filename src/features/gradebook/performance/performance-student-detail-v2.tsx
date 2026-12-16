import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { Button, Drawer, Table } from '@heroui/react';
import { LinkedStudentPhotoAvatarV1 } from '../../student-photos/linked-student-photo-avatar-v1';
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
import { GradeValue, gradeText } from './performance-display-v2';
import { PreviousCouncilChipV2, YearResultChipV2 } from './performance-grid-v2';
import { previousCouncilV2, yearResultV2 } from './performance-result-matrix-v2';

type Detail = Extract<PerformanceReadyV2, { operation: 'student-detail' | 'cell-detail' }>;
type TermV2 = 1 | 2 | 3;
type OpenComponentV2 = (studentId: number, offerId: number, term?: TermV2) => void;

/** A component's mark in a table of the year; a dash without one. */
function YearMarkV2({ cell }: Readonly<{ cell: PerformanceCellV2 | undefined }>) {
  if (!cell) return <span className="performance-grade">—</span>;
  return <GradeValue cell={cell} mark />;
}
type YearLineV2 = {
  readonly offerId: number;
  readonly label: string;
  readonly terms: readonly PerformanceCellV2[];
  readonly total: PerformanceCellV2 | undefined;
};
/** A table of the year: each component's trimesters and its total. */
function YearTableV2({
  label,
  heading,
  lines,
  visibleTerms,
  studentId,
  openComponent,
}: Readonly<{
  label: string;
  heading: string;
  lines: readonly YearLineV2[];
  visibleTerms: readonly (0 | 1 | 2)[];
  studentId: number;
  openComponent: OpenComponentV2;
}>) {
  return (
    <Table className="performance-detail-table">
      <Table.ScrollContainer>
        <Table.Content aria-label={label}>
          <Table.Header>
            <Table.Column id="component" isRowHeader>
              {heading}
            </Table.Column>
            {visibleTerms.map((index) => (
              <Table.Column key={index} id={`term-${index}`}>
                {index + 1}º <span className="performance-detail-table__long">trimestre</span>
                <span className="performance-detail-table__short" aria-hidden="true">
                  tri
                </span>
              </Table.Column>
            ))}
            <Table.Column id="total">Total</Table.Column>
          </Table.Header>
          <Table.Body>
            {lines.map((line) => (
              <Table.Row id={line.offerId} key={line.offerId}>
                <Table.Cell>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-auto whitespace-normal text-left"
                    onPress={() => openComponent(studentId, line.offerId)}
                  >
                    {line.label}
                  </Button>
                </Table.Cell>
                {visibleTerms.map((term) => (
                  <Table.Cell key={term}>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="performance-detail-table__grade"
                      aria-label={`${line.label}, ${term + 1}º trimestre`}
                      onPress={() => openComponent(studentId, line.offerId, (term + 1) as TermV2)}
                    >
                      <YearMarkV2 cell={line.terms[term]} />
                    </Button>
                  </Table.Cell>
                ))}
                <Table.Cell>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="performance-detail-table__grade"
                    aria-label={`${line.label}, total do ano`}
                    onPress={() => openComponent(studentId, line.offerId)}
                  >
                    <YearMarkV2 cell={line.total} />
                  </Button>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
    </Table>
  );
}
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
  const grades = detail.trajectory.map((offering, index) => ({
    offerId: offering.offerId,
    label: label(index),
    terms: offering.terms,
    // The component's total of the year, as the matrix of the year shows it.
    total: detail.row.cells.find((item) => item.offerId === offering.offerId),
  }));
  const recoveries = detail.trajectory.flatMap((offering, index) =>
    offering.recovery?.terms.some(
      (cell) => cell.recoveryApplicable === true || cell.state === 'repeat-failure',
    )
      ? [{ offerId: offering.offerId, label: label(index), ...offering.recovery }]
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

/** The student's result of the year and, beside it, whether the previous Conselho approved them. */
function YearOutcomeV2({ row }: Readonly<{ row: PerformanceRowV2 | null }>) {
  if (row === null) return null;
  return (
    <>
      <YearResultChipV2 result={yearResultV2('annual', row)} />
      {previousCouncilV2(row) ? <PreviousCouncilChipV2 /> : null}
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

/** An assessment's mark in the chip of the grades' table: blue from the year's minimum up, in
 * proportion to its own maximum, red below it. */
function AssessmentMarkV2({
  instrument,
  detail,
}: Readonly<{
  instrument: Extract<Detail, { operation: 'cell-detail' }>['terms'][number]['instruments'][number];
  detail: Extract<Detail, { operation: 'cell-detail' }>;
}>) {
  const { notDone, valueMilli, maximumMilli } = instrument;
  if (notDone || valueMilli === 0)
    return <GranularStatusV1 notDone={notDone} zero={valueMilli === 0} />;
  if (valueMilli === null || !maximumMilli) return gradeText(valueMilli);
  const meets = resolveStudentMarkPresentationV1({
    valueMilli,
    maximumMilli,
    minimumApprovalMilli: detail.context.minimumApprovalMilli,
    special: specialStudentV1(detail.student.status),
  });
  return (
    <span className="performance-grade" data-level={meets ? 'at-or-above' : 'below'}>
      {gradeText(valueMilli)}
      {meets ? null : <span className="sr-only"> (abaixo do mínimo)</span>}
    </span>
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
  readonly focusPeriod: PerformancePeriodV2;
  /** `term` asks the breakdown to open on that trimester instead of the period in view. */
  readonly openComponent: OpenComponentV2;
}) {
  const drawerBody = useRef<HTMLDivElement | null>(null);
  const focusedTerm = useRef<HTMLElement | null>(null);
  const focusSpacer = useRef<HTMLDivElement | null>(null);
  const student = detail.operation === 'student-detail' ? detail.row.student : detail.student;
  const shownTerms =
    detail.operation === 'cell-detail'
      ? detail.terms.filter((term) => term.hasGrades === true)
      : [];
  const operation = detail.operation;
  const cell = operation === 'cell-detail';
  const offerId = detail.operation === 'cell-detail' ? detail.offer.id : null;
  useLayoutEffect(() => {
    const body = drawerBody.current;
    const target = focusedTerm.current;
    const spacer = focusSpacer.current;
    if (operation !== 'cell-detail' || focusPeriod === 'annual') return;
    if (body === null || target === null || spacer === null) return;
    // The tables fill in right after this commit, still before the screen is painted: the first
    // measure places the trimester, so the panel is never shown at its top and then moved.
    const observer = new ResizeObserver(() => {
      observer.disconnect();
      spacer.style.height = '0px';
      const top =
        body.scrollTop + target.getBoundingClientRect().top - body.getBoundingClientRect().top - 20;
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
          <LinkedStudentPhotoAvatarV1
            decorative
            size="lg"
            className={`pa-student-avatar shrink-0 ${cell ? 'performance-detail-photo' : 'size-16'}`}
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
            notas shows it. */}
      </Drawer.Header>
      <Drawer.Body ref={drawerBody} className="flex min-w-0 flex-col gap-5 pt-5">
        {detail.operation === 'student-detail' ? (
          <StudentYearV2 detail={detail} openComponent={openComponent} />
        ) : (
          <>
            {shownTerms.map((term) => {
              const instruments = term.instruments.filter(
                (instrument) => instrument.slot !== 3 || term.showParallel === true,
              );
              return (
                <section
                  key={term.term}
                  aria-label={`${term.term}º trimestre`}
                  ref={(element) => {
                    if (term.term === focusPeriod) focusedTerm.current = element;
                  }}
                  className="relative rounded-xl border border-separator p-4"
                >
                  {term.term === focusPeriod ? (
                    <TermTraceV2
                      key={`${student.id}:${offerId}:${focusPeriod}`}
                      card={focusedTerm}
                    />
                  ) : null}
                  <div className="mb-4 flex items-center justify-between gap-4">
                    <h3 className="text-lg font-semibold">{term.term}º trimestre</h3>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-muted">Nota do trimestre</span>
                      <GradeValue cell={term.regular} prominent />
                    </div>
                  </div>
                  <Table className="performance-detail-marks">
                    <Table.Content aria-label={`Avaliações do ${term.term}º trimestre`}>
                      <Table.Header>
                        <Table.Column id="activity" isRowHeader>
                          Avaliação / atividade
                        </Table.Column>
                        <Table.Column id="grade">Nota</Table.Column>
                        <Table.Column id="maximum">Máximo</Table.Column>
                      </Table.Header>
                      <Table.Body>
                        {instruments.map((instrument) => (
                          <Table.Row key={instrument.slot} id={instrument.slot}>
                            <Table.Cell>{instrument.label}</Table.Cell>
                            <Table.Cell className="font-semibold tabular-nums">
                              <AssessmentMarkV2 instrument={instrument} detail={detail} />
                            </Table.Cell>
                            <Table.Cell className="tabular-nums text-muted">
                              {gradeText(instrument.maximumMilli)}
                            </Table.Cell>
                          </Table.Row>
                        ))}
                      </Table.Body>
                    </Table.Content>
                  </Table>
                  {term.showRecovery === true ? (
                    <div className="performance-detail-recovery mt-4 flex items-center justify-between border-t border-separator pt-3">
                      <span className="text-sm font-medium">Recuperação final</span>
                      <GradeValue cell={term.recovery} mark />
                    </div>
                  ) : null}
                </section>
              );
            })}
            {shownTerms.length === 0 ? (
              <p className="text-sm text-muted">Nenhuma nota lançada.</p>
            ) : null}
          </>
        )}
        <div ref={focusSpacer} aria-hidden="true" className="shrink-0" />
      </Drawer.Body>
    </>
  );
}
