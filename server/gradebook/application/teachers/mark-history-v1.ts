import {
  assessmentLabelV1,
  assessmentNamesSchemaV1,
  type AssessmentNamesV1,
} from '../../../../shared/gradebook-contracts/settings/assessment-names-v1';
import {
  MARK_HISTORY_PAGE_V1,
  type MarkHistoryV1,
  type WrittenMarkV1,
} from '../../../../shared/teachers/panel-v1';
import type { GradebookPostgresTransactionV1 } from '../../persistence/postgres/postgres-database-v1';
import { termOfV1, textOrNullV1, yesV1 } from './agenda-v1';

/** A grade as the history keeps it. */
export const writtenMarkV1 = (value: unknown): WrittenMarkV1 =>
  value === null || value === 'NF' || value === 'NC' ? value : Number(value) / 1000;
/** What a line of the history is the grade of, by the name it had then. */
export const partNameV1 = (row: Record<string, unknown>, names: AssessmentNamesV1): string =>
  Number(row.slot) === 0
    ? 'Recuperação'
    : assessmentLabelV1(
        Number(row.slot),
        termOfV1(row.trimestre),
        names,
        textOrNullV1(row.descricao),
      );

/** Who typed, changed or took away each grade of the portal in a year, from the newest: of the whole
 * school, of a class and a subject or by one person.
 * shortcut: by a person there is no index, and the lines are read back one by one; with some hundreds of thousands
 * of them, one on `por`. */
export async function readMarkHistoryV1(
  tx: GradebookPostgresTransactionV1,
  year: number,
  {
    classId,
    subject,
    teacher,
    before,
  }: {
    readonly classId: number | null;
    readonly subject: string | null;
    /** Who typed it: what the administration did in their place is not theirs. */
    readonly teacher: string | null;
    /** Only what came before this one; from the newest without it. */
    readonly before: string | null;
  },
): Promise<MarkHistoryV1[]> {
  const rows = await tx.query<Record<string, unknown>>(
    `SELECT m.id::text AS id,to_char(m.em AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS"Z"') AS at,m.nome AS "by",
      (c.oid IS NULL)::int AS office,t.codigo AS code,d.nome AS subject,m.trimestre,m.slot,m.descricao,a.nome AS student,
      m.antes,m.depois,y.nomes_avaliacoes::text AS names
    FROM gradebook.nota_mudanca m JOIN gradebook.oferta o ON o.id=m.oferta_id JOIN gradebook.ano_letivo y ON y.ano=o.ano
    JOIN gradebook.turma t ON t.id=o.turma_id JOIN gradebook.disciplina d ON d.id=o.disciplina_id
    JOIN gradebook.aluno a ON a.id=m.aluno_id LEFT JOIN gradebook.professor_conta c ON c.oid=m.por
    WHERE o.ano=$1 AND ($2::integer IS NULL OR o.turma_id=$2) AND ($3::text IS NULL OR d.nome=$3)
      AND ($4::uuid IS NULL OR m.por=$4) AND ($5::bigint IS NULL OR m.id<$5)
    ORDER BY m.id DESC LIMIT ${MARK_HISTORY_PAGE_V1}`,
    [year, classId, subject, teacher, before],
  );
  return rows.map((row) => {
    const names = assessmentNamesSchemaV1.parse(JSON.parse(String(row.names)));
    return {
      id: String(row.id),
      at: String(row.at),
      by: String(row.by),
      office: yesV1(row.office),
      code: String(row.code),
      subject: String(row.subject),
      term: termOfV1(row.trimestre),
      part: partNameV1(row, names),
      student: String(row.student),
      before: writtenMarkV1(row.antes),
      after: writtenMarkV1(row.depois),
    };
  });
}
