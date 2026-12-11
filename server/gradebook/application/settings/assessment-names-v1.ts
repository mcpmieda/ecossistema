import {
  assessmentNamesRequestSchemaV1,
  assessmentNamesResponseSchemaV1,
  assessmentNamesSchemaV1,
  sameAssessmentNamesV1,
  type AssessmentNamesResponseV1,
} from '../../../../shared/gradebook-contracts/settings/assessment-names-v1';
import {
  type GradebookPostgresWritePortV1,
  transactionalDatabaseV1,
} from '../../persistence/postgres/postgres-database-v1';

import { postgresJsonTextV1 } from '../../persistence/postgres/postgres-values-v1';
import {
  lockResetWriterV1,
  recordResetWriteV1,
} from '../../../student-portal/integration/year-reset/writer-v1';

const failure = (
  state: Exclude<AssessmentNamesResponseV1['state'], 'ready'>,
): AssessmentNamesResponseV1 => ({ contractVersion: 1, state });

/** Same annual lock and revision producer as the other gradebook writers. */
export function createAssessmentNamesServiceV1(database: GradebookPostgresWritePortV1) {
  return {
    async execute(input: unknown): Promise<AssessmentNamesResponseV1> {
      const parsed = assessmentNamesRequestSchemaV1.safeParse(input);
      if (!parsed.success) return failure('invalid-request');
      const transactional = transactionalDatabaseV1(database);
      if (!transactional) return failure('unavailable');
      const request = parsed.data;
      try {
        return await transactional.transaction(async (db) => {
          if (request.operation === 'read')
            await db.executeNative(
              'SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY',
              [],
            );
          else await lockResetWriterV1(db, request.year);
          const row = (
            await db.query<{
              ano: unknown;
              names: unknown;
              version: unknown;
              regiment: unknown;
              council_limit: unknown;
              previous_council_rule: unknown;
            }>(
              `SELECT ano,
          y.nomes_avaliacoes AS names,
          y.nomes_avaliacoes_versao::text AS version,
          COALESCE((to_jsonb(y)->>'max_recuperacoes_regimento')::integer,0) AS regiment,
          y.max_componentes_conselho AS council_limit,
          COALESCE((to_jsonb(y)->>'bloquear_conselho_anterior')::boolean,false) AS previous_council_rule
          FROM gradebook.ano_letivo y WHERE ano=$1 ${request.operation === 'read' ? '' : 'FOR UPDATE'}`.trim(),
              [request.year],
            )
          )[0];
          if (!row) return failure('not-found');
          const names = assessmentNamesSchemaV1.parse(row.names);
          const version = Number(row.version);
          const regimentLimit = Number(row.regiment);
          const councilLimit = Number(row.council_limit);
          // The BN database answers booleans as 1/0.
          const previousCouncilRule =
            row.previous_council_rule === true || row.previous_council_rule === 1;
          if (!Number.isSafeInteger(version) || version < 0 || row.ano !== request.year)
            throw new Error('invalid-assessment-settings');
          const ready = {
            contractVersion: 1,
            state: 'ready',
            year: request.year,
            version,
            names,
            regimentLimit,
            councilLimit,
            previousCouncilRule,
          } as const;
          if (request.operation === 'save-regiment') {
            if (request.regimentLimit === regimentLimit)
              return assessmentNamesResponseSchemaV1.parse(ready);
            // shortcut: one number, last write wins without a version; give it one if two
            // people ever edit it at the same time.
            await db.executeNative(
              'UPDATE gradebook.ano_letivo SET max_recuperacoes_regimento=$1 WHERE ano=$2',
              [request.regimentLimit, request.year],
            );
            await recordResetWriteV1(db, request.year, 'academic-policy', { changed: true });
            return assessmentNamesResponseSchemaV1.parse({
              ...ready,
              regimentLimit: request.regimentLimit,
            });
          }
          if (request.operation === 'save-council-limit') {
            if (request.councilLimit === councilLimit)
              return assessmentNamesResponseSchemaV1.parse(ready);
            // shortcut: one number, last write wins without a version, as the regimento.
            await db.executeNative(
              'UPDATE gradebook.ano_letivo SET max_componentes_conselho=$1 WHERE ano=$2',
              [request.councilLimit, request.year],
            );
            await recordResetWriteV1(db, request.year, 'academic-policy', { changed: true });
            return assessmentNamesResponseSchemaV1.parse({
              ...ready,
              councilLimit: request.councilLimit,
            });
          }
          if (request.operation === 'save-previous-council-rule') {
            if (request.previousCouncilRule === previousCouncilRule)
              return assessmentNamesResponseSchemaV1.parse(ready);
            await db.executeNative(
              'UPDATE gradebook.ano_letivo SET bloquear_conselho_anterior=$1::integer::boolean WHERE ano=$2',
              [request.previousCouncilRule ? 1 : 0, request.year],
            );
            await recordResetWriteV1(db, request.year, 'academic-policy', { changed: true });
            return assessmentNamesResponseSchemaV1.parse({
              ...ready,
              previousCouncilRule: request.previousCouncilRule,
            });
          }
          // Safe replay after a lost response; a concurrent different edit is never overwritten.
          if (request.operation === 'read' || sameAssessmentNamesV1(names, request.names))
            return assessmentNamesResponseSchemaV1.parse(ready);
          if (request.expectedVersion !== version) return failure('conflict');
          if (version >= Number.MAX_SAFE_INTEGER) throw new Error('assessment-version-overflow');
          const changed = (
            await db.executeNative<{ version: string }>(
              `UPDATE gradebook.ano_letivo
          SET nomes_avaliacoes=$1::jsonb,nomes_avaliacoes_versao=nomes_avaliacoes_versao+1
          WHERE ano=$2 AND nomes_avaliacoes_versao=$3::bigint RETURNING nomes_avaliacoes_versao::text AS version`,
              [postgresJsonTextV1(JSON.stringify(request.names)), request.year, version],
            )
          ).rows[0];
          if (!changed || Number(changed.version) !== version + 1)
            throw new Error('assessment-write-conflict');
          await recordResetWriteV1(db, request.year, 'academic-policy', { changed: true });
          return assessmentNamesResponseSchemaV1.parse({
            ...ready,
            names: request.names,
            version: version + 1,
          });
        });
      } catch {
        return failure('unavailable');
      }
    },
  };
}
