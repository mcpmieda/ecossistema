import {
  completeYearResetV1,
  lockYearResetV1,
  newYearResetTokenV1,
  yearResetDigestV1,
  yearResetProofV1,
} from '../../../student-portal/integration/year-reset/proof-v1';
import {
  setPortalAuditActorV1,
  type PortalAuditActorV1,
} from '../../../student-portal/integration/year-reset/writer-v1';
import {
  removalPhraseV1,
  SCHOOL_YEAR_CONTRACT_VERSION_V1,
  type SchoolYearCountsV1,
  type SchoolYearFailureV1,
  type SchoolYearRequestV1,
  type SchoolYearResponseV1,
} from '../../../../shared/gradebook-contracts/settings/school-year-contract-v1';
import type {
  GradebookPostgresScalarV1,
  GradebookPostgresTransactionalPortV1,
  GradebookPostgresTransactionV1,
} from '../../persistence/postgres/postgres-database-v1';

import { inOrderV1 } from '../../../../shared/in-order-v1';
import { frequencyYearCountsV2, resetFrequencyYearV2 } from '../../../attendance/service-v2';

type Row = Record<string, unknown>;

const RECONCILIATION_TABLES_V1 = [
  'student_report_pending_row_v1',
  'student_report_profile_v1',
  'student_source_link_v1',
  'student_reconciliation_decision_v1',
  'student_source_observation_v1',
  'student_source_record_v1',
  'student_report_class_v1',
  'student_report_batch_v1',
] as const;

const RESET_TABLES_V1 = [
  'student_reconciliation_scope_v1',
  ...RECONCILIATION_TABLES_V1,
  'conselho_votacao',
  'conselho_sessao',
  'nota',
  'fechamento_historico',
  'fechamento',
  'instrumento',
  'vinculo_historico',
  'vinculo',
  'conselho_decisao',
  'importacao_diagnostico',
  'importacao',
  'oferta',
  'aluno',
  'turma',
  'professor',
  'disciplina',
  'ano_letivo',
] as const;

function integer(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
    throw new Error('invalid-year-reset-count');
  }
  return value;
}

async function first(
  database: GradebookPostgresTransactionV1,
  sql: string,
  values: readonly GradebookPostgresScalarV1[] = [],
): Promise<Row | null> {
  return (await database.query<Row>(sql, values))[0] ?? null;
}

/** One count per reconciliation table of the year, summed in SQL. */
const RECONCILIATION_COUNTS_SQL_V1 = RECONCILIATION_TABLES_V1.map(
  (table) => '(SELECT count(*) FROM gradebook.' + table + ' r,y WHERE r.academic_year=y.ano)',
).join('+');

async function loadCounts(
  database: GradebookPostgresTransactionV1,
  year: number,
): Promise<SchoolYearCountsV1> {
  const row = await first(
    database,
    `WITH y AS (SELECT $1::smallint AS ano)
     SELECT
       (SELECT count(*)::integer FROM gradebook.ano_letivo a,y WHERE a.ano=y.ano) AS academic_year,
       (${RECONCILIATION_COUNTS_SQL_V1})::integer AS reconciliation,
       portal.accounts,portal.photos,portal.portal,
       (SELECT count(*)::integer FROM gradebook.aluno a,y WHERE a.ano=y.ano) AS students,
       (SELECT count(*)::integer FROM gradebook.turma t,y WHERE t.ano=y.ano) AS classes,
       (SELECT count(*)::integer FROM gradebook.professor p,y WHERE p.ano=y.ano) AS teachers,
       (SELECT count(*)::integer FROM gradebook.disciplina d,y WHERE d.ano=y.ano) AS subjects,
       (SELECT count(*)::integer FROM gradebook.vinculo v,y WHERE v.ano=y.ano) AS bindings,
       (SELECT count(*)::integer FROM gradebook.oferta o,y WHERE o.ano=y.ano) AS offers,
       (SELECT count(*)::integer FROM gradebook.instrumento i JOIN gradebook.oferta o ON o.id=i.oferta_id,y WHERE o.ano=y.ano) AS assessments,
       (SELECT count(*)::integer FROM gradebook.nota n JOIN gradebook.instrumento i ON i.id=n.instrumento_id JOIN gradebook.oferta o ON o.id=i.oferta_id,y WHERE o.ano=y.ano) AS grades,
       (SELECT count(*)::integer FROM gradebook.fechamento f JOIN gradebook.oferta o ON o.id=f.oferta_id,y WHERE o.ano=y.ano) AS closures,
       (SELECT count(*)::integer FROM gradebook.importacao i,y WHERE i.ano=y.ano) AS imports,
       (SELECT count(*)::integer FROM gradebook.importacao_diagnostico d,y WHERE d.ano=y.ano) AS diagnostics,
       ((SELECT count(*) FROM gradebook.conselho_decisao c JOIN gradebook.aluno a ON a.id=c.aluno_id,y WHERE a.ano=y.ano)
        +(SELECT count(*) FROM gradebook.conselho_sessao c,y WHERE c.ano=y.ano)
        +(SELECT count(*) FROM gradebook.conselho_votacao c,y WHERE c.ano=y.ano))::integer AS council,
       ((SELECT count(*) FROM gradebook.fechamento_historico h JOIN gradebook.oferta o ON o.id=h.oferta_id,y WHERE o.ano=y.ano)
        +(SELECT count(*) FROM gradebook.vinculo_historico h JOIN gradebook.turma t ON t.id=h.turma_id,y WHERE t.ano=y.ano))::integer AS histories
     FROM student_portal.school_year_counts_v1($1::smallint) portal`,
    [year],
  );
  if (!row) throw new Error('year-reset-counts-missing');
  const attendance = (await hasFrequency(database))
    ? Object.values(await frequencyYearCountsV2(database, year)).reduce(
        (sum, value) => sum + integer(value),
        0,
      )
    : 0;
  const counts = {
    academicYear: integer(row.academic_year),
    students: integer(row.students),
    classes: integer(row.classes),
    teachers: integer(row.teachers),
    subjects: integer(row.subjects),
    bindings: integer(row.bindings),
    offers: integer(row.offers),
    assessments: integer(row.assessments),
    grades: integer(row.grades),
    closures: integer(row.closures),
    imports: integer(row.imports),
    diagnostics: integer(row.diagnostics),
    council: integer(row.council),
    histories: integer(row.histories),
    reconciliation: integer(row.reconciliation),
    attendance,
    accounts: integer(row.accounts),
    photos: integer(row.photos),
    portal: integer(row.portal),
  };
  return {
    ...counts,
    totalRows: Object.values(counts).reduce((total, value) => total + value, 0),
  };
}

async function hasFrequency(database: GradebookPostgresTransactionV1): Promise<boolean> {
  const row = await first(
    database,
    "SELECT to_regclass('attendance.school_state_v2') IS NOT NULL AS installed",
  );
  return row?.installed === true || row?.installed === 1;
}

function changed(result: { readonly changes: number }): number {
  const value = result.changes;
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
    throw new Error('invalid-year-reset-write-count');
  }
  return value;
}

async function removeYear(
  database: GradebookPostgresTransactionV1,
  year: number,
  { accounts, photos, portal: portalRows }: SchoolYearCountsV1,
): Promise<{ deleted: number; photoPaths: string[] }> {
  // First, while the Banco still tells who only exists in this year.
  const files = await database.query<{ photo_path: string }>(
    'SELECT photo_path FROM student_portal.remove_school_year_v1($1::smallint)',
    [year],
  );
  let deleted = accounts + photos + portalRows;
  if (await hasFrequency(database)) {
    const counts = await resetFrequencyYearV2(database, year);
    deleted += Object.values(counts).reduce((sum, value) => sum + integer(value), 0);
  }
  const run = async (sql: string) => {
    deleted += changed(await database.executeNative(sql, [year]));
  };

  await database.executeNative(
    'UPDATE gradebook.student_reconciliation_scope_v1 SET current_batch_id=NULL WHERE academic_year=$1',
    [year],
  );
  await database.executeNative(
    'UPDATE gradebook.student_source_record_v1 SET current_observation_id=NULL WHERE academic_year=$1',
    [year],
  );
  await inOrderV1(RECONCILIATION_TABLES_V1, (table) =>
    run(`DELETE FROM gradebook.${table} WHERE academic_year=$1`),
  );
  await database.executeNative(
    `UPDATE gradebook.student_reconciliation_scope_v1
    SET generation=gen_random_uuid(),revision=0,academic_revision=NULL,name_source='report' WHERE academic_year=$1`,
    [year],
  );

  for (const table of ['conselho_votacao', 'conselho_sessao'] as const) {
    await run(`DELETE FROM gradebook.${table} WHERE ano=$1`);
  }
  await run(`DELETE FROM gradebook.nota n USING gradebook.instrumento i,gradebook.oferta o
    WHERE i.id=n.instrumento_id AND o.id=i.oferta_id AND o.ano=$1`);
  await run(`DELETE FROM gradebook.fechamento_historico h USING gradebook.oferta o
    WHERE o.id=h.oferta_id AND o.ano=$1`);
  await run(`DELETE FROM gradebook.fechamento f USING gradebook.oferta o
    WHERE o.id=f.oferta_id AND o.ano=$1`);
  await run(`DELETE FROM gradebook.instrumento i USING gradebook.oferta o
    WHERE o.id=i.oferta_id AND o.ano=$1`);
  await run(`DELETE FROM gradebook.vinculo_historico h USING gradebook.turma t
    WHERE t.id=h.turma_id AND t.ano=$1`);
  await run('DELETE FROM gradebook.vinculo WHERE ano=$1');
  await run(`DELETE FROM gradebook.conselho_decisao c USING gradebook.aluno a
    WHERE a.id=c.aluno_id AND a.ano=$1`);
  await run('DELETE FROM gradebook.importacao_diagnostico WHERE ano=$1');
  await run('DELETE FROM gradebook.importacao WHERE ano=$1');
  await run('DELETE FROM gradebook.oferta WHERE ano=$1');
  for (const table of ['aluno', 'turma', 'professor', 'disciplina', 'ano_letivo'] as const) {
    await run(`DELETE FROM gradebook.${table} WHERE ano=$1`);
  }
  return { deleted, photoPaths: files.map((file) => file.photo_path) };
}

type RemovalRequestV1 = Extract<SchoolYearRequestV1, { operation: 'preview-removal' | 'remove' }>;

/**
 * Removes a school year entirely, in one transaction: the preview counts it and gives a five-minute
 * proof, bound to the person and to what the year had; the removal consumes the proof. The photo files
 * leave the Storage after it, by the caller.
 */
export async function removeSchoolYearV1(
  database: GradebookPostgresTransactionalPortV1,
  actor: PortalAuditActorV1,
  request: RemovalRequestV1,
): Promise<{ response: SchoolYearResponseV1; photoPaths: readonly string[] }> {
  const answer = (response: SchoolYearResponseV1, photoPaths: readonly string[] = []) => ({
    response,
    photoPaths,
  });
  const failed = (state: SchoolYearFailureV1) =>
    answer({ contractVersion: SCHOOL_YEAR_CONTRACT_VERSION_V1, state });
  const { year } = request;
  const preview = request.operation === 'preview-removal';
  if (!preview && request.confirmationPhrase !== removalPhraseV1(year))
    return failed('preview-changed');
  const actorDigest = await yearResetDigestV1(actor.id.toLowerCase());
  const token = preview ? newYearResetTokenV1() : request.previewRevision;
  const tokenDigest = await yearResetDigestV1(token);
  return database.transaction(async (transaction) => {
    // The locks are what protects it. A snapshot would be older than them, and leave behind what
    // whoever was still writing in the year saved meanwhile.
    await transaction.executeNative('SET TRANSACTION ISOLATION LEVEL READ COMMITTED', []);
    await lockYearResetV1(transaction, year, preview ? 'preview' : 'execute');
    if (!preview) {
      await transaction.executeNative(
        `LOCK TABLE ${RESET_TABLES_V1.map((table) => 'gradebook.' + table).join(',')} IN SHARE ROW EXCLUSIVE MODE`,
        [],
      );
      await setPortalAuditActorV1(transaction, actor);
    }
    const state = await yearResetProofV1(
      transaction,
      preview ? 'prepare' : 'consume',
      year,
      actorDigest,
      tokenDigest,
    );
    if (state !== 'clear') return failed(state);
    const counts = await loadCounts(transaction, year);
    if (
      counts.academicYear !== 1 &&
      !(counts.academicYear === 0 && counts.reconciliation + counts.attendance > 0)
    )
      throw new Error('year-reset-year-missing-after-proof');
    if (preview)
      return answer({
        contractVersion: SCHOOL_YEAR_CONTRACT_VERSION_V1,
        state: 'ready',
        operation: 'preview-removal',
        year,
        counts,
        previewRevision: token,
        confirmationPhrase: removalPhraseV1(year),
      });
    const { deleted, photoPaths } = await removeYear(transaction, year, counts);
    if (deleted !== counts.totalRows) throw new Error('year-reset-incomplete-delete');
    const remaining = await loadCounts(transaction, year);
    if (remaining.totalRows !== 0) throw new Error('year-reset-postcondition-failed');
    await completeYearResetV1(transaction, year, actorDigest, tokenDigest);
    return answer(
      {
        contractVersion: SCHOOL_YEAR_CONTRACT_VERSION_V1,
        state: 'ready',
        operation: 'remove',
        year,
        deletedRows: deleted,
        photoFilesLeft: 0,
      },
      photoPaths,
    );
  });
}
