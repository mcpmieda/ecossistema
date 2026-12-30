import { z } from 'zod';
import type {
  ActionV1,
  AsksLeftV1,
  AssistantActionV1,
  AssistantAnswerV1,
  AssistantModelV1,
  AssistantRequestV1,
} from '../../../../shared/teachers/assistant-v1';
import { maskerV1, plainV1, REFS_V1 } from '../../../../shared/teachers/names-v1';
import type {
  GradebookPostgresTransactionalPortV1,
  GradebookPostgresTransactionV1,
} from '../../persistence/postgres/postgres-database-v1';
import { SCHOOL_TODAY_SQL_V1 } from '../school-year-v1';
import { IN_CLASSROOM_SQL_V1, MINE_SQL_V1, shiftOfV1, yesV1 } from './agenda-v1';
import { asksV1 } from './asks-v1';
import { RULES_V1 } from './assistant-rules-v1';
import { subjectV1 } from './portal-scope-v1';
import { enterPortalV1, type PortalPersonV1 } from './portal-v1';

/*
 * The robot of the teachers' portal with Claude (BN-DEC-159 and 161). It only says what the teacher wants:
 * the page counts, answers and checks each grade against the class, and none is saved before the teacher
 * says yes. No name of a student leaves the school, and what was asked is not kept.
 */
type TxV1 = GradebookPostgresTransactionV1;
type Row = Record<string, unknown>;
/** What each model costs is in US$ for a million tokens, which is also millionths of a dollar for each
 * one; `again` is of what it has read in the last minutes. A request declined by a safety check goes to
 * another model by itself where that exists. */
const MODELS = {
  opus: { id: 'claude-opus-5-6', input: 4, again: 0.2, output: 20, fallbacks: 'default' },
  sonnet: { id: 'claude-sonnet-5-6', input: 2, again: 0.1, output: 10, fallbacks: 'default' },
  haiku: { id: 'claude-haiku-5-5', input: 0.1, again: 0.01, output: 0.5 },
} as const satisfies Record<AssistantModelV1, object>;
/** What is kept for an hour, to be read again by whoever asks next, costs twice as much the first time. */
const KEPT = 2;
const TOO_LONG_MS = 20_000;

const text = (most: number) => z.string().trim().min(1).max(most);
/** Of Claude's own answer: how long each may be is not said to it. */
const words = z.string();
const when = z.enum(['', '1', '2', '3', 'year']);
const first = z.enum(['most', 'least']);
const measure = {
  of: z.enum(['sum', 'missing', 'below', 'share', 'change', 'mark', 'undone', 'blank', 'absences']),
  part: words,
};
const actionSchema = z.union([
  z.object({
    do: z.literal('students'),
    classes: z.array(words),
    when,
    ...measure,
    first,
    top: z.number(),
    where: z.array(
      z.object({ ...measure, is: z.enum(['>', '>=', '<', '<=', '=']), value: z.number() }),
    ),
    open: z.boolean(),
  }),
  z.object({ do: z.literal('student'), who: z.array(words), when, part: words, open: z.boolean() }),
  z.object({
    do: z.literal('classes'),
    classes: z.array(words),
    when,
    ...measure,
    first,
    why: z.boolean(),
    open: z.boolean(),
  }),
  z.object({ do: z.literal('lessons'), day: z.number(), class: words }),
  z.object({
    do: z.literal('grade'),
    class: words,
    part: words,
    when,
    marks: z.array(
      z.object({ who: words, value: z.union([z.number(), z.enum(['NF', 'apagar'])]) }),
    ),
    rest: z.union([z.number(), z.literal('NF'), z.null()]),
    all: z.boolean(),
    except: z.array(words),
    doubt: words,
  }),
  z.object({
    do: z.literal('book'),
    wish: words,
    day: z.number(),
    class: words,
    gives: z.boolean(),
  }),
  z.object({
    do: z.literal('open'),
    page: z.enum(['', 'hoje', 'sala', 'mapa', 'notas', 'semana', 'escola']),
    class: words,
    term: z.number(),
    lens: z.enum(['', 'ajuda', 'falta', 'regua']),
  }),
  z.object({ do: z.literal('study'), classes: z.array(words), who: z.array(words), when }),
  z.object({ do: z.literal('ask'), line: words, choices: z.array(words) }),
  z.object({ do: z.literal('say'), line: words }),
]) satisfies z.ZodType<AssistantActionV1>;
const answerSchema = z.object({ action: actionSchema });

export const assistantRequestSchemaV1 = z
  .object({
    text: text(2000),
    isSpoken: z.boolean(),
    before: z
      .array(
        z.object({ asked: text(2000), did: actionSchema.nullable(), said: text(2000) }).strict(),
      )
      .max(4),
    school: z.array(text(1000)).max(20),
    now: z.array(text(2000)).max(20),
    about: z
      .string()
      .regex(/^[1-9]\d{0,9}$/u)
      .nullable(),
    numbers: z.array(text(2000)).max(140),
  })
  .strict() satisfies z.ZodType<AssistantRequestV1>;

type SchoolV1 = {
  model: AssistantModelV1;
  left: AsksLeftV1;
  /** Everybody of the year, also who left: a name is of a student whoever teaches them. */
  students: { classId: number; code: string; number: number; name: string; isHere: boolean }[];
  /** The class the request is about, if it is of one, and all of the teacher's. */
  about: number | null;
  own: ReadonlySet<number>;
  /** How many study in each class of the school. */
  facts: string[];
};
/** Everybody in the school in the year, and how many there are now. */
async function peopleV1(tx: TxV1, year: number) {
  const everyone = await tx.query<Row>(
    `SELECT t.id,t.codigo,v.numero,a.nome,(${IN_CLASSROOM_SQL_V1})::int AS here FROM gradebook.turma t
    JOIN gradebook.vinculo v ON v.turma_id=t.id JOIN gradebook.aluno a ON a.id=v.aluno_id WHERE t.ano=$1
    ORDER BY t.codigo,v.numero`,
    [year],
  );
  const classes = await tx.query<Row>(
    `SELECT t.codigo,t.turno,count(*)::int AS many FROM gradebook.turma t JOIN gradebook.vinculo v ON v.turma_id=t.id
      AND ${IN_CLASSROOM_SQL_V1} WHERE t.ano=$1 GROUP BY t.codigo,t.turno ORDER BY t.codigo`,
    [year],
  );
  const inShift = (shift: string) => classes.filter(({ turno }) => shiftOfV1(turno) === shift);
  const manyOf = (rows: readonly Row[]) => rows.reduce((sum, { many }) => sum + Number(many), 0);
  const lineOf = (name: string, rows: readonly Row[]) => {
    const each = rows.map(({ codigo, many }) => `${String(codigo)} ${String(many)}`);
    return `${name}: ${manyOf(rows)} alunos (${each.join(', ')})`;
  };
  return {
    students: everyone.map((row) => ({
      classId: Number(row.id),
      code: String(row.codigo),
      number: Number(row.numero),
      name: String(row.nome),
      isHere: yesV1(row.here),
    })),
    facts: [
      `A escola inteira tem ${manyOf(classes)} alunos em ${classes.length} turmas.`,
      lineOf('De manhã', inShift('M')),
      lineOf('À tarde', inShift('T')),
    ],
  };
}
/** Counts one more request of today, unless the day's or the month's are over. */
async function takeTurnV1(
  database: GradebookPostgresTransactionalPortV1,
  person: PortalPersonV1,
  about: string | null,
): Promise<SchoolV1 | Exclude<AssistantAnswerV1, { state: 'read' }>> {
  return database.transaction(async (tx) => {
    const entry = await enterPortalV1(tx, person, about === null ? undefined : Number(about));
    const of = about === null ? null : (await subjectV1(tx, entry, about)).classId;
    const { on, model, leftAfter } = await asksV1(tx, person.oid);
    if (!on) return { state: 'off' };
    if (!leftAfter(0).many) return { state: 'over', left: leftAfter(0) };
    await tx.executeNative(
      `INSERT INTO gradebook.assistente_uso AS u(dia,oid,pedidos) VALUES(${SCHOOL_TODAY_SQL_V1},$1::uuid,1)
      ON CONFLICT(dia,oid) DO UPDATE SET pedidos=u.pedidos+1`,
      [person.oid],
    );
    const own = await tx.query<Row>(`SELECT DISTINCT turma_id FROM (${MINE_SQL_V1}) m`, [
      entry.year,
      entry.offers,
    ]);
    return {
      model,
      left: leftAfter(1),
      about: of,
      own: new Set(own.map((row) => Number(row.turma_id))),
      ...(await peopleV1(tx, entry.year)),
    };
  });
}

/** What Claude says is wanted, and what it cost: also when nothing of it can be used. The rules and the
 * school, the same for whoever asks next, are kept by it for an hour. */
async function readRequestV1(
  apiKey: string,
  chosen: AssistantModelV1,
  school: string,
  request: string,
) {
  const { id: model, input, again, output, ...more } = MODELS[chosen];
  let micros = 0;
  try {
    // Only here: the rest of the Centro starts without the library.
    const [{ default: Anthropic }, { betaZodOutputFormat }] = await Promise.all([
      import('@anthropic-ai/sdk'),
      import('@anthropic-ai/sdk/helpers/beta/zod'),
    ]);
    const client = new Anthropic({ apiKey, timeout: TOO_LONG_MS, maxRetries: 1 });
    const ask = async () => {
      const answer = await client.beta.messages.create({
        ...more,
        model,
        max_tokens: 8000,
        betas: ['server-side-fallback-2026-07-01'],
        system: RULES_V1,
        output_config: { effort: 'low', format: betaZodOutputFormat(answerSchema) },
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: school, cache_control: { type: 'ephemeral', ttl: '1h' } },
              { type: 'text', text: request },
            ],
          },
        ],
      });
      const { usage } = answer;
      micros += Math.ceil(
        (usage.input_tokens + (usage.cache_creation_input_tokens ?? 0) * KEPT) * input +
          (usage.cache_read_input_tokens ?? 0) * again +
          usage.output_tokens * output,
      );
      return answer;
    };
    let answer = await ask();
    // Out of its form, which seldom happens, it is asked once more.
    if (answer.stop_reason === 'schema_enforcement_failed') answer = await ask();
    // Cut off, declined or out of its form.
    if (answer.stop_reason !== 'end_turn') throw new Error(String(answer.stop_reason));
    const said = answer.content.flatMap((block) => (block.type === 'text' ? [block.text] : []));
    return { micros, action: answerSchema.parse(JSON.parse(said.join(''))).action };
  } catch (cause) {
    // What failed, and nothing of the request.
    const { status, name } = cause as Error & { status?: number };
    console.error('assistant-away', status ?? name);
    return { micros, action: null };
  }
}

/** The students of a piece of text, in no order. */
const refsIn = (words: string) =>
  [...words.matchAll(REFS_V1)].map(([ref]) => ref).sort((a, b) => a.localeCompare(b));
const UNITS =
  `zero um dois tres quatro cinco seis sete oito nove dez onze doze treze quatorze quinze
  dezesseis dezessete dezoito dezenove`.split(/\s+/u);
const TENS = ['vinte', 'trinta', 'quarenta'];
/** With each number in digits, as the browser also writes them in words: "o vinte e três". "Um" is one only
 * as somebody's number. */
const inDigits = (words: string) =>
  plainV1(words)
    .replace(/\bcatorze\b/gu, 'quatorze')
    .replace(
      new RegExp(
        String.raw`\b(${TENS.join('|')})(?: e (${UNITS.slice(1, 10).join('|')}))?\b`,
        'gu',
      ),
      (_, ten: string, unit?: string) =>
        String((TENS.indexOf(ten) + 2) * 10 + (unit ? UNITS.indexOf(unit) : 0)),
    )
    .replace(/(?<=\b(?:[oa]|numero) )um\b/gu, '1')
    .replace(/\b[a-z]+\b/gu, (word) => {
      const value = word === 'um' ? -1 : UNITS.indexOf(word);
      return value < 0 ? word : String(value);
    });
/** "8A", "8º a" or, with nothing but a space between them, only with its capital: "o 4 e o 5" are two
 * students. */
const CLASS_SAID = [/\b(\d)(?:[ºª°]\s?(?:ano\s)?)?([a-h])\b/iu, /\b(\d)\s(?:ano\s)?([A-H])\b/u];
/** Whether every grade is of who was said: one student named alone or by the number, of the class of the
 * request, or all of whom a name may be of; and the one of the rest, only when the rest was said. Claude
 * never chooses between two of the same name. */
export function isOfWhoWasSaidV1(
  { marks, rest }: Pick<ActionV1<'grade'>, 'marks' | 'rest'>,
  said: string,
  /** The class in sight. */
  code: string | undefined,
): boolean {
  const named = (said.match(/\{\w+:\d+\}(?:\|\{\w+:\d+\})*/gu) ?? []).map(refsIn);
  const names = new Set(named.map((refs) => refs.join()));
  /** Of a name that is not of one alone. */
  const doubtful = new Set(named.filter(({ length }) => length > 1).flat());
  const plain = said.replace(/\{[^{}]*\}/gu, ' ');
  const [whole = '', year, letter] =
    CLASS_SAID.map((words) => words.exec(plain)).find((found) => found !== null) ?? [];
  const about = year ? `${year}${letter!.toUpperCase()}` : code;
  // The one of "8A" is a class.
  const digits = inDigits(whole ? plain.replaceAll(whole, ' ') : plain);
  const numbers = new Set(digits.match(/\d+/gu) ?? []);
  /** "A 9", "número 9": without it the nine may be the grade, and not which of the two. */
  const isCalled = (number: string) =>
    new RegExp(String.raw`\b(?:[oa]|n|numero)[ºª°.]? ?${number}\b`, 'u').test(digits);
  const isRest = /\b(?:resto|outr[oa]s|demais|tod[oa]s|todo mundo|turma (?:toda|inteira))\b/iu.test(
    said,
  );
  return (
    (rest === null || isRest) &&
    marks.every(({ who }) => {
      if (names.has(refsIn(who).join())) return true;
      const [, of, number] = /^(\w+):(\d+)$/u.exec(who) ?? [];
      if (number === undefined || of !== about || !numbers.has(number)) return false;
      return !doubtful.has(who) || isCalled(number);
    })
  );
}

/** What was said with no name in it: each is first of a student of the class it is about, then of any of
 * the teacher's and then of anybody in the school. */
const maskOf = ({ students, about, own }: SchoolV1, heard: boolean) => {
  const refOf = ({ code, number }: SchoolV1['students'][number]) => `{${code}:${number}}`;
  const here = students.filter(({ isHere }) => isHere);
  const circles = [
    here.filter(({ classId }) => classId === about),
    here.filter(({ classId }) => own.has(classId)),
    students,
  ];
  return maskerV1(circles, { refOf, heard });
};

/** What a request asks for, as Claude reads it: one more of today's, and what it cost in the month. */
export async function askAssistantV1(
  database: GradebookPostgresTransactionalPortV1,
  apiKey: string | undefined,
  person: PortalPersonV1,
  request: AssistantRequestV1,
): Promise<AssistantAnswerV1> {
  if (!apiKey) return { state: 'off' };
  const turn = await takeTurnV1(database, person, request.about);
  if ('state' in turn) return turn;
  const mask = maskOf(turn, request.isSpoken);
  const said = mask(request.text);
  const { micros, action } = await readRequestV1(
    apiKey,
    turn.model,
    [...turn.facts, ...request.school].join('\n'),
    [
      request.now.map(mask).join('\n'),
      ...request.before.map(({ asked, did, said: answered }) =>
        [
          `Antes, o professor disse: ${mask(asked)}`,
          did && `Você fez: ${mask(JSON.stringify(did))}`,
          `A resposta foi: ${mask(answered)}`,
        ]
          .filter(Boolean)
          .join('\n'),
      ),
      `Pedido do professor:\n${said}`,
      request.numbers.length &&
        `Os números que você pediu. Responda agora com "say":\n${request.numbers.map(mask).join('\n')}`,
    ]
      .filter(Boolean)
      .join('\n\n'),
  );
  if (micros)
    await database.executeNative(
      `UPDATE gradebook.assistente_uso SET custo_micros=custo_micros+$2::bigint WHERE dia=${SCHOOL_TODAY_SQL_V1} AND oid=$1::uuid`,
      [person.oid, micros],
    );
  if (!action) return { state: 'away' };
  const code = turn.students.find(({ classId }) => classId === turn.about)?.code;
  // A grade of somebody else is as good as a request that was not understood: none of it is taken.
  const isTheirs = action.do !== 'grade' || isOfWhoWasSaidV1(action, said, code);
  return {
    state: 'read',
    action: isTheirs ? action : { ...action, marks: [], rest: null, doubt: ' ' },
    left: turn.left,
  };
}
