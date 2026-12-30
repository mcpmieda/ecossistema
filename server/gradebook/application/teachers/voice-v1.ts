import { z } from 'zod';
import type { SpokenV1, WrittenV1 } from '../../../../shared/teachers/assistant-v1';
import type { GradebookPostgresTransactionalPortV1 } from '../../persistence/postgres/postgres-database-v1';
import { SCHOOL_TODAY_SQL_V1 } from '../school-year-v1';
import { yesV1 } from './agenda-v1';
import { enterPortalV1, type PortalPersonV1 } from './portal-v1';

/*
 * What a teacher says to the robot, written down by Whisper on Cloudflare's own network (BN-DEC-170). The
 * recording stays nowhere, here or there, and trains nothing.
 */
const MODEL = '@cf/openai/whisper-large-v3-turbo';
/** In millionths of a dollar. The first 200 minutes of each day are free, and count all the same. */
const MICROS_A_MINUTE = 513;
/** The robot is spoken to for some minutes of a day: more than this is not a teacher any more. */
const SECONDS_A_DAY = 1800;
/** Two minutes in what a phone records, in base64, and room to spare. */
export const SPOKEN_MOST_V1 = 3_000_000;
export type EarV1 = { run: (model: string, input: object) => Promise<unknown> };

export const spokenSchemaV1 = z
  .object({ audio: z.base64().min(1), words: z.string().max(2000) })
  .strict() satisfies z.ZodType<SpokenV1>;
const heardSchema = z.object({
  text: z.string(),
  transcription_info: z.object({ duration: z.number().min(0) }),
});

/** Whether the school lets this person be written down today. */
const mayV1 = (database: GradebookPostgresTransactionalPortV1, person: PortalPersonV1) =>
  database.transaction(async (tx) => {
    await enterPortalV1(tx, person);
    const [row] = await tx.query<Record<string, unknown>>(
      `SELECT (p.assistente AND p.assistente_voz AND p.assistente_ouvinte='cloudflare')::int AS "on",
        (COALESCE(sum(u.custo_micros),0)<p.gasto_por_mes*1000000::bigint AND
          COALESCE(sum(u.voz_segundos) FILTER (WHERE u.dia=${SCHOOL_TODAY_SQL_V1} AND u.oid=$1::uuid),0)<${SECONDS_A_DAY})::int AS "left"
      FROM gradebook.painel_professores p LEFT JOIN gradebook.assistente_uso u ON u.dia>=date_trunc('month',${SCHOOL_TODAY_SQL_V1})
      GROUP BY p.unico`,
      [person.oid],
    );
    return { on: yesV1(row!.on), left: yesV1(row!.left) };
  });

/** What was said, in words, and what it cost. */
export async function writeDownV1(
  database: GradebookPostgresTransactionalPortV1,
  ear: EarV1 | undefined,
  person: PortalPersonV1,
  { audio, words }: SpokenV1,
): Promise<WrittenV1> {
  const { on, left } = await mayV1(database, person);
  if (!ear || !on) return { state: 'away' };
  if (!left) return { state: 'over' };
  let heard;
  try {
    heard = heardSchema.parse(
      await ear.run(MODEL, {
        audio,
        language: 'pt',
        initial_prompt: words,
        // What is not a voice is left out: over it Whisper makes words up.
        vad_filter: true,
        condition_on_previous_text: false,
      }),
    );
  } catch (cause) {
    // What failed, and nothing of what was said.
    console.error('voice-away', (cause as Error).name);
    return { state: 'away' };
  }
  const { duration } = heard.transcription_info;
  const cost = Math.ceil((duration / 60) * MICROS_A_MINUTE);
  await database.executeNative(
    `INSERT INTO gradebook.assistente_uso AS u(dia,oid,pedidos,custo_micros,voz_segundos) VALUES(${SCHOOL_TODAY_SQL_V1},$1::uuid,0,$2::bigint,$3::integer)
    ON CONFLICT(dia,oid) DO UPDATE SET custo_micros=u.custo_micros+EXCLUDED.custo_micros,voz_segundos=u.voz_segundos+EXCLUDED.voz_segundos`,
    [person.oid, cost, Math.ceil(duration)],
  );
  return { state: 'written', text: heard.text.trim(), cost };
}
