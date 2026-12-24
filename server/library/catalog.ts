import {
  codeFromScan,
  codeSearch,
  isbnForms,
  titleInput,
  type CopyDetail,
  type CopyRow,
  type Holder,
  type InventoryRow,
  type Kind,
  type Named,
  type SearchResult,
  type Status,
  type TitleDetail,
  type TitleRow,
} from '../../shared/library/library';
import type { z } from 'zod';
import {
  fold,
  foldText,
  intArray,
  jsonParam,
  likeWords,
  lockCopies,
  one,
  PLACES,
  READER,
  READER_GROUP,
  READER_IN_FULL,
  Refusal,
  rows,
  STUDENTS,
  text,
  textArray,
  today,
  YEAR,
  type Db,
  type Tx,
  type Param,
  type Row,
} from './db';
import { HISTORY_COLUMNS, historyRow, photoOf } from './people';

type TitleData = z.output<typeof titleInput>;

/** How many of the copies `c` are in a status. */
export const copiesIn = (status: Status) => `count(*) FILTER (WHERE c.status = '${status}')::int`;
/** A copy whose label is still to print (as `needsLabel` in shared/library). */
export const NEEDS_LABEL = "c.label_printed_on IS NULL AND c.status NOT IN ('perdido', 'sumiu')";
/** A literary copy `c` with no place, its own nor its title's (`t`). */
export const NO_PLACE =
  "t.kind = 'lit' AND c.id IS NOT NULL AND coalesce(c.place_id, t.place_id) IS NULL";

/**
 * The books of `where`, their copies counted in one pass. In a complete order, the same at every
 * read: textbooks by grade, subject and cycle (the newest first), then by name.
 */
const titlesSql = (where: string, more = '') => `WITH ${PLACES}
  -- The production driver reads a text[] as its text form ("{A,B}"); as jsonb it arrives as a list.
  SELECT t.id, t.kind, t.name, to_jsonb(t.authors) AS authors, t.isbn, s.code AS subject, t.grade,
    t.cycle_start, t.cycle_end, (t.cycle_end < ${YEAR})::int AS expired, pl.path AS place,
    jsonb_agg(DISTINCT coalesce(c.place_id, t.place_id))
      FILTER (WHERE c.id IS NOT NULL AND coalesce(c.place_id, t.place_id) IS NOT NULL) AS place_ids,
    count(c.id)::int AS copies, ${copiesIn('disponivel')} AS available,
    ${copiesIn('emprestado')} AS out, ${copiesIn('sumiu')} AS missing, ${copiesIn('perdido')} AS lost,
    count(*) FILTER (WHERE ${NEEDS_LABEL})::int AS unlabeled,
    (count(*) FILTER (WHERE ${NO_PLACE}) > 0)::int AS placeless, ph.id AS cover_id${more}
  FROM library.title t LEFT JOIN library.subject s ON s.id = t.subject_id
  LEFT JOIN places pl ON pl.id = t.place_id
  LEFT JOIN library.photo ph ON ph.title_id = t.id AND ph.cover
  LEFT JOIN library.copy c ON c.title_id = t.id
  WHERE ${where} GROUP BY t.id, s.code, pl.path, ph.id
  ORDER BY t.grade NULLS FIRST, s.code, t.cycle_end DESC, t.cycle_start DESC, t.name, t.id`;

const number = (value: unknown) => (value === null ? null : Number(value));
const titleRow = (row: Row): TitleRow => ({
  id: Number(row.id),
  kind: row.kind as Kind,
  name: text(row.name),
  authors: (row.authors as string[] | null) ?? [],
  isbn: (row.isbn as string | null) ?? null,
  subject: (row.subject as string | null) ?? null,
  grade: number(row.grade),
  cycleStart: number(row.cycle_start),
  cycleEnd: number(row.cycle_end),
  place: (row.place as string | null) ?? null,
  placeIds: (row.place_ids as number[] | null) ?? [],
  copies: Number(row.copies),
  available: Number(row.available),
  out: Number(row.out),
  missing: Number(row.missing),
  lost: Number(row.lost),
  unlabeled: Number(row.unlabeled),
  placeless: row.placeless === 1,
  expired: row.expired === 1,
  coverId: number(row.cover_id),
});

export async function listTitles(db: Db, kind: Kind): Promise<TitleRow[]> {
  return (await rows(db, titlesSql('t.kind = $1'), [kind])).map(titleRow);
}

/** The first books with the text in the name, author or subject, of that ISBN or with that copy:
 * of a number alone, all of them, as nearly every textbook has a copy 10. */
export async function searchTitles(
  db: Db,
  query: string,
): Promise<Pick<SearchResult, 'titles' | 'more'>> {
  if (!query.trim()) return { titles: [], more: 0 };
  const code = codeSearch(query);
  const found = await rows(
    db,
    `${titlesSql(
      `${fold('t.name')} LIKE ALL($1::text[]) OR ${fold("array_to_string(t.authors, ' ')")} LIKE ALL($1::text[])
       OR ${fold('s.name')} LIKE ALL($1::text[]) OR s.code = $2 OR t.isbn = ANY($3::text[]) OR t.id IN (
         SELECT x.title_id FROM library.copy x
         WHERE x.code = $4 OR x.prefix = $5 OR (x.prefix LIKE $6 AND x.seq = $7))`,
      ', count(*) OVER ()::int AS found',
    )} LIMIT ${code?.seq ? 100 : 20}`,
    [
      likeWords(query),
      foldText(query),
      textArray(isbnForms(query)),
      code?.code ?? null,
      code?.prefix ?? null,
      `${code?.letters ?? ''}%`,
      code?.seq ?? null,
    ],
  );
  return { titles: found.map(titleRow), more: Number(found[0]?.found ?? 0) - found.length };
}

/** Copies with their title, their place and who has them now. */
const copyRows = (db: Db, where: string, value: Param) =>
  rows(
    db,
    `WITH ${STUDENTS}, ${PLACES}
     SELECT c.id, c.code, c.status, c.condition, coalesce(cp.path, tp.path) AS place,
       (c.label_printed_on IS NOT NULL)::int AS label_printed, t.id AS title_id, t.name AS title, t.kind,
       su.code AS subject, t.grade, ph.id AS cover_id,
       l.id AS loan_id, l.student_uid::text AS student_uid, l.teacher_oid::text AS teacher_oid,
       ${READER} AS holder, ${READER_GROUP} AS holder_group, s.year, s.aluno_id,
       l.out_on::text AS out_on, l.due_on::text AS due_on
     FROM library.copy c JOIN library.title t ON t.id = c.title_id
     LEFT JOIN library.subject su ON su.id = t.subject_id
     LEFT JOIN library.photo ph ON ph.title_id = t.id AND ph.cover
     LEFT JOIN places cp ON cp.id = c.place_id LEFT JOIN places tp ON tp.id = t.place_id
     LEFT JOIN library.loan l ON l.copy_id = c.id AND l.returned_on IS NULL
     LEFT JOIN students s ON s.uid = l.student_uid
     WHERE ${where} ORDER BY c.prefix, c.seq`,
    [value],
  );
const copyRow = (row: Row): CopyRow => ({
  id: Number(row.id),
  code: text(row.code),
  status: row.status as Status,
  condition: (row.condition as CopyRow['condition']) ?? null,
  place: (row.place as string | null) ?? null,
  holder: holderOf(row),
  labelPrinted: row.label_printed === 1,
});

const holderOf = (row: Row): Holder | null =>
  row.loan_id === null
    ? null
    : {
        loanId: Number(row.loan_id),
        person: row.teacher_oid
          ? { type: 'teacher', id: text(row.teacher_oid) }
          : { type: 'student', id: text(row.student_uid) },
        name: text(row.holder),
        group: (row.holder_group as string | null) ?? null,
        photo: photoOf(row),
        outOn: text(row.out_on),
        dueOn: (row.due_on as string | null) ?? null,
      };

/** The copy a scanned or typed code names. */
async function copyByCode(db: Db, typed: string): Promise<Row | undefined> {
  const code = codeFromScan(typed);
  return code ? (await copyRows(db, 'c.code = $1', code))[0] : undefined;
}
export const unknownCode = (typed: string) =>
  new Refusal(
    404,
    `Nenhum livro com o código ${codeFromScan(typed) ?? typed.trim().toUpperCase()}.`,
  );

export async function searchCopy(db: Db, typed: string): Promise<SearchResult['copy']> {
  const row = await copyByCode(db, typed);
  return row ? { ...copyRow(row), title: text(row.title), kind: row.kind as Kind } : null;
}

/** A scanned or typed copy: its title, who has it and who had it. */
export async function copyDetail(db: Db, typed: string): Promise<CopyDetail> {
  const row = await copyByCode(db, typed);
  if (!row) throw unknownCode(typed);
  const copy = copyRow(row);
  const [history, photos] = await Promise.all([
    rows(
      db,
      `WITH ${STUDENTS} SELECT ${HISTORY_COLUMNS}, ${READER_IN_FULL} AS reader
       FROM library.loan l JOIN library.copy c ON c.id = l.copy_id JOIN library.title t ON t.id = c.title_id
       LEFT JOIN students s ON s.uid = l.student_uid
       WHERE c.id = $1 AND l.returned_on IS NOT NULL ORDER BY l.returned_on DESC, l.id DESC LIMIT 50`,
      [copy.id],
    ),
    rows(
      db,
      `SELECT id, (loan_id IS NOT NULL)::int AS from_return, taken_on::text AS taken_on
       FROM library.photo WHERE copy_id = $1 ORDER BY taken_on DESC, id DESC`,
      [copy.id],
    ),
  ]);
  return {
    ...copy,
    title: {
      id: Number(row.title_id),
      kind: row.kind as Kind,
      name: text(row.title),
      subject: (row.subject as string | null) ?? null,
      grade: number(row.grade),
      coverId: number(row.cover_id),
    },
    history: history.map(historyRow),
    photos: photos.map((photo) => ({
      id: Number(photo.id),
      fromReturn: photo.from_return === 1,
      takenOn: text(photo.taken_on),
    })),
  };
}

/** The copies a shelf check expects: a place and the places inside it, or all literary books. */
export async function inventoryCopies(db: Db, placeId: number | null): Promise<InventoryRow[]> {
  const found = await rows(
    db,
    `WITH RECURSIVE inside AS (
       SELECT id FROM library.place WHERE id = $1
       UNION SELECT p.id FROM library.place p JOIN inside ON p.parent_id = inside.id
     )
     SELECT c.id, c.code, t.name AS title, c.status, c.condition,
       EXISTS (SELECT 1 FROM library.loan l WHERE l.copy_id = c.id AND l.returned_on IS NULL)::int AS out
     FROM library.copy c JOIN library.title t ON t.id = c.title_id
     WHERE t.kind = 'lit' AND ($1::int IS NULL OR coalesce(c.place_id, t.place_id) IN (SELECT id FROM inside))
     ORDER BY t.name, t.id, c.seq`,
    [placeId],
  );
  return found.map((row) => ({
    id: Number(row.id),
    code: text(row.code),
    title: text(row.title),
    status: row.status as Status,
    condition: (row.condition as CopyRow['condition']) ?? null,
    out: row.out === 1,
  }));
}

export async function getTitle(db: Db, id: number): Promise<TitleDetail> {
  const row = await one(
    db,
    titlesSql('t.id = $1', ', t.publisher, t.year, t.volume, t.place_id, t.subject_id'),
    [id],
  );
  if (!row) throw new Refusal(404, 'Este livro não existe mais.');
  const [copyList, photos] = await Promise.all([
    copyRows(db, 'c.title_id = $1', id),
    rows(
      db,
      `SELECT p.id, p.cover::int AS cover, (p.loan_id IS NOT NULL)::int AS from_return, c.code
       FROM library.photo p LEFT JOIN library.copy c ON c.id = p.copy_id
       WHERE p.title_id = $1 ORDER BY p.cover DESC, c.seq NULLS FIRST, p.id`,
      [id],
    ),
  ]);
  return {
    ...titleRow(row),
    publisher: (row.publisher as string | null) ?? null,
    year: number(row.year),
    volume: (row.volume as string | null) ?? null,
    placeId: number(row.place_id),
    subjectId: number(row.subject_id),
    copyList: copyList.map(copyRow),
    photos: photos.map((photo) => ({
      id: Number(photo.id),
      cover: photo.cover === 1,
      fromReturn: photo.from_return === 1,
      code: (photo.code as string | null) ?? null,
    })),
  };
}

function checkKind(input: TitleData) {
  const textbook = Boolean(input.subjectId && input.grade && input.cycleStart && input.cycleEnd);
  if (input.kind === 'did' && !textbook)
    throw new Refusal(400, 'Informe a matéria, a série e os anos do ciclo.');
  if (input.kind === 'did' && input.cycleEnd! < input.cycleStart!)
    throw new Refusal(400, 'O ano de fim do ciclo vem antes do início.');
}

/** The next codes of the book's prefix for so many copies; a code is never given twice. */
async function nextCodes(db: Tx, titleId: number, quantity: number) {
  const title = await one<{ prefix: string; kind: Kind }>(
    db,
    `SELECT CASE WHEN t.kind = 'lit' THEN 'LIT' ELSE s.code || t.grade END AS prefix, t.kind
     FROM library.title t LEFT JOIN library.subject s ON s.id = t.subject_id WHERE t.id = $1`,
    [titleId],
  );
  if (!title) throw new Refusal(404, 'Este livro não existe mais.');
  const counter = await one<{ last: number }>(
    db,
    `INSERT INTO library.counter (prefix, last) VALUES ($1, $2)
     ON CONFLICT (prefix) DO UPDATE SET last = library.counter.last + excluded.last RETURNING last`,
    [title.prefix, quantity],
  );
  return { ...title, first: Number(counter!.last) - quantity + 1 };
}

async function addCopies(
  db: Tx,
  titleId: number,
  quantity: number,
  conditions: Partial<Record<string, number>> = {},
) {
  const { kind, prefix, first } = await nextCodes(db, titleId, quantity);
  // Literary copies start as BOM, except the ones given another state; textbooks start without one.
  const states = Object.entries(conditions).flatMap(([state, count]) =>
    Array.from({ length: count ?? 0 }, () => state),
  );
  if (states.length > quantity)
    throw new Refusal(400, 'Há mais exemplares nos estados do que na quantidade.');
  const list = Array.from(
    { length: quantity },
    (_, index) => states[index] ?? (kind === 'lit' ? 'bom' : null),
  );
  const made = await rows<{ code: string }>(
    db,
    `INSERT INTO library.copy (title_id, prefix, seq, condition)
     SELECT $1, $2, $3 + n - 1, (ARRAY(SELECT jsonb_array_elements_text($4::jsonb)))[n]
     FROM generate_series(1, $5::int) n
     RETURNING code`,
    [titleId, prefix, first, jsonParam(list), quantity],
  );
  return made
    .map((row) => text(row.code))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
}

export async function createTitle(db: Db, input: TitleData): Promise<number> {
  checkKind(input);
  // A book that looks repeated is warned about; confirmed, it is registered. The same ISBN always
  // does; the same name, in a textbook, only with the same subject, grade and a cycle in common.
  if (!input.confirmed) {
    const similar = await rows<{ name: string }>(
      db,
      `SELECT t.name || coalesce(' (' || s.code || t.grade || ' · ' || t.cycle_start || '–' || t.cycle_end || ')', '') AS name
       FROM library.title t LEFT JOIN library.subject s ON s.id = t.subject_id
       WHERE t.kind = $1 AND (t.isbn = ANY($2::text[]) OR (${fold('t.name')} = $3 AND (t.kind = 'lit'
         OR (t.subject_id = $4 AND t.grade = $5 AND t.cycle_start <= $7 AND t.cycle_end >= $6))))
       ORDER BY t.name, t.id LIMIT 3`,
      [
        input.kind,
        textArray(isbnForms(input.isbn ?? '')),
        foldText(input.name),
        input.subjectId ?? null,
        input.grade ?? null,
        input.cycleStart ?? null,
        input.cycleEnd ?? null,
      ],
    );
    if (similar.length)
      throw new Refusal(409, 'Parece que este livro já está cadastrado.', {
        similar: similar.map((row) => row.name),
      });
  }
  return db.transaction(async (tx) => {
    const lit = input.kind === 'lit';
    const created = await one<{ id: number }>(
      tx,
      `INSERT INTO library.title (kind, name, authors, publisher, year, volume, isbn, place_id,
         subject_id, grade, cycle_start, cycle_end)
       VALUES ($1, $2, ARRAY(SELECT jsonb_array_elements_text($3::jsonb)), $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING id`,
      [
        input.kind,
        input.name,
        jsonParam(input.authors),
        input.publisher ?? null,
        input.year ?? null,
        input.volume ?? null,
        input.isbn ?? null,
        input.placeId ?? null,
        lit ? null : input.subjectId!,
        lit ? null : input.grade!,
        lit ? null : input.cycleStart!,
        lit ? null : input.cycleEnd!,
      ],
    );
    const id = Number(created!.id);
    await addCopies(tx, id, input.quantity ?? 1, input.conditions);
    return id;
  });
}

/** Another subject or grade gives every copy a new code: only while the old ones are written nowhere,
 * neither in a label nor in a loan (owner decision 24/12/2026). */
async function recode(db: Tx, id: number, input: TitleData) {
  await lockCopies(db, 'c.title_id = $1', id);
  const copies = await one<{ total: number; used: number }>(
    db,
    `SELECT count(*)::int AS total, count(*) FILTER (WHERE c.label_printed_on IS NOT NULL
       OR EXISTS (SELECT 1 FROM library.loan l WHERE l.copy_id = c.id))::int AS used
     FROM library.copy c WHERE c.title_id = $1`,
    [id],
  );
  if (copies!.used)
    throw new Refusal(
      409,
      'A matéria e a série não mudam mais: já há exemplar com etiqueta ou que foi emprestado.',
    );
  await db.executeNative('UPDATE library.title SET subject_id = $2, grade = $3 WHERE id = $1', [
    id,
    input.subjectId!,
    input.grade!,
  ]);
  if (!copies!.total) return;
  const { prefix, first } = await nextCodes(db, id, copies!.total);
  await db.executeNative(
    `UPDATE library.copy c SET prefix = $2, seq = $3::int + n.place - 1
     FROM (SELECT id, row_number() OVER (ORDER BY seq)::int AS place FROM library.copy WHERE title_id = $1) n
     WHERE c.id = n.id`,
    [id, prefix, first],
  );
}

export async function updateTitle(db: Db, id: number, input: TitleData): Promise<void> {
  checkKind(input);
  await db.transaction(async (tx) => {
    const current = await one<{ kind: Kind; subject_id: number | null; grade: number | null }>(
      tx,
      'SELECT kind, subject_id, grade FROM library.title WHERE id = $1 FOR UPDATE',
      [id],
    );
    if (!current) throw new Refusal(404, 'Este livro não existe mais.');
    if (current.kind !== input.kind)
      throw new Refusal(409, 'Um livro didático não vira literário, nem o contrário.');
    const recoded =
      input.kind === 'did' &&
      (Number(current.subject_id) !== input.subjectId || Number(current.grade) !== input.grade);
    if (recoded) await recode(tx, id, input);
    await tx.executeNative(
      `UPDATE library.title SET name = $2, authors = ARRAY(SELECT jsonb_array_elements_text($3::jsonb)),
         publisher = $4, year = $5, volume = $6, isbn = $7, cycle_start = $8, cycle_end = $9
         ${input.placeId === undefined ? '' : ', place_id = $10'}
       WHERE id = $1`,
      [
        id,
        input.name,
        jsonParam(input.authors),
        input.publisher ?? null,
        input.year ?? null,
        input.volume ?? null,
        input.isbn ?? null,
        input.kind === 'did' ? input.cycleStart! : null,
        input.kind === 'did' ? input.cycleEnd! : null,
        // Left as it is when the form did not change it: another person may have moved the book.
        ...(input.placeId === undefined ? [] : [input.placeId]),
      ],
    );
  });
}

/** The book ends with `total` copies: the missing ones are created, never fewer than it has. */
export async function setCopyTotal(
  db: Db,
  id: number,
  total: number,
): Promise<{ created: number; codes: string[] }> {
  return db.transaction(async (tx) => {
    // The book is locked and only then its copies are counted: the same total saved twice, or by
    // two people, creates them once.
    const book = await one(tx, 'SELECT 1 FROM library.title WHERE id = $1 FOR UPDATE', [id]);
    if (!book) throw new Refusal(404, 'Este livro não existe mais.');
    const counted = await one<{ copies: number }>(
      tx,
      'SELECT count(*)::int AS copies FROM library.copy WHERE title_id = $1',
      [id],
    );
    const created = total - counted!.copies;
    if (created < 0)
      throw new Refusal(409, 'Para diminuir, marque os exemplares que saem e exclua.');
    const codes = created > 0 ? await addCopies(tx, id, created) : [];
    return { created, codes };
  });
}

/** Nothing out, lost or delivered may vanish: its reader would lose the pending item. */
async function refuseOpenLoans(db: Tx, where: string, ids: number[]) {
  // With the copies locked, no loan starts between this check and the delete, which would take it
  // along.
  await lockCopies(db, `${where} = ANY($1::int[])`, intArray(ids));
  const open = await rows<{ code: string; total: number }>(
    db,
    `SELECT c.code, count(*) OVER ()::int AS total
     FROM library.copy c JOIN library.loan l ON l.copy_id = c.id AND l.returned_on IS NULL
     WHERE ${where} = ANY($1::int[]) ORDER BY c.prefix, c.seq LIMIT 5`,
    [intArray(ids)],
  );
  if (!open.length) return;
  const { total } = open[0]!;
  const codes = open.map((row) => row.code).join(', ');
  throw new Refusal(
    409,
    `${total} ${total === 1 ? 'exemplar ainda está' : 'exemplares ainda estão'} com alguém: ${codes}${
      total > open.length ? ` e mais ${total - open.length}` : ''
    }. Devolva ou resolva antes de excluir.`,
  );
}

/** Deletes titles with their copies and history; returns the photo files to remove. */
export async function deleteTitles(db: Db, ids: number[]): Promise<string[]> {
  return db.transaction(async (tx) => {
    await refuseOpenLoans(tx, 'c.title_id', ids);
    const photos = await rows<{ path: string }>(
      tx,
      'DELETE FROM library.photo WHERE title_id = ANY($1::int[]) RETURNING path',
      [intArray(ids)],
    );
    await tx.executeNative('DELETE FROM library.title WHERE id = ANY($1::int[])', [intArray(ids)]);
    return photos.map((photo) => photo.path);
  });
}

/** Deletes copies with their history and photos; returns the photo files to remove. */
export async function deleteCopies(db: Db, ids: number[]): Promise<string[]> {
  return db.transaction(async (tx) => {
    await refuseOpenLoans(tx, 'c.id', ids);
    const photos = await rows<{ path: string }>(
      tx,
      `DELETE FROM library.photo WHERE copy_id = ANY($1::int[]) OR loan_id IN
         (SELECT id FROM library.loan WHERE copy_id = ANY($1::int[])) RETURNING path`,
      [intArray(ids)],
    );
    await tx.executeNative('DELETE FROM library.copy WHERE id = ANY($1::int[])', [intArray(ids)]);
    return photos.map((photo) => photo.path);
  });
}

/** Several copies at once: their own place (null: back to the title's) or state. */
export async function updateCopies(
  db: Db,
  input: { copyIds: number[]; placeId?: number | null; condition?: string },
): Promise<void> {
  await db.transaction(async (tx) => {
    await lockCopies(tx, 'c.id = ANY($1::int[])', intArray(input.copyIds));
    if (input.placeId !== undefined)
      await tx.executeNative('UPDATE library.copy SET place_id = $2 WHERE id = ANY($1::int[])', [
        intArray(input.copyIds),
        input.placeId,
      ]);
    if (input.condition)
      await tx.executeNative('UPDATE library.copy SET condition = $2 WHERE id = ANY($1::int[])', [
        intArray(input.copyIds),
        input.condition,
      ]);
  });
}

/** Several titles at once: their place (null: none). */
export async function updateTitles(
  db: Db,
  input: { titleIds: number[]; placeId: number | null },
): Promise<void> {
  await db.executeNative('UPDATE library.title SET place_id = $2 WHERE id = ANY($1::int[])', [
    intArray(input.titleIds),
    input.placeId,
  ]);
}

/** The codes of the titles' copies that still need a label. */
export async function labelCodes(db: Db, titleIds: number[]): Promise<string[]> {
  const found = await rows<{ code: string }>(
    db,
    `SELECT c.code FROM library.copy c WHERE c.title_id = ANY($1::int[]) AND ${NEEDS_LABEL}
     ORDER BY c.prefix, c.seq`,
    [intArray(titleIds)],
  );
  return found.map((row) => row.code);
}

/** The labels came out right (or were marked by hand): printed today; or back to none. */
export async function setLabelPrinted(
  db: Db,
  input: { copyIds: number[]; printed: boolean },
): Promise<void> {
  await db.transaction(async (tx) => {
    await lockCopies(tx, 'c.id = ANY($1::int[])', intArray(input.copyIds));
    await tx.executeNative(
      'UPDATE library.copy SET label_printed_on = $2::date WHERE id = ANY($1::int[])',
      [intArray(input.copyIds), input.printed ? today() : null],
    );
  });
}

export type Lists = { places: Named[]; subjects: Named[]; grades: number[] };

export async function lists(db: Db): Promise<Lists> {
  const [places, subjects, grades] = await Promise.all([
    // Each place right after the one it is in: as text, "SALA 2" comes before "SALA > ESTANTE 1".
    rows(
      db,
      `WITH ${PLACES} SELECT id, parent_id, path AS name FROM places
       ORDER BY string_to_array(path, ' > ')`,
    ),
    rows(db, 'SELECT id, name, code FROM library.subject ORDER BY name'),
    rows(db, 'SELECT number FROM library.grade ORDER BY number'),
  ]);
  const named = (row: Row): Named => ({
    id: Number(row.id),
    name: text(row.name),
    ...(row.code ? { code: text(row.code) } : {}),
    ...(row.parent_id === undefined
      ? {}
      : { parentId: row.parent_id === null ? null : Number(row.parent_id) }),
  });
  return {
    places: places.map(named),
    subjects: subjects.map(named),
    grades: grades.map((row) => Number(row.number)),
  };
}

/** A series textbooks can be registered for. */
export async function addGrade(db: Db, grade: number): Promise<void> {
  await db.executeNative('INSERT INTO library.grade (number) VALUES ($1) ON CONFLICT DO NOTHING', [
    grade,
  ]);
}

/** A series goes only while no textbook uses it. */
export async function deleteGrade(db: Db, grade: number): Promise<void> {
  try {
    await db.executeNative('DELETE FROM library.grade WHERE number = $1', [grade]);
  } catch (error) {
    if (inUse(error))
      throw new Refusal(409, 'Há livros desta série. Mude os livros antes de apagar.');
    throw error;
  }
}

/** Deleting what a book still uses: the foreign keys are RESTRICT (23001), or NO ACTION (23503). */
const inUse = (error: unknown) =>
  ['23001', '23503'].includes((error as { code?: string }).code ?? '');

const LIST_TABLES = { places: 'place', subjects: 'subject' } as const;
export type ListName = keyof typeof LIST_TABLES;

type ListInput = { name: string; code?: string; parentId?: number | null };

/** A subject's code goes on the labels: fixed once a book uses it. */
async function saveSubject(db: Db, id: number | null, input: ListInput): Promise<number> {
  const code = (input.code ?? '').trim().toUpperCase();
  if (!/^[A-Z]{2,5}$/u.test(code) || code === 'LIT')
    throw new Refusal(400, 'A sigla tem de 2 a 5 letras e não pode ser LIT.');
  if (!id) {
    const row = await one<{ id: number }>(
      db,
      'INSERT INTO library.subject (name, code) VALUES ($1, $2) RETURNING id',
      [input.name, code],
    );
    return Number(row!.id);
  }
  const used = await one(
    db,
    `SELECT 1 FROM library.title t JOIN library.subject s ON s.id = t.subject_id
     WHERE s.id = $1 AND s.code <> $2`,
    [id, code],
  );
  if (used) throw new Refusal(409, 'A sigla já está nas etiquetas e não pode mudar.');
  await db.executeNative('UPDATE library.subject SET name = $2, code = $3 WHERE id = $1', [
    id,
    input.name,
    code,
  ]);
  return id;
}

async function savePlace(db: Db, id: number | null, input: ListInput): Promise<number> {
  if (input.name.includes('>'))
    throw new Refusal(400, 'Para pôr um local dentro de outro, use "Dentro de".');
  // From the new parent up: meeting the place itself there would close a circle.
  const circle =
    id &&
    input.parentId &&
    (await one(
      db,
      `WITH RECURSIVE up AS (
         SELECT $2::int AS id UNION SELECT p.parent_id FROM library.place p JOIN up ON p.id = up.id
         WHERE p.parent_id IS NOT NULL
       ) SELECT 1 FROM up WHERE id = $1`,
      [id, input.parentId],
    ));
  if (circle)
    throw new Refusal(400, 'Um local não fica dentro dele mesmo nem de um local dentro dele.');
  if (id) {
    await db.executeNative('UPDATE library.place SET name = $2, parent_id = $3 WHERE id = $1', [
      id,
      input.name,
      input.parentId ?? null,
    ]);
    return id;
  }
  const row = await one<{ id: number }>(
    db,
    'INSERT INTO library.place (name, parent_id) VALUES ($1, $2) RETURNING id',
    [input.name, input.parentId ?? null],
  );
  return Number(row!.id);
}

const SAVE_LIST = { subjects: saveSubject, places: savePlace };

/** Adds or renames a place or subject; a new one comes back with its id, to be chosen at once. */
export async function saveListItem(
  db: Db,
  list: ListName,
  id: number | null,
  input: ListInput,
): Promise<{ id: number }> {
  try {
    return { id: await SAVE_LIST[list](db, id, input) };
  } catch (error) {
    if ((error as { code?: string }).code === '23505')
      throw new Refusal(409, 'Já existe um cadastro com esse nome ou sigla.');
    throw error;
  }
}

export async function deleteListItem(db: Db, list: ListName, id: number): Promise<void> {
  try {
    await db.executeNative(`DELETE FROM library.${LIST_TABLES[list]} WHERE id = $1`, [id]);
  } catch (error) {
    if (inUse(error))
      throw new Refusal(
        409,
        'Está em uso. Mude os livros (ou os locais dentro dele) antes de apagar.',
      );
    throw error;
  }
}
