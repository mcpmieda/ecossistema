import type { MarkChangeV1, MarkConflictV1, MarkV1 } from '../../../../shared/teachers/portal-v1';
import { recordResetWriteV1 } from '../../../student-portal/integration/year-reset/writer-v1';
import type { GradebookPostgresTransactionV1 } from '../../persistence/postgres/postgres-database-v1';

/*
 * The grades of the assessments and activities as they are written, whoever writes them: a teacher in
 * the portal or the school, the second assessment of every class at once.
 */
type TxV1 = GradebookPostgresTransactionV1;
type Row = Record<string, unknown>;

/** As the database keeps a grade: no line for a blank one, null for "Não fez", or the thousandths. */
type KeptV1 = number | null | undefined;
const keptOf = (mark: MarkV1): KeptV1 => {
  if (mark === null) return undefined;
  return mark === 'NF' ? null : Math.round(mark * 1000);
};
const markOf = (kept: KeptV1): MarkV1 => {
  if (kept === undefined) return null;
  return kept === null ? 'NF' : kept / 1000;
};
/** As the history writes it. */
const writtenOf = (kept: KeptV1): string | null => {
  if (kept === undefined) return null;
  return kept === null ? 'NF' : String(kept);
};
const placeOf = (part: unknown, student: unknown) => `${String(part)} ${String(student)}`;

export type MarkWriteV1 = { part: number; student: number; before: KeptV1; after: KeptV1 };
/** What the grades asked for change, each only over the one that was seen, and the ones somebody else
 * changed meanwhile, as they are now. Asked twice, the second time changes nothing. */
export async function compareMarksV1(
  tx: TxV1,
  marks: readonly MarkChangeV1[],
): Promise<{ changes: MarkWriteV1[]; stayed: Omit<MarkConflictV1, 'by'>[] }> {
  const kept = await tx.query<Row>(
    `SELECT n.instrumento_id,n.aluno_id,n.valor FROM jsonb_to_recordset($1::text::jsonb) AS x(part integer,student integer)
    JOIN gradebook.nota n ON n.instrumento_id=x.part AND n.aluno_id=x.student`,
    [JSON.stringify(marks.map(({ part, student }) => ({ part, student })))],
  );
  const now = new Map<string, KeptV1>(
    kept.map((row) => [
      placeOf(row.instrumento_id, row.aluno_id),
      row.valor === null ? null : Number(row.valor),
    ]),
  );
  const changes: MarkWriteV1[] = [];
  const stayed: Omit<MarkConflictV1, 'by'>[] = [];
  for (const { part, student, from, to } of marks) {
    const before = now.get(placeOf(part, student));
    const after = keptOf(to);
    if (before === after) continue;
    if (before === keptOf(from))
      changes.push({ part: Number(part), student: Number(student), before, after });
    else stayed.push({ part, student, now: markOf(before) });
  }
  return { changes, stayed };
}

/** Everybody of the classes whose regimento changes with what was written: it counts once each subject has
 * a grade of the 3º trimestre, so it is with the first of a subject, or without the last. */
async function regimentClassesV1(tx: TxV1, history: string): Promise<number[]> {
  const rows = await tx.query<Row>(
    `SELECT v.aluno_id FROM (
      SELECT i.oferta_id,count(*) FILTER (WHERE x.after<>'NF')-count(*) FILTER (WHERE x.before<>'NF') AS more
      FROM jsonb_to_recordset($1::text::jsonb) AS x(part integer,before text,after text)
      JOIN gradebook.instrumento i ON i.id=x.part WHERE i.trimestre=3 GROUP BY i.oferta_id) typed
    CROSS JOIN LATERAL (SELECT count(n.valor) AS graded FROM gradebook.instrumento i
      JOIN gradebook.nota n ON n.instrumento_id=i.id WHERE i.oferta_id=typed.oferta_id AND i.trimestre=3) now
    JOIN gradebook.oferta o ON o.id=typed.oferta_id
    JOIN gradebook.vinculo v ON v.turma_id=o.turma_id AND v.situacao IS DISTINCT FROM 6
    WHERE (graded>0)<>(graded-more>0)`,
    [history],
  );
  return rows.map((row) => Number(row.aluno_id));
}

/** Writes them, and in the history who did it and what each one was. */
export async function writeMarksV1(
  tx: TxV1,
  year: number,
  person: { readonly oid: string; readonly name: string },
  changes: readonly MarkWriteV1[],
): Promise<void> {
  const typed = changes.filter(({ after }) => after !== undefined);
  const erased = changes.filter(({ after }) => after === undefined);
  await tx.executeNative(
    `INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor)
    SELECT x.part,x.student,x.after FROM jsonb_to_recordset($1::text::jsonb) AS x(part integer,student integer,after integer)
    ON CONFLICT(instrumento_id,aluno_id) DO UPDATE SET valor=EXCLUDED.valor`,
    [JSON.stringify(typed)],
  );
  await tx.executeNative(
    `DELETE FROM gradebook.nota n USING jsonb_to_recordset($1::text::jsonb) AS x(part integer,student integer)
    WHERE n.instrumento_id=x.part AND n.aluno_id=x.student`,
    [JSON.stringify(erased)],
  );
  const history = JSON.stringify(
    changes.map(({ part, student, before, after }) => ({
      part,
      student,
      before: writtenOf(before),
      after: writtenOf(after),
    })),
  );
  const { rows } = await tx.executeNative<{ trimestre: number }>(
    `INSERT INTO gradebook.nota_mudanca(oferta_id,aluno_id,trimestre,slot,instrumento_id,descricao,antes,depois,por,nome)
    SELECT i.oferta_id,x.student,i.trimestre,i.slot,i.id,i.descricao,x.before,x.after,$1::uuid,$2
    FROM jsonb_to_recordset($3::text::jsonb) AS x(part integer,student integer,before text,after text)
    JOIN gradebook.instrumento i ON i.id=x.part RETURNING trimestre`,
    [person.oid, person.name, history],
  );
  // Only of whom these are named, the editions of the Portal do Aluno are prepared again.
  const studentIds = changes.map(({ student }) => student);
  if (rows.some(({ trimestre }) => trimestre === 3))
    studentIds.push(...(await regimentClassesV1(tx, history)));
  await recordResetWriteV1(tx, year, 'marks', { changed: true, studentIds });
}
