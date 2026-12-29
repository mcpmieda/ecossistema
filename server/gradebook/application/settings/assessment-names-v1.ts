import {
  assessmentNamesRequestSchemaV1,
  assessmentNamesResponseSchemaV1,
  assessmentNamesSchemaV1,
  sameAssessmentNamesV1,
  type AssessmentNamesReadyV1,
  type AssessmentNamesRequestV1,
  type AssessmentNamesResponseV1,
} from '../../../../shared/gradebook-contracts/settings/assessment-names-v1';
import {
  type GradebookPostgresTransactionV1,
  type GradebookPostgresWritePortV1,
  transactionalDatabaseV1,
} from '../../persistence/postgres/postgres-database-v1';

import { postgresJsonTextV1 } from '../../persistence/postgres/postgres-values-v1';
import {
  lockResetWriterV1,
  recordResetWriteV1,
} from '../../../student-portal/integration/year-reset/writer-v1';
import type { ActorV1 } from '../teachers/class-changes-v1';
import {
  savePointsV1,
  YEAR_ACTIVITIES_SQL_V1,
  YEAR_GRADED_SQL_V1,
  YEAR_POINTS_SQL_V1,
  yearPointsOfV1,
} from './year-points-v1';

const failure = (
  state: Exclude<AssessmentNamesResponseV1['state'], 'ready'>,
): AssessmentNamesResponseV1 => ({ contractVersion: 1, state });

/** The one-value settings of the year: the field of the answer and its column. */
const YEAR_SETTINGS_V1 = {
  regimentLimit: 'max_recuperacoes_regimento=$1',
  councilLimit: 'max_componentes_conselho=$1',
  // The BN database takes no boolean parameter.
  previousCouncilRule: 'bloquear_conselho_anterior=$1::integer::boolean',
} as const;
type YearSettingV1 = keyof typeof YEAR_SETTINGS_V1;

function yearSettingV1(
  request: Exclude<AssessmentNamesRequestV1, { operation: 'read' | 'save' | 'save-points' }>,
): { field: YearSettingV1; value: number | boolean } {
  switch (request.operation) {
    case 'save-regiment':
      return { field: 'regimentLimit', value: request.regimentLimit };
    case 'save-council-limit':
      return { field: 'councilLimit', value: request.councilLimit };
    case 'save-previous-council-rule':
      return { field: 'previousCouncilRule', value: request.previousCouncilRule };
  }
}

/** Saves one setting of the year; the same value writes nothing.
 * shortcut: one value, last write wins without a version; give them one if two people ever edit
 * them at the same time. */
async function saveYearSettingV1(
  db: GradebookPostgresTransactionV1,
  ready: AssessmentNamesReadyV1,
  { field, value }: { field: YearSettingV1; value: number | boolean },
): Promise<AssessmentNamesResponseV1> {
  if (ready[field] === value) return assessmentNamesResponseSchemaV1.parse(ready);
  await db.executeNative(
    `UPDATE gradebook.ano_letivo SET ${YEAR_SETTINGS_V1[field]} WHERE ano=$2`,
    [typeof value === 'boolean' ? Number(value) : value, ready.year],
  );
  await recordResetWriteV1(db, ready.year, 'academic-policy', { changed: true });
  return assessmentNamesResponseSchemaV1.parse({ ...ready, [field]: value });
}

/** Saves the names with their version: a replay after a lost response answers what is saved, and a
 * concurrent different edit is never overwritten. */
async function saveNamesV1(
  db: GradebookPostgresTransactionV1,
  ready: AssessmentNamesReadyV1,
  request: Extract<AssessmentNamesRequestV1, { operation: 'save' }>,
): Promise<AssessmentNamesResponseV1> {
  const { version } = ready;
  if (sameAssessmentNamesV1(ready.names, request.names))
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
}

/** Same annual lock and revision producer as the other gradebook writers. */
export function createAssessmentNamesServiceV1(
  database: GradebookPostgresWritePortV1,
  actor: ActorV1,
) {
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
              points_json: unknown;
              assessments_by_school: unknown;
              activities_json: unknown;
              grades_on_site: unknown;
              graded: unknown;
            }>(
              `SELECT ano,
          y.nomes_avaliacoes AS names,
          y.nomes_avaliacoes_versao::text AS version,
          COALESCE((to_jsonb(y)->>'max_recuperacoes_regimento')::integer,0) AS regiment,
          y.max_componentes_conselho AS council_limit,
          COALESCE((to_jsonb(y)->>'bloquear_conselho_anterior')::boolean,false) AS previous_council_rule,
          ${YEAR_POINTS_SQL_V1} AS points_json,${YEAR_ACTIVITIES_SQL_V1} AS activities_json,
          y.avaliacoes_da_escola::int AS assessments_by_school,
          y.notas_no_site::int AS grades_on_site,(${YEAR_GRADED_SQL_V1})::int AS graded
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
          const ready: AssessmentNamesReadyV1 = {
            contractVersion: 1,
            state: 'ready',
            year: request.year,
            version,
            names,
            regimentLimit,
            councilLimit,
            previousCouncilRule,
            points: yearPointsOfV1(row.points_json),
            assessmentsBySchool: row.assessments_by_school === 1,
            activities: JSON.parse(String(row.activities_json)),
            gradesOnSite: row.grades_on_site === 1,
            graded: row.graded === 1,
          };
          switch (request.operation) {
            case 'read':
              return assessmentNamesResponseSchemaV1.parse(ready);
            case 'save':
              return saveNamesV1(db, ready, request);
            case 'save-points':
              return savePointsV1(db, ready, request, actor);
            default:
              return saveYearSettingV1(db, ready, yearSettingV1(request));
          }
        });
      } catch {
        return failure('unavailable');
      }
    },
  };
}
