import type {
  ClassDetail,
  ClassRow,
  HistoryRow,
  Kind,
  PersonRef,
  Reader,
  ReaderDetail,
  Status,
} from '../../shared/library/library';
import type { RuntimeEnv } from '../env';
import { graphGroupsPortV1 } from '../platform/groups/groups-graph-v1';
import { fold, foldText, one, Refusal, rows, STUDENTS, YEAR, type Db, type Row } from './db';

export type Teacher = { id: string; name: string };

/** The PROFESSORES group of Microsoft 365, read once per request; empty when Entra is away. */
export async function teachers(env: RuntimeEnv): Promise<Teacher[]> {
  if (!env.GROUP_PROFESSOR_ID) return [];
  try {
    const members = await graphGroupsPortV1(env).members(env.GROUP_PROFESSOR_ID);
    return members
      .filter((member) => member.name)
      .map((member) => ({ id: member.id.toLowerCase(), name: member.name!.toUpperCase() }))
      .sort((left, right) => left.name.localeCompare(right.name, 'pt-BR'));
  } catch (error) {
    console.warn(
      JSON.stringify({ event: 'library_teachers_unavailable', error: (error as Error).name }),
    );
    return [];
  }
}

const student = (row: Row): Reader => ({
  person: { type: 'student', id: String(row.uid) },
  name: String(row.name),
  group: String(row.class_name),
  left: row.left_school === 1,
});

export async function searchPeople(db: Db, env: RuntimeEnv, query: string): Promise<Reader[]> {
  const text = foldText(query);
  if (text.length < 2) return [];
  const [found, staff] = await Promise.all([
    rows(
      db,
      `WITH ${STUDENTS} SELECT uid::text AS uid, name, class_name, left_school::int AS left_school
       FROM students WHERE ${fold('name')} LIKE $1 ORDER BY left_school, name LIMIT 20`,
      [`%${text}%`],
    ),
    teachers(env),
  ]);
  return [
    ...found.map(student),
    ...staff
      .filter((teacher) => foldText(teacher.name).includes(text))
      .slice(0, 10)
      .map((teacher) => ({
        person: { type: 'teacher' as const, id: teacher.id },
        name: teacher.name,
        group: 'PROFESSOR',
        left: false,
      })),
  ];
}

export const historyRow = (row: Row): HistoryRow => ({
  code: String(row.code),
  title: String(row.title),
  kind: row.kind as Kind,
  name: String(row.reader ?? ''),
  outOn: String(row.out_on),
  dueOn: (row.due_on as string | null) ?? null,
  returnedOn: (row.returned_on as string | null) ?? null,
  condition: (row.return_condition as HistoryRow['condition']) ?? null,
  note: (row.note as string | null) ?? null,
  outBy: String(row.out_by),
  inBy: (row.in_by as string | null) ?? null,
});

export const HISTORY_COLUMNS = `c.code, t.name AS title, t.kind, l.out_on::text AS out_on,
  l.due_on::text AS due_on, l.returned_on::text AS returned_on, l.return_condition, l.note,
  l.out_by, l.in_by`;

export async function readerDetail(
  db: Db,
  env: RuntimeEnv,
  person: PersonRef,
): Promise<ReaderDetail> {
  let reader: Reader;
  if (person.type === 'student') {
    const row = await one(
      db,
      `WITH ${STUDENTS} SELECT uid::text AS uid, name, class_name, left_school::int AS left_school
       FROM students WHERE uid = $1::uuid`,
      [person.id],
    );
    if (!row) throw new Refusal(404, 'Aluno não encontrado na Relação.');
    reader = student(row);
  } else {
    const teacher = (await teachers(env)).find((item) => item.id === person.id);
    const last = await one<{ name: string }>(
      db,
      'SELECT teacher_name AS name FROM library.loan WHERE teacher_oid = $1::uuid ORDER BY id DESC LIMIT 1',
      [person.id],
    );
    if (!teacher && !last) throw new Refusal(404, 'Professor não encontrado.');
    reader = { person, name: teacher?.name ?? last!.name, group: 'PROFESSOR', left: !teacher };
  }
  const column = person.type === 'student' ? 'student_uid' : 'teacher_oid';
  const loans = await rows(
    db,
    `SELECT l.id AS loan_id, c.id AS copy_id, c.status, ${HISTORY_COLUMNS}
     FROM library.loan l JOIN library.copy c ON c.id = l.copy_id JOIN library.title t ON t.id = c.title_id
     WHERE l.${column} = $1::uuid ORDER BY l.returned_on IS NULL DESC, l.out_on DESC, l.id DESC LIMIT 300`,
    [person.id],
  );
  return {
    ...reader,
    open: loans
      .filter((row) => row.returned_on === null)
      .map((row) => ({
        ...historyRow({ ...row, reader: reader.name }),
        copyId: Number(row.copy_id),
        loanId: Number(row.loan_id),
        status: row.status as Status,
      })),
    history: loans
      .filter((row) => row.returned_on !== null)
      .map((row) => historyRow({ ...row, reader: reader.name })),
  };
}

export async function classes(db: Db): Promise<ClassRow[]> {
  const found = await rows(
    db,
    `SELECT id, nome AS name, etapa AS grade FROM gradebook.turma WHERE ano = ${YEAR} ORDER BY etapa, nome`,
  );
  return found.map((row) => ({
    id: Number(row.id),
    name: String(row.name),
    grade: Number(row.grade),
  }));
}

/**
 * A class in the order of the roll call, with the textbooks of its grade whose cycle covers the
 * current year (the grade's kit) and what each student has now.
 */
export async function classDetail(db: Db, classId: number): Promise<ClassDetail> {
  const info = await one<{ name: string; grade: number; year: number }>(
    db,
    `SELECT nome AS name, etapa AS grade, ano AS year FROM gradebook.turma WHERE id = $1 AND ano = ${YEAR}`,
    [classId],
  );
  if (!info) throw new Refusal(404, 'Turma não encontrada na Relação deste ano.');
  const [kit, students, books] = await Promise.all([
    rows(
      db,
      `SELECT t.id, t.name, s.code AS subject FROM library.title t JOIN library.subject s ON s.id = t.subject_id
       WHERE t.kind = 'did' AND t.grade = $1 AND $2 BETWEEN t.cycle_start AND t.cycle_end ORDER BY s.code`,
      [Number(info.grade), Number(info.year)],
    ),
    rows(
      db,
      `SELECT a.student_uid::text AS uid, v.numero AS number, a.nome AS name,
         (coalesce(v.situacao, 0) IN (3, 4, 5))::int AS left_school
       FROM gradebook.vinculo v JOIN gradebook.aluno a ON a.id = v.aluno_id
       WHERE v.turma_id = $1 AND v.ano = $2 AND coalesce(v.situacao, 0) <> 6 ORDER BY v.numero`,
      [classId, Number(info.year)],
    ),
    rows(
      db,
      `SELECT l.student_uid::text AS uid, c.title_id, c.id AS copy_id, c.code, c.status
       FROM library.loan l JOIN library.copy c ON c.id = l.copy_id JOIN library.title t ON t.id = c.title_id
       WHERE l.returned_on IS NULL AND t.kind = 'did' AND l.student_uid IN (
         SELECT a.student_uid FROM gradebook.vinculo v JOIN gradebook.aluno a ON a.id = v.aluno_id
         WHERE v.turma_id = $1 AND v.ano = $2)`,
      [classId, Number(info.year)],
    ),
  ]);
  return {
    name: info.name,
    grade: Number(info.grade),
    kit: kit.map((row) => ({
      id: Number(row.id),
      name: String(row.name),
      subject: String(row.subject),
    })),
    students: students.map((row) => ({
      uid: String(row.uid),
      number: Number(row.number),
      name: String(row.name),
      left: row.left_school === 1,
      books: books
        .filter((book) => book.uid === row.uid)
        .map((book) => ({
          titleId: Number(book.title_id),
          copyId: Number(book.copy_id),
          code: String(book.code),
          status: book.status as Status,
        })),
    })),
  };
}
