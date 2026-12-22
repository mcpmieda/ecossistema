import type { Overview, ReportRow } from '../../shared/library/library';
import type { RuntimeEnv } from '../env';
import { SCHOOL_YEAR_SQL_V1 } from '../gradebook/application/school-year-v1';
import {
  one,
  PLACES,
  Refusal,
  rows,
  STUDENTS,
  today,
  text,
  type Db,
  type Param,
  type Row,
} from './db';
import { NEEDS_LABEL } from './catalog';
import { teachers } from './people';

const ITEMS = 8;

/** The start page: totals, what needs attention and who left the school with a book. */
export async function overview(db: Db, env: RuntimeEnv): Promise<Overview> {
  const day = today();
  const [lit, did, overdue, missing, expired, noPhoto, noPlace, noLabel, open, staff] =
    await Promise.all([
      one(
        db,
        `SELECT (SELECT count(*)::int FROM library.title WHERE kind = 'lit') AS titles,
         count(*)::int AS copies, count(*) FILTER (WHERE c.status = 'disponivel')::int AS available,
         count(*) FILTER (WHERE c.status = 'emprestado')::int AS out,
         count(*) FILTER (WHERE c.status = 'sumiu')::int AS missing,
         count(*) FILTER (WHERE c.status = 'perdido')::int AS lost,
         (SELECT count(*)::int FROM library.loan l JOIN library.copy x ON x.id = l.copy_id
          WHERE l.returned_on IS NULL AND l.due_on < $1 AND x.status = 'emprestado') AS overdue
       FROM library.copy c JOIN library.title t ON t.id = c.title_id WHERE t.kind = 'lit'`,
        [day],
      ),
      one(
        db,
        `SELECT (SELECT count(*)::int FROM library.title WHERE kind = 'did') AS titles,
         count(*)::int AS copies, count(*) FILTER (WHERE c.status = 'emprestado')::int AS delivered,
         count(*) FILTER (WHERE c.status = 'perdido')::int AS lost
       FROM library.copy c JOIN library.title t ON t.id = c.title_id WHERE t.kind = 'did'`,
      ),
      rows(
        db,
        `WITH ${STUDENTS} SELECT c.code, c.code || ' · ' || t.name || ' · ' || coalesce(s.name, l.teacher_name) AS item
       FROM library.loan l JOIN library.copy c ON c.id = l.copy_id JOIN library.title t ON t.id = c.title_id
       LEFT JOIN students s ON s.uid = l.student_uid
       WHERE l.returned_on IS NULL AND l.due_on < $1 AND c.status = 'emprestado' ORDER BY l.due_on`,
        [day],
      ),
      rows(
        db,
        `SELECT c.code, c.code || ' · ' || t.name AS item FROM library.copy c JOIN library.title t ON t.id = c.title_id
       WHERE c.status = 'sumiu' ORDER BY c.prefix, c.seq`,
      ),
      rows(
        db,
        `SELECT t.id AS title_id, t.name || ' (até ' || t.cycle_end || ')' AS item FROM library.title t
       WHERE t.kind = 'did' AND t.cycle_end < $1 ORDER BY t.name`,
        [Number(day.slice(0, 4))],
      ),
      rows(
        db,
        `SELECT t.id AS title_id, t.name AS item FROM library.title t WHERE t.kind = 'lit'
       AND NOT EXISTS (SELECT 1 FROM library.photo p WHERE p.title_id = t.id) ORDER BY t.name`,
      ),
      rows(
        db,
        "SELECT id AS title_id, name AS item FROM library.title WHERE kind = 'lit' AND place_id IS NULL ORDER BY name",
      ),
      // One line per book, which opens it with its copies still to label.
      rows(
        db,
        `SELECT t.id AS title_id, t.name || ' (' || count(*) || ')' AS item, count(*)::int AS copies
       FROM library.copy c JOIN library.title t ON t.id = c.title_id
       WHERE ${NEEDS_LABEL} GROUP BY t.id, t.name ORDER BY t.name`,
      ),
      rows(
        db,
        `WITH ${STUDENTS}
       SELECT l.student_uid::text AS uid, l.teacher_oid::text AS oid, coalesce(s.name, l.teacher_name, 'SEM CADASTRO NA RELAÇÃO') AS name,
         CASE WHEN l.teacher_oid IS NULL THEN s.class_name ELSE 'PROFESSOR' END AS class_name,
         coalesce(s.left_school, l.student_uid IS NOT NULL)::int AS left_school,
         c.code || ' · ' || t.name AS book
       FROM library.loan l JOIN library.copy c ON c.id = l.copy_id JOIN library.title t ON t.id = c.title_id
       LEFT JOIN students s ON s.uid = l.student_uid
       WHERE l.returned_on IS NULL ORDER BY 3`,
      ),
      teachers(env),
    ]);
  const inGroup = new Set((staff ?? []).map((teacher) => teacher.id));
  const left = new Map<string, Overview['left'][number]>();
  for (const row of open) {
    // A group that could not be read calls no teacher gone; an empty group that was read does.
    const gone = row.oid ? staff !== null && !inGroup.has(text(row.oid)) : row.left_school === 1;
    if (!gone) continue;
    const key = text(row.uid ?? row.oid);
    const entry = left.get(key) ?? {
      person: row.oid
        ? { type: 'teacher' as const, id: text(row.oid) }
        : { type: 'student' as const, id: text(row.uid) },
      name: text(row.name),
      group: (row.class_name as string | null) ?? null,
      left: true,
      books: [],
    };
    entry.books.push(text(row.book));
    left.set(key, entry);
  }
  const attention = (key: string, label: string, list: Row[], count = list.length) => ({
    key,
    label,
    count,
    items: list.slice(0, ITEMS).map((row) => ({
      label: text(row.item),
      ...(row.code ? { code: text(row.code) } : { titleId: Number(row.title_id) }),
    })),
    more: Math.max(0, list.length - ITEMS),
  });
  const number = (value: unknown) => Number(value ?? 0);
  return {
    lit: {
      titles: number(lit?.titles),
      copies: number(lit?.copies),
      available: number(lit?.available),
      out: number(lit?.out),
      overdue: number(lit?.overdue),
      missing: number(lit?.missing),
      lost: number(lit?.lost),
    },
    did: {
      titles: number(did?.titles),
      copies: number(did?.copies),
      delivered: number(did?.delivered),
      lost: number(did?.lost),
    },
    attention: [
      attention('overdue', 'Empréstimos atrasados', overdue),
      attention('missing', 'Livros que sumiram', missing),
      attention('cycle', 'Ciclos de didáticos vencidos', expired),
      attention('photo', 'Livros sem foto', noPhoto),
      attention('place', 'Livros sem local', noPlace),
      attention(
        'label',
        'Exemplares sem etiqueta',
        noLabel,
        noLabel.reduce((sum, row) => sum + Number(row.copies), 0),
      ),
    ].filter((item) => item.count > 0),
    left: [...left.values()],
  };
}

/** Loans as rows; the return date only where a loan can have one (the period report). */
const loanRows = (
  returned = false,
) => `WITH ${STUDENTS} SELECT c.code AS "Código", t.name AS "Livro",
  coalesce(s.name, l.teacher_name) AS "Leitor",
  CASE WHEN l.teacher_oid IS NULL THEN s.class_name ELSE 'PROFESSOR' END AS "Turma",
  to_char(l.out_on, 'DD/MM/YYYY') AS "Saída", to_char(l.due_on, 'DD/MM/YYYY') AS "Prazo"
  ${returned ? `, to_char(l.returned_on, 'DD/MM/YYYY') AS "Devolução"` : ''}
  FROM library.loan l JOIN library.copy c ON c.id = l.copy_id JOIN library.title t ON t.id = c.title_id
  LEFT JOIN students s ON s.uid = l.student_uid`;

const STOCK = (label: string, group: string, join: string) => `SELECT ${group} AS "${label}",
  count(DISTINCT t.id)::int AS "Livros", count(c.id)::int AS "Exemplares",
  count(c.id) FILTER (WHERE c.status = 'disponivel')::int AS "Disponíveis",
  count(c.id) FILTER (WHERE c.status = 'emprestado')::int AS "Emprestados"
  FROM library.title t LEFT JOIN library.copy c ON c.title_id = t.id ${join}
  WHERE t.kind = 'lit' GROUP BY 1 ORDER BY 1`;

/** Each report as compact rows; `from`/`to` bound the period reports. */
const REPORTS: Record<string, (from: string, to: string) => [string, Param[]]> = {
  local: () => [
    `WITH ${PLACES} ` +
      STOCK(
        'Local',
        "coalesce(p.path, 'SEM LOCAL')",
        // A copy kept in a place of its own counts there.
        'LEFT JOIN places p ON p.id = coalesce(c.place_id, t.place_id)',
      ),
    [],
  ],
  situacao: () => [
    `SELECT CASE c.status WHEN 'disponivel' THEN 'DISPONÍVEL' WHEN 'emprestado' THEN
       CASE t.kind WHEN 'lit' THEN 'EMPRESTADO' ELSE 'ENTREGUE' END WHEN 'sumiu' THEN 'SUMIU' ELSE 'PERDIDO' END AS "Situação",
       CASE t.kind WHEN 'lit' THEN 'LITERÁRIO' ELSE 'DIDÁTICO' END AS "Tipo", count(*)::int AS "Exemplares"
     FROM library.copy c JOIN library.title t ON t.id = c.title_id GROUP BY 1, 2 ORDER BY 2, 1`,
    [],
  ],
  ativos: () => [
    `${loanRows()} WHERE l.returned_on IS NULL AND t.kind = 'lit' ORDER BY l.due_on`,
    [],
  ],
  atrasados: () => [
    `${loanRows()} WHERE l.returned_on IS NULL AND t.kind = 'lit' AND l.due_on < $1 AND c.status = 'emprestado' ORDER BY l.due_on`,
    [today()],
  ],
  periodo: (from, to) => [
    `${loanRows(true)} WHERE t.kind = 'lit' AND l.out_on BETWEEN $1 AND $2 ORDER BY l.out_on`,
    [from, to],
  ],
  'mais-emprestados': (from, to) => [
    `SELECT t.name AS "Livro", count(*)::int AS "Empréstimos" FROM library.loan l
     JOIN library.copy c ON c.id = l.copy_id JOIN library.title t ON t.id = c.title_id
     WHERE t.kind = 'lit' AND l.out_on BETWEEN $1 AND $2 GROUP BY t.id ORDER BY 2 DESC, 1 LIMIT 30`,
    [from, to],
  ],
  leitores: (from, to) => [
    `WITH ${STUDENTS} SELECT coalesce(s.name, l.teacher_name) AS "Leitor",
       CASE WHEN l.teacher_oid IS NULL THEN s.class_name ELSE 'PROFESSOR' END AS "Turma",
       count(*)::int AS "Empréstimos"
     FROM library.loan l JOIN library.copy c ON c.id = l.copy_id JOIN library.title t ON t.id = c.title_id
     LEFT JOIN students s ON s.uid = l.student_uid
     WHERE t.kind = 'lit' AND l.out_on BETWEEN $1 AND $2 GROUP BY 1, 2 ORDER BY 3 DESC, 1 LIMIT 30`,
    [from, to],
  ],
  'didaticos-turma': () => [
    `WITH ${STUDENTS}, kit AS (
       SELECT st.class_id, st.class_name, st.uid, t.id AS title_id
       FROM students st JOIN library.title t ON t.kind = 'did' AND t.grade = st.grade
         AND ${SCHOOL_YEAR_SQL_V1} BETWEEN t.cycle_start AND t.cycle_end
       WHERE NOT st.left_school AND st.year = ${SCHOOL_YEAR_SQL_V1}
     )
     SELECT k.class_name AS "Turma", count(DISTINCT k.uid)::int AS "Alunos",
       count(*)::int AS "Livros previstos",
       count(*) FILTER (WHERE k.delivered)::int AS "Entregues",
       count(*) FILTER (WHERE NOT k.delivered)::int AS "Faltam"
     FROM (
       -- One row per student and kit book, however many copies of it the student has.
       SELECT kit.*, EXISTS (
         SELECT 1 FROM library.loan l JOIN library.copy c ON c.id = l.copy_id
         WHERE l.student_uid = kit.uid AND l.returned_on IS NULL AND c.title_id = kit.title_id
       ) AS delivered FROM kit
     ) k
     GROUP BY k.class_name ORDER BY 1`,
    [],
  ],
  'didaticos-titulo': () => [
    `SELECT s.code || t.grade AS "Sigla", t.name AS "Livro", t.cycle_start || '–' || t.cycle_end AS "Ciclo",
       count(c.id)::int AS "Exemplares",
       count(c.id) FILTER (WHERE c.status = 'emprestado')::int AS "Entregues",
       count(c.id) FILTER (WHERE c.status = 'disponivel')::int AS "Na escola",
       count(c.id) FILTER (WHERE c.status = 'perdido')::int AS "Perdidos"
     FROM library.title t JOIN library.subject s ON s.id = t.subject_id LEFT JOIN library.copy c ON c.title_id = t.id
     WHERE t.kind = 'did' GROUP BY t.id, s.code ORDER BY t.grade, s.code`,
    [],
  ],
  perdidos: () => [
    `${loanRows()} WHERE l.returned_on IS NULL AND c.status = 'perdido' ORDER BY t.name`,
    [],
  ],
};
export const REPORT_NAMES = Object.keys(REPORTS);

export async function report(db: Db, name: string, from: string, to: string): Promise<ReportRow[]> {
  const build = REPORTS[name];
  if (!build) throw new Refusal(404, 'Relatório desconhecido.');
  const [sql, params] = build(from, to);
  return rows<ReportRow>(db, sql, params);
}
