import { z } from 'zod';
import {
  ASKED_DAYS_V1,
  ASKED_PAGE_V1,
  type AskedLineV1,
  type AskedV1,
  type EarsTriedV1,
} from '../../../../shared/teachers/assistant-v1';
import type { PaperEndV1 } from '../../../../shared/teachers/paper-v1';
import type {
  GradebookPostgresTransactionalPortV1,
  GradebookPostgresTransactionV1,
} from '../../persistence/postgres/postgres-database-v1';
import { EARS_NAMES_V1, earsOfV1 } from './agenda-v1';
import { actionSchemaV1 } from './assistant-v1';
import { enterPortalV1, type PortalPersonV1 } from './portal-v1';

/*
 * What was asked of the robot, kept for a while in the school's own database (BN-DEC-167): with it the
 * school sees what went to Claude, or was not understood, and teaches the page to do it for nothing.
 */
const FROM = { voice: 'voz', typed: 'texto', card: 'cartao', paper: 'arquivo' } as const;
const BY = { page: 'portal', claude: 'ia', nobody: 'ninguem' } as const;
const text = (most: number) => z.string().trim().min(1).max(most);
/** Nobody waits for longer than this. */
const ms = z.number().int().min(0).max(600_000);
export const askedSchemaV1 = z
  .object({
    from: z.enum(['voice', 'typed', 'card', 'paper']),
    // A page from before this field goes on without it.
    ears: z.enum(['browser', 'cloudflare']).nullable().default(null),
    text: text(2000),
    said: text(2000),
    by: z.enum(['page', 'claude', 'nobody']),
    did: actionSchemaV1.nullable(),
    where: z.string().max(80),
    cost: z.number().int().min(0).max(10_000_000),
    opened: ms.nullable(),
    spoken: ms.nullable(),
    written: ms.nullable(),
    answered: ms,
  })
  .strict() satisfies z.ZodType<AskedV1>;

/** Keeps a request, unless the school does not, and lets go of the old ones: of those with a file, once it is gone
 * (forgetPapersV1). */
export const keepAskedV1 = (
  database: GradebookPostgresTransactionalPortV1,
  person: PortalPersonV1,
  { from, ears, text: asked, said, by, did, where, cost, ...times }: AskedV1,
  path: string | null = null,
): Promise<void> =>
  database.transaction(async (tx) => {
    await enterPortalV1(tx, person);
    await tx.executeNative(
      `INSERT INTO gradebook.assistente_pedido(oid,origem,texto,resposta,entendeu,acao,onde,custo_micros,abriu_ms,falou_ms,escreveu_ms,respondeu_ms,ouvinte,arquivo)
      SELECT $1::uuid,$2,$3,$4,$5,$6::text::jsonb,$7,$8::integer,$9::integer,$10::integer,$11::integer,$12::integer,$13,$14
      FROM gradebook.painel_professores WHERE assistente_registro`,
      [
        person.oid,
        FROM[from],
        asked,
        said,
        BY[by],
        did && JSON.stringify(did),
        where,
        cost,
        times.opened,
        times.spoken,
        times.written,
        times.answered,
        ears && EARS_NAMES_V1[ears],
        path,
      ],
    );
    await tx.executeNative(
      `DELETE FROM gradebook.assistente_pedido WHERE arquivo IS NULL AND em<now()-interval '${ASKED_DAYS_V1} days'`,
      [],
    );
  });

const keyOf = <Key extends string>(names: Record<Key, string>, value: unknown) =>
  (Object.keys(names) as Key[]).find((key) => names[key] === value)!;
const msOf = (value: unknown) => (value === null ? null : Number(value));
/** Of a request, as the panel says it. */
export const askedIdSchemaV1 = z.string().regex(/^[1-9]\d{0,17}$/u);
/** What of it is asked for (`?pedidos`): whose, before which one and only what was understood by whom. */
export const askedOfSchemaV1 = z.object({
  oid: z.guid(),
  before: askedIdSchemaV1.nullable(),
  by: z.enum(['page', 'claude', 'nobody']).nullable(),
});
/** What a teacher asked of the robot, from the newest. */
export async function readAskedV1(
  tx: GradebookPostgresTransactionV1,
  { oid, before, by }: z.output<typeof askedOfSchemaV1>,
): Promise<AskedLineV1[]> {
  const rows = await tx.query<Record<string, unknown>>(
    `SELECT id::text AS id,to_char(em AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS"Z"') AS at,origem,ouvinte,texto,resposta,entendeu,onde,
      custo_micros,abriu_ms,falou_ms,escreveu_ms,respondeu_ms,split_part(arquivo,'.',2) AS file FROM gradebook.assistente_pedido p
    WHERE oid=$1::uuid AND ($2::bigint IS NULL OR id<$2) AND ($3::text IS NULL OR entendeu=$3)
    ORDER BY p.id DESC LIMIT ${ASKED_PAGE_V1}`,
    [oid, before, by && BY[by]],
  );
  return rows.map((row) => ({
    id: String(row.id),
    at: String(row.at),
    from: keyOf(FROM, row.origem),
    ears: row.ouvinte === null ? null : earsOfV1(row.ouvinte),
    text: String(row.texto),
    said: String(row.resposta),
    by: keyOf(BY, row.entendeu),
    where: String(row.onde),
    cost: Number(row.custo_micros),
    opened: msOf(row.abriu_ms),
    spoken: msOf(row.falou_ms),
    written: msOf(row.escreveu_ms),
    answered: Number(row.respondeu_ms),
    file: row.file as PaperEndV1 | null,
  }));
}
/** How each of those who write down what is said did, in what is kept. */
export async function triedEarsV1(tx: GradebookPostgresTransactionV1): Promise<EarsTriedV1[]> {
  const rows = await tx.query<Record<string, unknown>>(
    `SELECT ouvinte,count(*)::int AS many,count(*) FILTER (WHERE entendeu='portal')::int AS free,
      percentile_cont(0.5) WITHIN GROUP (ORDER BY abriu_ms)::int AS opened,percentile_cont(0.5) WITHIN GROUP (ORDER BY escreveu_ms)::int AS written
    FROM gradebook.assistente_pedido WHERE ouvinte IS NOT NULL GROUP BY ouvinte ORDER BY ouvinte DESC`,
    [],
  );
  return rows.map((row) => ({
    ears: earsOfV1(row.ouvinte),
    many: Number(row.many),
    free: Number(row.free),
    opened: Number(row.opened),
    written: Number(row.written),
  }));
}
