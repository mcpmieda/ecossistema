import type { AsksLeftV1, AssistantModelV1 } from '../../../../shared/teachers/assistant-v1';
import type { GradebookPostgresTransactionV1 } from '../../persistence/postgres/postgres-database-v1';
import { SCHOOL_TODAY_SQL_V1 } from '../school-year-v1';
import { yesV1 } from './agenda-v1';

type TxV1 = GradebookPostgresTransactionV1;
type Row = Record<string, unknown>;

/** From how much of a limit on the teacher is told that it ends. */
const ENDING = 0.9;
/** What may still be asked: today's or, when the school's money ends before, the month's, at what each
 * request has cost. */
export async function asksV1(tx: TxV1, oid: string) {
  const [row] = await tx.query<Row>(
    `SELECT p.assistente::int AS "on",p.assistente_modelo AS model,p.assistente_ensino AS lessons,p.pedidos_por_dia AS per_day,p.gasto_por_mes AS per_month,
      COALESCE(sum(u.pedidos),0)::int AS many,COALESCE(sum(u.custo_micros),0)::text AS spent,
      COALESCE(sum(u.pedidos) FILTER (WHERE u.dia=${SCHOOL_TODAY_SQL_V1} AND u.oid=$1::uuid),0)::int AS mine
    FROM gradebook.painel_professores p LEFT JOIN gradebook.assistente_uso u ON u.dia>=date_trunc('month',${SCHOOL_TODAY_SQL_V1})
    GROUP BY p.unico`,
    [oid],
  );
  const [perDay, many, spent, mine] = [row!.per_day, row!.many, row!.spent, row!.mine].map(
    Number,
  ) as [number, number, number, number];
  const money = Number(row!.per_month) * 1_000_000;
  /** With so many more asked just now. */
  const leftAfter = (more: number): AsksLeftV1 => {
    const day = Math.max(0, perDay - mine - more);
    let month = spent < money ? Infinity : 0;
    if (month && spent && many) month = Math.max(1, Math.floor((money - spent) / (spent / many)));
    const dayEnds = mine + more >= perDay * ENDING;
    const monthEnds = spent >= money * ENDING;
    const ending = dayEnds || monthEnds;
    return month < day || (monthEnds && !dayEnds)
      ? { many: month, until: 'month', ending }
      : { many: day, until: 'day', ending };
  };
  return {
    on: yesV1(row!.on),
    model: row!.model as AssistantModelV1,
    /** What the school taught it. */
    lessons: String(row!.lessons),
    leftAfter,
  };
}
