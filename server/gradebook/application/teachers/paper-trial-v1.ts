import { z } from 'zod';
import { AuthorizationError } from '../../../auth/roles';
import type { GradebookPostgresTransactionalPortV1 } from '../../persistence/postgres/postgres-database-v1';
import { SCHOOL_TODAY_SQL_V1 } from '../school-year-v1';
import { enterPortalV1, type PortalPersonV1 } from './portal-v1';
import type { EarV1 } from './voice-v1';

/*
 * Only to compare who reads a photo of a list of grades best, with invented ones, before the school chooses. The
 * administration says which model and how, no teacher gets here, and it goes away with the choice. The photo stays
 * nowhere.
 */
/** A photo as the page will send it, in base64, and room to spare. */
export const PAPER_MOST_V1 = 3_000_000;
/** Where the photo goes in what is sent to a model. */
const PHOTO = '{{foto}}';
const TOO_LONG_MS = 60_000;

const price = z.number().min(0).max(100);
export const paperTrialSchemaV1 = z
  .object({
    photo: z.base64().min(1),
    /** What a million tokens cost, in US$, as they come in and out. */
    prices: z.tuple([price, price]),
    reader: z.discriminatedUnion('by', [
      z
        .object({
          by: z.literal('cloudflare'),
          model: z.string().regex(/^@cf\/[\w./-]+$/u),
          input: z.record(z.string(), z.unknown()),
        })
        .strict(),
      z
        .object({
          by: z.literal('claude'),
          model: z.enum(['claude-opus-5-6', 'claude-sonnet-5-6', 'claude-haiku-5-5']),
          effort: z.enum(['low', 'medium', 'high']),
          rules: z.string().min(1).max(8000),
          text: z.string().min(1).max(4000),
        })
        .strict(),
    ]),
  })
  .strict();
type PaperTrialV1 = z.output<typeof paperTrialSchemaV1>;
type ReaderV1<By> = Extract<PaperTrialV1['reader'], { by: By }>;
type ReadV1 = { said: unknown; tokens: readonly [read: number, written: number] };

async function askCloudflareV1(
  ai: EarV1,
  { model, input }: ReaderV1<'cloudflare'>,
  photo: string,
): Promise<ReadV1> {
  const address = `data:image/jpeg;base64,${photo}`;
  const filled = JSON.parse(JSON.stringify(input).replaceAll(PHOTO, address)) as object;
  const said = (await ai.run(model, filled)) as { usage?: Record<string, number> };
  const { prompt_tokens: read, completion_tokens: written, input_tokens: all } = said.usage ?? {};
  return { said, tokens: [read ?? all ?? 0, written ?? 0] };
}
async function askClaudeV1(
  apiKey: string,
  { model, effort, rules, text }: ReaderV1<'claude'>,
  photo: string,
): Promise<ReadV1> {
  const { default: Anthropic } = await import('@anthropic-ai/sdk');
  const client = new Anthropic({ apiKey, timeout: TOO_LONG_MS, maxRetries: 1 });
  const { content, usage, stop_reason } = await client.messages.create({
    model,
    max_tokens: 16_000,
    system: rules,
    output_config: { effort },
    messages: [
      {
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: photo } },
          { type: 'text', text },
        ],
      },
    ],
  });
  return { said: { content, stop_reason }, tokens: [usage.input_tokens, usage.output_tokens] };
}

/** What a model makes of a photo, how long it took and, in millionths of a dollar, what it cost: that is of the
 * month, as anything asked of the robot. */
export async function tryReaderV1(
  database: GradebookPostgresTransactionalPortV1,
  { ai, apiKey }: { ai: EarV1 | undefined; apiKey: string | undefined },
  person: PortalPersonV1,
  { photo, prices, reader }: PaperTrialV1,
) {
  if (!person.admin) throw new AuthorizationError();
  await database.transaction((tx) => enterPortalV1(tx, person));
  const from = Date.now();
  let read: ReadV1;
  try {
    if (reader.by === 'cloudflare') read = await askCloudflareV1(ai!, reader, photo);
    else read = await askClaudeV1(apiKey!, reader, photo);
  } catch (cause) {
    const { name, message } = cause as Error;
    return { state: 'away', why: `${name}: ${message.slice(0, 300)}`, ms: Date.now() - from };
  }
  const ms = Date.now() - from;
  const cost = Math.ceil(read.tokens[0] * prices[0] + read.tokens[1] * prices[1]);
  await database.executeNative(
    `INSERT INTO gradebook.assistente_uso AS u(dia,oid,pedidos,custo_micros) VALUES(${SCHOOL_TODAY_SQL_V1},$1::uuid,0,$2::bigint)
    ON CONFLICT(dia,oid) DO UPDATE SET custo_micros=u.custo_micros+EXCLUDED.custo_micros`,
    [person.oid, cost],
  );
  return { state: 'read', ...read, ms, cost };
}
