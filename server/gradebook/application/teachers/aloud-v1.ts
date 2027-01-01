import { z } from 'zod';
import {
  ALOUD_CLASS_V1,
  ALOUD_COMMON_V1,
  ALOUD_COUNTED_V1,
  ALOUD_DAYS_V1,
  ALOUD_LINES_V1,
  ALOUD_MOST_V1,
  aloudSampleV1,
  aloudTextV1,
  type AloudAnswerV1,
  type AloudAskedV1,
  type AloudReadyV1,
  type AloudSampleV1,
} from '../../../../shared/teachers/aloud-v1';
import {
  LETTERS_A_MONTH_V1,
  PACES_V1,
  SPEAKERS_V1,
  type RobotVoiceV1,
  type SpeakerV1,
} from '../../../../shared/teachers/robot-voice-v1';
import type { GradebookPostgresTransactionalPortV1 } from '../../persistence/postgres/postgres-database-v1';
import { yesV1 } from './agenda-v1';
import { enterPortalV1, type PortalPersonV1 } from './portal-v1';

/*
 * The voice of the robot of the teachers' portal, by Google (BN-DEC-198), as the school chose it (BN-DEC-207). Each
 * phrase is made once in each voice and kept: who asks for it again gets the same sound, for nothing.
 */
const ADDRESS = 'https://texttospeech.googleapis.com/v1/text:synthesize';
/** What comes before the name of a voice, for Google. */
const KIND = 'pt-BR-Chirp3-HD-';
/** Of each voice, some tens of megabytes: what is over it is said, and not kept. */
const PHRASES_KEPT = 1500;
/** Whoever asked is waiting to hear it: after this the browser's own voice is quicker. */
const PATIENCE_MS = 2500;
/** How many are made at once, when they are made before anybody asks: no server asks for more at a time. */
const AT_ONCE = 6;

const lineOf = z.enum(Object.keys(ALOUD_LINES_V1) as (keyof typeof ALOUD_LINES_V1)[]);
const pace = z.literal(PACES_V1);
export const aloudSchemaV1 = z.union([
  z.object({ say: lineOf, pace: pace.optional() }).strict(),
  z
    .object({
      say: z.enum(ALOUD_COUNTED_V1),
      many: z.number().int().min(1).max(ALOUD_MOST_V1),
      pace: pace.optional(),
    })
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
      pace: pace.optional(),
    })
    .strict(),
]) satisfies z.ZodType<AloudAskedV1>;
export const robotVoiceSchemaV1 = z.object({
  speaker: z.enum(Object.keys(SPEAKERS_V1) as SpeakerV1[]),
  pace,
  brief: z.boolean(),
}) satisfies z.ZodType<RobotVoiceV1>;
const madeSchema = z.object({ audioContent: z.base64().min(1) });

/** The month of Google's bill. */
const MONTH_SQL = `date_trunc('month',now() AT TIME ZONE 'America/Los_Angeles')::date`;
const LETTERS_SQL = `COALESCE((SELECT letras FROM robo_voz.mes WHERE mes=${MONTH_SQL}),0)`;
/** The voice the school chose, and the letters this month had of it: of the school and of the year of test, which speak
 * with the same one. */
export const ROBOT_VOICE_COLUMNS_V1 = `(SELECT voz FROM robo_voz.ajuste) AS speaker,
  ${LETTERS_SQL} AS letters`;
/** The letters of the month with what was asked for just now. */
const withLettersV1 = <Answer>(
  database: GradebookPostgresTransactionalPortV1,
  answer: Answer,
): Promise<Answer & { letters: number }> =>
  database.transaction(async (tx) => {
    const [row] = await tx.query<Record<string, unknown>>(`SELECT ${LETTERS_SQL} AS letters`, []);
    return { ...answer, letters: Number(row!.letters) };
  });

/** A text in a voice, as it is kept. */
type SpokenV1 = { speaker: string; pace: number; text: string };
/** The sound of a kept phrase, in base64. */
const soundSqlV1 = (voice: string, pace: string, text: string) =>
  `(SELECT translate(encode(f.audio,'base64'),chr(10),'') FROM robo_voz.frase f
    WHERE f.voz='${KIND}'||${voice} AND f.ritmo=${pace} AND f.texto=${text})`;
/** Whether the school has the robot on, what it says and the sound of it, when it was made before. */
const keptV1 = (
  database: GradebookPostgresTransactionalPortV1,
  person: PortalPersonV1,
  phrase: AloudAskedV1,
) =>
  database.transaction(async (tx) => {
    await enterPortalV1(tx, person);
    const [row] = await tx.query<Record<string, unknown>>(
      `SELECT p.assistente::int AS "on",a.voz,own.ritmo,own.texto,${soundSqlV1('a.voz', 'own.ritmo', 'own.texto')} AS audio
      FROM gradebook.painel_professores p CROSS JOIN robo_voz.ajuste a
      CROSS JOIN LATERAL (SELECT COALESCE($1::integer,a.ritmo) AS ritmo,CASE WHEN a.curta THEN $2::text ELSE $3::text END AS texto) own`,
      [phrase.pace ?? null, aloudTextV1(phrase, true), aloudTextV1(phrase)],
    );
    return {
      on: yesV1(row!.on),
      audio: row!.audio as string | null,
      spoken: { speaker: String(row!.voz), pace: Number(row!.ritmo), text: String(row!.texto) },
    };
  });
/** Counts the letters before they are asked for, whatever comes of it: whether there were still as many, in the month of
 * Google's bill. */
async function mayV1(database: GradebookPostgresTransactionalPortV1, letters: number) {
  const { changes } = await database.executeNative(
    `INSERT INTO robo_voz.mes AS m(mes,letras) VALUES(${MONTH_SQL},$1::integer)
    ON CONFLICT(mes) DO UPDATE SET letras=m.letras+EXCLUDED.letras WHERE m.letras+EXCLUDED.letras<=${LETTERS_A_MONTH_V1}`,
    [letters],
  );
  return changes > 0;
}

async function madeV1(key: string, { speaker, pace, text }: SpokenV1): Promise<string> {
  const response = await fetch(ADDRESS, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key },
    body: JSON.stringify({
      input: { text },
      voice: { languageCode: 'pt-BR', name: `${KIND}${speaker}` },
      audioConfig: { audioEncoding: 'MP3', speakingRate: pace / 100 },
    }),
    signal: AbortSignal.timeout(PATIENCE_MS),
  });
  if (!response.ok) throw new Error(`google ${response.status}`);
  return madeSchema.parse(await response.json()).audioContent;
}

/** A text made by Google, and kept; away without the key, with the month's letters spent or nobody there to say it. */
async function newV1(
  database: GradebookPostgresTransactionalPortV1,
  key: string | undefined,
  spoken: SpokenV1,
): Promise<AloudAnswerV1> {
  const { speaker, pace, text } = spoken;
  if (!key || !(await mayV1(database, text.length))) return { state: 'away' };
  let audio;
  try {
    audio = await madeV1(key, spoken);
  } catch (cause) {
    console.error('aloud-away', (cause as Error).message.slice(0, 40));
    return { state: 'away' };
  }
  try {
    await database.executeNative(
      `INSERT INTO robo_voz.frase(voz,ritmo,texto,audio) SELECT $1,$2::integer,$3,decode($4,'base64')
    WHERE (SELECT count(*) FROM robo_voz.frase WHERE voz=$1)<${PHRASES_KEPT} ON CONFLICT DO NOTHING`,
      [`${KIND}${speaker}`, pace, text, audio],
    );
  } catch (cause) {
    // It is made and paid: whoever asked hears it all the same.
    console.error('aloud-not-kept', (cause as Error).name);
  }
  return { state: 'said', audio };
}

/** A phrase as sound. */
export async function sayAloudV1(
  database: GradebookPostgresTransactionalPortV1,
  key: string | undefined,
  person: PortalPersonV1,
  phrase: AloudAskedV1,
): Promise<AloudAnswerV1> {
  const { on, audio, spoken } = await keptV1(database, person, phrase);
  if (!on) return { state: 'away' };
  return audio ? { state: 'said', audio } : newV1(database, key, spoken);
}

/** How a voice sounds, for who is choosing one. */
export async function sampleAloudV1(
  database: GradebookPostgresTransactionalPortV1,
  key: string | undefined,
  { speaker, pace, brief }: RobotVoiceV1,
): Promise<AloudSampleV1> {
  const spoken = { speaker, pace, text: aloudSampleV1(brief) };
  const audio = await database.transaction(async (tx) => {
    const [row] = await tx.query<Record<string, unknown>>(
      `SELECT ${soundSqlV1('$1', '$2::integer', '$3')} AS audio`,
      [speaker, pace, spoken.text],
    );
    return row!.audio as string | null;
  });
  return withLettersV1(
    database,
    audio ? { state: 'said', audio } : await newV1(database, key, spoken),
  );
}

/** Makes some of what is said the most, in the voice of the school: how many are still to be made, and whether there is
 * who makes them. */
export async function readyAloudV1(
  database: GradebookPostgresTransactionalPortV1,
  key: string | undefined,
): Promise<AloudReadyV1> {
  const missing = await database.transaction(async (tx) => {
    const texts = [true, false].map((isBrief) => [
      ...new Set(ALOUD_COMMON_V1.map((phrase) => aloudTextV1(phrase, isBrief))),
    ]);
    const rows = await tx.query<Record<string, unknown>>(
      `SELECT a.voz,a.ritmo,t.value AS texto FROM robo_voz.ajuste a
      CROSS JOIN LATERAL jsonb_array_elements_text(CASE WHEN a.curta THEN $1::text::jsonb ELSE $2::text::jsonb END) WITH ORDINALITY t(value,at)
      WHERE NOT EXISTS(SELECT 1 FROM robo_voz.frase f WHERE f.voz='${KIND}'||a.voz AND f.ritmo=a.ritmo AND f.texto=t.value)
      ORDER BY t.at`,
      texts.map((some) => JSON.stringify(some)),
    );
    return rows.map(({ voz, ritmo, texto }) => ({
      speaker: String(voz),
      pace: Number(ritmo),
      text: String(texto),
    }));
  });
  const made = await Promise.all(
    missing.slice(0, AT_ONCE).map((spoken) => newV1(database, key, spoken)),
  );
  const said = made.filter(({ state }) => state === 'said').length;
  return withLettersV1(database, { left: missing.length - said, isAway: said < made.length });
}
