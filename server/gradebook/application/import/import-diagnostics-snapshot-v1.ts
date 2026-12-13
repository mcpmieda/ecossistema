import { recordResetWriteV1 } from '../../../student-portal/integration/year-reset/writer-v1';
import {
  GRADEBOOK_IMPORT_ACTIONABLE_WARNING_CODES_V1,
  GRADEBOOK_IMPORT_DIAGNOSTICS_ORIGIN_PATTERN_V1,
  isGradebookImportDiagnosticsAuditRequestV1,
  type GradebookImportDiagnosticsAuditRequestV1,
} from '../../../../shared/gradebook-contracts/imports/import-diagnostics-v1';
import {
  type GradebookPostgresWritePortV1,
  transactionalDatabaseV1,
} from '../../persistence/postgres/postgres-database-v1';

import { postgresJsonTextV1 } from '../../persistence/postgres/postgres-values-v1';

export class InvalidImportDiagnosticsSnapshotV1 extends Error {
  constructor() {
    super('invalid-import-diagnostics-snapshot');
    this.name = 'InvalidImportDiagnosticsSnapshotV1';
  }
}

/**
 * One complete observation replaces the current diagnostic set, including an empty set.
 * The caller owns authentication/origin checks. No academic facts/history are changed.
 * Locks and DELETE/INSERT share one PostgreSQL transaction/connection. A failed INSERT
 * cannot erase the previous evidence. Last successfully committed observation wins;
 * V1 contains no client observation sequence, so it cannot detect an older delayed upload.
 */
export async function replaceGradebookImportDiagnosticsSnapshotV1(
  database: GradebookPostgresWritePortV1,
  request: GradebookImportDiagnosticsAuditRequestV1,
): Promise<number> {
  if (
    !isGradebookImportDiagnosticsAuditRequestV1(request) ||
    new Set(request.diagnostics.map((item) => item.key)).size !== request.diagnostics.length
  ) {
    throw new InvalidImportDiagnosticsSnapshotV1();
  }
  const transactional = transactionalDatabaseV1(database);
  if (!transactional) {
    throw new Error('import-diagnostics-transaction-unavailable');
  }
  // Capture all scalar input before the first await; later caller mutation is irrelevant.
  const { academicYear, fileName } = request;
  const sha256 = request.sha256.toLowerCase();
  // Each origin keeps its own snapshot.
  const origin = request.origin ?? 'manual';
  // The OneDrive reading is the file as it is now: it also replaces what a manual import of the
  // same file left, so a problem fixed in the spreadsheet leaves the Auditoria once.
  const alsoReplaced = origin.startsWith('onedrive:') ? 'manual' : origin;
  // The persistent Audit is intentionally narrower than the import preflight.
  // Keep only findings that require human action: all blocking errors plus the
  // actionable warnings (above-maximum, maxima over the qualitative ceiling, grade
  // without a student). Technical/expected warnings (for example
  // REC formulas without a saved cache or qualitative "*" maxima) stay out of
  // the durable current snapshot.
  const rows = request.diagnostics
    .filter(
      (item) =>
        item.severity === 'blocking-error' ||
        GRADEBOOK_IMPORT_ACTIONABLE_WARNING_CODES_V1.has(item.code),
    )
    .map((item) => ({
      ano: academicYear,
      origem: origin,
      arquivo: fileName,
      hash_hex: sha256,
      chave: item.key,
      nivel: item.severity,
      codigo: item.code,
      turma_codigo: item.classCode ?? null,
      disciplina: item.subject ?? null,
      periodo: item.period ?? null,
      aluno_numero: item.studentNumber ?? null,
      campo: item.fieldKind,
      rotulo: item.fieldLabel ?? null,
      valor_encontrado: item.foundValue ?? null,
      causa: item.cause ?? null,
      guia: item.sheetName ?? null,
      celula: item.cellAddress ?? null,
    }))
    .sort((a, b) => {
      if (a.chave < b.chave) {
        return -1;
      }
      if (a.chave > b.chave) {
        return 1;
      }
      return 0;
    });
  const serialized = JSON.stringify(rows);
  // Keep source identity and content in distinct advisory-lock namespaces.
  const sourceKey = `gradebook-import-diagnostics-source:${JSON.stringify([academicYear, fileName])}`;
  const contentKey = `gradebook-import-diagnostics-content:${sha256}`;

  const scopeChanged = new Error('diagnostic-year-scope-changed');
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await transactional.transaction(async (transaction) => {
        await transaction.query('SELECT pg_advisory_xact_lock_shared(613,0)', []);
        const affectedYears = async () =>
          (
            await transaction.query<{ ano: number }>(
              `SELECT DISTINCT ano FROM gradebook.importacao_diagnostico
       WHERE ((ano IS NOT DISTINCT FROM $1 AND arquivo = $2) OR hash = decode($3, 'hex'))
         AND origem IN ($4, $5) AND ano IS NOT NULL ORDER BY ano`,
              [academicYear, fileName, sha256, origin, alsoReplaced],
            )
          ).map((row) => row.ano);
        const years = [
          ...new Set([
            ...(await affectedYears()),
            ...(academicYear === null ? [] : [academicYear]),
          ]),
        ].sort((a, b) => a - b);
        const materializedYears = new Set<number>();
        for (const year of years) {
          await transaction.query('SELECT pg_advisory_xact_lock(613,$1::integer)', [year]);
          const state = (
            await transaction.query<{ present: boolean | number }>(
              `SELECT TRUE AS present,
       student_portal.ensure_year_coordination_v1(y.ano) AS coordination
       FROM gradebook.ano_letivo y WHERE y.ano=$1::smallint`,
              [year],
            )
          )[0];
          const present = state?.present === true || state?.present === 1;
          if (present) {
            materializedYears.add(year);
          }
        }
        if (academicYear !== null && !materializedYears.has(academicYear)) return 0;
        // Source lock serializes versions; content lock also protects same bytes renamed.
        // A hash collision only adds serialization. Values never enter the SQL text/logs.
        for (const key of [sourceKey, contentKey]) {
          await transaction.query(
            'SELECT pg_advisory_xact_lock(hashtextextended($1, 629)) AS locked',
            [key],
          );
        }
        // Never acquire an additional annual lock after the content lock: restart instead.
        // Both aggregates observe the same rows once, after the source/content locks.
        // JSON uses the adapter's explicit *_json normalization, not a driver array cast.
        // shortcut: 'primeiro_em' and 'ocorrencias' leave with migration 0024 (removing an absent key
        // changes nothing); take them out of the subtraction once 0024 is applied in production.
        const current = (
          await transaction.executeNative<{
            previous_years_json: string;
            unchanged: number;
          }>(
            `SELECT COALESCE(jsonb_agg(DISTINCT d.ano ORDER BY d.ano)
         FILTER (WHERE d.ano IS NOT NULL), '[]'::jsonb) AS previous_years_json,
       COALESCE(jsonb_agg(
         (to_jsonb(d)-'id'-'hash'-'primeiro_em'-'ultimo_em'-'ocorrencias')
         || jsonb_build_object('hash_hex',encode(d.hash,'hex'))
         ORDER BY d.chave COLLATE "C"), '[]'::jsonb) = $1::jsonb AS unchanged
       FROM gradebook.importacao_diagnostico d
       WHERE ((ano IS NOT DISTINCT FROM $2 AND arquivo = $3) OR hash = decode($4, 'hex'))
         AND origem IN ($5, $6)`,
            [postgresJsonTextV1(serialized), academicYear, fileName, sha256, origin, alsoReplaced],
          )
        ).rows[0];
        if (!current) throw new Error('import-diagnostics-snapshot-state-unavailable');
        const previousYears = JSON.parse(current.previous_years_json) as number[];
        // Equality must never skip revalidation: a new year requires a bounded retry
        // before any decision, never an additional annual lock after the content lock.
        if (previousYears.some((year) => !years.includes(year))) throw scopeChanged;
        if (current.unchanged === 1) return 0;
        const changedYears = [
          ...new Set([
            ...previousYears,
            ...(academicYear !== null && rows.length > 0 ? [academicYear] : []),
          ]),
        ]
          .filter((year) => materializedYears.has(year))
          .sort((a, b) => a - b);
        const recordChanges = async () => {
          for (const year of changedYears)
            await recordResetWriteV1(transaction, year, 'diagnostics');
        };
        const cleared = await transaction.executeNative(
          `DELETE FROM gradebook.importacao_diagnostico
       WHERE ((ano IS NOT DISTINCT FROM $1 AND arquivo = $2) OR hash = decode($3, 'hex'))
         AND origem IN ($4, $5)`,
          [academicYear, fileName, sha256, origin, alsoReplaced],
        );
        const clearedCount = cleared.changes;
        if (rows.length === 0) {
          await recordChanges();
          return clearedCount;
        }

        const inserted = await transaction.executeNative(
          `INSERT INTO gradebook.importacao_diagnostico
        (ano,origem,arquivo,hash,chave,nivel,codigo,turma_codigo,disciplina,periodo,
         aluno_numero,campo,rotulo,valor_encontrado,causa,guia,celula)
       SELECT x.ano,x.origem,x.arquivo,decode(x.hash_hex,'hex'),x.chave,x.nivel,x.codigo,
              x.turma_codigo,x.disciplina,x.periodo,x.aluno_numero,x.campo,x.rotulo,
              x.valor_encontrado,x.causa,x.guia,x.celula
       FROM jsonb_to_recordset($1::jsonb) AS x(
         ano smallint,origem text,arquivo text,hash_hex text,chave text,nivel text,codigo text,
         turma_codigo text,disciplina text,periodo text,aluno_numero smallint,
         campo text,rotulo text,valor_encontrado text,causa text,guia text,celula text
       )`,
          [postgresJsonTextV1(serialized)],
        );
        const writtenCount = inserted.changes;
        if (writtenCount !== rows.length) throw new Error('import-diagnostics-incomplete-snapshot');
        await recordChanges();
        return clearedCount + writtenCount;
      });
    } catch (cause) {
      if (cause === scopeChanged && attempt < 2) continue;
      throw cause;
    }
  }
}

/**
 * Every finding of one OneDrive file ('onedrive:<id>'), gone: the file left its folder, so what it
 * reported can no longer be fixed through it (BN-DEC-072). The same locks as a snapshot: the shared
 * one, then each year of the findings (whose change is recorded for the year's coordination).
 */
export async function clearImportDiagnosticsOriginV1(
  database: GradebookPostgresWritePortV1,
  origin: string,
): Promise<number> {
  if (
    !origin.startsWith('onedrive:') ||
    !GRADEBOOK_IMPORT_DIAGNOSTICS_ORIGIN_PATTERN_V1.test(origin)
  )
    throw new InvalidImportDiagnosticsSnapshotV1();
  const transactional = transactionalDatabaseV1(database);
  if (!transactional) throw new Error('import-diagnostics-transaction-unavailable');
  return transactional.transaction(async (transaction) => {
    await transaction.query('SELECT pg_advisory_xact_lock_shared(613,0)', []);
    const years = (
      await transaction.query<{ ano: number }>(
        `SELECT DISTINCT ano FROM gradebook.importacao_diagnostico
       WHERE origem = $1 AND ano IS NOT NULL ORDER BY ano`,
        [origin],
      )
    ).map((row) => row.ano);
    const materializedYears: number[] = [];
    for (const year of years) {
      await transaction.query('SELECT pg_advisory_xact_lock(613,$1::integer)', [year]);
      const state = (
        await transaction.query<{ present: boolean | number }>(
          `SELECT TRUE AS present,
       student_portal.ensure_year_coordination_v1(y.ano) AS coordination
       FROM gradebook.ano_letivo y WHERE y.ano=$1::smallint`,
          [year],
        )
      )[0];
      if (state?.present === true || state?.present === 1) materializedYears.push(year);
    }
    const cleared = await transaction.executeNative(
      'DELETE FROM gradebook.importacao_diagnostico WHERE origem = $1',
      [origin],
    );
    if (cleared.changes > 0)
      for (const year of materializedYears)
        await recordResetWriteV1(transaction, year, 'diagnostics');
    return cleared.changes;
  });
}
