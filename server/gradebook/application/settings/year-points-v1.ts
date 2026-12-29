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
import { recordClassChangesV1, type ActorV1 } from '../teachers/class-changes-v1';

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
 * stands for both, or a trimester's total or recovery. */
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
    SELECT t.trimestre FROM gradebook.fechamento f JOIN gradebook.oferta o ON o.id=f.oferta_id AND o.ano=$1
      JOIN term t ON t.total<CASE t.trimestre WHEN 1 THEN GREATEST(f.am1_fonte,f.rec1)
        WHEN 2 THEN GREATEST(f.am2_fonte,f.rec2) ELSE GREATEST(f.am3_fonte,f.rec3) END) above`;
const column = (part: keyof YearPointsV1['terms'][number]) =>
  `ARRAY(SELECT (t->>'${part}')::integer FROM jsonb_array_elements($2::text::jsonb->'terms')
    WITH ORDINALITY x(t,n) ORDER BY n)`;

const same = (left: unknown, right: unknown) => JSON.stringify(left) === JSON.stringify(right);
type TermNumberV1 = 1 | 2 | 3;
type ActivityFactV1 = {
  turma: number;
  oferta: number;
  trimestre: number;
  slot: number;
  nome: string | null;
  valor: number | null;
};
type HeldActivityV1 = ActivityFactV1 & { id: number; livre: number };
type ActivitiesPlanV1 = {
  gone: HeldActivityV1[];
  changed: { from: HeldActivityV1; to: ActivityFactV1 }[];
  born: ActivityFactV1[];
};
/** The plan of one subject in one trimester, from the activities it has (`rows`) and the ones the school
 * left ready there `before` and `after`. */
function planTermV1(
  rows: readonly HeldActivityV1[],
  before: readonly ActivityFactV1[],
  after: readonly ActivityFactV1[],
  { worth, isOpen }: { worth: number; isOpen: boolean },
): ActivitiesPlanV1 & { isAbove: boolean } {
  const gone: HeldActivityV1[] = [];
  const changed: ActivitiesPlanV1['changed'] = [];
  /** What the activities are worth together with the least and with all of what changes. */
  let [least, all] = [0, 0];
  for (const row of rows) {
    const to = row.livre === 1 ? after.find(({ slot }) => slot === row.slot) : row;
    if (!to) {
      gone.push(row);
      continue;
    }
    if (to.nome !== row.nome || to.valor !== row.valor) changed.push({ from: row, to });
    least += Math.min(row.valor ?? 0, to.valor ?? 0);
    all += to.valor ?? 0;
  }
  const taken = new Set([...before, ...rows].map(({ slot }) => slot));
  const born = isOpen ? after.filter(({ slot }) => !taken.has(slot)) : [];
  const fits = all + born.reduce((sum, { valor }) => sum + (valor ?? 0), 0) <= worth;
  return {
    isAbove: least > worth,
    gone,
    changed: changed.filter(({ from, to }) => fits || (to.valor ?? 0) <= (from.valor ?? 0)),
    born: fits ? born : [],
  };
}
/**
 * How the subjects that already exist get the activities the school leaves ready, in the trimesters
 * that still take grades. Only one the teacher never touched, without a day or a grade, goes away or
 * becomes the new one; one that is new comes in where its place is free. What the teacher made, changed
 * or took away stays as it is, and where that leaves no room for more points there is nothing more.
 * `above` is the first trimester where the activities of some subject would be over what it gives them.
 */
async function planActivitiesV1(
  db: GradebookPostgresTransactionV1,
  year: number,
  points: YearPointsV1,
  before: readonly ReadyActivityV1[],
  after: readonly ReadyActivityV1[],
): Promise<ActivitiesPlanV1 & { above: TermNumberV1 | null }> {
  const offers = await db.query<{ oferta: number; turma: number }>(
    'SELECT id AS oferta,turma_id AS turma FROM gradebook.oferta WHERE ano=$1',
    [year],
  );
  const held = await db.query<HeldActivityV1>(
    `SELECT i.id,o.turma_id AS turma,o.id AS oferta,i.trimestre,i.slot,i.descricao AS nome,i.maximo AS valor,
      (i.inicio IS NULL AND NOT EXISTS(SELECT 1 FROM gradebook.nota n WHERE n.instrumento_id=i.id)
        AND NOT EXISTS(SELECT 1 FROM gradebook.prazo_lancamento p WHERE p.ano=$1 AND p.trimestre BETWEEN i.trimestre AND 3
          AND p.fecha_em<${SCHOOL_TODAY_SQL_V1}))::int AS livre
    FROM gradebook.oferta o JOIN gradebook.instrumento i ON i.oferta_id=o.id AND i.slot>10 WHERE o.ano=$1`,
    [year],
  );
  const closed = await db.query<{ last: number | null }>(
    `SELECT max(trimestre)::int AS last FROM gradebook.prazo_lancamento
    WHERE ano=$1 AND trimestre<=3 AND fecha_em<${SCHOOL_TODAY_SQL_V1}`,
    [year],
  );
  const own = new Map<string, HeldActivityV1[]>();
  for (const row of held) {
    const key = `${row.oferta} ${row.trimestre}`;
    own.set(key, [...(own.get(key) ?? []), row]);
  }
  const plan: ActivitiesPlanV1 = { gone: [], changed: [], born: [] };
  const above: TermNumberV1[] = [];
  for (const { oferta, turma } of offers)
    for (const term of [1, 2, 3] as const) {
      const ofTerm = (list: readonly ReadyActivityV1[]) =>
        list
          .filter((item) => item.term === term)
          .map(({ position, name, maximumMilli }) => ({
            turma,
            oferta,
            trimestre: term,
            slot: 10 + position,
            nome: name,
            valor: maximumMilli,
          }));
      const { isAbove, gone, changed, born } = planTermV1(
        own.get(`${oferta} ${term}`) ?? [],
        ofTerm(before),
        ofTerm(after),
        {
          worth: points.terms[term - 1]!.qualitativeMilli,
          isOpen: term > (closed[0]?.last ?? 0),
        },
      );
      if (isAbove) above.push(term);
      plan.gone.push(...gone);
      plan.changed.push(...changed);
      plan.born.push(...born);
    }
  return { ...plan, above: above.length ? (Math.min(...above) as TermNumberV1) : null };
}
/** SQL: a list of activities ($1). */
const ACTIVITY_LIST_SQL_V1 = `jsonb_to_recordset($1::text::jsonb)
  AS x(id integer,oferta integer,trimestre smallint,slot smallint,nome text,valor integer)`;
/** Whether any subject changed. Each one has it in the history of its class. */
async function writeActivitiesV1(
  db: GradebookPostgresTransactionV1,
  { gone, changed, born }: ActivitiesPlanV1,
  actor: ActorV1,
): Promise<boolean> {
  if (gone.length + changed.length + born.length === 0) return false;
  await db.executeNative(
    `DELETE FROM gradebook.instrumento i USING ${ACTIVITY_LIST_SQL_V1} WHERE i.id=x.id`,
    [JSON.stringify(gone)],
  );
  await db.executeNative(
    `UPDATE gradebook.instrumento i SET descricao=x.nome,maximo=x.valor FROM ${ACTIVITY_LIST_SQL_V1} WHERE i.id=x.id`,
    [JSON.stringify(changed.map(({ from, to }) => ({ ...to, id: from.id })))],
  );
  const { rows } = await db.executeNative<{ id: number; oferta: number; place: string }>(
    `INSERT INTO gradebook.instrumento(oferta_id,trimestre,slot,descricao,maximo)
    SELECT x.oferta,x.trimestre,x.slot,x.nome,x.valor FROM ${ACTIVITY_LIST_SQL_V1}
    RETURNING id,oferta_id||' '||trimestre||' '||slot AS place`,
    [JSON.stringify(born)],
  );
  const ids = new Map(rows.map(({ id, place }) => [place, Number(id)]));
  const was = (item: ActivityFactV1 | null) =>
    item && { nome: item.nome, valor: item.valor, inicio: null, fim: null };
  const recorded = (from: HeldActivityV1 | null, to: ActivityFactV1 | null) => {
    const { turma, oferta, trimestre, slot } = (from ?? to)!;
    return {
      classId: turma,
      offerId: oferta,
      term: trimestre as TermNumberV1,
      part: from?.id ?? ids.get(`${oferta} ${trimestre} ${slot}`)!,
      kind: 'atividade' as const,
      before: was(from),
      after: was(to),
    };
  };
  await recordClassChangesV1(db, actor, [
    ...gone.map((from) => recorded(from, null)),
    ...changed.map(({ from, to }) => recorded(from, to)),
    ...born.map((to) => recorded(null, to)),
  ]);
  return true;
}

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
  actor: ActorV1,
): Promise<AssessmentNamesResponseV1> {
  // The points of a year of workbooks are its workbooks'.
  if (!ready.gradesOnSite) return { contractVersion: 1, state: 'invalid-request' };
  const changed = !same(points, ready.points);
  const plan = await planActivitiesV1(db, year, points, ready.activities, activities);
  if (changed || assessmentsBySchool !== ready.assessmentsBySchool) {
    const json = JSON.stringify(points);
    const retaken = points.terms.flatMap((term, index) =>
      assessmentsBySchool ||
      quantitativeMilliV1(term) !== quantitativeMilliV1(ready.points.terms[index]!)
        ? [index + 1]
        : [],
    );
    const terms = `{${retaken.join(',')}}`;
    const [row] = await db.query<{ above: TermNumberV1 | null }>(ABOVE_SQL_V1, [year, json, terms]);
    const above = [row?.above, plan.above].flatMap((term) => term ?? []).sort((a, b) => a - b)[0];
    if (above) return { contractVersion: 1, state: 'conflict', term: above };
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
      `WITH worth AS (SELECT i.id,o.turma_id,i.oferta_id,i.trimestre,i.slot,i.maximo AS antes,
          CASE i.slot WHEN 1 THEN y.trimestre_avaliacao1[i.trimestre]
            ELSE y.trimestre_total[i.trimestre]-y.trimestre_qualitativo[i.trimestre]-y.trimestre_avaliacao1[i.trimestre] END AS depois
        FROM gradebook.oferta o JOIN gradebook.ano_letivo y ON y.ano=o.ano JOIN gradebook.instrumento i ON i.oferta_id=o.id
        WHERE o.ano=$1 AND i.slot IN (1,2) AND i.trimestre=ANY($2::text::integer[])),
      saved AS (UPDATE gradebook.instrumento i SET maximo=w.depois FROM worth w WHERE i.id=w.id)
      INSERT INTO gradebook.turma_mudanca(turma_id,oferta_id,trimestre,tipo,antes,depois,por,nome)
      SELECT turma_id,oferta_id,trimestre,'avaliacoes',${bothOfV1('antes')},${bothOfV1('depois')},$3::uuid,$4
      FROM worth GROUP BY turma_id,oferta_id,trimestre HAVING bool_or(antes IS DISTINCT FROM depois)`,
      [year, terms, actor.oid, actor.name],
    );
    await recordResetWriteV1(db, year, 'academic-policy', {
      changed: changed || assessmentsBySchool,
    });
  }
  if (!same(activities, ready.activities)) {
    await db.executeNative('DELETE FROM gradebook.atividade_padrao WHERE ano=$1', [year]);
    await db.executeNative(
      `INSERT INTO gradebook.atividade_padrao(ano,trimestre,posicao,nome,maximo)
      SELECT $1::smallint,x.term,x.position,x.name,x."maximumMilli" FROM jsonb_to_recordset($2::text::jsonb)
        AS x(term smallint,position smallint,name text,"maximumMilli" integer)`,
      [year, JSON.stringify(activities)],
    );
  }
  if (await writeActivitiesV1(db, plan, actor))
    await recordResetWriteV1(db, year, 'academic-policy', { changed: true });
  return { ...ready, points, assessmentsBySchool, activities };
}
/** SQL: what the two assessments of a subject were or are worth, as the history of the class keeps it. */
const bothOfV1 = (worth: 'antes' | 'depois') =>
  `jsonb_build_object('primeira',max(${worth}) FILTER (WHERE slot=1),'segunda',max(${worth}) FILTER (WHERE slot=2))`;
