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
import {
  CLASS_NAME,
  fold,
  foldText,
  one,
  Refusal,
  rows,
  STUDENTS,
  text,
  YEAR,
  type Db,
  type Row,
} from './db';

export type Teacher = { id: string; name: string };

/**
 * The PROFESSORES group of Microsoft 365, read once per request. Null when it cannot be read (no
 * group configured, Entra away): unknown, never taken for an empty group.
 */
export async function teachers(env: RuntimeEnv): Promise<Teacher[] | null> {
  if (!env.GROUP_PROFESSOR_ID) return null;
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
    return null;
  }
}

const READER_COLUMNS =
  's.uid::text AS uid, s.name, s.class_name, s.left_school::int AS left_school, s.without_class_in';
/** A student, from the columns above of `students s`. */
export const student = (row: Row): Reader => ({
  person: { type: 'student', id: text(row.uid) },
  name: text(row.name),
  group: (row.class_name as string | null) ?? null,
  left: row.left_school === 1,
  withoutClassIn: row.without_class_in === null ? null : Number(row.without_class_in),
});
/** A teacher; `left`: out of the PROFESSORES group. */
export const teacher = ({ id, name }: Teacher, left: boolean): Reader => ({
  person: { type: 'teacher', id },
  name,
  group: 'PROFESSOR',
  left,
  withoutClassIn: null,
});

export async function searchPeople(db: Db, env: RuntimeEnv, query: string): Promise<Reader[]> {
  const text = foldText(query);
  if (text.length < 2) return [];
  const [found, staff] = await Promise.all([
    rows(
      db,
      // Who has a class this year comes first: the list is cut.
      `WITH ${STUDENTS} SELECT ${READER_COLUMNS} FROM students s WHERE ${fold('s.name')} LIKE $1
       ORDER BY s.left_school, s.without_class_in IS NOT NULL, s.name LIMIT 20`,
      [`%${text}%`],
    ),
    teachers(env),
  ]);
  return [
    ...found.map(student),
    ...(staff ?? [])
      .filter((member) => foldText(member.name).includes(text))
      .slice(0, 10)
      .map((member) => teacher(member, false)),
  ];
}

export const historyRow = (row: Row): HistoryRow => ({
  loanId: Number(row.loan_id),
  code: text(row.code),
  title: text(row.title),
  kind: row.kind as Kind,
  name: text(row.reader ?? ''),
  outOn: text(row.out_on),
  dueOn: (row.due_on as string | null) ?? null,
  returnedOn: (row.returned_on as string | null) ?? null,
  condition: (row.return_condition as HistoryRow['condition']) ?? null,
  note: (row.note as string | null) ?? null,
  outBy: text(row.out_by),
  inBy: (row.in_by as string | null) ?? null,
});

export const HISTORY_COLUMNS = `l.id AS loan_id, c.code, t.name AS title, t.kind, l.out_on::text AS out_on,
  l.due_on::text AS due_on, l.returned_on::text AS returned_on, l.return_condition, l.note,
  l.out_by, l.in_by`;

export async function readerDetail(
  db: Db,
  env: RuntimeEnv,
  person: PersonRef,
): Promise<ReaderDetail> {
  let reader: Reader & Pick<ReaderDetail, 'photo'>;
  if (person.type === 'student') {
    const row = await one(
      db,
      `WITH ${STUDENTS} SELECT ${READER_COLUMNS}, s.aluno_id, s.year
       FROM students s WHERE s.uid = $1::uuid`,
      [person.id],
    );
    if (!row) throw new Refusal(404, 'Aluno não encontrado.');
    // The photo is the one the Painel do Aluno shows, read by the student's row of that year.
    reader = {
      ...student(row),
      photo: { year: Number(row.year), studentId: Number(row.aluno_id) },
    };
  } else {
    const staff = await teachers(env);
    const member = staff?.find((item) => item.id === person.id);
    const last = await one<{ name: string }>(
      db,
      'SELECT teacher_name AS name FROM library.loan WHERE teacher_oid = $1::uuid ORDER BY id DESC LIMIT 1',
      [person.id],
    );
    if (!member && !last) throw new Refusal(404, 'Professor não encontrado.');
    // Gone only when the group was read and does not have the teacher.
    reader = teacher(member ?? { id: person.id, name: last!.name }, staff !== null && !member);
  }
  const column = person.type === 'student' ? 'student_uid' : 'teacher_oid';
  const loans = await rows(
    db,
    `SELECT c.id AS copy_id, c.status, ${HISTORY_COLUMNS}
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

/**
 * The textbooks the students of each class still have. A class of the Biblioteca's year answers for
 * all of them; one of an earlier year, only for the ones of its own grade, and not when the student
 * is in that grade again with a book still in its cycle: there it serves the new class.
 */
const CLASS_BOOKS = `class_books AS (
  SELECT t.id AS class_id, t.ano AS year, s.uid, c.title_id, l.id AS loan_id, c.code, c.status
  FROM library.loan l JOIN library.copy c ON c.id = l.copy_id
  JOIN library.title b ON b.id = c.title_id AND b.kind = 'did'
  JOIN students s ON s.uid = l.student_uid
  JOIN gradebook.aluno a ON a.student_uid = s.uid
  JOIN gradebook.vinculo v ON v.aluno_id = a.id AND coalesce(v.situacao, 0) <> 6
  JOIN gradebook.turma t ON t.id = v.turma_id
  WHERE l.returned_on IS NULL AND (t.ano = ${YEAR}
    OR (b.grade = t.etapa AND (s.class_id = t.id OR s.grade <> t.etapa OR b.cycle_end < ${YEAR})))
)`;

/**
 * The classes of the Biblioteca's year and, after them, the ones of the year before that still have
 * textbooks to give back (a lost one no longer comes back by the class).
 */
export async function classes(db: Db): Promise<ClassRow[]> {
  const found = await rows(
    db,
    `WITH ${STUDENTS}, ${CLASS_BOOKS}
     SELECT t.id, ${CLASS_NAME} AS name, t.etapa AS grade FROM gradebook.turma t
     WHERE t.ano = ${YEAR} OR t.id IN (
       SELECT class_id FROM class_books WHERE year = ${YEAR} - 1 AND status = 'emprestado')
     ORDER BY t.ano DESC, t.etapa, t.nome`,
  );
  return found.map((row) => ({
    id: Number(row.id),
    name: text(row.name),
    grade: Number(row.grade),
  }));
}

/**
 * A class of any year in the order of the roll call, with the textbooks of its grade whose cycle
 * covers its year (the grade's kit) and what each student has now.
 */
export async function classDetail(db: Db, classId: number): Promise<ClassDetail> {
  const info = await one<{ grade: number; year: number; return_only: number }>(
    db,
    `SELECT etapa AS grade, ano AS year, (ano < ${YEAR})::int AS return_only
     FROM gradebook.turma WHERE id = $1`,
    [classId],
  );
  if (!info) throw new Refusal(404, 'Turma não encontrada.');
  const [kit, students, books] = await Promise.all([
    rows(
      db,
      `SELECT t.id, t.name, s.code AS subject FROM library.title t JOIN library.subject s ON s.id = t.subject_id
       WHERE t.kind = 'did' AND t.grade = $1 AND $2 BETWEEN t.cycle_start AND t.cycle_end ORDER BY s.code`,
      [Number(info.grade), Number(info.year)],
    ),
    rows(
      db,
      `WITH ${STUDENTS} SELECT ${READER_COLUMNS}, a.id AS aluno_id, v.numero AS number
       FROM gradebook.vinculo v JOIN gradebook.aluno a ON a.id = v.aluno_id
       JOIN students s ON s.uid = a.student_uid
       WHERE v.turma_id = $1 AND coalesce(v.situacao, 0) <> 6 ORDER BY v.numero`,
      [classId],
    ),
    rows(
      db,
      `WITH ${STUDENTS}, ${CLASS_BOOKS} SELECT uid::text AS uid, title_id, loan_id, code, status
       FROM class_books WHERE class_id = $1 ORDER BY code`,
      [classId],
    ),
  ]);
  return {
    grade: Number(info.grade),
    year: Number(info.year),
    returnOnly: info.return_only === 1,
    kit: kit.map((row) => ({
      id: Number(row.id),
      name: text(row.name),
      subject: text(row.subject),
    })),
    students: students.map((row) => ({
      ...student(row),
      studentId: Number(row.aluno_id),
      number: Number(row.number),
      books: books
        .filter((book) => book.uid === row.uid)
        .map((book) => ({
          titleId: Number(book.title_id),
          loanId: Number(book.loan_id),
          code: text(book.code),
          status: book.status as Status,
        })),
    })),
  };
}
