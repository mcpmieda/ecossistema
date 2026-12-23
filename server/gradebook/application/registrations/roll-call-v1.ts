import { sha256HexV1 } from '../../../../shared/sha256-hex-v1';
import type {
  RegistrationsRequestV1,
  RegistrationsResponseV1,
} from '../../../../shared/gradebook-contracts/registrations/registrations-v1';
import { isReportYearV1 } from '../../../../shared/student-identity/report-year-v1';
import {
  inClassroomV1,
  reorganizedRollV1,
} from '../../../student-identity/reconciliation/roll-call-v1';
import { rollLinesV1, writeRollV1 } from '../../../student-identity/reconciliation/roster-v1';
import { recordResetWriteV1 } from '../../../student-portal/integration/year-reset/writer-v1';
import type {
  GradebookPostgresReadPortV1,
  GradebookPostgresTransactionV1,
} from '../../persistence/postgres/postgres-database-v1';
import { gradesWorkbookReadV1 } from '../import/relational-import-writer';

type RequestV1<Operation extends RegistrationsRequestV1['operation']> = Extract<
  RegistrationsRequestV1,
  { operation: Operation }
>;

/*
 * Cadastros, the roll call of a class: on paper, and "Reorganizar chamada". From 2027 on the numbers
 * settle on the first school day (student-identity/reconciliation/roll-call-v1.ts), and from then on
 * only the school, here, changes them.
 */

/** Whether the numbers of the year may change. Until 2026 they are the Relação's; and once a workbook
 * of grades was read they are also the workbook's, where another number is another student. */
export const reorganizableV1 = async (
  db: GradebookPostgresReadPortV1,
  year: number,
): Promise<boolean> => isReportYearV1(year) && !(await gradesWorkbookReadV1(db, year));

/** The sheet the class goes to paper with: who is in the classroom, by number, with the name the
 * screens show. */
export async function readRollV1(
  db: GradebookPostgresTransactionV1,
  { year, classId }: RequestV1<'roll'>,
): Promise<RegistrationsResponseV1> {
  const lines = await db.query(
    `SELECT v.numero,v.situacao,COALESCE(p.name,a.nome) AS nome
    FROM gradebook.vinculo v
    JOIN gradebook.aluno a ON a.id=v.aluno_id AND a.ano=v.ano
    LEFT JOIN gradebook.student_presentation_v1 p ON p.student_id=a.id AND p.academic_year=a.ano
    WHERE v.ano=$1 AND v.turma_id=$2 ORDER BY v.numero`,
    [year, classId],
  );
  if (lines.length === 0) return { contractVersion: 1, state: 'not-found' };
  const students = lines
    .filter((line) =>
      inClassroomV1({ situation: line.situacao === null ? null : Number(line.situacao) }),
    )
    .map((line) => ({ number: Number(line.numero), name: String(line.nome) }));
  return { contractVersion: 1, state: 'ready', operation: 'roll', year, classId, students };
}

/** The roll of a class, or of every class (null), as it is and in order again, and what the screen
 * shows of the change, class by class in the order of the page, with its digest. */
async function reorganizationV1(
  db: GradebookPostgresTransactionV1,
  { year, classId }: RequestV1<'reorganize-preview' | 'reorganize'>,
) {
  const before = (await rollLinesV1(db, year)).filter(
    (line) => classId === null || line.classId === classId,
  );
  const after = reorganizedRollV1(before);
  const rows = await db.query(
    'SELECT id,nome FROM gradebook.turma WHERE ano=$1 ORDER BY codigo COLLATE "C",id',
    [year],
  );
  const classes = rows.flatMap((row) => {
    const id = Number(row.id);
    const changes = after
      .filter((line) => line.classId === id && line.from !== line.number)
      .map(({ name, from, number: to }) => ({ name, from, to }));
    return changes.length > 0 ? [{ id, name: String(row.nome), changes }] : [];
  });
  return { before, after, classes, digest: await sha256HexV1(JSON.stringify(classes)) };
}

export async function previewReorganizationV1(
  db: GradebookPostgresTransactionV1,
  request: RequestV1<'reorganize-preview'>,
): Promise<RegistrationsResponseV1> {
  const { year, classId } = request;
  if (!(await reorganizableV1(db, year))) return { contractVersion: 1, state: 'invalid-request' };
  const { classes, digest } = await reorganizationV1(db, request);
  return {
    contractVersion: 1,
    state: 'ready',
    operation: 'reorganize-preview',
    year,
    classId,
    digest,
    classes,
  };
}

/** Holding the year's lock, so what is written is what was compared with the preview. */
export async function reorganizeV1(
  db: GradebookPostgresTransactionV1,
  request: RequestV1<'reorganize'>,
): Promise<RegistrationsResponseV1> {
  const { year, classId } = request;
  if (!(await reorganizableV1(db, year))) return { contractVersion: 1, state: 'invalid-request' };
  const { before, after, digest } = await reorganizationV1(db, request);
  if (digest !== request.digest) return { contractVersion: 1, state: 'conflict' };
  await writeRollV1(db, year, before, after);
  // The year reset must know of the write; what the Portal publishes has no number in it.
  await recordResetWriteV1(db, year, 'relation');
  return { contractVersion: 1, state: 'ready', operation: 'reorganize', year, classId };
}
