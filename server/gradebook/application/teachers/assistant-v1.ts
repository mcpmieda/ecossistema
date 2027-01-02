import type Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import {
  TOLD_MOST_V1,
  type ActionV1,
  type AssistantActionV1,
  type AsksLeftV1,
  type AssistantAnswerV1,
  type AssistantCallV1,
  type AssistantModelV1,
  type AssistantRequestV1,
  type AssistantStepV1,
} from '../../../../shared/teachers/assistant-v1';
import { CLOUD_READS_V1 } from '../../../../shared/teachers/cloud-v1';
import { maskerV1, PRIVATE_V1, plainV1, REFS_V1 } from '../../../../shared/teachers/names-v1';
import { inDigitsV1 } from '../../../../shared/teachers/numbers-v1';
import type {
  GradebookPostgresTransactionalPortV1,
  GradebookPostgresTransactionV1,
} from '../../persistence/postgres/postgres-database-v1';
import { IN_CLASSROOM_SQL_V1, MINE_SQL_V1, shiftOfV1, yesV1 } from './agenda-v1';
import { ownWordsV1, sealWordsV1 } from './aloud-own-words-v1';
import { goOnAskingV1, payAskV1, takeAskV1 } from './asks-v1';
import { RULES_V1 } from './assistant-rules-v1';
import { actionSchemaV1, callV1, toolsV1 } from './assistant-tools-v1';
import { openThreadV1, sealThreadV1, type ThreadV1 } from './assistant-thread-v1';
import { cloudReadSchemaV1, fileWordsV1 } from './cloud/file-words-v1';
import { isAfterReadingV1 } from './cloud/files-tool-v1';
import { subjectV1 } from './portal-scope-v1';
import { enterPortalV1, type PortalPersonV1 } from './portal-v1';

/*
 * The robot of the teachers' portal with Claude (BN-DEC-159, 161 and 213). Claude does what the teacher asks with the
 * tools of the page (assistant-tools-v1.ts): here it is only asked what to do next, and the page does it, in the
 * teacher's own name, tells what came of it and waits for the next. No grade is saved before the teacher says yes. No
 * name of a student leaves the school, and what was asked is not kept.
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
/** What is kept for an hour, to be read again by whoever asks next, costs twice as much the first time; and for five
 * minutes, for the steps of the same request, a fourth more. */
const KEPT = { hour: 2, minutes: 1.25 };
const TOO_LONG_MS = 20_000;
/** As many times as Claude is asked for one request, and for how long: after that it says what it has. */
const ROUNDS = 10;
const LONGEST_MS = 60_000;
/** As many of the last things said as a grade may be of somebody who was named in them. */
const NAMED_IN = 3;
/** What was used of a model, in millionths of a dollar. */
export const microsOfV1 = (
  { input, again, output }: Record<'input' | 'again' | 'output', number>,
  usage: {
    input_tokens: number;
    output_tokens: number;
    cache_creation_input_tokens?: number | null;
    cache_read_input_tokens?: number | null;
    cache_creation?: { ephemeral_5m_input_tokens: number } | null;
  },
) => {
  const kept = usage.cache_creation_input_tokens ?? 0;
  const minutes = usage.cache_creation?.ephemeral_5m_input_tokens ?? 0;
  return Math.ceil(
    (usage.input_tokens + (kept - minutes) * KEPT.hour + minutes * KEPT.minutes) * input +
      (usage.cache_read_input_tokens ?? 0) * again +
      usage.output_tokens * output,
  );
};

const text = (most: number) => z.string().trim().min(1).max(most);
export const assistantRequestSchemaV1 = z
  .object({
    text: text(2000),
    isSpoken: z.boolean(),
    maybe: z.array(text(2000)).max(12),
    // shortcut: only a page that was open from before 2027-01-02 sends it; it goes with the next change here.
    refused: z.string().optional(),
    before: z
      .array(
        z
          .object({
            asked: text(2000),
            // One that is not as it was any more is not worth the whole request: the page may be from before.
            did: z.union([actionSchemaV1, z.unknown().transform(() => null)]),
            said: text(2000),
            ways: z.array(text(500)).max(12).optional(),
          })
          .strict(),
      )
      .max(12),
    school: z.array(text(1000)).max(20),
    now: z.array(text(2000)).max(20),
    about: z
      .string()
      .regex(/^[1-9]\d{0,9}$/u)
      .nullable(),
    touch: z.array(text(4000)).max(60),
    seen: z.array(text(4000)).max(40),
  })
  .strict() satisfies z.ZodType<AssistantRequestV1>;
/** All that is on the page, and the conversation until now. */
export const ASKED_MOST_V1 = 250_000;
/** All the steps of a request, with what was read of a few classes in each. */
export const STEP_MOST_V1 = 600_000;
export const assistantStepSchemaV1 = z
  .object({
    thread: z.string().min(1).max(450_000),
    came: z
      .array(
        z
          .object({
            id: text(100),
            told: z.string().trim().max(TOLD_MOST_V1),
            isDone: z.boolean(),
            files: z.array(cloudReadSchemaV1).max(CLOUD_READS_V1).optional(),
          })
          .strict(),
      )
      .max(20),
    touch: z.array(text(4000)).max(60),
    seen: z.array(text(4000)).max(40),
    unread: z.array(text(20)).max(20).optional(),
  })
  .strict() satisfies z.ZodType<AssistantStepV1>;

type SchoolV1 = {
  model: AssistantModelV1;
  lessons: string;
  /** Whether the school lets it into the files of the teachers. */
  inFiles: boolean;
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
/** Counts one more request of today, unless the day's or the month's are over. What only goes on with one counts as none,
 * and ends with the month's. */
export async function takeTurnV1(
  database: GradebookPostgresTransactionalPortV1,
  person: PortalPersonV1,
  about: string | null,
  isNew = true,
): Promise<SchoolV1 | Exclude<AssistantAnswerV1, { state: 'read' }>> {
  return database.transaction(async (tx) => {
    const entry = await enterPortalV1(tx, person, about === null ? undefined : Number(about));
    const of = about === null ? null : (await subjectV1(tx, entry, about)).classId;
    const asks = isNew ? await takeAskV1(tx, person.oid) : await goOnAskingV1(tx, person.oid);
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

type MessageV1 = Anthropic.Beta.BetaMessage;
type DoV1 = AssistantActionV1['do'];
type AskingV1 = Anthropic.Beta.MessageCreateParamsNonStreaming;
/** What Claude writes of a page for the answer, as it writes it: its JSON, piece by piece. */
export type TellGrowsV1 = (json: string) => void;
/** The same answer, with the page that is in it told while it comes: only the first, when there are two. */
async function growingV1(
  client: Anthropic,
  asking: AskingV1,
  tell: TellGrowsV1,
): Promise<MessageV1> {
  const stream = client.beta.messages.stream(asking);
  let page: number | null = null;
  for await (const event of stream) {
    if (event.type === 'content_block_start') {
      const { type } = event.content_block;
      const isPage = type === 'tool_use' && event.content_block.name === ('show' satisfies DoV1);
      if (isPage) page ??= event.index;
    } else if (event.type === 'content_block_delta' && event.index === page)
      if (event.delta.type === 'input_json_delta') tell(event.delta.partial_json);
  }
  return stream.finalMessage();
}
/** What Claude answers, whatever it is, and what it cost; nothing when it is away. */
async function claudeV1(
  apiKey: string,
  chosen: AssistantModelV1,
  what: Pick<
    Anthropic.Beta.MessageCreateParamsNonStreaming,
    'system' | 'messages' | 'tools' | 'tool_choice' | 'cache_control'
  >,
  within = TOO_LONG_MS,
  tell?: TellGrowsV1,
): Promise<{ micros: number; answer: MessageV1 | null }> {
  const { id: model, input, again, output, ...more } = MODELS[chosen];
  try {
    // Only here: the rest of the Centro starts without the library.
    const { default: Anthropic } = await import('@anthropic-ai/sdk');
    const client = new Anthropic({ apiKey, timeout: within, maxRetries: 1 });
    const asking: AskingV1 = {
      ...more,
      ...what,
      model,
      max_tokens: 8000,
      betas: ['server-side-fallback-2026-07-01'],
      output_config: { effort: 'low' },
    };
    const answer = tell
      ? await growingV1(client, asking, tell)
      : await client.beta.messages.create(asking);
    return { micros: microsOfV1({ input, again, output }, answer.usage), answer };
  } catch (cause) {
    // What failed, and nothing of the request.
    const { status, name } = cause as Error & { status?: number };
    console.error('assistant-away', status ?? name);
    return { micros: 0, answer: null };
  }
}
const saidIn = ({ content }: MessageV1) =>
  content.map((block) => (block.type === 'text' ? block.text : '')).join('');
/** What was answered, in the form it has to have; nothing when it was cut off or declined, or is out of it. The form
 * is in the rules, and is checked here: the one the service enforces does not take so many kinds of action
 * in every model. */
function formIn<Form>(answer: MessageV1, form: z.ZodType<Form>): Form | null {
  const said = saidIn(answer);
  if (answer.stop_reason !== 'end_turn') return null;
  try {
    return form.parse(JSON.parse(said.slice(said.indexOf('{'), said.lastIndexOf('}') + 1)));
  } catch {
    return null;
  }
}
/** What is the same for whoever asks next, kept for an hour with the tools and the rules before it. */
const keptV1 = (school: string) =>
  ({
    type: 'text',
    text: school,
    cache_control: { type: 'ephemeral', ttl: '1h' },
  }) as const;
/** What Claude says is wanted, as one action, and what it cost: also when nothing of it can be used. The rules and the
 * school, the same for whoever asks next, are kept by it for an hour. */
export async function readRequestV1<Form extends { action: unknown }>(
  apiKey: string,
  chosen: AssistantModelV1,
  {
    rules,
    school,
    request,
    form,
    within,
  }: {
    rules: string;
    school: string;
    request: string;
    form: z.ZodType<Form>;
    /** In ms: what is long to write takes longer. */
    within?: number;
  },
): Promise<{ micros: number; action: Form['action'] | null }> {
  const content = [keptV1(school), { type: 'text', text: request } as const];
  const ask = () =>
    claudeV1(apiKey, chosen, { system: rules, messages: [{ role: 'user', content }] }, within);
  const { micros, answer } = await ask();
  const found = answer && formIn(answer, form);
  if (found || answer?.stop_reason !== 'end_turn') return { micros, action: found?.action ?? null };
  // Out of its form, which seldom happens, it is asked once more.
  const again = await ask();
  const second = again.answer && formIn(again.answer, form);
  return { micros: micros + again.micros, action: second?.action ?? null };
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
  /** Of the class that was said now or, with none, of the one in sight or the last that was talked about: which of them, the
   * card shows before the yes. */
  const last = before.flatMap((one) => one.code ?? []).at(-1);
  const about = now.code ? [now.code] : [code, last];
  const isOfOne = new Set(marks.map(({ who }) => who.split(':')[0])).size <= 1;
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
      if (number === undefined || !isOfOne || !about.includes(of)) return false;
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
  /** The names of other years, as they were written, in the order of their marks. */
  written: string[] = [],
  /** And how each of the year was written the first time. */
  spelt: Record<string, string> = {},
) => {
  const here = students.filter(({ isHere }) => isHere);
  const circles = [
    here.filter(({ classId }) => classId === about),
    here.filter(({ classId }) => own.has(classId)),
    students,
    former,
  ];
  const markOf = (name: string, who: readonly SchoolV1['students'][number][]) => {
    if (!isFormer(who)) {
      const mark = who.map(refOf).join('|');
      spelt[mark] ??= name;
      return mark;
    }
    if (!written.includes(name)) written.push(name);
    return `{ex-aluno ${written.indexOf(name) + 1}}`;
  };
  // shortcut: the names of every other year are read in each request; keep only the last ones when it weighs. One of them
  // alone may be any word.
  const names = maskerV1(circles, { refOf, heard, markOf, isWhole: isFormer });
  // What was read of a file in the Nuvem comes again in what was said before.
  const mask = (text: string) => names(text.replace(PRIVATE_V1, '(número ou e-mail)'));
  /** The mark with this text, or a new one: the same student may be written in several ways in a file, and each of them
   * goes back as it was. */
  const wayOf = (text: string, markAt: (way: number) => string): string => {
    for (let way = 1; ; way += 1) {
      const mark = markAt(way);
      spelt[mark] ??= text;
      if (spelt[mark] === text) return mark;
    }
  };
  const { fileIn } = fileWordsV1(circles, {
    markOf: (name, who) => {
      const mark = markOf(name, who);
      return isFormer(who) ? mark : wayOf(name, (way) => (way > 1 ? `${mark}~${way}` : mark));
    },
    hides: (found) => wayOf(found, (way) => `{privado ${way}}`),
  });
  const back = (text: string) =>
    text.replace(/\{ex-aluno (\d+)\}/gu, (mark, at: string) => written[Number(at) - 1] ?? mark);
  return { mask, back, fileIn };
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

/** "Arredonda a de quem está abaixo" names nobody: whose they are, Claude read for this same request. */
const DID_MANY =
  'esta|estao|ta|tao|ficou|ficaram|tem|tirou|tiraram|faltou|faltaram|fez|fizeram|entregou|entregaram';
const OF_MANY = [
  /\b(?:tod[oa]s|cada|alun[oa]s|abaixo|acima|entre|menos de|mais de|sem nota)\b/u,
  new RegExp(String.raw`\b(?:[oa]s|aqueles|aquelas|quem) (?:que |nao )?(?:${DID_MANY})\b`, 'u'),
];
function isTheirsV1(
  action: ActionV1<'grade'>,
  { said, earlier, messages }: ThreadV1,
  code: string | undefined,
): boolean {
  if (isOfWhoWasSaidV1(action, said, code, earlier)) return true;
  if (!OF_MANY.some((one) => one.test(plainV1(said))) || (action.rest !== null && !REST.test(said)))
    return false;
  const read = new Set(
    messages
      .flatMap(({ content }) => (typeof content === 'string' ? [] : content))
      .flatMap((block) => (block?.type === 'tool_result' ? refsIn(String(block.content)) : [])),
  );
  return action.marks.every(({ who }) => refsIn(who).every((ref) => read.has(ref)));
}
/** What Claude hears of a call that the page is not asked for. */
const REFUSED = {
  form: 'Não foi feito: formato errado. Confira os campos da ferramenta.',
  theirs:
    'Não foi feito: há nota de quem o professor não citou. Se ele falou de um grupo, leia antes com study quem é desse grupo. Se um nome não foi entendido, mande o trecho em doubt.',
  after: 'Não foi feito, porque o de antes não deu certo ou já encerrou o pedido.',
  read: 'Não foi feito: depois de ler um arquivo, nada é gravado, aberto, movido, enviado nem apagado sem um pedido novo dele. Se ele quer isso, pergunte com ask.',
  files: 'Não foi feito: a secretaria desligou o robô nos arquivos. Diga isso a ele.',
};
/** What of a call is out of its form: the field and the type that came, and nothing of what was in it. */
function wrongInV1(name: string, input: unknown): string[] {
  const given = { ...(input as object), do: name };
  const [issue] = actionSchemaV1.safeParse(given).error?.issues ?? [];
  // Of every tool, only this one has its own name.
  const own =
    issue?.code === 'invalid_union'
      ? issue.errors.find((all) => all.every(({ path }) => path[0] !== 'do'))
      : undefined;
  return (own ?? []).map(({ path }) => {
    const value = path.reduce<unknown>(
      (from, key) => (from as Record<PropertyKey, unknown> | undefined)?.[key],
      given,
    );
    const type = Array.isArray(value) ? 'array' : typeof value;
    return `${path.join('.')}: ${value === null ? 'null' : type}`;
  });
}
const SCREEN = 'A tela agora';
const inPlace = (way: string, at: number) => `${at + 1}) ${way};`;
const SPELT = /\{\w+:\d+\}(?:\|\{\w+:\d+\})*(?:~\d+)?|\{privado \d+\}/gu;
/** What goes in a sheet or in a file has each name as it is written there, and not as the school calls the student. */
const asSpeltV1 = (
  action: AssistantActionV1,
  spelt: ThreadV1['spelt'],
  said: (words: string) => string,
): AssistantActionV1 =>
  withNamesV1(
    action,
    action.do === 'sheet' || action.do === 'lesson' || action.do === 'files'
      ? (words) => words.replace(SPELT, (mark) => spelt[mark] ?? mark)
      : said,
  );
/** In what is said to the teacher the page puts the name of a student of theirs. Any other is as it was written: it may be
 * of somebody in a question, who is called as two of the school are. */
const saidV1 = (line: string, spelt: ThreadV1['spelt'], codes: ReadonlySet<string>): string =>
  line.replace(SPELT, (mark) => {
    const [own, code] = /^\{(\w+):\d+\}(?=$|~)/u.exec(mark) ?? [];
    return own && codes.has(code!) ? own : (spelt[mark] ?? mark);
  });
/** The page does not take an answer that sends the teacher to do it. */
const SENT =
  'Aviso da página: o professor não quer fazer com a mão, nem dizer de outro jeito. Faça você, com as ferramentas. Se não há como, diga o que dá para fazer, sem mandar tocar.';
const unreadV1 = (numbers: readonly string[]) =>
  `Aviso da página: a resposta ainda não foi mostrada, porque isto não está em nada que você leu nem no que ele disse: ${numbers.join('; ')}. Não faça conta de cabeça com nota: quanto falta, soma, média e porcentagem vêm prontos de study ou da ferramenta que calcula. Confira e responda de novo, sem falar deste aviso. Se estava certo (contou o que está na tela, dividiu o valor da prova), repita a resposta.`;
const screenV1 = (
  { touch, seen }: Pick<AssistantRequestV1, 'touch' | 'seen'>,
  mask: (text: string) => string,
) =>
  `<tela>\n${[...seen, ...(seen.length && touch.length ? ['O que dá para tocar:'] : []), ...touch].map(mask).join('\n')}\n</tela>`;

type AskedOfV1 = {
  database: GradebookPostgresTransactionalPortV1;
  apiKey: string;
  person: PortalPersonV1;
  /** Whose the thread is: who asks, and where. */
  of: string;
  turn: SchoolV1;
  /** Seals what may be said out loud. */
  secret: string | undefined;
  tell: TellGrowsV1 | undefined;
};
/** The sentence that Claude made for the voice, after its last words. */
const VOICE = /^ {0,3}VOZ:(.*)$/imu;
/** What comes next in a request: what the page is to do now, or the last words. */
async function goesOnV1(
  { database, apiKey, person, of, turn, secret, tell }: AskedOfV1,
  thread: ThreadV1,
  { mask, back }: ReturnType<typeof masksOf>,
): Promise<AssistantAnswerV1> {
  const code = turn.students.find(({ classId }) => classId === turn.about)?.code;
  const { messages } = thread;
  const codes = new Set(turn.taught.map((one) => one.code));
  const said = (line: string) => saidV1(line, thread.spelt, codes);
  let cost = 0;
  const ask = async () => {
    const isOver =
      messages.filter(({ role }) => role === 'assistant').length >= ROUNDS - 1 ||
      Date.now() - thread.at > LONGEST_MS;
    const asking = {
      system: rulesOf(turn),
      tools: toolsV1(),
      tool_choice: { type: isOver ? 'none' : 'auto' },
      // The steps of the same request are read again in a moment.
      cache_control: { type: 'ephemeral' },
      messages,
    } as const;
    const { micros, answer } = await claudeV1(apiKey, turn.model, asking, TOO_LONG_MS, tell);
    cost += micros;
    return answer;
  };
  /** With the first of these `words` that may be said out loud. */
  const read = async (
    calls: readonly AssistantCallV1[],
    line: string,
    words: readonly string[],
  ): Promise<AssistantAnswerV1> => {
    const text =
      secret && words.map((one) => ownWordsV1(one.trim(), { ...turn, mask })).find(Boolean);
    return {
      state: 'read',
      calls,
      // It is read out and shown as it is: nothing in it is in bold.
      line: back(said(line)).replaceAll('**', ''),
      ...(text && { aloud: await sealWordsV1(text, person, secret) }),
      thread: await sealThreadV1(apiKey, of, thread),
      left: turn.left,
      cost,
    };
  };
  /** Why the page is not asked for it; nothing when it is. */
  const whyNotV1 = (action: AssistantActionV1): string | null => {
    if (action.do === 'grade') return isTheirsV1(action, thread, code) ? null : REFUSED.theirs;
    // Nor is the yes to what waits on the page for anybody but the teacher to give.
    if (action.do === 'save') return thread.hasRead ? REFUSED.read : null;
    if (action.do !== 'files') return null;
    if (!turn.inFiles) return REFUSED.files;
    return thread.hasRead && !isAfterReadingV1(action) ? REFUSED.read : null;
  };
  const next = async (): Promise<AssistantAnswerV1> => {
    const answer = await ask();
    if (!answer) return { state: 'away' };
    messages.push({ role: 'assistant', content: answer.content });
    if (answer.stop_reason === 'end_turn') {
      const all = saidIn(answer);
      const line = all.replace(VOICE, '').trim();
      // When that one may not be said, the beginning of what is read.
      return line ? read([], line, [VOICE.exec(all)?.[1] ?? '', line]) : { state: 'away' };
    }
    // Cut off or declined, nothing that it asked for is done.
    if (answer.stop_reason !== 'tool_use') return { state: 'away' };
    thread.refused = {};
    const calls = answer.content.flatMap((block): AssistantCallV1[] => {
      if (block.type !== 'tool_use') return [];
      const { id, name, input } = block;
      const call = callV1(name, input);
      const why = call ? whyNotV1(call.action) : REFUSED.form;
      if (!call) console.error('assistant-out-of-form', name, wrongInV1(name, input));
      if (call && !why) {
        const action = asSpeltV1(call.action, thread.spelt, said);
        return [withNamesV1({ id, ...call, action, line: said(call.line) }, back)];
      }
      thread.refused[id] = why!;
      return [];
    });
    const last = calls.at(-1);
    if (last) return read(calls, '', [last.action.do === 'ask' ? last.action.line : last.line]);
    messages.push({ role: 'user', content: resultsV1(thread, []) });
    return next();
  };
  const answer = await next();
  await payAskV1(database, person.oid, cost);
  return answer;
}
/** What came of every call of the last answer, as Claude has to be told: of all of them, and in one message. */
function resultsV1(
  { messages, refused }: ThreadV1,
  came: AssistantStepV1['came'],
): Anthropic.Beta.BetaToolResultBlockParam[] {
  const { content = [] } = messages.at(-1) ?? {};
  const calls = typeof content === 'string' ? [] : content;
  return calls.flatMap((block) => {
    if (block.type !== 'tool_use') return [];
    const done = came.find(({ id }) => id === block.id);
    return {
      type: 'tool_result',
      tool_use_id: block.id,
      content: done?.told || (done ? 'Feito.' : (refused[block.id] ?? REFUSED.after)),
      is_error: !done?.isDone,
    };
  });
}

/** What a teacher asks for: one more of today's requests, and what it cost in the month. */
export async function askAssistantV1(
  database: GradebookPostgresTransactionalPortV1,
  apiKey: string | undefined,
  person: PortalPersonV1,
  of: string,
  request: AssistantRequestV1,
  /** Seals what may be said out loud. */
  secret?: string,
  tell?: TellGrowsV1,
): Promise<AssistantAnswerV1> {
  if (!apiKey) return { state: 'off' };
  const turn = await takeTurnV1(database, person, request.about);
  if ('state' in turn) return turn;
  const former: string[] = [];
  const spelt: Record<string, string> = {};
  // What is on the page is written there, and not heard.
  const { mask: onPage } = masksOf(turn, false, former, spelt);
  const screen = request.touch.length + request.seen.length > 0 && screenV1(request, onPage);
  const names = masksOf(turn, request.isSpoken, former, spelt);
  const { mask } = names;
  const said = mask(request.text);
  const earlier = request.before.map(({ asked }) => mask(asked));
  const lines = [
    request.now.map(mask).join('\n'),
    screen,
    ...request.before.map(({ did, said: answered, ways = [] }, at) =>
      [
        `Antes, o professor disse: ${earlier[at]}`,
        did && `Você fez: ${mask(JSON.stringify(did))}`,
        `A resposta foi: ${mask(answered)}`,
        ways.length &&
          ['E você ofereceu:', ...ways.map((way, index) => inPlace(way, index))]
            .map(mask)
            .join(' '),
      ]
        .filter(Boolean)
        .join('\n'),
    ),
    `Pedido do professor${request.isSpoken ? ', falado' : ''}:\n${said}`,
    request.maybe.length && `Pelo som, pode ser: ${request.maybe.map(mask).join('; ')}.`,
  ];
  const thread: ThreadV1 = {
    at: Date.now(),
    about: request.about,
    said,
    earlier: earlier.slice(-NAMED_IN),
    former,
    spelt,
    refused: {},
    messages: [
      {
        role: 'user',
        content: [
          keptV1([...turn.facts, ...request.school].join('\n')),
          { type: 'text', text: lines.filter(Boolean).join('\n\n') },
        ],
      },
    ],
  };
  return goesOnV1({ database, apiKey, person, of, turn, secret, tell }, thread, names);
}
/** What comes after what the page did. */
export async function stepAssistantV1(
  database: GradebookPostgresTransactionalPortV1,
  apiKey: string | undefined,
  person: PortalPersonV1,
  of: string,
  { thread: sealed, came, unread = [], ...screen }: AssistantStepV1,
  secret?: string,
  tell?: TellGrowsV1,
): Promise<AssistantAnswerV1> {
  if (!apiKey) return { state: 'off' };
  const thread = await openThreadV1(apiKey, of, sealed);
  if (!thread) return { state: 'away' };
  const turn = await takeTurnV1(database, person, thread.about, false);
  if ('state' in turn) return turn;
  // What is on the page is written there, and not heard.
  const names = masksOf(turn, false, thread.former, thread.spelt);
  const { mask } = names;
  const told = came.map(({ files = [], ...one }) => ({
    ...one,
    told: [mask(one.told), ...files.map((file) => names.fileIn(file, mask(file.name)))].join('\n'),
  }));
  thread.hasRead ||= came.some(({ files }) => files?.length);
  const results = resultsV1(thread, told);
  const isSent = results.length === 0;
  thread.messages.push({
    role: 'user',
    content: [
      ...results,
      ...(isSent ? [{ type: 'text' as const, text: unread.length ? unreadV1(unread) : SENT }] : []),
      ...(screen.touch.length + screen.seen.length
        ? [{ type: 'text' as const, text: `${SCREEN}:\n${screenV1(screen, mask)}` }]
        : []),
    ],
  });
  return goesOnV1({ database, apiKey, person, of, turn, secret, tell }, thread, names);
}
