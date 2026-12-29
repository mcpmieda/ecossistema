import type {
  SecondAssessmentClassV1,
  SecondAssessmentStudentV1,
  TeachersPanelChangeV1,
  TermIdV1,
} from '../../../../shared/teachers/panel-v1';
import type { GradebookPostgresTransactionV1 } from '../../persistence/postgres/postgres-database-v1';
import { IN_CLASSROOM_SQL_V1 } from './agenda-v1';
import { compareMarksV1, writeMarksV1 } from './marks-v1';
import { portalYearV1 } from './portal-v1';

type TxV1 = GradebookPostgresTransactionV1;
type Row = Record<string, unknown>;

/** SQL: the second assessment (`i`) of every subject of every class in a trimester ($1 year, $2). */
const PARTS = `gradebook.oferta o JOIN gradebook.instrumento i ON i.oferta_id=o.id AND i.trimestre=$2 AND i.slot=2`;

/** Every class with who is in it, its subjects and the grades the second assessment already has. */
export async function readSecondAssessmentV1(
  tx: TxV1,
  year: number,
  term: TermIdV1,
): Promise<SecondAssessmentClassV1[]> {
  const parts = await tx.query<Row>(
    `SELECT o.turma_id,o.disciplina_id,t.codigo,d.nome,i.id,i.maximo FROM ${PARTS}
    JOIN gradebook.turma t ON t.id=o.turma_id JOIN gradebook.disciplina d ON d.id=o.disciplina_id
    WHERE o.ano=$1 ORDER BY t.codigo,d.nome`,
    [year, term],
  );
  const students = await tx.query<Row>(
    `SELECT v.turma_id,v.numero,a.id,a.nome FROM gradebook.turma t JOIN gradebook.vinculo v ON v.turma_id=t.id
    JOIN gradebook.aluno a ON a.id=v.aluno_id WHERE t.ano=$1 AND ${IN_CLASSROOM_SQL_V1} ORDER BY v.numero,a.nome`,
    [year],
  );
  const marks = await tx.query<Row>(
    `SELECT o.turma_id,o.disciplina_id,t.codigo,n.aluno_id,n.valor FROM ${PARTS}
    JOIN gradebook.turma t ON t.id=o.turma_id JOIN gradebook.nota n ON n.instrumento_id=i.id WHERE o.ano=$1`,
    [year, term],
  );
  const classes = new Map<
    number,
    SecondAssessmentClassV1 & { students: SecondAssessmentStudentV1[] }
  >();
  const partOf = new Map<string, string>();
  for (const row of parts) {
    const id = Number(row.turma_id);
    const own = classes.get(id);
    const subject = {
      part: String(row.id),
      name: String(row.nome),
      max: Number(row.maximo) / 1000,
    };
    classes.set(id, {
      code: String(row.codigo),
      subjects: [...(own?.subjects ?? []), subject],
      students: [],
    });
    partOf.set(`${id} ${Number(row.disciplina_id)}`, subject.part);
  }
  const places = new Map<number, { classId: number; student: SecondAssessmentStudentV1 }>();
  for (const row of students) {
    const classId = Number(row.turma_id);
    const student = {
      id: String(row.id),
      number: row.numero === null ? null : Number(row.numero),
      name: String(row.nome),
      marks: {},
    };
    classes.get(classId)?.students.push(student);
    places.set(Number(row.id), { classId, student });
  }
  for (const row of marks) {
    const place = places.get(Number(row.aluno_id));
    // Of who left the school, or in a subject the new class does not have.
    const part = place && partOf.get(`${place.classId} ${Number(row.disciplina_id)}`);
    if (!part) continue;
    const mark = row.valor === null ? ('NF' as const) : Number(row.valor) / 1000;
    const isHere = Number(row.turma_id) === place.classId;
    place.student.marks[part] = isHere ? { mark } : { mark, code: String(row.codigo) };
  }
  return [...classes.values()];
}

/**
 * Saves the second assessment of the classes that were sent, each grade only over the one that was
 * seen: all of them or none, when a student left the class, a grade changed meanwhile or it goes over
 * what it is worth. False when nothing was saved.
 */
export async function saveSecondAssessmentV1(
  tx: TxV1,
  year: number,
  { term, marks }: Extract<TeachersPanelChangeV1, { operation: 'second-assessment' }>,
  person: { readonly oid: string; readonly name: string },
): Promise<boolean> {
  const { terms } = await portalYearV1(tx, year);
  if (terms[term - 1]!.state === 'ahead') return false;
  const asked = marks.map(({ part, student, to }) => ({
    ...{ part, student },
    points: typeof to === 'number' ? Math.round(to * 1000) : 0,
  }));
  const [fit] = await tx.query<Row>(
    `SELECT count(*)::int AS many FROM ${PARTS}
    JOIN jsonb_to_recordset($3::text::jsonb) AS x(part integer,student integer,points integer) ON x.part=i.id AND x.points<=i.maximo
    JOIN gradebook.vinculo v ON v.turma_id=o.turma_id AND v.aluno_id=x.student AND ${IN_CLASSROOM_SQL_V1} WHERE o.ano=$1`,
    [year, term, JSON.stringify(asked)],
  );
  const { changes, stayed } = await compareMarksV1(tx, marks);
  if (Number(fit!.many) !== marks.length || stayed.length) return false;
  if (changes.length) await writeMarksV1(tx, year, person, changes);
  return true;
}
