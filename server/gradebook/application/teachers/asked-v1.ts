import { z } from 'zod';
import { SCHOOL_TIME_ZONE_V1 } from '../../../../shared/school-time-zone-v1';
import {
  ASKED_PAGE_V1,
  FREE_WEEKS_V1,
  type AskedLineV1,
  type AskedV1,
  type EarsTriedV1,
  type FreeWeekV1,
} from '../../../../shared/teachers/assistant-v1';
import {
  ACTS_V1,
  AFTERS_V1,
  AFTER_SECONDS_V1,
  MOMENT_MOST_V1,
  WAITS_V1,
  WINDOWS_V1,
  type AfterV1,
  type MomentV1,
} from '../../../../shared/teachers/moment-v1';
import type { PaperEndV1 } from '../../../../shared/teachers/paper-v1';
import type {
  GradebookPostgresTransactionalPortV1,
  GradebookPostgresTransactionV1,
} from '../../persistence/postgres/postgres-database-v1';
import { EARS_NAMES_V1, earsOfV1 } from './agenda-v1';
import { actionSchemaV1 } from './assistant-tools-v1';
import { enterPortalV1, type PortalPersonV1 } from './portal-v1';

/*
 * What was asked of the robot, kept for a while in the school's own database (BN-DEC-167): with it the
 * school sees what went to Claude, or was not understood, and teaches the page to do it for nothing.
 */
const FROM = { voice: 'voz', typed: 'texto', card: 'cartao', paper: 'arquivo' } as const;
const BY = { page: 'portal', claude: 'ia', nobody: 'ninguem' } as const;
const text = (most: number) => z.string().trim().min(1).max(most);
/** Of a request, as the panel says it. */
export const askedIdSchemaV1 = z.string().regex(/^[1-9]\d{0,17}$/u);
/** Nobody waits for longer than this. */
const ms = z.number().int().min(0).max(600_000);
const some = (most: number) => z.string().min(1).max(most);
/** Only a word: others are looked for with it. */
const word = z.string().regex(new RegExp(String.raw`^[\p{L}\d]{1,${MOMENT_MOST_V1.word}}$`, 'u'));
const momentSchemaV1 = z
  .object({
    v: z.literal(1),
    at: z
      .object({
        page: some(20),
        class: some(10).nullable(),
        subject: some(60).nullable(),
        term: z.union([z.number().int().min(1).max(4), z.literal('year')]),
        student: z
          .string()
          .regex(/^\w{1,8}:\d{1,3}$/u)
          .nullable(),
        window: z.enum(WINDOWS_V1).nullable(),
        file: some(8).nullable(),
        folder: z
          .object({
            deep: z.number().int().min(0).max(99),
            many: z.number().int().min(0).max(99_999),
          })
          .strict()
          .nullish(),
        waits: z.enum(WAITS_V1).nullable(),
      })
      .strict(),
    read: z
      .object({
        as: z.enum(ACTS_V1).nullable(),
        extra: some(MOMENT_MOST_V1.extra).nullable(),
        unknown: z.array(word).max(MOMENT_MOST_V1.words),
        several: z.boolean(),
      })
      .strict()
      .nullable(),
    voice: z
      .object({
        others: z.array(some(MOMENT_MOST_V1.other)).max(MOMENT_MOST_V1.others),
        quiet: ms.nullable(),
        dropped: z.array(some(MOMENT_MOST_V1.other)).max(MOMENT_MOST_V1.others).optional(),
      })
      .strict()
      .nullable(),
    device: z
      .object({
        kind: z.enum(['phone', 'computer']),
        system: some(30),
        browser: some(30),
        version: some(30),
      })
      .strict(),
  })
  .strict() satisfies z.ZodType<MomentV1>;
/** In bytes, with room for what comes after it: the table takes 4096, with the spaces it writes between them. */
const MOMENT_BYTES = 3600;
const bytesOf = (moment: MomentV1) => new TextEncoder().encode(JSON.stringify(moment)).length;
/** As much of it as fits: what else the microphone wrote goes first, and then the words that were too many. */
export function fitMomentV1(moment: MomentV1 | null): MomentV1 | null {
  if (!moment) return null;
  const { voice, read } = moment;
  const short = { ...moment, voice: voice && { quiet: voice.quiet, others: [] } };
  const ways = [moment, short, { ...short, read: read && { ...read, extra: null } }];
  return ways.find((one) => bytesOf(one) <= MOMENT_BYTES) ?? null;
}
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
    // What is around a request is never why it is not kept.
    moment: z
      .unknown()
      .optional()
      .transform((around) => momentSchemaV1.safeParse(around).data ?? null),
    instead: askedIdSchemaV1.nullable().default(null),
  })
  .strict() satisfies z.ZodType<AskedV1>;

/** Keeps a request, unless the school does not: by what number, when it did. One that went on after it was done takes the
 * place of what was kept of it a moment before, which was of the same person, with what that cost. */
export const keepAskedV1 = (
  database: GradebookPostgresTransactionalPortV1,
  person: PortalPersonV1,
  { from, ears, text: asked, said, by, did, where, cost, moment, instead, ...times }: AskedV1,
  path: string | null = null,
): Promise<string | null> =>
  database.transaction(async (tx) => {
    await enterPortalV1(tx, person);
    const around = fitMomentV1(moment);
    const [kept] = await tx.query<{ id: string }>(
      `WITH before AS (DELETE FROM gradebook.assistente_pedido
        WHERE id=$16::bigint AND oid=$1::uuid AND arquivo IS NULL AND em>now()-interval '5 minutes' RETURNING custo_micros)
      INSERT INTO gradebook.assistente_pedido(oid,origem,texto,resposta,entendeu,acao,onde,custo_micros,abriu_ms,falou_ms,escreveu_ms,respondeu_ms,ouvinte,arquivo,retrato)
      SELECT $1::uuid,$2,$3,$4,$5,$6::text::jsonb,$7,
        $8::integer+COALESCE((SELECT custo_micros FROM before),0),$9::integer,$10::integer,$11::integer,$12::integer,$13,$14,$15::text::jsonb
      FROM gradebook.painel_professores WHERE assistente AND assistente_registro RETURNING id::text AS id`,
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
        around && JSON.stringify(around),
        instead,
      ],
    );
    return kept?.id ?? null;
  });

const keyOf = <Key extends string>(names: Record<Key, string>, value: unknown) =>
  (Object.keys(names) as Key[]).find((key) => names[key] === value)!;
export const askedFromV1 = (value: unknown) => keyOf(FROM, value);
export const askedByV1 = (value: unknown) => keyOf(BY, value);
const msOf = (value: unknown) => (value === null ? null : Number(value));
/** What the teacher did after it. */
export const afterSchemaV1 = z
  .object({
    id: askedIdSchemaV1,
    after: z
      .object({
        did: z.enum(AFTERS_V1),
        to: z
          .object({ page: some(20), class: some(60).nullable(), student: z.boolean() })
          .strict()
          .nullable(),
        in: z.number().int().min(0).max(AFTER_SECONDS_V1),
      })
      .strict() satisfies z.ZodType<AfterV1>,
  })
  .strict();
/** Keeps what a teacher did right after a request of their own: only once, and while the school keeps them. */
export const keepAfterV1 = (
  database: GradebookPostgresTransactionalPortV1,
  person: PortalPersonV1,
  { id, after }: z.output<typeof afterSchemaV1>,
): Promise<void> =>
  database.transaction(async (tx) => {
    await enterPortalV1(tx, person);
    await tx.executeNative(
      `UPDATE gradebook.assistente_pedido SET retrato=retrato||jsonb_build_object('after',$3::text::jsonb)
      WHERE id=$1::bigint AND oid=$2::uuid AND em>now()-interval '5 minutes' AND NOT retrato ? 'after'
        AND EXISTS(SELECT 1 FROM gradebook.painel_professores WHERE assistente AND assistente_registro)`,
      [id, person.oid, JSON.stringify(after)],
    );
  });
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
    from: askedFromV1(row.origem),
    ears: row.ouvinte === null ? null : earsOfV1(row.ouvinte),
    text: String(row.texto),
    said: String(row.resposta),
    by: askedByV1(row.entendeu),
    where: String(row.onde),
    cost: Number(row.custo_micros),
    opened: msOf(row.abriu_ms),
    spoken: msOf(row.falou_ms),
    written: msOf(row.escreveu_ms),
    answered: Number(row.respondeu_ms),
    file: row.file as PaperEndV1 | null,
  }));
}
const WEEK = `interval '1 week'`;
/** The day is the real one, also in the test year: written so, its school's day does not take the place of it. */
const weekOf = (when: string) => `date_trunc('week',timezone('${SCHOOL_TIME_ZONE_V1}',${when}))`;
/** How many of what was said and written each week the page understood by itself. What was touched always is, and a file
 * never costs the same: neither says whether it learns. */
export async function freeWeeksV1(tx: GradebookPostgresTransactionV1): Promise<FreeWeekV1[]> {
  const rows = await tx.query<Record<string, unknown>>(
    `SELECT to_char(w,'YYYY-MM-DD') AS week,count(p.id)::int AS many,count(p.id) FILTER (WHERE p.entendeu='portal')::int AS free
    FROM generate_series(${weekOf('now()')}-${FREE_WEEKS_V1 - 1}*${WEEK},${weekOf('now()')},${WEEK}) w
    LEFT JOIN gradebook.assistente_pedido p ON p.origem IN ('voz','texto') AND ${weekOf('p.em')}=w GROUP BY w ORDER BY w`,
    [],
  );
  return rows.map(({ week, many, free }) => ({
    week: String(week),
    many: Number(many),
    free: Number(free),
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
