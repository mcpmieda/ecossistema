import { awayLabel, type Overview, type ReportRow } from '../../shared/library/library';
import type { RuntimeEnv } from '../env';
import {
  PLACES,
  READER,
  READER_GROUP,
  Refusal,
  rows,
  STUDENTS,
  text,
  today,
  YEAR,
  type Db,
  type Param,
} from './db';
import { copiesIn, NEEDS_LABEL, NO_PLACE } from './catalog';
import { KIT, LOAN_READER, loanReaders } from './people';

/** The start page: the counts of each collection and who left or has no class, with books. */
export async function overview(db: Db, env: RuntimeEnv): Promise<Overview> {
  const titlesWith = (condition: string) => `count(DISTINCT t.id) FILTER (WHERE ${condition})::int`;
  const [counts, loans] = await Promise.all([
    rows(
      db,
      `SELECT t.kind, count(DISTINCT t.id)::int AS titles, count(c.id)::int AS copies,
         ${copiesIn('disponivel')} AS available, ${copiesIn('emprestado')} AS out,
         ${copiesIn('sumiu')} AS missing, ${copiesIn('perdido')} AS lost,
         count(l.id) FILTER (WHERE c.status = 'emprestado')::int AS overdue,
         count(*) FILTER (WHERE ${NEEDS_LABEL})::int AS no_label,
         ${titlesWith('ph.id IS NULL')} AS no_photo,
         ${titlesWith(NO_PLACE)} AS no_place,
         ${titlesWith(`t.cycle_end < ${YEAR}`)} AS expired
       FROM library.title t LEFT JOIN library.copy c ON c.title_id = t.id
       LEFT JOIN library.loan l ON l.copy_id = c.id AND l.returned_on IS NULL AND l.due_on < $1
       LEFT JOIN library.photo ph ON ph.title_id = t.id AND ph.cover
       GROUP BY t.kind`,
      [today()],
    ),
    rows(
      db,
      `WITH ${STUDENTS} SELECT ${LOAN_READER}, c.code || ' · ' || t.name AS book
       FROM library.loan l JOIN library.copy c ON c.id = l.copy_id JOIN library.title t ON t.id = c.title_id
       LEFT JOIN students s ON s.uid = l.student_uid
       WHERE l.returned_on IS NULL AND (l.teacher_oid IS NOT NULL OR s.uid IS NULL OR s.left_school
         OR s.without_class_in IS NOT NULL)
       ORDER BY name, c.prefix, c.seq`,
      [],
    ),
  ]);
  const readers = await loanReaders(env, loans);
  const away = new Map<string, Overview['away'][number]>();
  for (const [at, reader] of readers.entries()) {
    if (!awayLabel(reader)) continue;
    const entry = away.get(reader.person.id) ?? { ...reader, books: [] };
    entry.books.push(text(loans[at]!.book));
    away.set(reader.person.id, entry);
  }
  // A collection still empty has no row.
  const of = (kind: string) => {
    const row = counts.find((item) => item.kind === kind);
    return (name: string) => Number(row?.[name] ?? 0);
  };
  const lit = of('lit');
  const did = of('did');
  return {
    lit: {
      titles: lit('titles'),
      copies: lit('copies'),
      available: lit('available'),
      out: lit('out'),
      overdue: lit('overdue'),
      missing: lit('missing'),
      lost: lit('lost'),
      noPhoto: lit('no_photo'),
      noPlace: lit('no_place'),
      noLabel: lit('no_label'),
    },
    did: {
      titles: did('titles'),
      copies: did('copies'),
      available: did('available'),
      delivered: did('out'),
      missing: did('missing'),
      lost: did('lost'),
      expired: did('expired'),
      noLabel: did('no_label'),
    },
    away: [...away.values()],
  };
}

/** Loans as rows; the return date only where a loan can have one (the period report). */
const loanRows = (
  returned = false,
) => `WITH ${STUDENTS} SELECT c.code AS "Código", t.name AS "Livro",
  ${READER} AS "Leitor", ${READER_GROUP} AS "Turma",
  to_char(l.out_on, 'DD/MM/YYYY') AS "Saída", to_char(l.due_on, 'DD/MM/YYYY') AS "Prazo"
  ${returned ? `, to_char(l.returned_on, 'DD/MM/YYYY') AS "Devolução"` : ''}
  FROM library.loan l JOIN library.copy c ON c.id = l.copy_id JOIN library.title t ON t.id = c.title_id
  LEFT JOIN students s ON s.uid = l.student_uid`;

/** A literary loan still with its reader: a lost book is only in the report of the lost ones. */
const OUT = "l.returned_on IS NULL AND t.kind = 'lit' AND c.status = 'emprestado'";

/** Each report as compact rows; `from`/`to` bound the period reports. */
const REPORTS: Record<string, (from: string, to: string) => [string, Param[]]> = {
  local: () => [
    // A copy kept in a place of its own counts there.
    `WITH ${PLACES} SELECT coalesce(p.path, 'SEM LOCAL') AS "Local",
       count(DISTINCT t.id)::int AS "Livros", count(c.id)::int AS "Exemplares",
       ${copiesIn('disponivel')} AS "Disponíveis", ${copiesIn('emprestado')} AS "Emprestados",
       ${copiesIn('sumiu')} AS "Sumiram", ${copiesIn('perdido')} AS "Perdidos"
     FROM library.title t LEFT JOIN library.copy c ON c.title_id = t.id
     LEFT JOIN places p ON p.id = coalesce(c.place_id, t.place_id)
     WHERE t.kind = 'lit' GROUP BY 1 ORDER BY 1`,
    [],
  ],
  ativos: () => [`${loanRows()} WHERE ${OUT} ORDER BY l.due_on, l.id`, []],
  atrasados: () => [
    `${loanRows()} WHERE ${OUT} AND l.due_on < $1 ORDER BY l.due_on, l.id`,
    [today()],
  ],
  periodo: (from, to) => [
    `${loanRows(true)} WHERE t.kind = 'lit' AND l.out_on BETWEEN $1 AND $2 ORDER BY l.out_on, l.id`,
    [from, to],
  ],
  'mais-emprestados': (from, to) => [
    `SELECT t.name AS "Livro", count(*)::int AS "Empréstimos" FROM library.loan l
     JOIN library.copy c ON c.id = l.copy_id JOIN library.title t ON t.id = c.title_id
     WHERE t.kind = 'lit' AND l.out_on BETWEEN $1 AND $2 GROUP BY t.id ORDER BY 2 DESC, 1 LIMIT 30`,
    [from, to],
  ],
  leitores: (from, to) => [
    // By person, never by name: two students can share one, and a teacher's can change.
    `WITH ${STUDENTS} SELECT (array_agg(${READER} ORDER BY l.id DESC))[1] AS "Leitor",
       max(${READER_GROUP}) AS "Turma",
       count(*)::int AS "Empréstimos"
     FROM library.loan l JOIN library.copy c ON c.id = l.copy_id JOIN library.title t ON t.id = c.title_id
     LEFT JOIN students s ON s.uid = l.student_uid
     WHERE t.kind = 'lit' AND l.out_on BETWEEN $1 AND $2
     GROUP BY l.student_uid, l.teacher_oid ORDER BY 3 DESC, 1, 2 LIMIT 30`,
    [from, to],
  ],
  'didaticos-turma': () => [
    `WITH ${STUDENTS}, ${KIT}
     SELECT class_name AS "Turma", count(DISTINCT uid)::int AS "Alunos",
       count(*)::int AS "Livros previstos",
       count(*) FILTER (WHERE status = 'emprestado')::int AS "Entregues",
       count(*) FILTER (WHERE status = 'perdido')::int AS "Perdidos",
       count(*) FILTER (WHERE status IS NULL)::int AS "Faltam"
     FROM kit GROUP BY class_id, class_name, grade ORDER BY grade, class_name`,
    [],
  ],
  'didaticos-titulo': () => [
    // Faltam, as by class: the students of its kit still to receive it; none in a closed cycle.
    `WITH ${STUDENTS}, ${KIT}
     SELECT s.code || t.grade AS "Sigla", t.name AS "Livro", t.cycle_start || '–' || t.cycle_end AS "Ciclo",
       count(c.id)::int AS "Exemplares", ${copiesIn('emprestado')} AS "Entregues",
       ${copiesIn('disponivel')} AS "Na escola", ${copiesIn('sumiu')} AS "Sumiram",
       ${copiesIn('perdido')} AS "Perdidos", coalesce(k.missing, 0) AS "Faltam"
     FROM library.title t JOIN library.subject s ON s.id = t.subject_id LEFT JOIN library.copy c ON c.title_id = t.id
     LEFT JOIN (
       SELECT title_id, count(*)::int AS missing FROM kit WHERE status IS NULL GROUP BY title_id
     ) k ON k.title_id = t.id
     WHERE t.kind = 'did' GROUP BY t.id, s.code, k.missing
     ORDER BY t.grade, s.code, t.cycle_end DESC, t.cycle_start DESC, t.name, t.id`,
    [],
  ],
  perdidos: () => [
    `${loanRows()} WHERE l.returned_on IS NULL AND c.status = 'perdido' ORDER BY t.name, l.id`,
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
