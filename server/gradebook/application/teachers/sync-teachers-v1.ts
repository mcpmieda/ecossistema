import { normalizeStudentNameV1 } from '../../../../shared/student-identity/reconciliation-normalization-v1';
import type { TeacherAccountV1 } from '../../../platform/groups/teachers-group-v1';
import type { GradebookPostgresTransactionV1 } from '../../persistence/postgres/postgres-database-v1';
import { recordResetWriteV1 } from '../../../student-portal/integration/year-reset/writer-v1';
import { SCHOOL_TODAY_SQL_V1 } from '../school-year-v1';
import { everybodyOfV1 } from './agenda-v1';
import { holderOfV1, offersOfGridV1, type ClassGridV1 } from './school-grid-v1';

type TxV1 = GradebookPostgresTransactionV1;
type Row = Record<string, unknown>;

/** Who teaches a subject the Smecel names nobody for: every line of a class needs somebody. */
export const NOBODY_V1 = 'SEM PROFESSOR';

/** The accounts of the group as they are now. Who left it loses the access; an empty answer says
 * nothing, as a group that could not be read. */
export async function syncAccountsV1(
  tx: TxV1,
  staff: readonly TeacherAccountV1[] | null,
): Promise<void> {
  if (!staff?.length) return;
  const people = JSON.stringify(staff);
  await tx.executeNative(
    `INSERT INTO gradebook.professor_conta AS c(oid,nome,email)
    SELECT x.id,btrim(x.name),x.email FROM jsonb_to_recordset($1::text::jsonb) AS x(id uuid,name text,email text)
    ON CONFLICT(oid) DO UPDATE SET nome=EXCLUDED.nome,email=EXCLUDED.email,no_grupo=true
      WHERE (c.nome,c.email,c.no_grupo) IS DISTINCT FROM (EXCLUDED.nome,EXCLUDED.email,true)`,
    [people],
  );
  await tx.executeNative(
    `UPDATE gradebook.professor_conta SET no_grupo=false,acesso=false WHERE no_grupo
      AND oid NOT IN (SELECT x.id FROM jsonb_to_recordset($1::text::jsonb) AS x(id uuid))`,
    [people],
  );
}

export async function classGridsV1(tx: TxV1, year: number): Promise<ClassGridV1[]> {
  const rows = await tx.query<Row>(
    `SELECT s.class_id,v.lessons_json::text AS lessons,s.teachers_json::text AS teachers
    FROM attendance.schedule_state_v2 s JOIN attendance.schedule_version_v2 v ON v.id=s.current_version_id
    WHERE s.academic_year=$1 ORDER BY s.class_id`,
    [year],
  );
  return rows.map((row) => ({
    classId: Number(row.class_id),
    lessons: JSON.parse(String(row.lessons)) as ClassGridV1['lessons'],
    teachers:
      row.teachers === null ? null : (JSON.parse(String(row.teachers)) as ClassGridV1['teachers']),
  }));
}

/** The teachers of the grids, and the account of each when one name is of one person on both sides.
 * A link already made is left alone. */
export async function syncSmecelTeachersV1(tx: TxV1, grids: readonly ClassGridV1[]): Promise<void> {
  const names = new Map(
    grids.flatMap(({ teachers }) => (teachers ?? []).map((item) => [item.sourceId, item.name])),
  );
  if (!names.size) return;
  await tx.executeNative(
    `INSERT INTO gradebook.professor_smecel AS s(codigo,nome)
    SELECT x.code,btrim(x.name) FROM jsonb_to_recordset($1::text::jsonb) AS x(code text,name text)
    ON CONFLICT(codigo) DO UPDATE SET nome=EXCLUDED.nome WHERE s.nome<>EXCLUDED.nome`,
    [JSON.stringify([...names].map(([code, name]) => ({ code, name })))],
  );
  const smecel = await tx.query<Row>(
    'SELECT codigo,nome,oid::text FROM gradebook.professor_smecel',
    [],
  );
  const accounts = await tx.query<Row>(
    'SELECT oid::text,nome FROM gradebook.professor_conta WHERE no_grupo',
    [],
  );
  const by = (rows: readonly Row[], name: string) =>
    rows.filter((row) => normalizeStudentNameV1(String(row.nome)) === name);
  const linked = new Set(smecel.map((row) => row.oid));
  const links = smecel.flatMap((row) => {
    if (row.oid !== null) return [];
    const name = normalizeStudentNameV1(String(row.nome));
    const [account, another] = by(accounts, name);
    if (!account || another || linked.has(account.oid) || by(smecel, name).length > 1) return [];
    return [{ code: row.codigo, oid: account.oid }];
  });
  if (!links.length) return;
  await tx.executeNative(
    `UPDATE gradebook.professor_smecel s SET oid=x.oid
    FROM jsonb_to_recordset($1::text::jsonb) AS x(code text,oid uuid) WHERE s.codigo=x.code AND s.oid IS NULL`,
    [JSON.stringify(links)],
  );
}

type HeldV1 = {
  offerId: number;
  classId: number;
  subject: string;
  code: string | null;
  used: boolean;
};
async function heldOffersV1(tx: TxV1, year: number): Promise<HeldV1[]> {
  const rows = await tx.query<Row>(
    `SELECT o.id,o.turma_id,d.nome AS subject,p.smecel_codigo AS code,
      (EXISTS(SELECT 1 FROM gradebook.instrumento i JOIN gradebook.nota n ON n.instrumento_id=i.id WHERE i.oferta_id=o.id)
        OR EXISTS(SELECT 1 FROM gradebook.fechamento f WHERE f.oferta_id=o.id)
        OR EXISTS(SELECT 1 FROM gradebook.nota_mudanca m WHERE m.oferta_id=o.id)
        OR EXISTS(SELECT 1 FROM gradebook.instrumento a WHERE a.oferta_id=o.id AND a.inicio IS NOT NULL))::int AS used
    FROM gradebook.oferta o JOIN gradebook.disciplina d ON d.id=o.disciplina_id
    JOIN gradebook.professor p ON p.id=o.professor_id WHERE o.ano=$1`,
    [year],
  );
  return rows.map((row) => ({
    offerId: Number(row.id),
    classId: Number(row.turma_id),
    subject: String(row.subject),
    code: row.code === null ? null : String(row.code),
    used: Number(row.used) === 1,
  }));
}

/** SQL: the teachers of a year ($1) whose name is not the Smecel's, and that name. Two of the same name are
 * told apart by their code. */
const NAMES_SQL_V1 = `SELECT * FROM (SELECT p.id,p.nome AS antes,CASE WHEN EXISTS(
    SELECT 1 FROM gradebook.professor o LEFT JOIN gradebook.professor_smecel x ON x.codigo=o.smecel_codigo
    WHERE o.ano=p.ano AND o.id<>p.id AND lower(btrim(s.nome)) IN (lower(btrim(o.nome)),lower(btrim(x.nome))))
  THEN upper(btrim(s.nome))||' ('||s.codigo||')' ELSE upper(btrim(s.nome)) END AS nome
  FROM gradebook.professor p JOIN gradebook.professor_smecel s ON s.codigo=p.smecel_codigo
  WHERE p.ano=$1) names WHERE antes<>nome`;

type OfferPlanV1 = {
  readonly wanted: { classId: number; subject: string; code: string | null }[];
  /** Out of the grid of a class that was read, and without a grade. */
  readonly gone: { offerId: number; classId: number }[];
  readonly changed: boolean;
};
/** What the gradebook has to become for the subjects of the year to be the Smecel's. */
export async function planOffersV1(
  tx: TxV1,
  year: number,
  grids: readonly ClassGridV1[],
): Promise<OfferPlanV1> {
  const held = await heldOffersV1(tx, year);
  const at = new Map(held.map((offer) => [`${offer.classId} ${offer.subject}`, offer]));
  const read = grids.filter(({ teachers }) => teachers !== null);
  const wanted = read.flatMap((grid) =>
    offersOfGridV1(grid).map(({ subject, codes }) => ({
      classId: grid.classId,
      subject,
      code: holderOfV1(codes, at.get(`${grid.classId} ${subject}`)?.code ?? null),
    })),
  );
  const names = new Set(wanted.map(({ classId, subject }) => `${classId} ${subject}`));
  const classes = new Set(read.map(({ classId }) => classId));
  const gone = held.filter(
    ({ classId, subject, used }) =>
      !used && classes.has(classId) && !names.has(`${classId} ${subject}`),
  );
  const renamed = await tx.query<Row>(`SELECT 1 AS one FROM (${NAMES_SQL_V1}) x LIMIT 1`, [year]);
  const changed =
    gone.length + renamed.length > 0 ||
    wanted.some(({ classId, subject, code }) => {
      const offer = at.get(`${classId} ${subject}`);
      return !offer || offer.code !== code;
    });
  return { wanted, gone, changed };
}

/**
 * Gives every class the subjects of its grid, each with its assessments in the three trimesters. A
 * teacher who changes only changes whose the subject is: its grades stay. Under the year's lock.
 */
export async function writeOffersV1(tx: TxV1, year: number): Promise<void> {
  const plan = await planOffersV1(tx, year, await classGridsV1(tx, year));
  if (!plan.changed) return;
  const wanted = JSON.stringify(plan.wanted);
  const from = `jsonb_to_recordset($2::text::jsonb) AS x("classId" integer,subject text,code text)`;
  await tx.executeNative(
    `INSERT INTO gradebook.disciplina(ano,nome) SELECT DISTINCT $1::smallint,x.subject FROM ${from}
    ON CONFLICT DO NOTHING`,
    [year, wanted],
  );
  // Each comes in with the code, which no other has, and then everybody gets the name of the Smecel.
  await tx.executeNative(
    `INSERT INTO gradebook.professor(ano,nome,smecel_codigo)
    SELECT $1::smallint,upper(btrim(s.nome))||' ('||s.codigo||')',s.codigo
    FROM gradebook.professor_smecel s WHERE s.codigo IN (SELECT x.code FROM ${from})
      AND NOT EXISTS(SELECT 1 FROM gradebook.professor p WHERE p.ano=$1 AND p.smecel_codigo=s.codigo)`,
    [year, wanted],
  );
  await tx.executeNative(
    `UPDATE gradebook.professor p SET nome=x.nome FROM (${NAMES_SQL_V1}) x WHERE p.id=x.id`,
    [year],
  );
  await tx.executeNative(
    `INSERT INTO gradebook.professor(ano,nome) SELECT $1::smallint,'${NOBODY_V1}'
    WHERE EXISTS(SELECT 1 FROM ${from} WHERE x.code IS NULL) ON CONFLICT DO NOTHING`,
    [year, wanted],
  );
  const offers = `SELECT x."classId" AS turma_id,d.id AS disciplina_id,p.id AS professor_id FROM ${from}
    JOIN gradebook.disciplina d ON d.ano=$1 AND d.nome=x.subject
    JOIN gradebook.professor p ON p.ano=$1 AND (p.smecel_codigo=x.code OR (x.code IS NULL AND p.nome='${NOBODY_V1}'))`;
  await tx.executeNative(
    `UPDATE gradebook.oferta o SET professor_id=w.professor_id FROM (${offers}) w
    WHERE o.ano=$1 AND o.turma_id=w.turma_id AND o.disciplina_id=w.disciplina_id AND o.professor_id<>w.professor_id`,
    [year, wanted],
  );
  const { rows: born } = await tx.executeNative<{ id: number; turma_id: number }>(
    `INSERT INTO gradebook.oferta(ano,turma_id,disciplina_id,professor_id)
    SELECT $1::smallint,w.turma_id,w.disciplina_id,w.professor_id FROM (${offers}) w
    WHERE NOT EXISTS(SELECT 1 FROM gradebook.oferta o WHERE o.turma_id=w.turma_id AND o.disciplina_id=w.disciplina_id)
    RETURNING id,turma_id`,
    [year, wanted],
  );
  await dropOffersV1(
    tx,
    plan.gone.map(({ offerId }) => offerId),
  );
  // Whose a subject is, no student sees.
  if (!born.length && !plan.gone.length) return recordResetWriteV1(tx, year, 'marks');
  await tx.executeNative(
    `INSERT INTO gradebook.instrumento(oferta_id,trimestre,slot,maximo)
    SELECT o.id,t,s,CASE s WHEN 1 THEN y.trimestre_avaliacao1[t]
      WHEN 2 THEN y.trimestre_total[t]-y.trimestre_qualitativo[t]-y.trimestre_avaliacao1[t] END
    FROM gradebook.oferta o JOIN gradebook.ano_letivo y ON y.ano=o.ano
    CROSS JOIN generate_series(1,3) t CROSS JOIN generate_series(1,3) s WHERE o.ano=$1
    ON CONFLICT(oferta_id,trimestre,slot) DO NOTHING`,
    [year],
  );
  // The activities the school left ready, in the subjects just born and the trimesters still to close.
  await tx.executeNative(
    `INSERT INTO gradebook.instrumento(oferta_id,trimestre,slot,maximo,descricao)
    SELECT b.value::integer,a.trimestre,10+a.posicao,a.maximo,a.nome
    FROM jsonb_array_elements_text($2::text::jsonb) b CROSS JOIN gradebook.atividade_padrao a
    WHERE a.ano=$1 AND NOT EXISTS(SELECT 1 FROM gradebook.prazo_lancamento p WHERE p.ano=$1
      AND p.trimestre BETWEEN a.trimestre AND 3 AND p.fecha_em<${SCHOOL_TODAY_SQL_V1})`,
    [year, JSON.stringify(born.map(({ id }) => id))],
  );
  const studentIds = await everybodyOfV1(tx, [
    ...born.map((offer) => offer.turma_id),
    ...plan.gone.map(({ classId }) => classId),
  ]);
  await recordResetWriteV1(tx, year, 'marks', { changed: studentIds.length > 0, studentIds });
  await tx.executeNative('ANALYZE gradebook.oferta,gradebook.instrumento', []);
}

/** Subjects without any grade. */
export async function dropOffersV1(tx: TxV1, offers: readonly number[]): Promise<void> {
  if (!offers.length) return;
  const ids = 'SELECT value::integer FROM jsonb_array_elements_text($1::text::jsonb)';
  const list = JSON.stringify(offers);
  await tx.executeNative(`DELETE FROM gradebook.instrumento WHERE oferta_id IN (${ids})`, [list]);
  await tx.executeNative(`DELETE FROM gradebook.oferta WHERE id IN (${ids})`, [list]);
}
export const unusedOffersV1 = async (tx: TxV1, year: number) =>
  (await heldOffersV1(tx, year)).filter(({ used }) => !used).map(({ offerId }) => offerId);
