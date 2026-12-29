import type {
  AssessmentNamesReadyV1,
  AssessmentNamesRequestV1,
  AssessmentNamesResponseV1,
} from '../../../../shared/gradebook-contracts/settings/assessment-names-v1';
import {
  quantitativeMilliV1,
  yearPointsSchemaV1,
  type ReadyActivityV1,
  type YearPointsV1,
} from '../../../../shared/gradebook-contracts/settings/year-points-v1';
import { recordResetWriteV1 } from '../../../student-portal/integration/year-reset/writer-v1';
import type { GradebookPostgresTransactionV1 } from '../../persistence/postgres/postgres-database-v1';
import { SCHOOL_TODAY_SQL_V1 } from '../school-year-v1';

/** SQL: the points of a school year (`gradebook.ano_letivo y`), read back by `yearPointsOfV1`. */
export const YEAR_POINTS_SQL_V1 = `json_build_object('annualMaximumMilli',y.total_anual,
    'minimumApprovalMilli',y.minimo_aprovacao,'terms',(SELECT json_agg(json_build_object(
      'maximumMilli',y.trimestre_total[t],'qualitativeMilli',y.trimestre_qualitativo[t],
      'firstAssessmentMilli',y.trimestre_avaliacao1[t]) ORDER BY t) FROM generate_series(1,3) t))`;
/** The database port gives a JSON column as text. */
export const yearPointsOfV1 = (json: unknown): YearPointsV1 =>
  yearPointsSchemaV1.parse(JSON.parse(String(json)));

/** SQL: the activities the school left ready in the year, and whether it already has a grade. */
export const YEAR_ACTIVITIES_SQL_V1 = `COALESCE((SELECT json_agg(json_build_object('term',a.trimestre,
    'position',a.posicao,'name',a.nome,'maximumMilli',a.maximo) ORDER BY a.trimestre,a.posicao)
  FROM gradebook.atividade_padrao a WHERE a.ano=y.ano),'[]'::json)`;
export const YEAR_GRADED_SQL_V1 = `EXISTS(SELECT 1 FROM gradebook.oferta o
  JOIN gradebook.instrumento i ON i.oferta_id=o.id
  JOIN gradebook.nota n ON n.instrumento_id=i.id AND n.valor IS NOT NULL WHERE o.ano=y.ano)`;

/** SQL: the first trimester with something already above what the points ($2) would give it: a grade
 * of an assessment, in the trimesters where they take the school's ($3), or of the parallel exam that
 * stands for both, a subject's activities together, or a trimester's total or recovery. */
const ABOVE_SQL_V1 = `WITH term AS (SELECT n::integer AS trimestre,(t->>'maximumMilli')::integer AS total,
    (t->>'qualitativeMilli')::integer AS activities,(t->>'firstAssessmentMilli')::integer AS first
  FROM jsonb_array_elements($2::text::jsonb->'terms') WITH ORDINALITY x(t,n))
  SELECT min(trimestre) AS above FROM (
    SELECT t.trimestre FROM term t JOIN gradebook.instrumento i ON i.trimestre=t.trimestre
        AND (i.slot=3 OR i.trimestre=ANY($3::text::integer[]))
      JOIN gradebook.oferta o ON o.id=i.oferta_id AND o.ano=$1
      JOIN gradebook.nota n ON n.instrumento_id=i.id
      WHERE n.valor>CASE i.slot WHEN 1 THEN t.first WHEN 2 THEN t.total-t.activities-t.first
        WHEN 3 THEN t.total-t.activities END
    UNION ALL
    SELECT t.trimestre FROM term t JOIN gradebook.instrumento i ON i.trimestre=t.trimestre AND i.slot>=11
      JOIN gradebook.oferta o ON o.id=i.oferta_id AND o.ano=$1
      GROUP BY t.trimestre,t.activities,o.id HAVING sum(i.maximo)>t.activities
    UNION ALL
    SELECT t.trimestre FROM gradebook.fechamento f JOIN gradebook.oferta o ON o.id=f.oferta_id AND o.ano=$1
      JOIN term t ON t.total<CASE t.trimestre WHEN 1 THEN GREATEST(f.am1_fonte,f.rec1)
        WHEN 2 THEN GREATEST(f.am2_fonte,f.rec2) ELSE GREATEST(f.am3_fonte,f.rec3) END) above`;
const column = (part: keyof YearPointsV1['terms'][number]) =>
  `ARRAY(SELECT (t->>'${part}')::integer FROM jsonb_array_elements($2::text::jsonb->'terms')
    WITH ORDINALITY x(t,n) ORDER BY n)`;

const same = (left: unknown, right: unknown) => JSON.stringify(left) === JSON.stringify(right);
/**
 * Saves the points of the year, who says what each assessment is worth and the activities it leaves
 * ready. The assessments of every subject follow the school's or, when each teacher says theirs, only
 * begin again from them where the two are no longer worth the same together. Everything is calculated
 * again with the new points. Under the year's lock.
 * shortcut: the last write wins, as in the other rules of the year; give it a version if two people
 * ever edit it at the same time.
 */
export async function savePointsV1(
  db: GradebookPostgresTransactionV1,
  ready: AssessmentNamesReadyV1,
  {
    year,
    points,
    assessmentsBySchool,
    activities,
  }: Extract<AssessmentNamesRequestV1, { operation: 'save-points' }>,
): Promise<AssessmentNamesResponseV1> {
  // The points of a year of workbooks are its workbooks'.
  if (!ready.gradesOnSite) return { contractVersion: 1, state: 'invalid-request' };
  const changed = !same(points, ready.points);
  if (changed || assessmentsBySchool !== ready.assessmentsBySchool) {
    const json = JSON.stringify(points);
    const retaken = points.terms.flatMap((term, index) =>
      assessmentsBySchool ||
      quantitativeMilliV1(term) !== quantitativeMilliV1(ready.points.terms[index]!)
        ? [index + 1]
        : [],
    );
    const terms = `{${retaken.join(',')}}`;
    const [row] = await db.query<{ above: 1 | 2 | 3 | null }>(ABOVE_SQL_V1, [year, json, terms]);
    if (row?.above) return { contractVersion: 1, state: 'conflict', term: row.above };
    await db.executeNative(
      `UPDATE gradebook.ano_letivo SET total_anual=$3,minimo_aprovacao=$4,
        trimestre_total=${column('maximumMilli')},
        trimestre_qualitativo=${column('qualitativeMilli')},
        trimestre_avaliacao1=${column('firstAssessmentMilli')},
        avaliacoes_da_escola=$5::integer::boolean WHERE ano=$1`,
      [
        year,
        json,
        points.annualMaximumMilli,
        points.minimumApprovalMilli,
        Number(assessmentsBySchool),
      ],
    );
    await db.executeNative(
      `UPDATE gradebook.instrumento i SET maximo=CASE i.slot WHEN 1 THEN y.trimestre_avaliacao1[i.trimestre]
          ELSE y.trimestre_total[i.trimestre]-y.trimestre_qualitativo[i.trimestre]-y.trimestre_avaliacao1[i.trimestre] END
        FROM gradebook.oferta o JOIN gradebook.ano_letivo y ON y.ano=o.ano
        WHERE i.oferta_id=o.id AND o.ano=$1 AND i.slot IN (1,2) AND i.trimestre=ANY($2::text::integer[])`,
      [year, terms],
    );
    await recordResetWriteV1(db, year, 'academic-policy', {
      changed: changed || assessmentsBySchool,
    });
  }
  if (!same(activities, ready.activities)) {
    await db.executeNative('DELETE FROM gradebook.atividade_padrao WHERE ano=$1', [year]);
    await db.executeNative(
      `INSERT INTO gradebook.atividade_padrao(ano,trimestre,posicao,nome,maximo)
      SELECT $1::smallint,x.term,x.position,x.name,x."maximumMilli" FROM ${ACTIVITIES_SQL_V1}`,
      [year, JSON.stringify(activities)],
    );
    await giveActivitiesV1(db, year, ready.activities, activities);
  }
  return { ...ready, points, assessmentsBySchool, activities };
}

const ACTIVITIES_SQL_V1 = `jsonb_to_recordset($2::text::jsonb)
  AS x(term smallint,position smallint,name text,"maximumMilli" integer)`;
/** SQL: a trimester (`x.term`) of the year ($1) that still takes grades. */
const TAKES_GRADES_SQL_V1 = `NOT EXISTS(SELECT 1 FROM gradebook.prazo_lancamento p
  WHERE p.ano=$1 AND p.trimestre BETWEEN x.term AND 3 AND p.fecha_em<${SCHOOL_TODAY_SQL_V1})`;
/**
 * What changed in the activities the school leaves ready goes to the subjects that already exist, in
 * the trimesters that still take grades. One that left goes from where nobody touched it; a new one
 * comes in where its place is free and the trimester still has the points for it: what the teacher
 * made, changed or took away stays as it is.
 */
async function giveActivitiesV1(
  db: GradebookPostgresTransactionV1,
  year: number,
  before: readonly ReadyActivityV1[],
  after: readonly ReadyActivityV1[],
): Promise<void> {
  const without = (list: readonly ReadyActivityV1[], other: readonly ReadyActivityV1[]) =>
    JSON.stringify(list.filter((item) => !other.some((one) => same(one, item))));
  const left = await db.executeNative(
    `DELETE FROM gradebook.instrumento i USING ${ACTIVITIES_SQL_V1},gradebook.oferta o
    WHERE o.ano=$1 AND i.oferta_id=o.id AND i.trimestre=x.term AND i.slot=10+x.position AND i.inicio IS NULL
      AND i.descricao IS NOT DISTINCT FROM x.name AND i.maximo IS NOT DISTINCT FROM x."maximumMilli"
      AND ${TAKES_GRADES_SQL_V1}
      AND NOT EXISTS(SELECT 1 FROM gradebook.nota n WHERE n.instrumento_id=i.id)`,
    [year, without(before, after)],
  );
  const come = await db.executeNative(
    `INSERT INTO gradebook.instrumento(oferta_id,trimestre,slot,maximo,descricao)
    SELECT o.id,x.term,10+x.position,x."maximumMilli",x.name FROM gradebook.oferta o CROSS JOIN ${ACTIVITIES_SQL_V1}
    JOIN gradebook.ano_letivo y ON y.ano=$1
    WHERE o.ano=$1 AND ${TAKES_GRADES_SQL_V1}
      AND COALESCE((SELECT sum(i.maximo) FROM gradebook.instrumento i
          WHERE i.oferta_id=o.id AND i.trimestre=x.term AND i.slot>10),0)
        +COALESCE((SELECT sum((n->>'maximumMilli')::integer) FROM jsonb_array_elements($2::text::jsonb) n
          WHERE (n->>'term')::integer=x.term),0)<=y.trimestre_qualitativo[x.term]
    ON CONFLICT(oferta_id,trimestre,slot) DO NOTHING`,
    [year, without(after, before)],
  );
  if (left.changes || come.changes)
    await recordResetWriteV1(db, year, 'academic-policy', { changed: true });
}
