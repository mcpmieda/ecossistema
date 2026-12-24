import type { z } from 'zod';
import {
  codeFromScan,
  CONDITION_LABELS,
  isWorse,
  type Condition,
  type inventoryInput,
  type Kind,
  type lendInput,
  type Lent,
  type OpenLoan,
  type Question,
  type renewInput,
  type returnInput,
  type Status,
  type statusInput,
} from '../../shared/library/library';
import type { RuntimeEnv } from '../env';
import { unknownCode } from './catalog';
import {
  intArray,
  jsonParam,
  lockCopies,
  one,
  READER_IN_FULL,
  Refusal,
  rows,
  STUDENTS,
  text,
  textArray,
  today,
  YEAR,
  type Db,
} from './db';
import { LOAN_READER, loanReaders, type Borrower } from './people';

/** The copies of the loans in `$1`, for lockCopies. */
const OF_LOANS = 'c.id IN (SELECT copy_id FROM library.loan WHERE id = ANY($1::int[]))';
const CLOSE = 'UPDATE library.loan SET returned_on = $2, in_by = $3 WHERE id = ANY($1::int[])';
/** The loan's note with another sentence after it, once: a request sent again adds nothing. */
const noteWith = (param: string) =>
  `CASE WHEN ${param}::text IS NULL OR strpos(l.note, ${param}) > 0 THEN l.note
    ELSE left(concat_ws(' · ', l.note, ${param}), 300) END`;

/** A copy to lend, who has it, and another copy of its book open with the same reader. */
type Asked = {
  id: number;
  code: string;
  status: Status;
  title_id: number;
  kind: Kind;
  grade: number;
  cycle_start: number;
  cycle_end: number;
  year: number;
  loan_id: number | null;
  same: number;
  holder: string;
  other: string | null;
  other_status: Status | null;
};

/** What the librarian confirms before a delivery; nothing of a book already with this reader. */
function doubts(copies: Asked[], { name, grade }: Borrower): Question[] {
  const given = new Map<number, string>();
  return copies.flatMap((copy) => {
    const { code } = copy;
    const has = copy.other_status === 'emprestado' ? copy.other : given.get(copy.title_id);
    given.set(copy.title_id, code);
    if (copy.same) return [];
    const list: Question[] = [];
    if (copy.loan_id !== null)
      list.push({
        key: `holder:${copy.loan_id}`,
        title: `Este livro ${copy.status === 'perdido' ? 'está como PERDIDO' : 'ainda está'} com outra pessoa`,
        name: copy.holder,
        detail: `${code}: marcar como devolvido e entregar para o novo leitor?`,
      });
    if (copy.kind === 'lit') return list;
    if (grade !== null && grade !== copy.grade)
      list.push({
        key: `grade:${code}`,
        title: `${code} é do ${copy.grade}º ano`,
        name: null,
        detail: `${name} está no ${grade}º ano.`,
      });
    else if (copy.year < copy.cycle_start || copy.year > copy.cycle_end)
      list.push({
        key: `cycle:${code}`,
        title: `${code} é do ciclo ${copy.cycle_start}–${copy.cycle_end}`,
        name: null,
        detail: `O ciclo não é o de ${copy.year}.`,
      });
    if (has)
      list.push({
        key: `same:${code}`,
        title: `${name} já tem este livro`,
        name: null,
        detail: has,
      });
    else if (copy.other)
      list.push({
        key: `same:${code}`,
        title: `${name} perdeu este livro`,
        name: null,
        detail: `${copy.other} está como PERDIDO.`,
      });
    return list;
  });
}

/** The codes read or typed, each once. */
const codesOf = (typed: readonly string[]) => [
  ...new Set(
    typed.map((value) => {
      const code = codeFromScan(value);
      if (!code) throw unknownCode(value);
      return code;
    }),
  ),
];

/** What is refused outright: no answer of the librarian's would make it right. */
function refuseWrong(
  codes: readonly string[],
  copies: readonly Asked[],
  teacher: string | null,
  due: string | null,
) {
  const known = new Set(copies.map((copy) => copy.code));
  const unknown = codes.find((code) => !known.has(code));
  if (unknown) throw unknownCode(unknown);
  if (teacher && copies.some((copy) => copy.kind === 'did'))
    throw new Refusal(400, 'Livro didático é entregue só a alunos.');
  const undated = due ? undefined : copies.find((copy) => copy.kind === 'lit');
  if (undated) throw new Refusal(400, `${undated.code} é literário: informe a data de devolução.`);
  if (due && due < today()) throw new Refusal(400, 'A data de devolução já passou.');
}

/**
 * Lends literary books (with a due date) or delivers textbooks (for the year). Every doubt is asked
 * at once and nothing is lent until all are confirmed; a copy of someone else is then returned
 * first. A copy that had "sumiu" is evidently back, and one lost by this very reader too.
 */
export async function lend(
  db: Db,
  input: Omit<z.output<typeof lendInput>, 'person'>,
  borrower: Borrower,
  actor: string,
): Promise<{ loans: Lent[] }> {
  const codes = codesOf(input.codes);
  const { person, name } = borrower;
  const student = person.type === 'student' ? person.id : null;
  const teacher = person.type === 'teacher' ? person.id : null;
  const due = input.dueOn ?? null;
  const note = input.note || null;
  return db.transaction(async (tx) => {
    await lockCopies(tx, 'c.code = ANY($1::text[])', textArray(codes));
    const copies = await rows<Asked>(
      tx,
      `WITH ${STUDENTS}
       SELECT c.id, c.code, c.status, t.id AS title_id, t.kind, t.grade, t.cycle_start,
         t.cycle_end, ${YEAR} AS year, l.id AS loan_id, ${READER_IN_FULL} AS holder,
         (l.student_uid = $2::uuid OR l.teacher_oid = $3::uuid)::int AS same,
         o.code AS other, o.status AS other_status
       FROM library.copy c JOIN library.title t ON t.id = c.title_id
       LEFT JOIN library.loan l ON l.copy_id = c.id AND l.returned_on IS NULL
       LEFT JOIN students s ON s.uid = l.student_uid
       LEFT JOIN LATERAL (
         SELECT x.code, x.status FROM library.loan ol JOIN library.copy x ON x.id = ol.copy_id
         WHERE ol.student_uid = $2::uuid AND ol.returned_on IS NULL AND x.title_id = t.id AND x.id <> c.id
         ORDER BY x.status, x.seq LIMIT 1
       ) o ON true
       WHERE c.code = ANY($1::text[]) ORDER BY array_position($1::text[], c.code)`,
      [textArray(codes), student, teacher],
    );
    refuseWrong(codes, copies, teacher, due);
    const confirmed = new Set(input.confirmed);
    const questions = doubts(copies, borrower).filter(({ key }) => !confirmed.has(key));
    if (questions.length) throw new Refusal(409, 'Confira antes de entregar.', { questions });

    const loans = new Map<number, number>();
    const taken: number[] = [];
    for (const copy of copies)
      if (copy.same) loans.set(copy.id, copy.loan_id!);
      else if (copy.loan_id !== null) taken.push(copy.loan_id);
    // Already with this reader: the new date holds, and the new note goes after the old one.
    if (loans.size)
      await tx.executeNative(
        `UPDATE library.loan l SET note = ${noteWith('$3')},
           due_on = CASE WHEN l.due_on IS NOT NULL THEN $2::date END WHERE l.id = ANY($1::int[])`,
        [intArray([...loans.values()]), due, note],
      );
    if (taken.length) await tx.executeNative(CLOSE, [intArray(taken), today(), actor]);
    const made = await rows<{ id: number; copy_id: number }>(
      tx,
      `INSERT INTO library.loan (copy_id, student_uid, teacher_oid, teacher_name, out_on, due_on, note, out_by)
       SELECT c.id, $2::uuid, $3::uuid, $4::text, $5::date, CASE WHEN t.kind = 'lit' THEN $6::date END,
         $7::text, $8::text
       FROM library.copy c JOIN library.title t ON t.id = c.title_id WHERE c.id = ANY($1::int[])
       ORDER BY array_position($1::int[], c.id) RETURNING id, copy_id`,
      [
        intArray(copies.filter((copy) => !copy.same).map((copy) => copy.id)),
        student,
        teacher,
        teacher && name,
        today(),
        due,
        note,
        actor,
      ],
    );
    for (const loan of made) loans.set(loan.copy_id, loan.id);
    await tx.executeNative(
      `UPDATE library.copy SET status = 'emprestado', condition = coalesce(condition, $2)
       WHERE id = ANY($1::int[])`,
      [intArray(copies.map((copy) => copy.id)), input.condition ?? null],
    );
    return {
      loans: copies.map((copy) => ({
        loanId: loans.get(copy.id)!,
        code: copy.code,
        titleId: copy.title_id,
      })),
    };
  });
}

/** Every open literary loan, by due date. */
export async function openLoans(db: Db, env: RuntimeEnv): Promise<OpenLoan[]> {
  const found = await rows(
    db,
    `WITH ${STUDENTS} SELECT ${LOAN_READER}, l.id AS loan_id, c.id AS copy_id, c.code, t.name AS title,
       c.status, l.out_on::text AS out_on, l.due_on::text AS due_on,
       (l.due_on < $1 AND c.status = 'emprestado')::int AS overdue
     FROM library.loan l JOIN library.copy c ON c.id = l.copy_id JOIN library.title t ON t.id = c.title_id
     LEFT JOIN students s ON s.uid = l.student_uid
     WHERE l.returned_on IS NULL AND t.kind = 'lit' ORDER BY l.due_on, l.id`,
    [today()],
  );
  const readers = await loanReaders(env, found);
  return found.map((row, at) => ({
    loanId: Number(row.loan_id),
    copyId: Number(row.copy_id),
    code: text(row.code),
    title: text(row.title),
    status: row.status as Status,
    reader: readers[at]!,
    outOn: text(row.out_on),
    dueOn: (row.due_on as string | null) ?? null,
    overdue: row.overdue === 1,
  }));
}

/**
 * Returns the copies of these loans. A loan that ended meanwhile is left alone: its copy may already
 * be with someone else. A worse state than the copy had asks for a short sentence, kept in the loan
 * with who returned it. A lost copy stays lost: it leaves only as found or replaced. Returns the
 * loans closed now.
 */
export async function giveBack(
  db: Db,
  input: z.output<typeof returnInput>,
  actor: string,
): Promise<{ loanIds: number[] }> {
  return db.transaction(async (tx) => {
    await lockCopies(tx, OF_LOANS, intArray(input.loanIds));
    const loans = await rows<{ id: number; condition: Condition | null }>(
      tx,
      `SELECT l.id, c.condition FROM library.loan l JOIN library.copy c ON c.id = l.copy_id
       WHERE l.id = ANY($1::int[]) AND l.returned_on IS NULL AND c.status <> 'perdido' ORDER BY c.id`,
      [intArray(input.loanIds)],
    );
    const condition = input.condition ?? null;
    if (!input.note && loans.some((loan) => isWorse(loan.condition, condition)))
      throw new Refusal(
        400,
        `O livro voltou pior (${condition ? CONDITION_LABELS[condition] : ''}). Conte em poucas palavras o que aconteceu.`,
        { needsNote: true },
      );
    const loanIds = loans.map((loan) => loan.id);
    await tx.executeNative(
      // No state given: the copy came back as it was, and the history says so.
      `WITH back AS (
         UPDATE library.loan l SET returned_on = $2, in_by = $3, note = ${noteWith('$5')},
           return_condition = coalesce($4, c.condition)
         FROM library.copy c WHERE c.id = l.copy_id AND l.id = ANY($1::int[]) RETURNING l.copy_id
       )
       UPDATE library.copy SET status = 'disponivel', condition = coalesce($4, condition)
       WHERE id IN (SELECT copy_id FROM back)`,
      [intArray(loanIds), today(), actor, condition, input.note || null],
    );
    return { loanIds };
  });
}

/** Gives open literary loans a new due date; returns the ones renewed. */
export async function renew(
  db: Db,
  input: z.output<typeof renewInput>,
): Promise<{ loanIds: number[] }> {
  if (input.dueOn < today()) throw new Refusal(400, 'A nova data já passou.');
  return db.transaction(async (tx) => {
    await lockCopies(tx, OF_LOANS, intArray(input.loanIds));
    const renewed = await rows<{ id: number }>(
      tx,
      `UPDATE library.loan SET due_on = $2
       WHERE id = ANY($1::int[]) AND returned_on IS NULL AND due_on IS NOT NULL RETURNING id`,
      [intArray(input.loanIds), input.dueOn],
    );
    return { loanIds: renewed.map((loan) => loan.id) };
  });
}

/**
 * A loan registered by mistake disappears and the book is back as before it: on the shelf or, when
 * the loan took it from somebody, with that person. `previous` is the librarian's answer to that:
 * the loan to open again, 0 for the shelf, null while it was not asked.
 */
export async function deleteLoan(
  db: Db,
  loanId: number,
  previous: number | null,
): Promise<{ reopened: boolean }> {
  return db.transaction(async (tx) => {
    await lockCopies(tx, OF_LOANS, intArray([loanId]));
    const loan = await one<{ copy_id: number; before: number | null; name: string }>(
      tx,
      // Taken from somebody: the copy's last loan to end did it on the day this one went out, and
      // by the same person.
      `WITH ${STUDENTS}
       SELECT m.copy_id, l.id AS before, ${READER_IN_FULL} AS name
       FROM library.loan m LEFT JOIN LATERAL (
         SELECT * FROM library.loan e WHERE e.copy_id = m.copy_id AND e.returned_on IS NOT NULL
         ORDER BY e.returned_on DESC, e.id DESC LIMIT 1
       ) l ON l.returned_on = m.out_on AND l.in_by = m.out_by
       LEFT JOIN students s ON s.uid = l.student_uid
       WHERE m.id = $1 AND m.returned_on IS NULL`,
      [loanId],
    );
    if (!loan) throw new Refusal(409, 'Só um empréstimo ainda aberto pode ser excluído.');
    const { before, name } = loan;
    if (before !== null && previous !== 0 && previous !== before)
      throw new Refusal(409, `Antes deste empréstimo o livro estava com ${name}.`, {
        previous: { loanId: before, name },
      });
    const reopened = before !== null && previous === before;
    // Before the other is opened: a copy has one open loan at most.
    await tx.executeNative('DELETE FROM library.loan WHERE id = $1', [loanId]);
    if (reopened)
      await tx.executeNative(
        `UPDATE library.loan SET returned_on = NULL, in_by = NULL, return_condition = NULL
         WHERE id = $1`,
        [before],
      );
    await tx.executeNative('UPDATE library.copy SET status = $2 WHERE id = $1', [
      loan.copy_id,
      reopened ? 'emprestado' : 'disponivel',
    ]);
    return { reopened };
  });
}

/**
 * perdido: lost by the person who has it (the loan stays open as a pending item); sumiu: not found
 * and with nobody; found: back on the shelf (lost copy found or replaced), its loan closed.
 */
export async function setStatus(
  db: Db,
  { copyIds, status, loanIds }: z.output<typeof statusInput>,
  actor: string,
): Promise<number> {
  return db.transaction(async (tx) => {
    await lockCopies(tx, 'c.id = ANY($1::int[])', intArray(copyIds));
    const copies = await rows<{ id: number; status: Status; loan_id: number | null }>(
      tx,
      `SELECT c.id, c.status, l.id AS loan_id FROM library.copy c
       LEFT JOIN library.loan l ON l.copy_id = c.id AND l.returned_on IS NULL
       WHERE c.id = ANY($1::int[])`,
      [intArray(copyIds)],
    );
    const changed = copies.filter((copy) => {
      if (copy.loan_id !== null && loanIds && !loanIds.includes(copy.loan_id)) return false;
      if (status === 'found') return copy.status === 'perdido' || copy.status === 'sumiu';
      return (status === 'perdido') === (copy.loan_id !== null);
    });
    const open = changed.flatMap((copy) => copy.loan_id ?? []);
    if (status === 'found' && open.length)
      await tx.executeNative(CLOSE, [intArray(open), today(), actor]);
    await tx.executeNative('UPDATE library.copy SET status = $2 WHERE id = ANY($1::int[])', [
      intArray(changed.map((copy) => copy.id)),
      status === 'found' ? 'disponivel' : status,
    ]);
    return changed.length;
  });
}

/**
 * The end of a shelf check: copies seen there are back if they had "sumiu" and take the state
 * marked; the missing ones the librarian chose become "sumiu" (never one that is with someone).
 */
export async function applyInventory(
  db: Db,
  input: z.output<typeof inventoryInput>,
): Promise<void> {
  await db.transaction(async (tx) => {
    await lockCopies(
      tx,
      'c.id = ANY($1::int[])',
      intArray([...input.found.map((copy) => copy.id), ...input.missing]),
    );
    if (input.found.length)
      await tx.executeNative(
        `UPDATE library.copy c SET condition = coalesce(f.condition, c.condition),
           status = CASE WHEN c.status = 'sumiu' THEN 'disponivel' ELSE c.status END
         FROM jsonb_to_recordset($1::jsonb) AS f(id int, condition text) WHERE c.id = f.id`,
        [jsonParam(input.found)],
      );
    if (input.missing.length)
      await tx.executeNative(
        `UPDATE library.copy c SET status = 'sumiu' WHERE c.id = ANY($1::int[]) AND c.status = 'disponivel'
           AND NOT EXISTS (SELECT 1 FROM library.loan l WHERE l.copy_id = c.id AND l.returned_on IS NULL)`,
        [intArray(input.missing)],
      );
  });
}
