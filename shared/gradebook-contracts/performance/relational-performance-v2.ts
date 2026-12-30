import { z } from 'zod';
import { gradebookAcademicYearSchemaV2 as year } from '../academic-year-v2';
import { SIMPLIFIED_INSTRUMENT_SLOTS_V1 } from '../../../src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1';
import { SIMPLIFIED_VISIBLE_ANNUAL_RESULTS_V1 } from '../../../src/gradebook-domain/calculations/simplified/resolve-simplified-annual-outcome-v1';
import { INSTRUMENT_DESCRIPTION_MAX_CHARS_V9 } from '../imports/import-persistence-transport-v9';
import { yearPointsSchemaV1 } from '../settings/year-points-v1';

/** Calculated read preview, not an authorization to emit official results. */
/** BN-DEC-042: a result with blank instruments is final as it stands and counts in every
 * indicator; "partial" only marks that something was left blank. */
export const performanceResultCountsV2 = (state: string): boolean =>
  state === 'complete' || state === 'partial';

export const PERFORMANCE_LIMITS_V2 = Object.freeze({
  students: 150,
  offers: 40,
  pairs: 1000,
  classesPage: 100,
});
const id = z.number().int().min(1).max(2_147_483_647);
const milli = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
const label = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine((value) => !value.includes('\0'));
const instrumentLabel = z
  .string()
  .trim()
  .min(1)
  .max(INSTRUMENT_DESCRIPTION_MAX_CHARS_V9)
  .refine((value) => !value.includes('\0'));
const status = z.union([
  z.null(),
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
  z.literal(7),
]);
const period = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal('annual')]);
const mode = z.enum(['regular', 'recovery']);
const scope = { transportVersion: z.literal(2), year, classId: id, period, mode };
/** The year's total after the recoveries entered so far, on a total still waiting for some
 * (`provisional` of a cell); a page opened before it existed does not ask and reads as before. */
const provisional = z.literal(true).optional();
/** On a component's N/C total, whether a recovery of it is still to come (`noShowPending` of a
 * cell), shown as a total still waiting is; a page opened before it existed does not ask. */
const noShowPending = z.literal(true).optional();
/** The mark of a student the previous year's Conselho approved (`previousCouncil` of a student),
 * all year; a page opened before it existed does not ask. */
const previousCouncil = z.literal(true).optional();
/** A component's total of the year after the Council approved the student, where it raised it
 * (`councilTotalMilli` of a cell); a page opened before it existed does not ask. */
const councilTotal = z.literal(true).optional();
/** The year's total after the recovery, on a total the recovery was taken for (`recovered` of a
 * cell); a page opened before it existed does not ask. */
const recovered = z.literal(true).optional();
const matrixRequest = z
  .object({
    ...scope,
    operation: z.literal('matrix'),
    provisional,
    noShowPending,
    previousCouncil,
    councilTotal,
    recovered,
    statuses: z
      .array(status)
      .min(1)
      .max(7)
      .refine((values) => new Set(values).size === values.length),
  })
  .strict();
export const performanceRequestSchemaV2 = z.discriminatedUnion('operation', [
  z
    .object({
      transportVersion: z.literal(2),
      operation: z.literal('classes'),
      year,
      offset: z.number().int().min(0).max(100_000),
      limit: z.number().int().min(1).max(PERFORMANCE_LIMITS_V2.classesPage),
    })
    .strict(),
  matrixRequest,
  z
    .object({
      ...scope,
      operation: z.literal('student-detail'),
      studentId: id,
      /** Every trimester of every component in full, as `cell-detail` gives one (the Conselho's
       * phones). */
      detail: z.literal(true).optional(),
      /** Each component's recovery by trimester and its total after the recovery (the Centro's
       * student panel). */
      recovery: z.literal(true).optional(),
      provisional,
      noShowPending,
      previousCouncil,
      councilTotal,
    })
    .strict(),
  z
    .object({
      ...scope,
      operation: z.literal('cell-detail'),
      studentId: id,
      offerId: id,
      /** The component's year in the panel: whether the class has grades in each trimester
       * (`classGraded`) and the total after the recovery (`recoveryTotal`), as it stands while
       * some are still to come. A page opened before it existed does not ask. */
      wholeYear: z.literal(true).optional(),
      /** With `wholeYear`, the year's total before the recoveries (`yearTotal`) and after the
       * Council (`councilTotalMilli`). A page opened before they existed does not ask. */
      yearTotals: z.literal(true).optional(),
      noShowPending,
    })
    .strict(),
]);
export type PerformanceRequestV2 = z.infer<typeof performanceRequestSchemaV2>;
export type PerformancePeriodV2 = z.infer<typeof period>;
export type PerformanceModeV2 = z.infer<typeof mode>;
export type PerformanceStatusV2 = z.infer<typeof status>;

const reference = z.object({ id, label }).strict();
const offer = z
  .object({
    id,
    subject: reference.extend({
      abbreviation: z.string().trim().min(1).max(16).nullable().optional(),
    }),
    teacher: reference,
  })
  .strict();
const context = yearPointsSchemaV1.extend({
  year,
  maxCouncilComponents: z.number().int().min(0).max(32767),
});
const comparison = z.enum(['match', 'mismatch', 'unavailable']);
const cell = z
  .object({
    offerId: id,
    valueMilli: milli.nullable(),
    maximumMilli: milli.positive(),
    state: z.enum([
      'complete',
      'partial',
      'not-recorded',
      'unavailable',
      'not-applicable',
      'recovery-pending',
      'no-show',
      'repeat-failure',
    ]),
    /** `not-classified` with a value: a trimester, or the year, still under way in the teachers'
     * portal. It is the total so far, which no minimum judges. */
    level: z.enum(['at-or-above', 'below', 'not-classified']),
    sourceReferenceMilli: milli.nullable(),
    sourceComparison: comparison,
    recoveryApplicable: z.boolean().nullable(),
    /** A year's total still waiting for recoveries: the trimesters that stand and the recoveries
     * already entered added up, at the minimum or below it. Only for who asks (`provisional`). */
    provisional: z
      .object({ valueMilli: milli, level: z.enum(['at-or-above', 'below']) })
      .strict()
      .optional(),
    /** A year's N/C total with a recovery of the component still to come. Only for who asks
     * (`noShowPending`). */
    noShowPending: z.literal(true).optional(),
    /** A year's total the Council raised to the minimum by approving the student. Only for who
     * asks (`councilTotal`). */
    councilTotalMilli: milli.positive().optional(),
    /** A year's total the recovery was taken for: the total after it, once it is whole. Only for
     * who asks (`recovered`). */
    recovered: z
      .object({ valueMilli: milli, level: z.enum(['at-or-above', 'below']) })
      .strict()
      .optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    const numeric = value.state === 'complete' || value.state === 'partial';
    const classified = numeric || value.state === 'repeat-failure';
    if (numeric !== (value.valueMilli !== null))
      ctx.addIssue({ code: 'custom', message: 'cell value/state mismatch' });
    if (value.provisional && value.state !== 'recovery-pending')
      ctx.addIssue({ code: 'custom', message: 'provisional total only while pending' });
    if (value.noShowPending && value.state !== 'no-show')
      ctx.addIssue({ code: 'custom', message: 'pending recoveries only on N/C' });
    if (value.recovered && value.recoveryApplicable !== true)
      ctx.addIssue({ code: 'custom', message: 'total after a recovery not taken' });
    if (!classified && value.level !== 'not-classified')
      ctx.addIssue({ code: 'custom', message: 'cell classification mismatch' });
    if (value.state === 'repeat-failure' && value.level !== 'below')
      ctx.addIssue({ code: 'custom', message: 'repeat failure must be below' });
    if (
      value.sourceComparison !== 'unavailable' &&
      (!numeric || value.sourceReferenceMilli === null)
    )
      ctx.addIssue({ code: 'custom', message: 'unavailable comparison' });
  });
export type PerformanceCellV2 = z.infer<typeof cell>;
/** Whether a cell has a result that enters the indicators: a total still under way is none yet. */
export const performanceCellCountsV2 = ({
  state,
  level,
}: Pick<PerformanceCellV2, 'state' | 'level'>): boolean =>
  performanceResultCountsV2(state) && level !== 'not-classified';
const annual = z
  .object({
    state: z.enum(['no-result', 'in-progress', 'recovery', 'final', 'council-eligible']),
    label: z.enum(SIMPLIFIED_VISIBLE_ANNUAL_RESULTS_V1).nullable(),
    councilEligibility: z.enum(['not-applicable', 'eligible', 'not-eligible']),
    councilBlock: z.enum(['above-limit', 'previous-council']).nullable(),
  })
  .strict();
const formalDecision = z
  .object({ code: z.union([z.literal(1), z.literal(2), z.literal(3)]), label })
  .strict();
const student = z
  .object({
    id,
    name: label,
    number: z.number().int().min(1).max(32767),
    status,
    statusLabel: label,
    indicatorEligible: z.boolean(),
    /** Approved by the previous year's Conselho (Cadastros), for who asks (`previousCouncil`). */
    previousCouncil: z.literal(true).optional(),
  })
  .strict();
const row = z
  .object({
    student,
    calculatedAnnual: annual.nullable(),
    formalCouncilDecision: formalDecision.nullable(),
    cells: z.array(cell).max(PERFORMANCE_LIMITS_V2.offers),
  })
  .strict();
export type PerformanceRowV2 = z.infer<typeof row>;
/** The year of a student with every recovery recorded whom only the Conselho's vote decides. */
export const AWAITING_COUNCIL_V2 = 'AGUARDANDO CONSELHO';
/** The calculated year in words. The calculation gives a student the Conselho decides no result;
 * every screen and document takes the words for it from here (BN-DEC-098). */
export const calculatedAnnualLabelV2 = (
  annual: Pick<NonNullable<PerformanceRowV2['calculatedAnnual']>, 'state' | 'label'> | null,
): string | null =>
  annual?.state === 'council-eligible' ? AWAITING_COUNCIL_V2 : (annual?.label ?? null);
export type PerformanceOfferV2 = z.infer<typeof offer>;
const count = z.number().int().min(0).max(100_000);
const statistics = z
  .object({
    classRows: count,
    visibleRows: count,
    consideredCells: count,
    completeCells: count,
  })
  .strict();
const ready = {
  transportVersion: z.literal(2),
  state: z.literal('ready'),
  context,
  readAt: z.string().datetime({ offset: true }),
  authority: z.literal('calculated-preview'),
};
const selected = { classGroup: reference.extend({ name: label.optional() }), period, mode };
const termDetail = z
  .object({
    term: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    regular: cell,
    recovery: cell,
    /** Whether the class already has grades in this trimester of the component. */
    classGraded: z.boolean().optional(),
    showParallel: z.boolean().optional(),
    quantitativeOriginalMilli: milli.nullable(),
    quantitativeConsideredMilli: milli.nullable(),
    qualitativeMilli: milli.nullable(),
    parallelMilli: milli.nullable(),
    parallelApplicable: z.boolean().nullable(),
    instruments: z
      .array(
        z
          .object({
            slot: z.union(SIMPLIFIED_INSTRUMENT_SLOTS_V1.map((value) => z.literal(value))),
            label: instrumentLabel,
            maximumMilli: milli.nullable(),
            valueMilli: milli.nullable(),
            notDone: z.literal(true).optional(),
          })
          .strict()
          .refine(
            (value) => !value.notDone || value.valueMilli === null,
            'Observation/value mismatch',
          ),
      )
      .max(SIMPLIFIED_INSTRUMENT_SLOTS_V1.length),
  })
  .strict();
const failure = z
  .object({
    transportVersion: z.literal(2),
    state: z.enum([
      'not-found',
      'invalid-request',
      'unavailable',
      'not-authorized',
      'scope-too-large',
      'ambiguous-offers',
    ]),
  })
  .strict();
export type PerformanceFailureV2 = z.infer<typeof failure>['state'];
const matrixResponse = z
  .object({
    ...ready,
    ...selected,
    operation: z.literal('matrix'),
    offers: z.array(offer).max(PERFORMANCE_LIMITS_V2.offers),
    rows: z.array(row).max(PERFORMANCE_LIMITS_V2.students),
    statistics,
  })
  .strict();
export const performanceResponseSchemaV2 = z.union([
  failure,
  z
    .object({
      ...ready,
      operation: z.literal('classes'),
      statusOptions: z
        .array(z.object({ value: status, label }).strict())
        .min(1)
        .max(7),
      classes: z.array(reference).max(PERFORMANCE_LIMITS_V2.classesPage),
      nextOffset: z.number().int().min(1).max(100_000).nullable(),
    })
    .strict(),
  matrixResponse,
  z
    .object({
      ...ready,
      ...selected,
      operation: z.literal('student-detail'),
      row,
      offers: z.array(offer).max(PERFORMANCE_LIMITS_V2.offers),
      trajectory: z
        .array(
          z
            .object({
              offerId: id,
              terms: z.tuple([cell, cell, cell]),
              detail: z.tuple([termDetail, termDetail, termDetail]).optional(),
              recovery: z
                .object({ terms: z.tuple([cell, cell, cell]), total: cell })
                .strict()
                .optional(),
            })
            .strict(),
        )
        .max(PERFORMANCE_LIMITS_V2.offers),
    })
    .strict(),
  z
    .object({
      ...ready,
      ...selected,
      operation: z.literal('cell-detail'),
      student,
      offer,
      terms: z.tuple([termDetail, termDetail, termDetail]),
      yearTotal: cell.optional(),
      recoveryTotal: cell.optional(),
      /** The component's total after the Council approved the student, where it raised it. */
      councilTotalMilli: milli.positive().optional(),
    })
    .strict(),
]);
export type PerformanceResponseV2 = z.infer<typeof performanceResponseSchemaV2>;
// Named pieces the later performance contracts build on, never picked by position in a union.
export {
  id as performanceIdSchemaV2,
  milli as performanceMilliSchemaV2,
  count as performanceCountSchemaV2,
  failure as performanceFailureSchemaV2,
  matrixRequest as performanceMatrixRequestSchemaV2,
  matrixResponse as performanceMatrixResponseSchemaV2,
};
export type PerformanceReadyV2 = Extract<PerformanceResponseV2, { state: 'ready' }>;
export type PerformanceMatrixV2 = Extract<PerformanceReadyV2, { operation: 'matrix' }>;

type RequestOfV2<O extends PerformanceRequestV2['operation']> = Extract<
  PerformanceRequestV2,
  { operation: O }
>;
type ResponseOfV2<O extends PerformanceReadyV2['operation']> = Extract<
  PerformanceReadyV2,
  { operation: O }
>;

/** A page of classes: within its limit, each class once, and the next page right after it. */
function classesMatchV2(request: RequestOfV2<'classes'>, response: ResponseOfV2<'classes'>) {
  return (
    response.classes.length <= request.limit &&
    new Set(response.classes.map((value) => value.id)).size === response.classes.length &&
    (response.nextOffset === null || response.nextOffset === request.offset + request.limit)
  );
}

/** A component's breakdown: its student and its offer, and the component's year when it was asked
 * for, and only then. */
function cellDetailMatchesV2(
  request: RequestOfV2<'cell-detail'>,
  response: ResponseOfV2<'cell-detail'>,
) {
  const wholeYear = request.wholeYear === true;
  return (
    response.student.id === request.studentId &&
    response.offer.id === request.offerId &&
    (response.yearTotal?.offerId ?? null) ===
      (wholeYear && request.yearTotals === true ? request.offerId : null) &&
    (response.recoveryTotal?.offerId ?? null) === (wholeYear ? request.offerId : null) &&
    (response.yearTotal !== undefined || response.councilTotalMilli === undefined) &&
    (request.noShowPending === true || response.recoveryTotal?.noShowPending === undefined) &&
    response.terms.every(
      (term, index) =>
        term.term === index + 1 &&
        (term.classGraded !== undefined) === wholeYear &&
        term.regular.offerId === request.offerId &&
        term.recovery.offerId === request.offerId,
    )
  );
}

/** Each offer and each student once, every row with a cell per offer in the offers' order. */
function rowsMatchV2(rows: readonly PerformanceRowV2[], offerIds: readonly number[]) {
  return (
    new Set(offerIds).size === offerIds.length &&
    new Set(rows.map((value) => value.student.id)).size === rows.length &&
    rows.every(
      (value) =>
        value.cells.length === offerIds.length &&
        value.cells.every((item, index) => item.offerId === offerIds[index]),
    )
  );
}

/** What was not asked for does not come: a provisional total, an N/C still waiting, the previous
 * Conselho's mark. */
function onlyAskedV2(
  request: RequestOfV2<'matrix' | 'student-detail'>,
  response: ResponseOfV2<'matrix' | 'student-detail'>,
  rows: readonly PerformanceRowV2[],
) {
  const totals = [
    ...rows.flatMap((value) => value.cells),
    ...(response.operation === 'student-detail'
      ? response.trajectory.flatMap((value) => (value.recovery ? [value.recovery.total] : []))
      : []),
  ];
  return (
    (request.provisional === true || totals.every((item) => item.provisional === undefined)) &&
    (request.noShowPending === true || totals.every((item) => item.noShowPending === undefined)) &&
    ((request.operation === 'matrix' && request.recovered === true) ||
      totals.every((item) => item.recovered === undefined)) &&
    (request.previousCouncil === true || rows.every((value) => !value.student.previousCouncil)) &&
    (request.councilTotal === true || totals.every((item) => item.councilTotalMilli === undefined))
  );
}

/** The student's year: their row and a line per offer, with the recovery when it was asked for,
 * and only then. */
function studentDetailMatchesV2(
  request: RequestOfV2<'student-detail'>,
  response: ResponseOfV2<'student-detail'>,
  offerIds: readonly number[],
) {
  return (
    response.row.student.id === request.studentId &&
    response.trajectory.length === offerIds.length &&
    response.trajectory.every((value, index) => {
      const recovery = value.recovery ? [...value.recovery.terms, value.recovery.total] : [];
      return (
        value.offerId === offerIds[index] &&
        (value.recovery !== undefined) === (request.recovery === true) &&
        [...value.terms, ...recovery].every((item) => item.offerId === value.offerId)
      );
    })
  );
}

export function performanceResponseMatchesV2(
  request: PerformanceRequestV2,
  response: PerformanceResponseV2,
): boolean {
  if (response.state !== 'ready') return true;
  if (response.operation !== request.operation || response.context.year !== request.year)
    return false;
  if (request.operation === 'classes')
    return response.operation === 'classes' && classesMatchV2(request, response);
  if (
    !('classGroup' in response) ||
    response.classGroup.id !== request.classId ||
    response.period !== request.period ||
    response.mode !== request.mode
  )
    return false;
  if (request.operation === 'cell-detail')
    return response.operation === 'cell-detail' && cellDetailMatchesV2(request, response);
  if (response.operation === 'cell-detail') return false;
  const offerIds = response.offers.map((value) => value.id);
  const rows = response.operation === 'matrix' ? response.rows : [response.row];
  if (!rowsMatchV2(rows, offerIds) || !onlyAskedV2(request, response, rows)) return false;
  if (request.operation === 'student-detail')
    return (
      response.operation === 'student-detail' && studentDetailMatchesV2(request, response, offerIds)
    );
  return (
    response.operation === 'matrix' &&
    rows.every((value) => request.statuses.includes(value.student.status)) &&
    response.statistics.visibleRows === rows.length &&
    rows.length * offerIds.length <= PERFORMANCE_LIMITS_V2.pairs
  );
}
