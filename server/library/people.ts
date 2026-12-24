import type {
  ClassDetail,
  ClassRow,
  HistoryRow,
  Kind,
  PeopleFound,
  PersonRef,
  Reader,
  ReaderDetail,
  Status,
} from '../../shared/library/library';
import { healthDeadlineV1 } from '../../shared/health-io-v1';
import type { RuntimeEnv } from '../env';
import { createSharedReadCacheV1 } from '../http/shared-flight-v1';
import { graphGroupsPortV1 } from '../platform/groups/groups-graph-v1';
import {
  CLASS_NAME,
  fold,
  foldText,
  likeWords,
  one,
  READER,
  Refusal,
  rows,
  STUDENTS,
  text,
  words,
  YEAR,
  type Db,
  type Row,
} from './db';

type Teacher = { id: string; name: string };

/** How long the group is waited for, and how long what it answered, or its silence, is kept. */
const GROUP_WAIT_MS = 3_000;
const GROUP_KEPT_MS = 5 * 60_000;
const GROUP_AWAY_MS = 10_000;
// Joined for a little longer than a read lasts: who waits with it takes its answer, not another wait.
const groupReads = createSharedReadCacheV1<Teacher[] | null>(GROUP_WAIT_MS + 500);

/**
 * The PROFESSORES group of Microsoft 365, kept for some minutes. Null when it cannot be read (no
 * group configured, Entra away or slow): unknown, never taken for an empty group.
 */
async function teachers(env: RuntimeEnv): Promise<Teacher[] | null> {
  const group = env.GROUP_PROFESSOR_ID;
  if (!group) return null;
  return groupReads.read(
    group,
    Date.now(),
    async () => {
      const read = () => graphGroupsPortV1(env).members(group);
      return (await healthDeadlineV1(read, GROUP_WAIT_MS))
        .filter((member) => member.name)
        .map((member) => ({ id: member.id.toLowerCase(), name: member.name!.toUpperCase() }))
        .sort((left, right) => left.name.localeCompare(right.name, 'pt-BR'));
    },
    (outcome) => {
      if ('value' in outcome) return { value: outcome.value, until: Date.now() + GROUP_KEPT_MS };
      const error = (outcome.error as Error).name;
      console.warn(JSON.stringify({ event: 'library_teachers_unavailable', error }));
      return { value: null, until: Date.now() + GROUP_AWAY_MS };
    },
  );
}

/** Why a teacher was not found: the group that was read does not have them, or it was not read. */
const noTeacher = (staff: Teacher[] | null) =>
  staff
    ? new Refusal(404, 'Este professor não está no grupo PROFESSORES.')
    : new Refusal(503, 'Não deu para ler o grupo PROFESSORES agora. Tente de novo.');

const READER_COLUMNS = `s.uid::text AS uid, s.name, s.class_name, s.left_school::int AS left_school,
  s.without_class_in, s.year, s.aluno_id`;
/** The student's row of the newest year, which has the photo; a teacher has none. */
export const photoOf = (row: Row): Reader['photo'] =>
  row.aluno_id === null ? null : { year: Number(row.year), studentId: Number(row.aluno_id) };
/** A student, from the columns above of `students s`. */
const student = (row: Row): Reader => ({
  person: { type: 'student', id: text(row.uid) },
  name: text(row.name),
  group: (row.class_name as string | null) ?? null,
  left: row.left_school === 1,
  withoutClassIn: row.without_class_in === null ? null : Number(row.without_class_in),
  photo: photoOf(row),
});
/** A teacher; `left`: out of the PROFESSORES group. */
const teacher = ({ id, name }: Teacher, left: boolean): Reader => ({
  person: { type: 'teacher', id },
  name,
  group: 'PROFESSOR',
  left,
  withoutClassIn: null,
  photo: null,
});

/** The reader of a loan `l` LEFT JOINed to `students s`, for `loanReaders`. */
export const LOAN_READER = `l.student_uid::text AS uid, l.teacher_oid::text AS teacher_oid, ${READER} AS name,
  s.class_name, s.left_school::int AS left_school, s.year, s.aluno_id,
  -- The student's year was deleted: no class either, and the books still show.
  CASE WHEN s.uid IS NULL THEN ${YEAR} ELSE s.without_class_in END AS without_class_in`;
/** The reader of each loan; the group is asked only when one of them is a teacher. */
export async function loanReaders(env: RuntimeEnv, loans: Row[]): Promise<Reader[]> {
  const staff = loans.some((loan) => loan.teacher_oid) ? await teachers(env) : null;
  const inGroup = new Set(staff?.map((member) => member.id));
  return loans.map((loan) => {
    if (!loan.teacher_oid) return student(loan);
    const id = text(loan.teacher_oid);
    // A group that could not be read calls no teacher gone; an empty group that was read does.
    return teacher({ id, name: text(loan.name) }, staff !== null && !inGroup.has(id));
  });
}

export async function searchPeople(
  db: Db,
  env: RuntimeEnv,
  query: string,
  onlyStudents: boolean,
): Promise<PeopleFound> {
  // No name has a digit: a code or an ISBN looks for no one.
  if (foldText(query).length < 2 || /\d/u.test(query)) return { people: [], morePeople: 0 };
  const [found, group] = await Promise.all([
    rows(
      db,
      // Who has a class this year comes first: the list is cut.
      `WITH ${STUDENTS} SELECT ${READER_COLUMNS}, count(*) OVER ()::int AS found FROM students s
       WHERE ${fold('s.name')} LIKE ALL($1::text[])
       ORDER BY s.left_school, s.without_class_in IS NOT NULL, s.name, s.uid LIMIT 20`,
      [likeWords(query)],
    ),
    onlyStudents ? null : teachers(env),
  ]);
  const staff = (group ?? []).filter((member) =>
    words(query).every((word) => foldText(member.name).includes(word)),
  );
  const people = [
    ...found.map(student),
    ...staff.slice(0, 10).map((member) => teacher(member, false)),
  ];
  return { people, morePeople: Number(found[0]?.found ?? 0) + staff.length - people.length };
}

/** Who takes a book; `grade`: of a student with a class in the Biblioteca's year. */
export type Borrower = { person: PersonRef; name: string; grade: number | null };

/** A student of any year, with a class or not, or a member of the PROFESSORES group. */
export async function borrower(db: Db, env: RuntimeEnv, person: PersonRef): Promise<Borrower> {
  if (person.type === 'teacher') {
    const staff = await teachers(env);
    const member = staff?.find((item) => item.id === person.id);
    if (!member) throw noTeacher(staff);
    return { person, name: member.name, grade: null };
  }
  // A lasting identity alone is not enough: some year must have the student.
  const known = await one<{ name: string; grade: number | null }>(
    db,
    `WITH ${STUDENTS} SELECT s.name, CASE WHEN s.year = ${YEAR} THEN s.grade END AS grade
     FROM students s WHERE s.uid = $1::uuid`,
    [person.id],
  );
  if (!known) throw new Refusal(404, 'Aluno não encontrado.');
  return { person, ...known };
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
  let reader: Reader;
  if (person.type === 'student') {
    const row = await one(
      db,
      `WITH ${STUDENTS} SELECT ${READER_COLUMNS} FROM students s WHERE s.uid = $1::uuid`,
      [person.id],
    );
    if (!row) throw new Refusal(404, 'Aluno não encontrado.');
    reader = student(row);
  } else {
    const staff = await teachers(env);
    const member = staff?.find((item) => item.id === person.id);
    const last = await one<{ name: string }>(
      db,
      'SELECT teacher_name AS name FROM library.loan WHERE teacher_oid = $1::uuid ORDER BY id DESC LIMIT 1',
      [person.id],
    );
    if (!member && !last) throw noTeacher(staff);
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
 * The textbooks each student of the Biblioteca's year is to have (the kit of the grade), one row per
 * student and book however many copies of it the student has. `status`: emprestado, with the
 * student; perdido, when the only one was lost; null, still to deliver.
 */
export const KIT = `kit AS (
  SELECT s.class_id, s.class_name, s.grade, s.uid, t.id AS title_id, h.status
  FROM students s JOIN library.title t ON t.kind = 'did' AND t.grade = s.grade
    AND s.year BETWEEN t.cycle_start AND t.cycle_end
  -- Grouped here, or the database goes through every copy of the book for each student.
  LEFT JOIN (
    SELECT l.student_uid, c.title_id, min(c.status) AS status
    FROM library.loan l JOIN library.copy c ON c.id = l.copy_id
    WHERE l.returned_on IS NULL GROUP BY l.student_uid, c.title_id
  ) h ON h.student_uid = s.uid AND h.title_id = t.id
  WHERE s.year = ${YEAR} AND NOT s.left_school
)`;

/**
 * The classes of the Biblioteca's year and, after them, the ones of the year before that still have
 * textbooks to give back (a lost one no longer comes back by the class).
 */
export async function classes(db: Db): Promise<ClassRow[]> {
  const found = await rows(
    db,
    `WITH ${STUDENTS}, ${CLASS_BOOKS}, ${KIT}
     SELECT t.id, ${CLASS_NAME} AS name, t.codigo AS code, t.etapa AS grade, t.ano AS year,
       (t.ano < ${YEAR})::int AS return_only, k.expected, k.missing, b.open
     FROM gradebook.turma t LEFT JOIN (
       SELECT class_id, count(*)::int AS expected,
         count(*) FILTER (WHERE status IS NULL)::int AS missing FROM kit GROUP BY class_id
     ) k ON k.class_id = t.id LEFT JOIN (
       SELECT class_id, count(*)::int AS open FROM class_books
       WHERE status = 'emprestado' GROUP BY class_id
     ) b ON b.class_id = t.id
     WHERE t.ano = ${YEAR} OR (t.ano = ${YEAR} - 1 AND b.open > 0)
     ORDER BY t.ano DESC, t.etapa, t.nome, t.id`,
  );
  return found.map((row) => ({
    id: Number(row.id),
    name: text(row.name),
    code: text(row.code),
    grade: Number(row.grade),
    year: Number(row.year),
    returnOnly: row.return_only === 1,
    expected: Number(row.expected),
    missing: Number(row.missing),
    open: Number(row.open),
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
       WHERE t.kind = 'did' AND t.grade = $1 AND $2 BETWEEN t.cycle_start AND t.cycle_end
       ORDER BY s.code, t.name, t.id`,
      [Number(info.grade), Number(info.year)],
    ),
    rows(
      db,
      `WITH ${STUDENTS} SELECT ${READER_COLUMNS}, v.numero AS number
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
