import type { ElsewhereV1, MoveV1 } from '../../../../shared/teachers/portal-v1';
import type { GradebookPostgresTransactionV1 } from '../../persistence/postgres/postgres-database-v1';
import { SCHOOL_TODAY_SQL_V1 } from '../school-year-v1';
import { IN_CLASSROOM_SQL_V1, MINE_SQL_V1, termOfV1, textOrNullV1 } from './agenda-v1';
import type { PortalEntryV1, PortalYearV1 } from './portal-v1';

/*
 * The students who changed class with the lessons going (owner decision of 29/12/2026). The teacher
 * of the class they left still has them, apart, while the trimester of the change takes grades there: a
 * grade typed there adds to the new class. Once that teacher says there is none left, they are gone.
 */
type TxV1 = GradebookPostgresTransactionV1;
type Row = Record<string, unknown>;

export const moveKeyV1 = (offer: unknown, student: unknown) =>
  `${String(offer)} ${String(student)}`;

/** The trimester a day is in, by the last day its grades are typed. */
const termOfDayV1 = ({ terms }: PortalYearV1, day: string) =>
  terms.find(({ closesOn }) => closesOn === null || day <= closesOn) ?? terms.at(-1)!;

/** Who came into each of the teacher's classes with the lessons going, and from where. */
export async function arrivalsV1(
  tx: TxV1,
  { year, offers }: PortalEntryV1,
): Promise<Map<string, MoveV1>> {
  const rows = await tx.query<Row>(
    `SELECT m.id,e.aluno_id,t.codigo,to_char(e.em,'YYYY-MM-DD') AS day,p.nome AS teacher
    FROM (${MINE_SQL_V1}) m JOIN gradebook.entrada_turma e ON e.turma_id=m.turma_id
    LEFT JOIN gradebook.turma t ON t.id=e.de_turma_id
    LEFT JOIN gradebook.oferta o ON o.turma_id=e.de_turma_id AND o.disciplina_id=m.disciplina_id
    LEFT JOIN gradebook.professor p ON p.id=o.professor_id`,
    [year, offers],
  );
  return new Map(
    rows.map((row) => [
      moveKeyV1(row.id, row.aluno_id),
      {
        way: 'from',
        code: textOrNullV1(row.codigo),
        teacher: textOrNullV1(row.teacher),
        day: String(row.day),
      },
    ]),
  );
}
type DepartureV1 = { readonly row: Row; readonly move: MoveV1 & { way: 'to' } };
/** Who left each of the teacher's classes for another one and still may have a grade to come. */
export async function departuresV1(
  tx: TxV1,
  { year, offers }: PortalEntryV1,
  about: PortalYearV1,
): Promise<DepartureV1[]> {
  const rows = await tx.query<Row>(
    `SELECT m.id AS oferta_id,v.numero,a.id,a.nome,t.codigo,to_char(e.em,'YYYY-MM-DD') AS day,p.nome AS teacher,
      (SELECT COALESCE(json_agg(l.trimestre),'[]') FROM gradebook.prazo_liberado l
        WHERE l.oferta_id=m.id AND l.ate>=${SCHOOL_TODAY_SQL_V1})::text AS released
    FROM (${MINE_SQL_V1}) m JOIN gradebook.vinculo antes ON antes.turma_id=m.turma_id AND antes.situacao=6
    JOIN gradebook.vinculo v ON v.aluno_id=antes.aluno_id AND ${IN_CLASSROOM_SQL_V1}
    -- Out of it more than once, the last time.
    JOIN LATERAL (SELECT max(x.em) AS em FROM gradebook.entrada_turma x
      WHERE x.aluno_id=antes.aluno_id AND x.de_turma_id=antes.turma_id) e ON e.em IS NOT NULL
    JOIN gradebook.aluno a ON a.id=antes.aluno_id JOIN gradebook.turma t ON t.id=v.turma_id
    LEFT JOIN gradebook.oferta o ON o.turma_id=v.turma_id AND o.disciplina_id=m.disciplina_id
    LEFT JOIN gradebook.professor p ON p.id=o.professor_id
    WHERE NOT EXISTS(SELECT 1 FROM gradebook.mudanca_encerrada x WHERE x.oferta_id=m.id AND x.aluno_id=antes.aluno_id)
    ORDER BY a.nome`,
    [year, offers],
  );
  return rows.flatMap((row) => {
    const day = String(row.day);
    const term = termOfDayV1(about, day);
    const released = JSON.parse(String(row.released)) as number[];
    if (term.state !== 'open' && !released.includes(term.id)) return [];
    return [
      {
        row,
        move: {
          way: 'to' as const,
          code: String(row.codigo),
          teacher: textOrNullV1(row.teacher),
          day,
          term: term.id,
        },
      },
    ];
  });
}

/** Of each student who changed class, what the same subject has of them in the other classes. A workbook
 * already has it, typed again in the new one. */
export async function elsewhereV1(
  tx: TxV1,
  { year, offers }: PortalEntryV1,
): Promise<Map<string, ElsewhereV1[]>> {
  const rows = await tx.query<Row>(
    `WITH moved AS MATERIALIZED (SELECT DISTINCT v.aluno_id FROM gradebook.vinculo v
      JOIN gradebook.ano_letivo y ON y.ano=v.ano AND y.notas_no_site WHERE v.ano=$1 AND v.situacao=6)
    SELECT m.id,moved.aluno_id,i.trimestre,LEAST(i.slot,11) AS slot,
      CASE WHEN LEAST(i.slot,11)=3 THEN max(n.valor) ELSE sum(n.valor)::int END AS valor,sum(i.maximo)::int AS maximo
    FROM moved JOIN (${MINE_SQL_V1}) m ON EXISTS(SELECT 1 FROM gradebook.vinculo v WHERE v.turma_id=m.turma_id AND v.aluno_id=moved.aluno_id)
    JOIN gradebook.nota n ON n.aluno_id=moved.aluno_id JOIN gradebook.instrumento i ON i.id=n.instrumento_id
    JOIN gradebook.oferta o ON o.id=i.oferta_id AND o.disciplina_id=m.disciplina_id AND o.id<>m.id
    GROUP BY m.id,moved.aluno_id,i.trimestre,LEAST(i.slot,11)`,
    [year, offers],
  );
  const found = new Map<string, ElsewhereV1[]>();
  const PARTS = { 1: 'first', 2: 'second', 3: 'parallel', 11: 'activities' } as const;
  for (const row of rows) {
    const key = moveKeyV1(row.id, row.aluno_id);
    found.set(key, [
      ...(found.get(key) ?? []),
      {
        term: termOfV1(row.trimestre),
        part: PARTS[Number(row.slot) as keyof typeof PARTS],
        points: row.valor === null ? 'NF' : Number(row.valor) / 1000,
        worth: row.maximo === null ? null : Number(row.maximo) / 1000,
      },
    ]);
  }
  return found;
}
