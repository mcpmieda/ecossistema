import { z } from 'zod';
import {
  MEASURES_V1,
  SEAT_WAYS_V1,
  type ActionV1,
  type AsksLeftV1,
  type AssistantActionV1,
  type AssistantAnswerV1,
  type AssistantModelV1,
  type AssistantRequestV1,
} from '../../../../shared/teachers/assistant-v1';
import { LESSON_KINDS_V1 } from '../../../../shared/teachers/lesson-sheet-v1';
import { maskerV1, PRIVATE_V1, plainV1, REFS_V1 } from '../../../../shared/teachers/names-v1';
import { inDigitsV1 } from '../../../../shared/teachers/numbers-v1';
import type {
  GradebookPostgresTransactionalPortV1,
  GradebookPostgresTransactionV1,
} from '../../persistence/postgres/postgres-database-v1';
import { IN_CLASSROOM_SQL_V1, MINE_SQL_V1, shiftOfV1, yesV1 } from './agenda-v1';
import { ownWordsV1, sealWordsV1 } from './aloud-own-words-v1';
import { payAskV1, takeAskV1 } from './asks-v1';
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
export const MODELS = {
  opus: { id: 'claude-opus-5-6', input: 4, again: 0.2, output: 20, fallbacks: 'default' },
  sonnet: { id: 'claude-sonnet-5-6', input: 2, again: 0.1, output: 10, fallbacks: 'default' },
  haiku: { id: 'claude-haiku-5-5', input: 0.1, again: 0.01, output: 0.5 },
} as const satisfies Record<AssistantModelV1, object>;
/** What is kept for an hour, to be read again by whoever asks next, costs twice as much the first time. */
const KEPT = 2;
const TOO_LONG_MS = 20_000;
/** What was used of a model, in millionths of a dollar. */
export const microsOfV1 = (
  { input, again, output }: Record<'input' | 'again' | 'output', number>,
  usage: {
    input_tokens: number;
    output_tokens: number;
    cache_creation_input_tokens?: number | null;
    cache_read_input_tokens?: number | null;
  },
) =>
  Math.ceil(
    (usage.input_tokens + (usage.cache_creation_input_tokens ?? 0) * KEPT) * input +
      (usage.cache_read_input_tokens ?? 0) * again +
      usage.output_tokens * output,
  );

const text = (most: number) => z.string().trim().min(1).max(most);
/** Of Claude's own answer, where what it leaves out is what was not said. */
const or = <Kind extends z.ZodType, Empty>(kind: Kind, empty: Empty) =>
  kind.nullish().transform((value): z.output<Kind> | Empty => value ?? empty);
const words = or(z.string(), '');
const whole = or(z.number(), 0);
const flag = or(z.boolean(), false);
const floor = or(z.enum(['', 'cima', 'baixo']), '' as const).catch('');
const list = <Kind extends z.ZodType>(kind: Kind) => or(z.array(kind), []);
const when = or(z.coerce.string().pipe(z.enum(['', '1', '2', '3', 'year'])), '' as const);
const first = or(z.enum(['most', 'least']), 'most' as const);
/** One that is not in the calendar is asked for, as if it had not been said. */
const day = z.union([z.iso.date(), z.literal('')]).catch('');
const measure = { of: z.enum(MEASURES_V1), part: words };
export const actionSchemaV1 = z.union([
  z.object({
    do: z.literal('students'),
    classes: list(z.string()),
    when,
    ...measure,
    first,
    top: whole,
    where: list(
      z.object({ ...measure, is: z.enum(['>', '>=', '<', '<=', '=']), value: z.number() }),
    ),
    open: flag,
  }),
  z.object({
    do: z.literal('student'),
    who: list(z.string()),
    when,
    part: words,
    // A page from before this field, and Claude with another measure there, ask for the whole of them.
    of: z.enum(['', 'absences']).catch(''),
    open: flag,
  }),
  z.object({
    do: z.literal('classes'),
    classes: list(z.string()),
    when,
    ...measure,
    first,
    why: flag,
    open: flag,
  }),
  z.object({ do: z.literal('lessons'), day: whole, class: words, rooms: flag, floor }),
  z.object({ do: z.literal('rooms'), classes: list(z.string()), floor }),
  z.object({
    do: z.literal('grade'),
    class: words,
    part: words,
    when,
    marks: list(
      z.object({
        who: z.string(),
        value: z.union([z.number(), z.enum(['NF', 'apagar', 'tirar'])]),
      }),
    ),
    rest: or(z.union([z.number(), z.literal('NF')]), null),
    all: flag,
    except: list(z.string()),
    doubt: words,
    classes: z.array(z.string()).optional(),
    exact: z.boolean().optional(),
  }),
  z.object({
    do: z.literal('activity'),
    classes: list(z.string()),
    when,
    name: words,
    ideas: list(z.string()),
    max: whole,
    from: day,
    to: day,
  }),
  z.object({
    do: z.literal('seat'),
    class: words,
    moves: list(
      z.object({
        who: words,
        to: or(z.enum(SEAT_WAYS_V1), 'desk' as const),
        of: words,
        line: whole,
        desk: whole,
      }),
    ),
    asks: flag,
  }),
  z.object({ do: z.literal('book'), wish: words, day: whole, class: words, gives: flag }),
  z.object({
    do: z.literal('open'),
    page: or(
      z.enum([
        '',
        'hoje',
        'sala',
        'mapa',
        'notas',
        'semana',
        'calendario',
        'nuvem',
        'escola',
        'folha',
      ]),
      '' as const,
    ),
    class: words,
    term: whole,
    lens: or(z.enum(['', 'ajuda', 'falta', 'regua']), '' as const),
    day: words,
  }),
  z.object({
    do: z.literal('move'),
    to: z.enum(['down', 'up', 'start', 'end', 'back', 'close']),
    little: flag,
  }),
  z.object({
    do: z.literal('press'),
    button: z.enum(['historico', 'sorteio', 'umporum', 'avisos']),
  }),
  z.object({
    do: z.literal('lesson'),
    of: or(z.enum(['', ...LESSON_KINDS_V1, 'doubt']), '' as const),
  }),
  z.object({ do: z.literal('save') }),
  z.object({ do: z.literal('aloud'), on: flag }),
  z.object({ do: z.literal('study'), classes: list(z.string()), who: list(z.string()), when }),
  z.object({ do: z.literal('ask'), line: z.string(), choices: list(z.string()) }),
  z.object({ do: z.literal('say'), line: z.string(), aloud: or(z.string(), undefined) }),
]) satisfies z.ZodType<AssistantActionV1>;
const answerSchema = z.object({ action: actionSchemaV1 });

export const assistantRequestSchemaV1 = z
  .object({
    text: text(2000),
    isSpoken: z.boolean(),
    // A page from before these two fields goes on without them.
    maybe: z.array(text(2000)).max(12).default([]),
    refused: z.string().trim().max(2000).default(''),
    before: z
      .array(
        z.object({ asked: text(2000), did: actionSchemaV1.nullable(), said: text(2000) }).strict(),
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
  lessons: string;
  left: AsksLeftV1;
  /** Everybody of the year, also who left: a name is of a student whoever teaches them. */
  students: { classId: number; code: string; number: number; name: string; isHere: boolean }[];
  /** Who only studied here in other years, in no class: their names stay in the school too. */
  former: SchoolV1['students'];
  /** The class the request is about, if it is of one, and all of the teacher's. */
  about: number | null;
  own: ReadonlySet<number>;
  /** What the teacher gives, and to which class. */
  taught: { id: string; code: string; subject: string }[];
  /** How many study in each class of the school. */
  facts: string[];
};
/** In the place of the class of who only studied here in other years. */
const FORMER = 'ex';
/** Everybody in the school in the year, and how many there are now; and who was there only in others. */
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
  // Each year has its own list of students: who goes on in the school is in both, by the same name.
  const former = await tx.query<Row>(
    `SELECT a.nome FROM gradebook.turma t JOIN gradebook.vinculo v ON v.turma_id=t.id JOIN gradebook.aluno a ON a.id=v.aluno_id
      WHERE t.ano<>$1 EXCEPT SELECT a.nome FROM gradebook.turma t JOIN gradebook.vinculo v ON v.turma_id=t.id
      JOIN gradebook.aluno a ON a.id=v.aluno_id WHERE t.ano=$1 ORDER BY 1`,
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
    former: former.map((row, at) => ({
      classId: 0,
      code: FORMER,
      number: at + 1,
      name: String(row.nome),
      isHere: false,
    })),
    facts: [
      `A escola inteira tem ${manyOf(classes)} alunos em ${classes.length} turmas.`,
      lineOf('De manhã', inShift('M')),
      lineOf('À tarde', inShift('T')),
    ],
  };
}
/** Counts one more request of today, unless the day's or the month's are over. */
export async function takeTurnV1(
  database: GradebookPostgresTransactionalPortV1,
  person: PortalPersonV1,
  about: string | null,
): Promise<SchoolV1 | Exclude<AssistantAnswerV1, { state: 'read' }>> {
  return database.transaction(async (tx) => {
    const entry = await enterPortalV1(tx, person, about === null ? undefined : Number(about));
    const of = about === null ? null : (await subjectV1(tx, entry, about)).classId;
    const asks = await takeAskV1(tx, person.oid);
    if ('state' in asks) return asks;
    const own = await tx.query<Row>(
      `SELECT m.id,m.turma_id,t.codigo,d.nome AS subject FROM (${MINE_SQL_V1}) m JOIN gradebook.turma t ON t.id=m.turma_id
      JOIN gradebook.disciplina d ON d.id=m.disciplina_id ORDER BY d.nome,t.codigo`,
      [entry.year, entry.offers],
    );
    return {
      ...asks,
      about: of,
      own: new Set(own.map((row) => Number(row.turma_id))),
      taught: own.map(({ id, codigo, subject }) => ({
        id: String(id),
        code: String(codigo),
        subject: String(subject),
      })),
      ...(await peopleV1(tx, entry.year)),
    };
  });
}

type SaidV1 = {
  stop_reason: string | null;
  content: readonly { type: string; text?: string }[];
};
/** What was answered, in the form it has to have; nothing when it was cut off or declined, or is out of it. The form
 * is in the rules, and is checked here: the one the service enforces does not take so many kinds of action
 * in every model. */
function formIn<Form>({ stop_reason: end, content }: SaidV1, form: z.ZodType<Form>): Form | null {
  const said = content.map(({ type, text: piece }) => (type === 'text' ? piece : '')).join('');
  if (end !== 'end_turn') return null;
  try {
    return form.parse(JSON.parse(said.slice(said.indexOf('{'), said.lastIndexOf('}') + 1)));
  } catch {
    return null;
  }
}
/** What Claude says is wanted, and what it cost: also when nothing of it can be used. The rules and the
 * school, the same for whoever asks next, are kept by it for an hour. */
export async function readRequestV1<Form extends { action: unknown }>(
  apiKey: string,
  chosen: AssistantModelV1,
  {
    rules,
    school,
    request,
    form,
    within = TOO_LONG_MS,
  }: {
    rules: string;
    school: string;
    request: string;
    form: z.ZodType<Form>;
    /** In ms: what is long to write takes longer. */
    within?: number;
  },
): Promise<{ micros: number; action: Form['action'] | null }> {
  const { id: model, input, again, output, ...more } = MODELS[chosen];
  let micros = 0;
  try {
    // Only here: the rest of the Centro starts without the library.
    const { default: Anthropic } = await import('@anthropic-ai/sdk');
    const client = new Anthropic({ apiKey, timeout: within, maxRetries: 1 });
    const ask = async () => {
      const answer = await client.beta.messages.create({
        ...more,
        model,
        max_tokens: 8000,
        betas: ['server-side-fallback-2026-07-01'],
        system: rules,
        output_config: { effort: 'low' },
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
      micros += microsOfV1({ input, again, output }, answer.usage);
      return answer;
    };
    const answer = await ask();
    let found = formIn(answer, form);
    // Out of its form, which seldom happens, it is asked once more.
    if (!found && answer.stop_reason === 'end_turn') found = formIn(await ask(), form);
    return { micros, action: found?.action ?? null };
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
/** "8A", "8º a" or, with nothing but a space between them, only with its capital: "o 4 e o 5" are two
 * students. */
const CLASS_SAID = [/\b(\d)(?:[ºª°]\s?(?:ano\s)?)?([a-h])\b/iu, /\b(\d)\s(?:ano\s)?([A-H])\b/u];
/** "Do 1 ao 6" says each of them. */
const RANGE = /\b(\d{1,2}) (?:a|ao|ate|ate o) (\d{1,2})\b/gu;
const numbersIn = (digits: string) =>
  new Set([
    ...(digits.match(/\d+/gu) ?? []),
    ...[...digits.matchAll(RANGE)].flatMap(([, from, to]) =>
      Array.from({ length: Math.max(0, Number(to) - Number(from)) }, (_, at) =>
        String(Number(from) + at),
      ),
    ),
  ]);
/** A piece of the conversation: who is named in it, the class it says, and the rest with its numbers in
 * digits. */
function heardIn(said: string) {
  const names = (said.match(/\{\w+:\d+\}(?:\|\{\w+:\d+\})*/gu) ?? []).map(refsIn);
  const plain = said.replace(/\{[^{}]*\}/gu, ' ');
  const [whole = '', year, letter] =
    CLASS_SAID.map((one) => one.exec(plain)).find((found) => found !== null) ?? [];
  return {
    names,
    code: year ? `${year}${letter!.toUpperCase()}` : undefined,
    // The one of "8A" is a class.
    digits: inDigitsV1(plainV1(whole ? plain.replaceAll(whole, ' ') : plain)),
  };
}
const REST =
  /\b(?:resto|outr[oa]s|demais|tod[oa]s|todo mundo|turma (?:toda|inteira)|quem (?:n[aã]o|falt\w+))\b/iu;
/** Whether every grade is of who was said: one student named alone or by the number, of the class of the
 * request, or all of whom a name may be of; and the one of the rest, only when the rest was said. Claude
 * never chooses between two of the same name. "Errei, foi 7" is of who was said just before. */
export function isOfWhoWasSaidV1(
  { marks, rest }: Pick<ActionV1<'grade'>, 'marks' | 'rest'>,
  said: string,
  /** The class in sight. */
  code: string | undefined,
  /** What was asked before it. */
  earlier: readonly string[] = [],
): boolean {
  const now = heardIn(said);
  const before = earlier.map(heardIn);
  const all = [...before, now].flatMap(({ names }) => names);
  const names = new Set(all.map((refs) => refs.join()));
  /** Of a name that is not of one alone. */
  const doubtful = new Set(all.filter(({ length }) => length > 1).flat());
  const about = now.code ?? before.flatMap((one) => one.code ?? []).at(-1) ?? code;
  const numbers = numbersIn(now.digits);
  /** "A 9", "do 9", "número 9": without it the nine may be the grade, and not who has it. */
  const isCalled = (number: string) => {
    const called = new RegExp(
      String.raw`\b(?:(?:[adn]|pr|pel)?[oa]|n|numero)[ºª°.]? ?${number}\b`,
      'u',
    );
    return [...before, now].some(({ digits }) => called.test(digits));
  };
  return (
    (rest === null || REST.test(said)) &&
    marks.every(({ who, value }) => {
      // What only waits no more is nobody's grade.
      if (value === 'tirar') return true;
      if (names.has(refsIn(who).join())) return true;
      const [, of, number] = /^(\w+):(\d+)$/u.exec(who) ?? [];
      if (number === undefined || of !== about) return false;
      return isCalled(number) || (numbers.has(number) && !doubtful.has(who));
    })
  );
}

/** What was said with no name in it: each is first of a student of the class it is about, then of any of
 * the teacher's and then of anybody in the school. */
const refOf = ({ code, number }: SchoolV1['students'][number]) => `{${code}:${number}}`;
const isFormer = ([one]: readonly SchoolV1['students'][number][]) => one!.code === FORMER;
/** Takes the names out, and puts back the ones of other years: the page knows nobody by those. */
const masksOf = (
  { students, former, about, own }: Pick<SchoolV1, 'students' | 'former' | 'about' | 'own'>,
  heard: boolean,
) => {
  const here = students.filter(({ isHere }) => isHere);
  const circles = [
    here.filter(({ classId }) => classId === about),
    here.filter(({ classId }) => own.has(classId)),
    students,
    former,
  ];
  const written: string[] = [];
  const markOf = (name: string, who: readonly SchoolV1['students'][number][]) => {
    if (!isFormer(who)) return who.map(refOf).join('|');
    if (!written.includes(name)) written.push(name);
    return `{ex-aluno ${written.indexOf(name) + 1}}`;
  };
  // shortcut: the names of every other year are read in each request; keep only the last ones when it weighs. One of them
  // alone may be any word.
  const names = maskerV1(circles, { refOf, heard, markOf, isWhole: isFormer });
  // What was read of a file in the Nuvem comes again in what was said before.
  const mask = (text: string) => names(text.replace(PRIVATE_V1, '(número ou e-mail)'));
  const back = (text: string) =>
    text.replace(/\{ex-aluno (\d+)\}/gu, (mark, at: string) => written[Number(at) - 1] ?? mark);
  return { mask, back };
};
/** What takes the names out of what was said in a year, of whatever class it is. */
export async function maskOfYearV1(tx: TxV1, year: number): Promise<(text: string) => string> {
  const school = { ...(await peopleV1(tx, year)), about: null, own: new Set<number>() };
  return masksOf(school, true).mask;
}

/** The rules of the robot and, after them, what the school taught it, the same for every teacher. It is
 * asked for no student's name, and a whole one does not go. */
const rulesOf = ({ lessons, students, former }: SchoolV1): string =>
  lessons
    ? `${RULES_V1}\n\nENSINADO POR ESTA ESCOLA, a regra mais nova primeiro. Se duas se contradizem, vale a de cima.\n${maskerV1([students, former], { refOf, heard: false, isWhole: true })(lessons)}`
    : RULES_V1;

/** Every text of an action with its names again. */
export const withNamesV1 = <Value>(value: Value, back: (text: string) => string): Value => {
  if (typeof value === 'string') return back(value) as Value;
  if (Array.isArray(value)) return value.map((item: unknown) => withNamesV1(item, back)) as Value;
  if (value === null || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [key, withNamesV1(item, back)]),
  ) as Value;
};

/** What a request asks for, as Claude reads it: one more of today's, and what it cost in the month. */
export async function askAssistantV1(
  database: GradebookPostgresTransactionalPortV1,
  apiKey: string | undefined,
  person: PortalPersonV1,
  request: AssistantRequestV1,
  /** Seals what may be said out loud. */
  secret?: string,
): Promise<AssistantAnswerV1> {
  if (!apiKey) return { state: 'off' };
  const turn = await takeTurnV1(database, person, request.about);
  if ('state' in turn) return turn;
  const { mask, back } = masksOf(turn, request.isSpoken);
  const said = mask(request.text);
  const lines = [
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
    request.maybe.length && `Pelo som, pode ser: ${request.maybe.map(mask).join('; ')}.`,
    request.refused &&
      `A página já perguntou “${mask(request.refused)}”, e o professor disse que não é nada disso. Não responda com nenhuma dessas opções: procure outro sentido e, sem achar, pergunte com "ask".`,
    request.numbers.length &&
      `Os números que você pediu. Responda agora com "say":\n${request.numbers.map(mask).join('\n')}`,
  ];
  const { micros, action } = await readRequestV1(apiKey, turn.model, {
    rules: rulesOf(turn),
    school: [...turn.facts, ...request.school].join('\n'),
    request: lines.filter(Boolean).join('\n\n'),
    form: answerSchema,
  });
  await payAskV1(database, person.oid, micros);
  if (!action) return { state: 'away' };
  const code = turn.students.find(({ classId }) => classId === turn.about)?.code;
  // A grade of somebody else is as good as a request that was not understood: none of it is taken.
  const earlier = request.before.map(({ asked }) => mask(asked));
  const isTheirs = action.do !== 'grade' || isOfWhoWasSaidV1(action, said, code, earlier);
  const line = action.do === 'say' || action.do === 'ask' ? action.line : '';
  // The sentence made for the voice and, when it may not be said, the beginning of what is read.
  const text =
    secret &&
    [(action.do === 'say' && action.aloud) || '', line]
      .map((words) => ownWordsV1(words, { ...turn, mask }))
      .find(Boolean);
  return {
    state: 'read',
    ...(text && { aloud: await sealWordsV1(text, person, secret) }),
    action: isTheirs ? withNamesV1(action, back) : { ...action, marks: [], rest: null, doubt: ' ' },
    left: turn.left,
    cost: micros,
  };
}
