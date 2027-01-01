import { z } from 'zod';
import {
  ALOUD_CLASS_V1,
  ALOUD_COMMON_V1,
  ALOUD_COUNTED_V1,
  ALOUD_DAYS_V1,
  ALOUD_FEW_V1,
  ALOUD_LINES_V1,
  ALOUD_MOST_V1,
  ALOUD_PAGES_V1,
  ALOUD_PERIODS_V1,
  ALOUD_STANDINGS_V1,
  aloudCalledV1,
  aloudSampleV1,
  aloudTextV1,
  aloudWhoV1,
  isPersonalV1,
  type AloudAnswerV1,
  type AloudAskedV1,
  type AloudCalledV1,
  type AloudLineV1,
  type AloudV1,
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
import type {
  GradebookPostgresTransactionalPortV1,
  GradebookPostgresTransactionV1,
} from '../../persistence/postgres/postgres-database-v1';
import { MINE_SQL_V1, yesV1 } from './agenda-v1';
import { wordsInV1 } from './aloud-own-words-v1';
import { refuse } from './portal-scope-v1';
import {
  enterPortalV1,
  SEX_SQL_V1,
  sexOfV1,
  type PortalEntryV1,
  type PortalPersonV1,
} from './portal-v1';

/*
 * The voice of the robot of the teachers' portal, by Google (BN-DEC-198), as the school chose it (BN-DEC-207). Each
 * phrase is made once in each voice and kept: who asks for it again gets the same sound, for nothing. One that names a
 * student is never kept (BN-DEC-218): the page says who by the id, and the first name is put in here.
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

const pace = z.literal(PACES_V1);
const how = { way: z.number().int().min(0).max(9).optional(), pace: pace.optional() };
const day = z.enum(ALOUD_DAYS_V1);
const at = z
  .number()
  .int()
  .min(6 * 60)
  .max(23 * 60);
const code = z.string().regex(ALOUD_CLASS_V1);
const many = (least: number) => z.number().int().min(least).max(ALOUD_MOST_V1);
const standing = z.enum(ALOUD_STANDINGS_V1);
const id = z.string().regex(/^\d{1,9}$/u);
const one = z.array(id).length(1);
const few = z.array(id).min(1).max(ALOUD_FEW_V1);
const points = z.number().min(0).max(100);
const grade = z.union([points, z.literal('NF')]).nullable();
export const aloudSchemaV1 = z.discriminatedUnion('say', [
  z.strictObject({ say: z.enum(Object.keys(ALOUD_LINES_V1) as AloudLineV1[]), ...how }),
  z.strictObject({ say: z.enum(ALOUD_COUNTED_V1), many: many(1), ...how }),
  z.strictObject({ say: z.literal('lesson'), class: code, day, at, ...how }),
  z.strictObject({ say: z.literal('day'), day, many: many(0), first: at.optional(), ...how }),
  z.strictObject({
    say: z.literal('class'),
    of: standing,
    many: many(0),
    class: code.optional(),
    isFew: z.boolean().optional(),
    ...how,
  }),
  z.strictObject({ say: z.literal('size'), class: code, many: many(1), ...how }),
  z
    .strictObject({
      say: z.literal('opened'),
      class: code.optional(),
      page: z.enum(ALOUD_PAGES_V1).optional(),
      ...how,
    })
    .refine((phrase) => phrase.class ?? phrase.page),
  z.strictObject({
    say: z.literal('which'),
    among: z
      .array(z.union([code, z.enum(ALOUD_PERIODS_V1)]))
      .min(2)
      .max(ALOUD_FEW_V1),
    ...how,
  }),
  z.strictObject({
    say: z.literal('student'),
    who: one,
    of: z.enum(['year', 'term', 'mark']),
    has: grade,
    left: points.optional(),
    ...how,
  }),
  z.strictObject({ say: z.literal('mark'), who: one, from: grade, to: grade, ...how }),
  z.strictObject({ say: z.literal('list'), who: few, of: standing, ...how }),
  z.strictObject({ say: z.literal('who'), who: few, ...how }),
  z.strictObject({ say: z.literal('own'), seal: z.string().max(900), ...how }),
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
/** How each of these students is called out loud: only the ones in a class of the teacher, and no name for any other. */
async function calledV1(
  tx: GradebookPostgresTransactionV1,
  { year, offers }: PortalEntryV1,
  ids: readonly string[],
): Promise<(id: string) => AloudCalledV1> {
  const rows = ids.length
    ? await tx.query<Record<string, unknown>>(
        `SELECT v.turma_id,v.numero,a.id,a.nome,${SEX_SQL_V1.column}
        FROM (SELECT DISTINCT own.turma_id FROM (${MINE_SQL_V1}) m JOIN gradebook.vinculo own ON own.turma_id=m.turma_id
          WHERE own.aluno_id IN (SELECT value::integer FROM jsonb_array_elements_text($3::text::jsonb))) c
        JOIN gradebook.vinculo v ON v.turma_id=c.turma_id JOIN gradebook.aluno a ON a.id=v.aluno_id
        ${SEX_SQL_V1.from}
        ORDER BY v.turma_id,v.numero`,
        [year, offers, JSON.stringify(ids)],
      )
    : [];
  const people = rows.map((row) => ({
    id: String(row.id),
    class: row.turma_id,
    name: String(row.nome),
    number: Number(row.numero),
    sex: sexOfV1(row.sex),
  }));
  const called = new Map(
    ids.map((one) => {
      const own = people.find((person) => person.id === one);
      if (!own) return refuse('not-yours');
      const others = people.filter((person) => person.class === own.class);
      return [one, aloudCalledV1(own, others)] as const;
    }),
  );
  return (one) => called.get(one)!;
}
/** Whether the school has the robot on, what it says and the sound of it, when it was made before. */
const keptV1 = (
  database: GradebookPostgresTransactionalPortV1,
  person: PortalPersonV1,
  phrase: AloudV1 & Pick<AloudAskedV1, 'pace'>,
) =>
  database.transaction(async (tx) => {
    const called = await calledV1(tx, await enterPortalV1(tx, person), aloudWhoV1(phrase));
    const [row] = await tx.query<Record<string, unknown>>(
      `SELECT p.assistente::int AS "on",a.voz,own.ritmo,own.texto,${soundSqlV1('a.voz', 'own.ritmo', 'own.texto')} AS audio
      FROM gradebook.painel_professores p CROSS JOIN robo_voz.ajuste a
      CROSS JOIN LATERAL (SELECT COALESCE($1::integer,a.ritmo) AS ritmo,CASE WHEN a.curta THEN $2::text ELSE $3::text END AS texto) own`,
      [phrase.pace ?? null, aloudTextV1(phrase, true, called), aloudTextV1(phrase, false, called)],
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

/** A text made by Google, and kept unless it names somebody; away without the key, with the month's letters spent or nobody
 * there to say it. */
async function newV1(
  database: GradebookPostgresTransactionalPortV1,
  key: string | undefined,
  spoken: SpokenV1,
  isPersonal = false,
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
  if (isPersonal) return { state: 'said', audio, text };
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
  asked: AloudAskedV1,
  secret: string,
): Promise<AloudAnswerV1> {
  let phrase: AloudV1 & AloudAskedV1;
  if (asked.say === 'own') {
    const text = await wordsInV1(asked.seal, person, secret);
    if (text === null) return { state: 'away' };
    phrase = { ...asked, text };
  } else phrase = asked;
  const { on, audio, spoken } = await keptV1(database, person, phrase);
  if (!on) return { state: 'away' };
  return audio ? { state: 'said', audio } : newV1(database, key, spoken, isPersonalV1(phrase));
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
