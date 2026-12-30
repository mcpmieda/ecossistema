import { normalizeStudentNameV1 } from '../../../shared/student-identity/reconciliation-normalization-v1';
import {
  SCHOOL_TODAY_SQL_V1,
  schoolYearStartedSqlV1,
} from '../../gradebook/application/school-year-v1';
import {
  rollCallV1,
  WENT_TO_V1,
  type NamedRollLineV1,
  type RollLineV1,
  type StudentPlaceV1,
} from './roll-call-v1';
import { boolV1, ReconciliationConflictV1, type TxV1 } from './storage-v1';

/*
 * From 2027 on there is no Relação: applying the Smecel report puts each student of the year in a
 * class, with a number (docs/student-identity/RECONCILIATION_V1.md).
 */

const ENROLLED_V1 = 'MATRICULADO';
/** The situations of the Smecel, by how the student left the school (null while studying). */
const SITUATIONS_V1: ReadonlyMap<string, number | null> = new Map([
  [ENROLLED_V1, null],
  ['DESISTENTE', 3],
  ['TRANSFERIDO', 4],
  ['FALECIDO', 5],
]);
/** Undefined for a situation the school does not know. */
export const reportSituationV1 = (status: string) =>
  SITUATIONS_V1.get(normalizeStudentNameV1(status));

/** Opens the classes a report brings. */
export async function openClassesV1(tx: TxV1, batchId: string): Promise<void> {
  // "7A 2027 - MATUTINO" is the class 7A, "7º ANO A". It begins in the room the 7A had the year before
  // (BN-DEC-158), which in the other shift may be another class's.
  await tx.executeNative(
    `INSERT INTO gradebook.turma(ano,codigo,nome,etapa,turno,sala)
    SELECT DISTINCT r.academic_year,left(r.class_key,2),r.stage||'º ANO '||substr(r.class_key,2,1),r.stage,r.shift_key,b.sala
    FROM gradebook.student_report_pending_row_v1 r
    LEFT JOIN gradebook.turma b ON b.ano=r.academic_year-1 AND upper(btrim(b.codigo))=left(r.class_key,2)
      AND left(b.turno,1)=left(r.shift_key,1)
    WHERE r.batch_id=$1::uuid
    ON CONFLICT(ano,upper(btrim(codigo))) DO UPDATE SET turno=EXCLUDED.turno WHERE turma.turno<>EXCLUDED.turno`,
    [batchId],
  );
  await tx.executeNative(
    `UPDATE gradebook.student_report_pending_row_v1 r SET gradebook_class_id=t.id
    FROM gradebook.turma t WHERE r.batch_id=$1::uuid AND t.ano=r.academic_year AND t.codigo=left(r.class_key,2)`,
    [batchId],
  );
}

/** Enrols in the year everybody the rows of a batch name, already known or new. */
export async function enrolStudentsV1(tx: TxV1, batchId: string): Promise<void> {
  // Who already studied here keeps the same UID, and with it the photo and the history; and, from the
  // year before, the school's mark (in 2026 it is the Relação's).
  await tx.executeNative(
    `INSERT INTO gradebook.aluno(ano,nome,student_uid,marca_escola,marca_escola_por,marca_escola_em)
    SELECT DISTINCT ON(r.target_uid) r.academic_year,r.name,r.target_uid,COALESCE(b.marca_escola,v.situacao),b.marca_escola_por,b.marca_escola_em
    FROM gradebook.student_report_pending_row_v1 r
    LEFT JOIN gradebook.aluno b ON b.student_uid=r.target_uid AND b.ano=r.academic_year-1
    LEFT JOIN gradebook.vinculo v ON v.aluno_id=b.id AND v.situacao IN (1,2)
    WHERE r.batch_id=$1::uuid AND r.target_uid IS NOT NULL
      AND NOT EXISTS(SELECT 1 FROM gradebook.aluno a WHERE a.ano=r.academic_year AND a.student_uid=r.target_uid)
    ORDER BY r.target_uid,r.selected_profile DESC,r.source_row`,
    [batchId],
  );
  // A new student gets the UID from the database, for every row with the same four data.
  await tx.executeNative(
    `WITH person AS (
      SELECT nextval(pg_get_serial_sequence('gradebook.aluno','id'))::integer AS id,academic_year,name,name_key,birth_date,inep_key,filiation1_key
      FROM gradebook.student_report_pending_row_v1 WHERE batch_id=$1::uuid AND target_rule='new_student' AND selected_profile
    ), student AS (
      INSERT INTO gradebook.aluno(id,ano,nome) SELECT id,academic_year,name FROM person RETURNING id,student_uid
    )
    UPDATE gradebook.student_report_pending_row_v1 r SET target_uid=student.student_uid FROM person JOIN student USING(id)
    WHERE r.batch_id=$1::uuid AND r.target_rule='new_student' AND r.name_key=person.name_key AND r.birth_date=person.birth_date
      AND r.inep_key IS NOT DISTINCT FROM person.inep_key AND r.filiation1_key IS NOT DISTINCT FROM person.filiation1_key`,
    [batchId],
  );
}

/** Every line of the class rolls of the year. */
export async function rollLinesV1(tx: TxV1, year: number): Promise<NamedRollLineV1[]> {
  const rows = await tx.query(
    `SELECT v.turma_id,v.numero,v.aluno_id,v.situacao,v.turma_relacionada_id,a.nome
    FROM gradebook.vinculo v JOIN gradebook.aluno a ON a.id=v.aluno_id WHERE v.ano=$1 ORDER BY v.turma_id,v.numero`,
    [year],
  );
  return rows.map((r) => ({
    classId: Number(r.turma_id),
    number: Number(r.numero),
    studentId: Number(r.aluno_id),
    situation: r.situacao === null ? null : Number(r.situacao),
    relatedClassId: r.turma_relacionada_id === null ? null : Number(r.turma_relacionada_id),
    name: String(r.nome),
  }));
}

/** Writes the rolls of the year as they are `after`; a line that did not change is left alone. */
export async function writeRollV1(
  tx: TxV1,
  year: number,
  before: readonly RollLineV1[],
  after: readonly RollLineV1[],
): Promise<void> {
  const key = (line: RollLineV1) =>
    [line.classId, line.number, line.studentId, line.situation, line.relatedClassId].join(':');
  const written = new Set(before.map(key));
  const kept = new Set(after.map(key));
  // Deleted before the new ones: a number in a class, and a student's current line, are unique.
  await tx.executeNative(
    `DELETE FROM gradebook.vinculo v USING jsonb_to_recordset($1::text::jsonb) AS x("classId" integer,number smallint)
    WHERE v.turma_id=x."classId" AND v.numero=x.number`,
    [JSON.stringify(before.filter((line) => !kept.has(key(line))))],
  );
  await tx.executeNative(
    `INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id,situacao,turma_relacionada_id)
    SELECT $1::smallint,x."classId",x.number,x."studentId",x.situation,x."relatedClassId" FROM jsonb_to_recordset($2::text::jsonb)
      AS x("classId" integer,number smallint,"studentId" integer,situation smallint,"relatedClassId" integer)`,
    [year, JSON.stringify(after.filter((line) => !written.has(key(line))))],
  );
}

/** SQL: "Não estuda aqui" is about the student, whichever registration of the year it was said on. */
export const notStudyingSqlV1 = (year: string, studentUid: string) =>
  `EXISTS(SELECT 1 FROM gradebook.student_source_link_v1 said JOIN gradebook.student_source_record_v1 kept ON kept.id=said.source_id
    WHERE said.academic_year=${year} AND said.student_uid=${studentUid} AND kept.smecel_only)`;
/** SQL: the same, of a registration (`r`) and the student it is linked to, if any (`l`). */
export const NOT_STUDYING_REGISTRATION_SQL_V1 = `(r.smecel_only OR ${notStudyingSqlV1('l.academic_year', 'l.student_uid')})`;

/**
 * Where the report has each student: the registration of the current report first, then the one
 * still enrolled, then the last enrolment. Who has none (separated), or does not study here, has no
 * place.
 */
async function reportPlacesV1(
  tx: TxV1,
  year: number,
  lines: readonly RollLineV1[],
): Promise<StudentPlaceV1[]> {
  const registrations = await tx.query(
    `SELECT DISTINCT ON(a.id) a.id,a.nome,a.marca_escola,c.gradebook_class_id AS class_id,o.status,(r.review_required OR l.review_required) AS in_review,
      bool_or(r.smecel_only) OVER (PARTITION BY a.id) AS not_studying
    FROM gradebook.student_source_link_v1 l JOIN gradebook.aluno a ON a.ano=l.academic_year AND a.student_uid=l.student_uid
    JOIN gradebook.student_source_record_v1 r ON r.id=l.source_id
    JOIN gradebook.student_source_observation_v1 o ON o.id=r.current_observation_id
    JOIN gradebook.student_report_class_v1 c ON c.id=o.report_class_id
    JOIN gradebook.student_reconciliation_scope_v1 s ON s.academic_year=l.academic_year
    WHERE l.academic_year=$1
    ORDER BY a.id,r.last_batch_id IS DISTINCT FROM s.current_batch_id,o.status_key<>'${ENROLLED_V1}',o.enrolled_at DESC NULLS LAST,r.id`,
    [year],
  );
  const current = new Map(
    lines.filter((line) => line.situation !== WENT_TO_V1).map((line) => [line.studentId, line]),
  );
  return registrations.flatMap((registration) => {
    if (boolV1(registration.not_studying)) return [];
    const studentId = Number(registration.id);
    const name = String(registration.nome);
    const mark = registration.marca_escola === null ? null : Number(registration.marca_escola);
    if (!boolV1(registration.in_review)) {
      const left = reportSituationV1(String(registration.status)) ?? null;
      return [{ studentId, name, classId: Number(registration.class_id), left, mark }];
    }
    // A registration under review says nothing yet: the student keeps the place of before.
    const line = current.get(studentId);
    if (!line) return [];
    const left = [...SITUATIONS_V1.values()].includes(line.situation) ? line.situation : null;
    return [{ studentId, name, classId: line.classId, left, mark }];
  });
}

/** The numbers stop moving on the first school day of the calendar, or with the first grade. */
async function classesStartedV1(tx: TxV1, year: number): Promise<boolean> {
  const [row] = await tx.query(
    `SELECT ${schoolYearStartedSqlV1('$1')} OR EXISTS(
      SELECT 1 FROM gradebook.oferta o JOIN gradebook.instrumento i ON i.oferta_id=o.id
      JOIN gradebook.nota n ON n.instrumento_id=i.id AND n.valor IS NOT NULL WHERE o.ano=$1) AS started`,
    [year],
  );
  return boolV1(row?.started);
}

/** Whether any of these students has a grade, a closing or something of the Conselho. The blank cell
 * of a workbook is a row without a grade. */
async function haveGradesV1(tx: TxV1, studentIds: readonly number[]): Promise<boolean> {
  const [row] = await tx.query(
    `WITH student AS (SELECT value::integer AS aluno_id FROM jsonb_array_elements_text($1::text::jsonb))
    SELECT EXISTS(SELECT 1 FROM gradebook.nota JOIN student USING(aluno_id) WHERE valor IS NOT NULL)
      OR EXISTS(SELECT 1 FROM gradebook.fechamento JOIN student USING(aluno_id))
      OR EXISTS(SELECT 1 FROM gradebook.conselho_decisao JOIN student USING(aluno_id))
      OR EXISTS(SELECT 1 FROM gradebook.conselho_votacao JOIN student USING(aluno_id)) AS found`,
    [JSON.stringify(studentIds)],
  );
  return boolV1(row?.found);
}

/** Writes the name, the class and the number of every student of the year as the report has them. */
export async function placeStudentsV1(tx: TxV1, year: number): Promise<void> {
  await tx.executeNative(
    `UPDATE gradebook.aluno a SET nome=o.name
    FROM gradebook.student_report_profile_v1 p JOIN gradebook.student_source_observation_v1 o ON o.id=p.observation_id
    WHERE a.ano=$1 AND p.academic_year=a.ano AND p.student_uid=a.student_uid AND NOT p.review_required AND a.nome<>o.name`,
    [year],
  );
  const before = await rollLinesV1(tx, year);
  const places = await reportPlacesV1(tx, year, before);
  const placed = new Set(places.map((place) => place.studentId));
  const leaving = before.map((line) => line.studentId).filter((id) => !placed.has(id));
  if (leaving.length > 0 && (await haveGradesV1(tx, leaving)))
    throw new ReconciliationConflictV1(
      'conflict',
      'O aluno já tem notas neste ano e não pode sair da turma.',
    );
  const started = await classesStartedV1(tx, year);
  const after = rollCallV1(before, places, started);
  await writeRollV1(tx, year, before, after);
  if (started) await recordEntriesV1(tx, before, after);
}

/** Who came into another class, or into the school, with the lessons already going: the teacher of the
 * class they left still types what is missing until that trimester closes. Nobody comes into a class
 * that gets its first roll. */
async function recordEntriesV1(
  tx: TxV1,
  before: readonly RollLineV1[],
  after: readonly RollLineV1[],
): Promise<void> {
  const currentOf = (lines: readonly RollLineV1[]) =>
    new Map(
      lines
        .filter((line) => line.situation !== WENT_TO_V1)
        .map((line) => [line.studentId, line.classId]),
    );
  const was = currentOf(before);
  const filled = new Set(before.map((line) => line.classId));
  const entries = [...currentOf(after)]
    .map(([student, classId]) => ({ student, classId, from: was.get(student) ?? null }))
    .filter(({ classId, from }) => from !== classId && (from !== null || filled.has(classId)));
  if (!entries.length) return;
  const listed = JSON.stringify(entries);
  await tx.executeNative(
    `INSERT INTO gradebook.entrada_turma(aluno_id,turma_id,de_turma_id,em)
    SELECT x.student,x."classId",x."from",${SCHOOL_TODAY_SQL_V1}
    FROM jsonb_to_recordset($1::text::jsonb) AS x(student integer,"classId" integer,"from" integer)
    ON CONFLICT(aluno_id,turma_id) DO UPDATE SET de_turma_id=EXCLUDED.de_turma_id,em=EXCLUDED.em`,
    [listed],
  );
  // Back in a class whose teacher had nothing more to type for them: they may leave it again.
  await tx.executeNative(
    `DELETE FROM gradebook.mudanca_encerrada m
    USING gradebook.oferta o,jsonb_to_recordset($1::text::jsonb) AS x(student integer,"classId" integer)
    WHERE o.id=m.oferta_id AND o.turma_id=x."classId" AND m.aluno_id=x.student`,
    [listed],
  );
}

/**
 * PostgreSQL only learns of a new year when it samples the tables again, a minute or two after the
 * commit. Until then it expects one student in it, and each list compares everybody with everybody
 * (17 s instead of 50 ms). So the report that fills the year has them sampled (MAINTAIN, 0034).
 */
export async function sampleRosterV1(tx: TxV1): Promise<void> {
  await tx.executeNative(
    `ANALYZE gradebook.turma,gradebook.aluno,gradebook.vinculo,gradebook.student_report_class_v1,gradebook.student_report_profile_v1,
      gradebook.student_source_record_v1,gradebook.student_source_observation_v1,gradebook.student_source_link_v1`,
    [],
  );
}
