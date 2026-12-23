import type {
  FrequencyActorV2,
  FrequencyStudentReportNotesV2,
  FrequencyStudentReportV2,
} from '../../shared/attendance-contracts/frequency-v2';
import type {
  ReconciliationContextV1,
  ReconciliationRequestV1,
  ReconciliationResponseV1,
  ReportClassLinkV1,
  ReportRowV1,
} from '../../shared/student-identity/reconciliation-v1';
import {
  classifyReportClassV1,
  reportClassReferenceV1,
} from '../../shared/student-identity/reconciliation-normalization-v1';
import { RECONCILIATION_PENDING_CAP_V1 } from '../../shared/student-identity/reconciliation-v1';
import { isReportYearV1 } from '../../shared/student-identity/report-year-v1';
import type { RuntimeEnv } from '../env';
import type { GradebookPostgresDatabaseV1 } from '../gradebook/persistence/postgres/postgres-database-v1';
import { StudentReconciliationServiceV1 } from '../student-identity/reconciliation/service-v1';
import {
  createFrequencyServiceV2,
  FrequencyErrorV2,
  StudentReportPendingV2,
  type StudentReportOutcomeV2,
  type StudentReportPreviousV2,
} from './service-v2';

/** A Conciliação that changed under the report (another operator's decision) is read again. */
const ATTEMPTS_V2 = 3;

type Mutation = Pick<
  Extract<ReconciliationRequestV1, { operation: 'apply' }>,
  'contractVersion' | 'academicYear' | 'generation' | 'expectedRevision' | 'idempotencyKey'
>;
type Prepared = Extract<ReconciliationResponseV1, { state: 'ready'; batchId: string }>;
type Catalog = Extract<ReconciliationResponseV1, { state: 'ready'; operation: 'catalog' }>;
type Reconciliation = Pick<StudentReconciliationServiceV1, 'execute'>;

class RetryV2 extends Error {}

function mutationV2(academicYear: number, context: ReconciliationContextV1): Mutation {
  return {
    contractVersion: 1,
    academicYear,
    generation: context.generation,
    expectedRevision: context.revision,
    idempotencyKey: crypto.randomUUID(),
  };
}
function emptyNotesV2(): FrequencyStudentReportNotesV2 {
  return { counts: null, differences: [], invalid: [] };
}
function retryOrFail(response: ReconciliationResponseV1, detail: string): never {
  if (response.state === 'conflict' || response.state === 'expired') throw new RetryV2();
  throw new FrequencyErrorV2('unavailable', 503, `student-report-${detail}-${response.state}`);
}

/** Each class of the report with the Relação class the Conciliação already links it to. */
function classLinksV2(
  rows: readonly ReportRowV1[],
  catalog: Catalog,
  notes: FrequencyStudentReportNotesV2,
) {
  const links = new Map<string, ReportClassLinkV1>();
  for (const row of rows) {
    const key = reportClassReferenceV1(row.classLabel, row.shift, row.stageLabel);
    if (links.has(key)) continue;
    const known = catalog.reportClasses.find(
      (item) =>
        reportClassReferenceV1(item.label, item.shift, item.stageLabel) === key &&
        !item.reviewRequired,
    );
    links.set(key, {
      classLabel: row.classLabel,
      shift: row.shift,
      stageLabel: row.stageLabel,
      gradebookClassId: known?.classId ?? null,
      confirmRegular: false,
    });
    // A class the Conciliação never linked (or under review): its rows wait for the link.
    if (!known && catalog.context.relationAvailable)
      notes.differences.push(
        `Turma ${row.classLabel} sem ligação com a Relação: envie o relatório pelo botão Relatório e ligue a turma.`,
      );
  }
  return [...links.values()];
}

/** Somebody of the year before still to settle would enter the new one as a new student, without the
 * photo, the history and the account: the list waits, and says for what (owner decision 23/12/2026). */
async function earlierYearV2(reconciliation: Reconciliation, year: number): Promise<string | null> {
  const earlier = await reconciliation.execute({
    contractVersion: 1,
    academicYear: year - 1,
    operation: 'pending-count',
  });
  if (earlier.state !== 'ready' || earlier.operation !== 'pending-count')
    retryOrFail(earlier, 'pending-count');
  if (!earlier.pending) return null;
  const pending =
    earlier.pending > RECONCILIATION_PENDING_CAP_V1
      ? `mais de ${RECONCILIATION_PENDING_CAP_V1}`
      : earlier.pending;
  return `A lista de ${year} espera a Conciliação de ${year - 1}: ${pending} para conferir.`;
}

/** The year of the report's regular classes; another year is never applied. */
function sourceYearV2(rows: readonly ReportRowV1[]): number | null {
  const years = new Set<number>();
  for (const row of rows) {
    const kind = classifyReportClassV1(row.classLabel, row.stageLabel, row.shift);
    if (kind.kind === 'regular') years.add(kind.academicYear);
  }
  return years.size === 1 ? [...years][0]! : null;
}

/**
 * Prepares the report as the ADM's import does. A row with an invalid cell would reject the whole
 * report there (C3); here it is set aside and listed in the Conciliação, and the rest is prepared
 * (differences never hold back what is right).
 */
async function prepareV2(
  reconciliation: Reconciliation,
  catalog: Catalog,
  input: FrequencyStudentReportV2,
  rows: readonly ReportRowV1[],
  notes: FrequencyStudentReportNotesV2,
): Promise<Prepared | null> {
  const { academicYear } = input;
  // The list that is the school's roster names its own classes: there is no Relação to link them to.
  const roster = isReportYearV1(academicYear);
  const classLinks = roster ? [] : classLinksV2(rows, catalog, notes);
  // The database's clock decides "not in the future": a Coletor a few seconds ahead never fails it.
  const generatedAt = new Date(
    Math.min(Date.parse(input.observedAt), Date.now() - 5000),
  ).toISOString();
  let remaining = [...rows];
  for (let attempt = 0; attempt < ATTEMPTS_V2 && remaining.length; attempt++) {
    const response = await reconciliation.execute({
      ...mutationV2(academicYear, catalog.context),
      operation: 'prepare',
      normalizationVersion: 1,
      sourceFormat: 'smecel-report-v1',
      date1904: false,
      sourceYear: academicYear,
      confirmYear: false,
      sourceGeneratedAt: generatedAt,
      rows: remaining,
      classLinks,
    });
    if (response.state === 'validation-failed') {
      const invalid = new Set(response.errors.map((error) => error.sourceRow));
      notes.invalid.push(
        ...response.errors.map((error) => ({
          sourceRow: error.sourceRow,
          name: error.name,
          classLabel: error.classLabel,
          field: error.field,
          reason: error.reason,
        })),
      );
      // A class of the roster in doubt holds the whole list, as in the ADM's import: by the row, one
      // in two shifts would enter by half.
      if (roster && response.errors.some((error) => error.field === 'class')) return null;
      remaining = remaining.filter((row) => !invalid.has(row.sourceRow));
      continue;
    }
    if (response.state === 'ready' && response.operation === 'prepare') return response;
    if (response.state === 'invalid-request') {
      notes.differences.push(
        'O relatório não pôde ser preparado. Confira no Smecel e envie pelo botão Relatório.',
      );
      return null;
    }
    retryOrFail(response, 'prepare');
  }
  if (!remaining.length) notes.differences.push('Nenhuma linha do relatório pôde ser aplicada.');
  return null;
}

async function attemptV2(
  reconciliation: Reconciliation,
  input: FrequencyStudentReportV2,
  evidenceHash: string,
  coreHash: string | null,
  previous: StudentReportPreviousV2 | null,
): Promise<StudentReportOutcomeV2> {
  // The Conciliação never sees the enrolment form's data (coletor#91): it is kept apart, by the
  // frequency service, when the report is recorded.
  const rows = input.rows
    .filter(
      (row) => classifyReportClassV1(row.classLabel, row.stageLabel, row.shift).kind !== 'excluded',
    )
    .map(({ profile: _form, ...row }) => row);
  const { academicYear } = input;
  const catalog = await reconciliation.execute({
    contractVersion: 1,
    academicYear,
    operation: 'catalog',
  });
  // The same rows for the Conciliação: the report itself, or one that differs only in the enrolment
  // form's data (a phone, an address), which the Conciliação never reads. A report still waiting
  // goes on with the batch it kept; preparing it again would replace that batch for nothing.
  const same =
    previous?.evidenceHash === evidenceHash || (!!coreHash && previous?.coreHash === coreHash);
  if (catalog.state !== 'ready' || catalog.operation !== 'catalog') retryOrFail(catalog, 'catalog');
  // Still before the Relação: the batch already kept waits; nothing new to prepare.
  if (same && previous.outcome === 'awaiting_relation' && !catalog.context.relationAvailable)
    return {
      evidenceHash,
      outcome: 'awaiting_relation',
      batchId: previous.batchId,
      notes: previous.notes,
      changed: false,
    };
  const notes = emptyNotesV2();
  const review = { evidenceHash, outcome: 'review', batchId: null, notes, changed: true } as const;
  if (sourceYearV2(rows) !== academicYear) {
    notes.differences.push(`O relatório não é de ${academicYear}. Nada foi aplicado.`);
    return review;
  }
  const waiting = isReportYearV1(academicYear)
    ? await earlierYearV2(reconciliation, academicYear)
    : null;
  if (waiting) {
    notes.differences.push(waiting);
    // Never `review`, which ends the list: the same one is read again until nobody waits.
    return {
      evidenceHash,
      outcome: 'awaiting_relation',
      batchId: null,
      notes,
      changed: previous?.outcome !== 'awaiting_relation',
    };
  }
  const prepared = await prepareV2(reconciliation, catalog, input, rows, notes);
  // Nothing right in it: everything goes to the Conciliação all the same.
  if (!prepared) return review;
  notes.counts = prepared.counts;
  notes.differences.push(...prepared.differences);
  if (prepared.batchState === 'awaiting_relation')
    return {
      evidenceHash,
      outcome: 'awaiting_relation',
      batchId: prepared.batchId,
      notes,
      changed: true,
    };
  const applied = await reconciliation.execute({
    ...mutationV2(academicYear, prepared.context),
    operation: 'apply',
    batchId: prepared.batchId,
    confirmDifferences: true,
  });
  if (applied.state !== 'committed') retryOrFail(applied, 'apply');
  return { evidenceHash, outcome: 'applied', batchId: prepared.batchId, notes, changed: true };
}

/** The Conciliação steps of an automatic report, with whatever reconciliation given. */
export async function applyStudentReportV2(
  reconciliation: Reconciliation,
  input: FrequencyStudentReportV2,
  pending: StudentReportPendingV2,
): Promise<StudentReportOutcomeV2> {
  let previous = pending.previous;
  for (let attempt = 0; attempt < ATTEMPTS_V2; attempt++) {
    try {
      return await attemptV2(
        reconciliation,
        input,
        pending.evidenceHash,
        pending.coreHash,
        previous,
      );
    } catch (error) {
      if (!(error instanceof RetryV2)) throw error;
      // A batch that went stale is prepared again from the report.
      previous = null;
    }
  }
  throw new FrequencyErrorV2('revision-conflict', 409, 'student-report-conciliation-busy');
}

/**
 * The Coletor's automatic "Relatório de alunos". Three steps, so that
 * no transaction holds the school's row while the report is applied (sqlstate 55P03 in concurrent
 * operations): a short check under the lease (an unchanged report ends there, dates refreshed),
 * the Conciliação's own catalog, prepare and apply, then a short record of the outcome with the
 * request's receipt.
 */
export async function collectStudentReportV2(
  database: GradebookPostgresDatabaseV1,
  env: RuntimeEnv,
  input: FrequencyStudentReportV2,
  actor: FrequencyActorV2,
): Promise<unknown> {
  const service = createFrequencyServiceV2(database);
  let pending: StudentReportPendingV2;
  try {
    return await service.execute(input, actor);
  } catch (error) {
    if (!(error instanceof StudentReportPendingV2)) throw error;
    pending = error;
  }
  const reconciliation = new StudentReconciliationServiceV1(
    database,
    actor.actorId,
    env.SESSION_SECRET,
  );
  const outcome = await applyStudentReportV2(reconciliation, input, pending);
  return service.finishStudentReport(input, actor, outcome);
}
