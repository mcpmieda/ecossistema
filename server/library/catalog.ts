import {
  codeFromScan,
  codeSearch,
  titleInput,
  type CopyDetail,
  type CopyRow,
  type Holder,
  type Kind,
  type Named,
  type TitleDetail,
  type TitleRow,
} from '../../shared/library/library';
import type { z } from 'zod';
import {
  fold,
  foldText,
  intArray,
  jsonParam,
  one,
  PLACES,
  Refusal,
  rows,
  STUDENTS,
  text,
  type Db,
  type Tx,
  type Param,
  type Row,
} from './db';
import { HISTORY_COLUMNS, historyRow } from './people';

type TitleData = z.output<typeof titleInput>;

// The production driver reads a text[] as its text form ("{A,B}"); as jsonb it arrives as a list.
const TITLE_COLUMNS = `t.id, t.kind, t.name, to_jsonb(t.authors) AS authors, s.code AS subject, t.grade, pl.path AS place,
  (SELECT count(*)::int FROM library.copy c WHERE c.title_id = t.id) AS copies,
  (SELECT count(*)::int FROM library.copy c WHERE c.title_id = t.id AND c.status = 'disponivel') AS available,
  (SELECT ph.id FROM library.photo ph WHERE ph.title_id = t.id AND ph.cover) AS cover_id`;
const TITLE_FROM = `library.title t LEFT JOIN library.subject s ON s.id = t.subject_id
  LEFT JOIN places pl ON pl.id = t.place_id`;

const titleRow = (row: Row): TitleRow => ({
  id: Number(row.id),
  kind: row.kind as Kind,
  name: text(row.name),
  authors: (row.authors as string[] | null) ?? [],
  subject: (row.subject as string | null) ?? null,
  grade: row.grade === null ? null : Number(row.grade),
  place: (row.place as string | null) ?? null,
  copies: Number(row.copies),
  available: Number(row.available),
  coverId: row.cover_id === null ? null : Number(row.cover_id),
});

/** Title, author, ISBN or a copy code: the condition and its parameters from `next`. */
function searchCondition(query: string, next: number): [string, Param[]] {
  const clauses = [
    `${fold('t.name')} LIKE $${next}`,
    `${fold("array_to_string(t.authors, ' ')")} LIKE $${next}`,
    `t.isbn = $${next + 1}`,
  ];
  const params: Param[] = [`%${foldText(query)}%`, query.replaceAll(/\D/gu, '')];
  const copy: string[] = [];
  const add = (sql: string, ...values: Param[]) =>
    copy.push(
      sql.replaceAll('?', () => {
        params.push(values.shift()!);
        return `$${next + params.length - 1}`;
      }),
    );
  const code = codeSearch(query);
  if (code?.code) add('c.code = ?', code.code);
  if (code?.prefix) add('c.prefix = ?', code.prefix);
  if (code?.seq) add('c.prefix LIKE ? AND c.seq = ?', code.letters + '%', code.seq);
  if (copy.length)
    clauses.push(
      `EXISTS (SELECT 1 FROM library.copy c WHERE c.title_id = t.id AND ((${copy.join(') OR (')})))`,
    );
  return [`(${clauses.join(' OR ')})`, params];
}

export async function listTitles(
  db: Db,
  filter: { kind?: Kind; q?: string; genre?: number; place?: number; status?: string },
): Promise<TitleRow[]> {
  const where = ["($1 = '' OR t.kind = $1)"];
  const params: Param[] = [filter.kind ?? ''];
  if (filter.q) {
    const [clause, values] = searchCondition(filter.q, params.length + 1);
    where.push(clause);
    params.push(...values);
  }
  if (filter.genre) {
    params.push(filter.genre);
    where.push(
      `EXISTS (SELECT 1 FROM library.title_genre g WHERE g.title_id = t.id AND g.genre_id = $${params.length})`,
    );
  }
  if (filter.place) {
    params.push(filter.place);
    where.push(`t.place_id = $${params.length}`);
  }
  if (filter.status) {
    params.push(filter.status);
    where.push(
      `EXISTS (SELECT 1 FROM library.copy c WHERE c.title_id = t.id AND c.status = $${params.length})`,
    );
  }
  const found = await rows(
    db,
    `WITH ${PLACES} SELECT ${TITLE_COLUMNS} FROM ${TITLE_FROM}
     WHERE ${where.join(' AND ')} ORDER BY t.grade NULLS FIRST, s.code NULLS FIRST, t.name`,
    params,
  );
  return found.map(titleRow);
}

/** Copies with their place and who has them now. */
export async function copyRows(db: Db, where: string, params: Param[]): Promise<CopyRow[]> {
  const found = await rows(
    db,
    `WITH ${STUDENTS}, ${PLACES}
     SELECT c.id, c.code, c.status, c.condition, coalesce(cp.path, tp.path) AS place,
       l.id AS loan_id, l.student_uid::text AS student_uid, l.teacher_oid::text AS teacher_oid,
       coalesce(s.name, l.teacher_name) AS holder, CASE WHEN l.teacher_oid IS NULL THEN s.class_name ELSE 'PROFESSOR' END AS holder_group,
       l.out_on::text AS out_on, l.due_on::text AS due_on
     FROM library.copy c JOIN library.title t ON t.id = c.title_id
     LEFT JOIN places cp ON cp.id = c.place_id LEFT JOIN places tp ON tp.id = t.place_id
     LEFT JOIN library.loan l ON l.copy_id = c.id AND l.returned_on IS NULL
     LEFT JOIN students s ON s.uid = l.student_uid
     WHERE ${where} ORDER BY c.prefix, c.seq`,
    params,
  );
  return found.map((row) => ({
    id: Number(row.id),
    code: text(row.code),
    status: row.status as CopyRow['status'],
    condition: (row.condition as CopyRow['condition']) ?? null,
    place: (row.place as string | null) ?? null,
    holder: holderOf(row),
  }));
}

const holderOf = (row: Row): Holder | null =>
  row.loan_id === null || row.loan_id === undefined
    ? null
    : {
        loanId: Number(row.loan_id),
        person: row.teacher_oid
          ? { type: 'teacher', id: text(row.teacher_oid) }
          : { type: 'student', id: text(row.student_uid) },
        name: text(row.holder ?? 'SEM CADASTRO NA RELAÇÃO'),
        group: (row.holder_group as string | null) ?? null,
        outOn: text(row.out_on),
        dueOn: (row.due_on as string | null) ?? null,
      };

/** A scanned or typed copy: its title, who has it and who had it. */
export async function copyDetail(db: Db, typed: string): Promise<CopyDetail> {
  const code = codeFromScan(typed);
  const [copy] = code ? await copyRows(db, 'c.code = $1', [code]) : [];
  if (!copy) throw new Refusal(404, `Nenhum livro com o código ${code ?? typed.toUpperCase()}.`);
  const [title, history, photos] = await Promise.all([
    one(
      db,
      'SELECT t.id, t.kind, t.name FROM library.title t JOIN library.copy c ON c.title_id = t.id WHERE c.id = $1',
      [copy.id],
    ),
    rows(
      db,
      `WITH ${STUDENTS} SELECT ${HISTORY_COLUMNS}, coalesce(s.name, l.teacher_name) AS reader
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
    title: { id: Number(title!.id), kind: title!.kind as Kind, name: String(title!.name) },
    history: history.map(historyRow),
    photos: photos.map((photo) => ({
      id: Number(photo.id),
      fromReturn: photo.from_return === 1,
      takenOn: text(photo.taken_on),
    })),
  };
}

/** The copies a shelf check expects: a place and the places inside it, or all literary books. */
export async function inventoryCopies(db: Db, placeId: number | null) {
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
     ORDER BY t.name, c.seq`,
    [placeId],
  );
  return found.map((row) => ({
    id: Number(row.id),
    code: text(row.code),
    title: text(row.title),
    status: row.status as CopyRow['status'],
    condition: (row.condition as CopyRow['condition']) ?? null,
    out: row.out === 1,
  }));
}

export async function getTitle(db: Db, id: number): Promise<TitleDetail> {
  const row = await one(
    db,
    `WITH ${PLACES} SELECT ${TITLE_COLUMNS}, t.publisher, t.year, t.volume, t.isbn, t.place_id,
       t.subject_id, t.cycle_start, t.cycle_end
     FROM ${TITLE_FROM} WHERE t.id = $1`,
    [id],
  );
  if (!row) throw new Refusal(404, 'Este livro não existe mais.');
  const [genres, copyList, photos] = await Promise.all([
    rows(
      db,
      `SELECT g.id, g.name FROM library.title_genre tg JOIN library.genre g ON g.id = tg.genre_id
       WHERE tg.title_id = $1 ORDER BY g.name`,
      [id],
    ),
    copyRows(db, 'c.title_id = $1', [id]),
    rows(
      db,
      `SELECT p.id, p.cover::int AS cover, (p.loan_id IS NOT NULL)::int AS from_return, c.code
       FROM library.photo p LEFT JOIN library.copy c ON c.id = p.copy_id
       WHERE p.title_id = $1 ORDER BY p.cover DESC, c.seq NULLS FIRST, p.id`,
      [id],
    ),
  ]);
  const number = (value: unknown) => (value === null ? null : Number(value));
  return {
    ...titleRow(row),
    publisher: (row.publisher as string | null) ?? null,
    year: number(row.year),
    volume: (row.volume as string | null) ?? null,
    isbn: (row.isbn as string | null) ?? null,
    genres: genres.map((genre) => ({ id: Number(genre.id), name: text(genre.name) })),
    placeId: number(row.place_id),
    subjectId: number(row.subject_id),
    cycleStart: number(row.cycle_start),
    cycleEnd: number(row.cycle_end),
    copyList,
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

/** New copies with the next codes of their prefix; codes are never given twice. */
async function addCopies(
  db: Tx,
  titleId: number,
  quantity: number,
  conditions: Partial<Record<string, number>> = {},
) {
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
  const first = Number(counter!.last) - quantity + 1;
  // Literary copies start as BOM, except the ones given another state; textbooks start without one.
  const states = Object.entries(conditions).flatMap(([state, count]) =>
    Array.from({ length: count ?? 0 }, () => state),
  );
  if (states.length > quantity)
    throw new Refusal(400, 'Há mais exemplares nos estados do que na quantidade.');
  const list = Array.from(
    { length: quantity },
    (_, index) => states[index] ?? (title.kind === 'lit' ? 'bom' : null),
  );
  await db.executeNative(
    `INSERT INTO library.copy (title_id, prefix, seq, condition)
     SELECT $1, $2, $3 + n - 1, (ARRAY(SELECT jsonb_array_elements_text($4::jsonb)))[n]
     FROM generate_series(1, $5::int) n`,
    [titleId, title.prefix, first, jsonParam(list), quantity],
  );
}

export async function createTitle(db: Db, input: TitleData): Promise<number> {
  checkKind(input);
  // A book that looks repeated (same title or ISBN) is warned about; confirmed, it is registered.
  if (!input.confirmed) {
    const similar = await rows<{ name: string }>(
      db,
      `SELECT name FROM library.title WHERE kind = $1 AND (${fold('name')} = $2 OR isbn = $3)
       ORDER BY name LIMIT 3`,
      [input.kind, foldText(input.name), input.isbn ?? ''],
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
    await setGenres(tx, id, input.genres);
    await addCopies(tx, id, input.quantity ?? 1, input.conditions);
    return id;
  });
}

async function setGenres(db: Tx, id: number, genres: number[]) {
  await db.executeNative('DELETE FROM library.title_genre WHERE title_id = $1', [id]);
  if (genres.length)
    await db.executeNative(
      'INSERT INTO library.title_genre (title_id, genre_id) SELECT $1, unnest($2::int[])',
      [id, intArray(genres)],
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
    if (
      current.kind !== input.kind ||
      (input.kind === 'did' &&
        (Number(current.subject_id) !== input.subjectId || Number(current.grade) !== input.grade))
    )
      throw new Refusal(409, 'A matéria e a série não mudam depois que as etiquetas existem.');
    await tx.executeNative(
      `UPDATE library.title SET name = $2, authors = ARRAY(SELECT jsonb_array_elements_text($3::jsonb)),
         publisher = $4, year = $5, volume = $6, isbn = $7, place_id = $8, cycle_start = $9, cycle_end = $10
       WHERE id = $1`,
      [
        id,
        input.name,
        jsonParam(input.authors),
        input.publisher ?? null,
        input.year ?? null,
        input.volume ?? null,
        input.isbn ?? null,
        input.placeId ?? null,
        input.kind === 'did' ? input.cycleStart! : null,
        input.kind === 'did' ? input.cycleEnd! : null,
      ],
    );
    await setGenres(tx, id, input.genres);
  });
}

/** The book ends with `total` copies: the missing ones are created, never fewer than it has. */
export async function setCopyTotal(
  db: Db,
  id: number,
  total: number,
): Promise<{ created: number }> {
  return db.transaction(async (tx) => {
    // The book is locked: the same total saved twice, or by two people, creates the copies once.
    const row = await one<{ copies: number }>(
      tx,
      `SELECT (SELECT count(*)::int FROM library.copy c WHERE c.title_id = t.id) AS copies
       FROM library.title t WHERE t.id = $1 FOR UPDATE`,
      [id],
    );
    if (!row) throw new Refusal(404, 'Este livro não existe mais.');
    const created = total - Number(row.copies);
    if (created < 0)
      throw new Refusal(409, 'Para diminuir, marque os exemplares que saem e exclua.');
    if (created > 0) await addCopies(tx, id, created);
    return { created };
  });
}

/** Nothing out, lost or delivered may vanish: its reader would lose the pending item. */
async function refuseOpenLoans(db: Tx, where: string, ids: number[]) {
  // The copies are locked in the order lending locks them: no loan starts between this check and
  // the delete, which would take it (and the reader's pending item) along.
  await db.executeNative(
    `SELECT c.id FROM library.copy c WHERE ${where} = ANY($1::int[]) ORDER BY c.id FOR UPDATE`,
    [intArray(ids)],
  );
  const open = await rows<{ code: string }>(
    db,
    `SELECT c.code FROM library.copy c JOIN library.loan l ON l.copy_id = c.id AND l.returned_on IS NULL
     WHERE ${where} = ANY($1::int[]) ORDER BY c.code LIMIT 5`,
    [intArray(ids)],
  );
  if (open.length)
    throw new Refusal(
      409,
      `Ainda estão com alguém: ${open.map((row) => row.code).join(', ')}. Devolva ou resolva antes de excluir.`,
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
  if (input.placeId !== undefined)
    await db.executeNative('UPDATE library.copy SET place_id = $2 WHERE id = ANY($1::int[])', [
      intArray(input.copyIds),
      input.placeId,
    ]);
  if (input.condition)
    await db.executeNative('UPDATE library.copy SET condition = $2 WHERE id = ANY($1::int[])', [
      intArray(input.copyIds),
      input.condition,
    ]);
}

/** Several titles at once: a place, or one more genre. */
export async function updateTitles(
  db: Db,
  input: { titleIds: number[]; placeId?: number | null; genreId?: number },
): Promise<void> {
  if (input.placeId !== undefined)
    await db.executeNative('UPDATE library.title SET place_id = $2 WHERE id = ANY($1::int[])', [
      intArray(input.titleIds),
      input.placeId,
    ]);
  if (input.genreId)
    await db.executeNative(
      `INSERT INTO library.title_genre (title_id, genre_id) SELECT unnest($1::int[]), $2
       ON CONFLICT DO NOTHING`,
      [intArray(input.titleIds), input.genreId],
    );
}

/** The copies of the titles, for printing their labels. */
export async function labelCodes(
  db: Db,
  input: { titleIds?: number[]; copyIds?: number[] },
): Promise<string[]> {
  const found = await rows<{ code: string }>(
    db,
    `SELECT code FROM library.copy WHERE title_id = ANY($1::int[]) OR id = ANY($2::int[])
     ORDER BY prefix, seq`,
    [intArray(input.titleIds ?? []), intArray(input.copyIds ?? [])],
  );
  return found.map((row) => row.code);
}

export type Lists = { genres: Named[]; places: Named[]; subjects: Named[]; grades: number[] };

export async function lists(db: Db): Promise<Lists> {
  const [genres, places, subjects, grades] = await Promise.all([
    rows(db, 'SELECT id, name FROM library.genre ORDER BY name'),
    rows(db, `WITH ${PLACES} SELECT id, parent_id, path AS name FROM places ORDER BY path`),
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
    genres: genres.map(named),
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

const LIST_TABLES = { genres: 'genre', places: 'place', subjects: 'subject' } as const;
export type ListName = keyof typeof LIST_TABLES;

type ListInput = { name: string; code?: string; parentId?: number | null };

/** A subject's code goes on the labels: fixed once a book uses it. */
async function saveSubject(db: Db, id: number | null, input: ListInput) {
  const code = (input.code ?? '').trim().toUpperCase();
  if (!/^[A-Z]{2,5}$/u.test(code) || code === 'LIT')
    throw new Refusal(400, 'A sigla tem de 2 a 5 letras e não pode ser LIT.');
  if (!id) {
    await db.executeNative('INSERT INTO library.subject (name, code) VALUES ($1, $2)', [
      input.name,
      code,
    ]);
    return;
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
}

async function savePlace(db: Db, id: number | null, input: ListInput) {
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
  if (id)
    await db.executeNative('UPDATE library.place SET name = $2, parent_id = $3 WHERE id = $1', [
      id,
      input.name,
      input.parentId ?? null,
    ]);
  else
    await db.executeNative('INSERT INTO library.place (name, parent_id) VALUES ($1, $2)', [
      input.name,
      input.parentId ?? null,
    ]);
}

async function saveGenre(db: Db, id: number | null, input: ListInput) {
  if (id)
    await db.executeNative('UPDATE library.genre SET name = $2 WHERE id = $1', [id, input.name]);
  else await db.executeNative('INSERT INTO library.genre (name) VALUES ($1)', [input.name]);
}

const SAVE_LIST = { subjects: saveSubject, places: savePlace, genres: saveGenre };

/** Adds or renames a genre, place or subject. */
export async function saveListItem(
  db: Db,
  list: ListName,
  id: number | null,
  input: ListInput,
): Promise<void> {
  try {
    await SAVE_LIST[list](db, id, input);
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
