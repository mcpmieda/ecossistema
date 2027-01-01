import { z } from 'zod';
import {
  ALOUD_CLASS_V1,
  ALOUD_COUNTED_V1,
  ALOUD_DAYS_V1,
  ALOUD_LINES_V1,
  ALOUD_MOST_V1,
  aloudTextV1,
  type AloudAnswerV1,
  type AloudV1,
} from '../../../../shared/teachers/aloud-v1';
import type { GradebookPostgresTransactionalPortV1 } from '../../persistence/postgres/postgres-database-v1';
import { yesV1 } from './agenda-v1';
import { enterPortalV1, type PortalPersonV1 } from './portal-v1';

/*
 * The voice of the robot of the teachers' portal, by Google (BN-DEC-198). Each phrase is made once and kept: who asks
 * for it again gets the same sound, for nothing.
 */
const ADDRESS = 'https://texttospeech.googleapis.com/v1/text:synthesize';
const VOICE = 'pt-BR-Chirp3-HD-Puck';
/** Google gives a million letters of this kind of voice a month, and charges what is over it. */
const LETTERS_A_MONTH = 900_000;
/** Some tens of megabytes: what is over it is said, and not kept. */
const PHRASES_KEPT = 1500;
/** Whoever asked is waiting to hear it: after this the browser's own voice is quicker. */
const PATIENCE_MS = 2500;

const lineOf = z.enum(Object.keys(ALOUD_LINES_V1) as (keyof typeof ALOUD_LINES_V1)[]);
export const aloudSchemaV1 = z.union([
  z.object({ say: lineOf }).strict(),
  z
    .object({ say: z.enum(ALOUD_COUNTED_V1), many: z.number().int().min(1).max(ALOUD_MOST_V1) })
    .strict(),
  z
    .object({
      say: z.literal('lesson'),
      class: z.string().regex(ALOUD_CLASS_V1),
      day: z.enum(ALOUD_DAYS_V1),
      at: z
        .number()
        .int()
        .min(6 * 60)
        .max(23 * 60),
    })
    .strict(),
]) satisfies z.ZodType<AloudV1>;
const madeSchema = z.object({ audioContent: z.base64().min(1) });

/** Whether the school has the robot on, and the sound of it, when it was made before. */
const keptV1 = (
  database: GradebookPostgresTransactionalPortV1,
  person: PortalPersonV1,
  text: string,
) =>
  database.transaction(async (tx) => {
    await enterPortalV1(tx, person);
    const [row] = await tx.query<Record<string, unknown>>(
      `SELECT p.assistente::int AS "on",
        (SELECT translate(encode(f.audio,'base64'),chr(10),'') FROM robo_voz.frase f WHERE f.voz=$1 AND f.texto=$2) AS audio
      FROM gradebook.painel_professores p`,
      [VOICE, text],
    );
    return { on: yesV1(row!.on), audio: row!.audio as string | null };
  });
/** Counts the letters before they are asked for, whatever comes of it: whether there were still as many, in the month of
 * Google's bill. */
async function mayV1(database: GradebookPostgresTransactionalPortV1, letters: number) {
  const { changes } = await database.executeNative(
    `INSERT INTO robo_voz.mes AS m(mes,letras) VALUES(date_trunc('month',now() AT TIME ZONE 'America/Los_Angeles')::date,$1::integer)
    ON CONFLICT(mes) DO UPDATE SET letras=m.letras+EXCLUDED.letras WHERE m.letras+EXCLUDED.letras<=${LETTERS_A_MONTH}`,
    [letters],
  );
  return changes > 0;
}

async function madeV1(key: string, text: string): Promise<string> {
  const response = await fetch(ADDRESS, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key },
    body: JSON.stringify({
      input: { text },
      voice: { languageCode: 'pt-BR', name: VOICE },
      audioConfig: { audioEncoding: 'MP3' },
    }),
    signal: AbortSignal.timeout(PATIENCE_MS),
  });
  if (!response.ok) throw new Error(`google ${response.status}`);
  return madeSchema.parse(await response.json()).audioContent;
}

/** A phrase as sound. */
export async function sayAloudV1(
  database: GradebookPostgresTransactionalPortV1,
  key: string | undefined,
  person: PortalPersonV1,
  phrase: AloudV1,
): Promise<AloudAnswerV1> {
  const text = aloudTextV1(phrase);
  const { on, audio: kept } = await keptV1(database, person, text);
  if (!on) return { state: 'away' };
  if (kept) return { state: 'said', audio: kept };
  if (!key || !(await mayV1(database, text.length))) return { state: 'away' };
  let audio;
  try {
    audio = await madeV1(key, text);
  } catch (cause) {
    console.error('aloud-away', (cause as Error).message.slice(0, 40));
    return { state: 'away' };
  }
  try {
    await database.executeNative(
      `INSERT INTO robo_voz.frase(voz,texto,audio) SELECT $1,$2,decode($3,'base64')
    WHERE (SELECT count(*) FROM robo_voz.frase)<${PHRASES_KEPT} ON CONFLICT DO NOTHING`,
      [VOICE, text, audio],
    );
  } catch (cause) {
    // It is made and paid: whoever asked hears it all the same.
    console.error('aloud-not-kept', (cause as Error).name);
  }
  return { state: 'said', audio };
}
