import { z } from 'zod';
import type {
  AssistantAnswerV1,
  AssistantModelV1,
  AssistantReadingV1,
  AssistantRequestV1,
} from '../../../../shared/teachers/assistant-v1';
import { withoutNamesV1 } from '../../../../shared/teachers/names-v1';
import type { GradebookPostgresTransactionalPortV1 } from '../../persistence/postgres/postgres-database-v1';
import { SCHOOL_TODAY_SQL_V1 } from '../school-year-v1';
import { IN_CLASSROOM_SQL_V1, yesV1 } from './agenda-v1';
import { subjectV1 } from './portal-scope-v1';
import { enterPortalV1, type PortalPersonV1 } from './portal-v1';

/*
 * The robot of the teachers' portal with Claude (BN-DEC-159). It only reads a request: what comes back is
 * checked by the page against the class, and no grade is saved before the teacher says yes. No name of a
 * student leaves the school, and what was asked is not kept.
 */
type Row = Record<string, unknown>;
/** What each model costs is in US$ for a million tokens, which is also millionths of a dollar for each
 * one. A request declined by a safety check goes to another model by itself where that exists. */
const MODELS = {
  opus: { id: 'claude-opus-5-6', input: 4, output: 20, fallbacks: 'default' },
  sonnet: { id: 'claude-sonnet-5-6', input: 2, output: 10, fallbacks: 'default' },
  haiku: { id: 'claude-haiku-5-5', input: 0.1, output: 0.5 },
} as const satisfies Record<AssistantModelV1, object>;
const TOO_LONG_MS = 20_000;

const point = z.number().min(0).max(1000);
const id = z.string().regex(/^[1-9]\d{0,9}$/u);
const text = (most: number) => z.string().trim().min(1).max(most);
export const assistantRequestSchemaV1 = z
  .object({
    id,
    text: text(1000),
    max: point,
    min: point,
    parts: z.array(z.object({ id, name: text(80), max: point.nullable() }).strict()).max(40),
    part: id.nullable(),
    students: z
      .array(
        z
          .object({
            number: z.number().int().min(1).max(999),
            sum: point.nullable(),
            missing: point,
            absences: z.number().int().min(0).max(999).nullable(),
            marks: z.record(id, z.union([point, z.literal('NF')])),
          })
          .strict(),
      )
      .max(80),
    resources: z.array(z.object({ id: text(40), name: text(80) }).strict()).max(20),
    weekday: z.number().int().min(0).max(6),
  })
  .strict() satisfies z.ZodType<AssistantRequestV1>;

const readingSchema = z.object({
  page: z.enum(['hoje', 'sala', 'mapa', 'notas', 'semana']).nullable(),
  lens: z.enum(['ajuda', 'falta', 'regua']).nullable(),
  part: z.string().nullable(),
  marks: z.array(
    z.object({ students: z.array(z.number()), value: z.union([z.number(), z.literal('NF')]) }),
  ),
  found: z.array(z.object({ number: z.number(), text: z.string() })),
  booking: z.object({ wish: z.string(), weekday: z.number().nullable() }).nullable(),
  line: z.string(),
  unread: z.string().nullable(),
}) satisfies z.ZodType<AssistantReadingV1>;

const RULES = `Você é o robô do portal de notas de uma escola. O professor diz um pedido e você o transforma nos campos da resposta. Você não grava nada: a página confere e o professor confirma.

Os alunos vêm só pelo número da chamada. No pedido, "#4" é o aluno 4, dito pelo nome, e "#1|#2" é um nome que serve para o 1 e para o 2. O professor também pode dizer o próprio número: em "o 4 tirou 8", é o aluno 4.

Campos:
- marks: as notas que o professor disse, uma por aluno. Em "students" vai o número do aluno; para "#1|#2", os dois. "Não fez", "faltou" e "NF" são "NF". "O resto", "os outros" e "todos" são os alunos ainda sem nota na avaliação e não citados. Nunca invente, some ou arredonde uma nota.
- part: o id da avaliação, quando o pedido diz uma. Sem dizer, null.
- found: quem responde a uma pergunta, com um detalhe curto de cada um ("−1,5", "4 faltas"). Ordene do mais importante para o menos.
- page: a página que ele quer abrir. hoje, sala, mapa (lugares da sala), notas (tabela), semana (agenda e reservas).
- lens: na sala, "ajuda" mostra quem precisa de ajuda, "falta" quem está sem nota, "regua" todos numa régua de pontos.
- booking: reserva de projetor ou sala de vídeo. Em "wish", o id do recurso, ou "projetor" para qualquer um deles. Em "weekday", o dia da semana de 1 (segunda) a 5 (sexta), ou null para a próxima aula.
- line: a resposta em uma frase curta, em português simples, sem número de aluno. Vazia quando só há notas.
- unread: o trecho que você não entendeu. Preencha quando faltar a nota ou o aluno, quando houver um nome que não virou número, ou quando o pedido não for sobre a turma. Com ele, deixe o resto vazio: meia nota pode ser de outro aluno.

Use só os dados que vieram. Faça as contas passo a passo antes de dar um número. Sem o dado, diga em "line" que não o tem.`;

const points = (value: number | 'NF' | null | undefined) =>
  typeof value === 'number' ? value.toLocaleString('pt-BR') : (value ?? 'sem nota');
/** The class in lines Claude reads, with nobody's name. */
function classOf({ parts, part, students, resources, min, max, weekday }: AssistantRequestV1) {
  const worth = parts.map(({ id: of, name, max: most }) => `${of}, ${name}, ${points(most)}`);
  const lent = resources.map(({ id: of, name }) => `${of}, ${name}`);
  const lines = students.map(({ number, sum, missing, absences, marks }) => {
    const grades = parts.map(({ id: of, name }) => `${name} ${points(marks[of])}`).join(', ');
    return `#${number}: soma ${points(sum)}; faltam ${points(missing)} para o mínimo; faltas no mês ${absences ?? 'sem dado'}; ${grades}`;
  });
  return [
    `Hoje é o dia ${weekday} da semana (0 é domingo).`,
    `O trimestre vale ${points(max)} pontos; o mínimo é ${points(min)}.`,
    `Avaliações (id, nome, quanto vale): ${worth.join('; ') || 'nenhuma'}.`,
    `O professor está na avaliação ${part ?? 'nenhuma'}.`,
    `Recursos (id, nome): ${lent.join('; ') || 'nenhum'}.`,
    'Alunos:',
    ...lines,
  ].join('\n');
}

/** Counts one more request of today, unless the day's or the month's are over. */
async function takeTurnV1(
  database: GradebookPostgresTransactionalPortV1,
  person: PortalPersonV1,
  request: AssistantRequestV1,
): Promise<
  | { model: AssistantModelV1; students: { number: number; name: string }[] }
  | Exclude<AssistantAnswerV1, { reading: AssistantReadingV1 }>
> {
  return database.transaction(async (tx) => {
    const entry = await enterPortalV1(tx, person, Number(request.id));
    const { classId } = await subjectV1(tx, entry, request.id);
    const [rule] = await tx.query<Row>(
      `SELECT assistente::int AS "on",assistente_modelo,pedidos_por_dia,gasto_por_mes*1000000::bigint<=(SELECT COALESCE(sum(custo_micros),0)
        FROM gradebook.assistente_uso WHERE dia>=date_trunc('month',${SCHOOL_TODAY_SQL_V1})) AS spent
      FROM gradebook.painel_professores`,
      [],
    );
    if (!yesV1(rule?.on)) return { state: 'off' };
    if (yesV1(rule?.spent)) return { state: 'month-over' };
    const taken = await tx.query<Row>(
      `INSERT INTO gradebook.assistente_uso AS u(dia,oid,pedidos) VALUES(${SCHOOL_TODAY_SQL_V1},$1::uuid,1)
      ON CONFLICT(dia,oid) DO UPDATE SET pedidos=u.pedidos+1 WHERE u.pedidos<$2::integer RETURNING pedidos`,
      [person.oid, Number(rule!.pedidos_por_dia)],
    );
    if (!taken.length) return { state: 'day-over' };
    const rows = await tx.query<Row>(
      `SELECT v.numero,a.nome FROM gradebook.vinculo v JOIN gradebook.aluno a ON a.id=v.aluno_id
      WHERE v.turma_id=$1 AND ${IN_CLASSROOM_SQL_V1}`,
      [classId],
    );
    return {
      model: rule!.assistente_modelo as AssistantModelV1,
      students: rows.map((row) => ({ number: Number(row.numero), name: String(row.nome) })),
    };
  });
}

/** What Claude reads in a request, and what it cost: also when nothing of the answer can be used. */
async function readRequestV1(apiKey: string, chosen: AssistantModelV1, content: string) {
  const { id: model, input, output, ...more } = MODELS[chosen];
  let micros = 0;
  try {
    // Only here: the rest of the Centro starts without the library.
    const [{ default: Anthropic }, { betaZodOutputFormat }] = await Promise.all([
      import('@anthropic-ai/sdk'),
      import('@anthropic-ai/sdk/helpers/beta/zod'),
    ]);
    const client = new Anthropic({ apiKey, timeout: TOO_LONG_MS, maxRetries: 1 });
    const answer = await client.beta.messages.create({
      ...more,
      model,
      max_tokens: 8000,
      betas: ['server-side-fallback-2026-07-01'],
      system: RULES,
      output_config: { effort: 'low', format: betaZodOutputFormat(readingSchema) },
      messages: [{ role: 'user', content }],
    });
    const { input_tokens: read, output_tokens: written } = answer.usage;
    micros = Math.ceil(read * input + written * output);
    // Cut off, declined or out of its schema.
    if (answer.stop_reason !== 'end_turn') throw new Error(String(answer.stop_reason));
    const said = answer.content.flatMap((block) => (block.type === 'text' ? [block.text] : []));
    return { micros, reading: readingSchema.parse(JSON.parse(said.join(''))) };
  } catch (cause) {
    // What failed, and nothing of the request.
    const { status, name } = cause as Error & { status?: number };
    console.error('assistant-away', status ?? name);
    return { micros, reading: null };
  }
}

/** Whether every grade is of who was said: one student named alone, all of whom a name may be of or, with
 * "o resto", anybody else. Claude never chooses between two of the same name. */
export function isOfWhoWasSaidV1({ marks }: AssistantReadingV1, said: string): boolean {
  const numbersIn = (words: string) => (words.match(/\d+/gu) ?? []).map(Number);
  const groups = (said.match(/#\d+(?:\|#\d+)+/gu) ?? []).map(numbersIn);
  const alone = new Set(numbersIn(said.replace(/#\d+(?:\|#\d+)+/gu, ' ')));
  const isRest = /\b(?:resto|outr[oa]s|demais|tod[oa]s)\b/iu.test(said);
  return marks.every(({ students }) => {
    const [one, ...others] = students;
    if (one !== undefined && !others.length)
      return alone.has(one) || (isRest && !groups.flat().includes(one));
    return groups.some(
      (group) =>
        group.length === students.length && group.every((number) => students.includes(number)),
    );
  });
}

/** What a request says, as Claude reads it: one more of today's, and what it cost in the month. */
export async function askAssistantV1(
  database: GradebookPostgresTransactionalPortV1,
  apiKey: string | undefined,
  person: PortalPersonV1,
  request: AssistantRequestV1,
): Promise<AssistantAnswerV1> {
  if (!apiKey) return { state: 'off' };
  const turn = await takeTurnV1(database, person, request);
  if ('state' in turn) return turn;
  const said = withoutNamesV1(request.text.normalize('NFC'), turn.students);
  const { micros, reading } = await readRequestV1(
    apiKey,
    turn.model,
    `${classOf(request)}\n\nPedido do professor:\n${said}`,
  );
  if (micros)
    await database.executeNative(
      `UPDATE gradebook.assistente_uso SET custo_micros=custo_micros+$2::bigint WHERE dia=${SCHOOL_TODAY_SQL_V1} AND oid=$1::uuid`,
      [person.oid, micros],
    );
  return reading && isOfWhoWasSaidV1(reading, said)
    ? { state: 'read', reading }
    : { state: 'away' };
}
