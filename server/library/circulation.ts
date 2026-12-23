import { CONDITION_LABELS, isWorse, type Condition } from '../../shared/library/library';
import { intArray, jsonParam, one, Refusal, rows, STUDENTS, today, type Db, type Tx } from './db';

type Borrower = {
  studentUid: string | null;
  teacherOid: string | null;
  teacherName: string | null;
};

type Locked = {
  id: number;
  code: string;
  kind: 'lit' | 'did';
  status: string;
  condition: Condition | null;
  loan_id: number | null;
  same: number;
  holder: string | null;
};

/**
 * Locks the copies, always in the same order, and only then reads who has each one: read together
 * with the lock, a loan that changed while it was awaited would show as it was before.
 */
async function lockCopies(db: Tx, ids: number[], borrower?: Borrower): Promise<Locked[]> {
  await db.executeNative(
    'SELECT 1 FROM library.copy WHERE id = ANY($1::int[]) ORDER BY id FOR UPDATE',
    [intArray(ids)],
  );
  return rows<Locked>(
    db,
    `WITH ${STUDENTS}
     SELECT c.id, c.code, t.kind, c.status, c.condition, l.id AS loan_id,
       (l.student_uid IS NOT DISTINCT FROM $2::uuid AND l.teacher_oid IS NOT DISTINCT FROM $3::uuid)::int AS same,
       coalesce(s.name || coalesce(' (' || s.class_name || ')', ''), l.teacher_name || ' (PROFESSOR)') AS holder
     FROM library.copy c JOIN library.title t ON t.id = c.title_id
     LEFT JOIN library.loan l ON l.copy_id = c.id AND l.returned_on IS NULL
     LEFT JOIN students s ON s.uid = l.student_uid
     WHERE c.id = ANY($1::int[]) ORDER BY c.id`,
    [intArray(ids), borrower?.studentUid ?? null, borrower?.teacherOid ?? null],
  );
}

const closeLoan = (db: Tx, loanId: number, actor: string) =>
  db.executeNative('UPDATE library.loan SET returned_on = $2, in_by = $3 WHERE id = $1', [
    loanId,
    today(),
    actor,
  ]);

/**
 * Lends literary books (with a due date) or delivers textbooks (for the year). A copy still with
 * someone else is refused with that person's name, unless the librarian confirmed: then it is
 * returned first. A copy that had "sumiu" is evidently back.
 */
type LendInput = {
  copyIds: number[];
  dueOn?: string | null;
  note?: string;
  replace?: boolean;
  /** The state of a copy that has none yet, seen when it goes out. */
  condition?: Condition | null;
};

/** The refusals before a loan: missing books, textbooks to a teacher, the date, someone else's book. */
function checkLend(copies: Locked[], input: LendInput, borrower: Borrower) {
  if (copies.length !== input.copyIds.length)
    throw new Refusal(404, 'Algum livro não existe mais. Atualize a tela.');
  if (borrower.teacherOid && copies.some((copy) => copy.kind === 'did'))
    throw new Refusal(400, 'Livro didático é entregue só a alunos.');
  if (copies.some((copy) => copy.kind === 'lit') && !input.dueOn)
    throw new Refusal(400, 'Informe a data de devolução.');
  if (input.dueOn && input.dueOn < today())
    throw new Refusal(400, 'A data de devolução já passou.');
  const busy = copies.filter((copy) => copy.loan_id !== null && copy.same !== 1);
  if (busy.length && !input.replace)
    throw new Refusal(409, 'Livro ainda com outra pessoa.', {
      holders: busy.map((copy) => ({ code: copy.code, name: copy.holder })),
    });
}

export async function lend(
  db: Db,
  input: LendInput,
  borrower: Borrower,
  actor: string,
): Promise<void> {
  if (borrower.teacherOid && !borrower.teacherName)
    throw new Refusal(404, 'Professor não encontrado.');
  await db.transaction(async (tx) => {
    const copies = await lockCopies(tx, input.copyIds, borrower);
    checkLend(copies, input, borrower);
    for (const copy of copies) {
      if (input.condition)
        await tx.executeNative(
          'UPDATE library.copy SET condition = $2 WHERE id = $1 AND condition IS NULL',
          [copy.id, input.condition],
        );
      if (copy.same === 1 && copy.loan_id !== null) {
        // Already with this reader: the new date holds, and a lost copy is with the reader again.
        await tx.executeNative(
          'UPDATE library.loan SET due_on = coalesce($2, due_on) WHERE id = $1',
          [copy.loan_id, copy.kind === 'lit' ? input.dueOn! : null],
        );
        await tx.executeNative(
          "UPDATE library.copy SET status = 'emprestado' WHERE id = $1 AND status = 'perdido'",
          [copy.id],
        );
        continue;
      }
      if (copy.loan_id !== null) await closeLoan(tx, Number(copy.loan_id), actor);
      await tx.executeNative(
        `INSERT INTO library.loan (copy_id, student_uid, teacher_oid, teacher_name, out_on, due_on, note, out_by)
         VALUES ($1, $2::uuid, $3::uuid, $4, $5, $6, $7, $8)`,
        [
          copy.id,
          borrower.studentUid,
          borrower.teacherOid,
          borrower.teacherName,
          today(),
          copy.kind === 'lit' ? input.dueOn! : null,
          input.note || null,
          actor,
        ],
      );
      await tx.executeNative("UPDATE library.copy SET status = 'emprestado' WHERE id = $1", [
        copy.id,
      ]);
    }
  });
}

/**
 * Returns the copies of these loans. A loan that ended meanwhile is left alone: its copy may already
 * be with someone else. A worse state than the copy had asks for a short sentence, kept in the loan
 * with who returned it. A lost copy stays lost: it leaves only as found or replaced. Returns the
 * loans closed now.
 */
export async function giveBack(
  db: Db,
  input: { loanIds: number[]; condition?: Condition | null; note?: string },
  actor: string,
): Promise<{ loanIds: number[] }> {
  return db.transaction(async (tx) => {
    const lent = await rows<{ copy_id: number }>(
      tx,
      'SELECT copy_id FROM library.loan WHERE id = ANY($1::int[])',
      [intArray(input.loanIds)],
    );
    const copyIds = lent.map((loan) => loan.copy_id);
    const copies = (await lockCopies(tx, copyIds)).filter(
      (copy) =>
        copy.loan_id !== null && input.loanIds.includes(copy.loan_id) && copy.status !== 'perdido',
    );
    const condition = input.condition ?? null;
    if (!input.note && copies.some((copy) => isWorse(copy.condition, condition)))
      throw new Refusal(
        400,
        `O livro voltou pior (${condition ? CONDITION_LABELS[condition] : ''}). Conte em poucas palavras o que aconteceu.`,
        { needsNote: true },
      );
    for (const copy of copies) {
      await tx.executeNative(
        // The sentence goes after the note written when the book went out.
        `UPDATE library.loan SET returned_on = $2, return_condition = $3, in_by = $4,
           note = CASE WHEN $5::text IS NULL THEN note WHEN note IS NULL THEN $5
             ELSE left(note || ' · ' || $5, 300) END WHERE id = $1`,
        // No state given: the copy came back as it was, and the history says so.
        [copy.loan_id, today(), condition ?? copy.condition, actor, input.note || null],
      );
      await tx.executeNative(
        "UPDATE library.copy SET status = 'disponivel', condition = coalesce($2, condition) WHERE id = $1",
        [copy.id, condition],
      );
    }
    return { loanIds: copies.map((copy) => Number(copy.loan_id)) };
  });
}

export async function renew(db: Db, loanId: number, dueOn: string): Promise<void> {
  if (dueOn < today()) throw new Refusal(400, 'A nova data já passou.');
  const result = await db.executeNative(
    'UPDATE library.loan SET due_on = $2 WHERE id = $1 AND returned_on IS NULL AND due_on IS NOT NULL',
    [loanId, dueOn],
  );
  if (result.changes !== 1) throw new Refusal(409, 'Este empréstimo já foi encerrado.');
}

/** A loan registered by mistake disappears and the copy is back on the shelf, as before it. */
export async function deleteLoan(db: Db, loanId: number): Promise<void> {
  await db.transaction(async (tx) => {
    const loan = await one<{ copy_id: number }>(
      tx,
      'DELETE FROM library.loan WHERE id = $1 AND returned_on IS NULL RETURNING copy_id',
      [loanId],
    );
    if (!loan) throw new Refusal(409, 'Só um empréstimo ainda aberto pode ser excluído.');
    await tx.executeNative("UPDATE library.copy SET status = 'disponivel' WHERE id = $1", [
      loan.copy_id,
    ]);
  });
}

/**
 * perdido: lost by the person who has it (the loan stays open as a pending item); sumiu: not found
 * and with nobody; found: back on the shelf (lost copy found or replaced), its loan closed.
 */
export async function setStatus(
  db: Db,
  input: { copyIds: number[]; status: 'perdido' | 'sumiu' | 'found' },
  actor: string,
): Promise<number> {
  return db.transaction(async (tx) => {
    const copies = await lockCopies(tx, input.copyIds);
    let changed = 0;
    for (const copy of copies) {
      const open = copy.loan_id !== null;
      if (input.status === 'perdido' && open) {
        await tx.executeNative("UPDATE library.copy SET status = 'perdido' WHERE id = $1", [
          copy.id,
        ]);
      } else if (input.status === 'sumiu' && !open) {
        await tx.executeNative("UPDATE library.copy SET status = 'sumiu' WHERE id = $1", [copy.id]);
      } else if (input.status === 'found' && ['perdido', 'sumiu'].includes(copy.status)) {
        if (open) await closeLoan(tx, Number(copy.loan_id), actor);
        await tx.executeNative("UPDATE library.copy SET status = 'disponivel' WHERE id = $1", [
          copy.id,
        ]);
      } else continue;
      changed += 1;
    }
    return changed;
  });
}

/**
 * The end of a shelf check: copies seen there are back if they had "sumiu" and take the state
 * marked; the missing ones the librarian chose become "sumiu" (never one that is with someone).
 */
export async function applyInventory(
  db: Db,
  input: { found: { id: number; condition: Condition | null }[]; missing: number[] },
): Promise<void> {
  await db.transaction(async (tx) => {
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
