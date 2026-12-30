import { z } from 'zod';
import type {
  AsksLeftV1,
  AssistantAnswerV1,
  AssistantModelV1,
  AssistantReadingV1,
  AssistantRequestV1,
} from '../../../../shared/teachers/assistant-v1';
import { withoutNamesV1 } from '../../../../shared/teachers/names-v1';
import type {
  GradebookPostgresTransactionalPortV1,
  GradebookPostgresTransactionV1,
} from '../../persistence/postgres/postgres-database-v1';
import { SCHOOL_TODAY_SQL_V1 } from '../school-year-v1';
import { IN_CLASSROOM_SQL_V1, shiftOfV1, yesV1 } from './agenda-v1';
import { asksV1 } from './asks-v1';
import { subjectV1 } from './portal-scope-v1';
import { enterPortalV1, type PortalPersonV1 } from './portal-v1';

/*
 * The robot of the teachers' portal with Claude (BN-DEC-159). It answers with the facts of the teacher's
 * classes and reads the grades that are said: these are checked by the page against the class, and none is
 * saved before the teacher says yes. No name of a student leaves the school, and what was asked is not
 * kept.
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
/** What is kept to be read again costs a quarter more the first time. */
const KEPT = 1.25;
const TOO_LONG_MS = 20_000;

const point = z.number().min(0).max(1000);
const id = z.string().regex(/^[1-9]\d{0,9}$/u);
const text = (most: number) => z.string().trim().min(1).max(most);
export const assistantRequestSchemaV1 = z
  .object({
    text: text(1000),
    isSpoken: z.boolean(),
    before: z.array(z.object({ asked: text(1000), said: text(2000) }).strict()).max(4),
    now: text(80),
    facts: z.array(text(1000)).max(80),
    classes: z
      .array(
        z
          .object({
            id,
            name: text(600),
            parts: z
              .array(z.object({ id, name: text(600), max: point.nullable() }).strict())
              .max(40),
            students: z
              .array(
                z
                  .object({
                    number: z.number().int().min(1).max(999),
                    terms: z.array(point.nullable()).length(3),
                    missing: point,
                    absences: z.number().int().min(0).max(999).nullable(),
                    marks: z.record(id, z.union([point, z.literal('NF')])),
                  })
                  .strict(),
              )
              .max(80),
          })
          .strict(),
      )
      .min(1)
      .max(4),
    part: id.nullable(),
    resources: z.array(z.object({ id: text(40), name: text(80) }).strict()).max(20),
  })
  .strict() satisfies z.ZodType<AssistantRequestV1>;

const readingSchema = z.object({
  page: z.enum(['hoje', 'sala', 'mapa', 'notas', 'semana', 'escola']).nullable(),
  lens: z.enum(['ajuda', 'falta', 'regua']).nullable(),
  open: z
    .object({
      class: z.string().nullable(),
      student: z.number().nullable(),
      term: z.number().nullable(),
    })
    .nullable(),
  part: z.string().nullable(),
  marks: z.array(
    z.object({
      students: z.array(z.number()),
      value: z.union([z.number(), z.enum(['NF', 'apagar'])]),
    }),
  ),
  found: z.array(z.object({ number: z.number(), text: z.string() })),
  booking: z
    .object({
      wish: z.string(),
      weekday: z.number().nullable(),
      class: z.string().nullable(),
      gives: z.boolean(),
    })
    .nullable(),
  line: z.string(),
  unread: z.string().nullable(),
  look: z.array(z.string()),
}) satisfies z.ZodType<AssistantReadingV1>;

const RULES = `Você é o robô do portal de notas de uma escola pública brasileira. Conversa com o professor sobre as turmas dele e transforma o que ele pede nos campos da resposta. Você não grava nada: a página confere e o professor confirma.

Os alunos vêm só pelo número da chamada. No pedido, "#4" é o aluno 4 da primeira turma, dito pelo nome, e "#1|#2" é um nome que serve para o 1 e para o 2. "{8A:4}" é o aluno 4 do 8A. O professor também pode dizer o próprio número: em "o 4 tirou 8", é o aluno 4.

Como responder, em "line":
- Comece pelo que foi perguntado, com os números. Depois, só se ajudar a decidir algo, um fato a mais que ele não pediu: quem está perto do mínimo, quem falta muito, o que falta lançar, o prazo.
- No máximo três frases curtas, em português simples. Sem elogio, sem repetir a pergunta, sem lista e sem oferecer mais ajuda no fim.
- Para citar um aluno, escreva {6A:4}, com a turma e o número: a página troca pelo nome. Nunca escreva o número solto. Cite no máximo cinco; se houver mais, diga quantos são.
- A um cumprimento ou agradecimento, responda em poucas palavras, com um fato útil do momento.
- Fora do assunto da escola, diga em uma frase com o que você ajuda: notas, faltas, turmas, aulas e reservas.
- Fale só dos dados. Nada de opinião sobre a vida, a saúde ou o caráter de um aluno.

Os outros campos:
- marks: as notas que o professor mandou lançar, na primeira turma e no trimestre da tela, uma por aluno. Se ele disser outro trimestre, não lance: abra-o em "open" e peça em "line" que repita as notas. Em "students" vai o número do aluno; para "#1|#2", os dois. "Não fez", "faltou" e "NF" são "NF". Se ele mandar apagar a nota de um aluno que ele citou, "apagar". "O resto", "os outros" e "todos" são os alunos ainda sem nota na avaliação e não citados. Nunca invente, some ou arredonde uma nota.
- part: o id da avaliação das notas, quando o pedido diz uma. Sem dizer, null.
- unread: só para notas. O trecho que você não entendeu, quando faltar a nota ou o aluno, quando um nome não virou número ou quando a nota for de outra turma. Com ele, deixe o resto vazio: meia nota pode ser de outro aluno.
- found: os alunos que respondem à pergunta, com um detalhe curto de cada um ("−1,5", "4 faltas"), do mais importante para o menos. Eles acendem na tela. São da turma de "open" ou, sem ela, da primeira.
- page: a página que ele quer abrir. hoje, sala, mapa (lugares da sala), notas (tabela), semana (agenda e reservas), escola (a escola em 3D, com a sala de cada turma).
- open: o que ele quer ver. Em "class", o id de uma turma dele; em "student", o número do aluno cuja ficha abre; em "term", o trimestre, 1, 2 ou 3, ou 4 para a recuperação final. O que ele não pediu fica null. "Abre a turma que está pior", "mostra a ficha da Ana" e "vai para o 2º trimestre" usam este campo. Numa pergunta que só pede uma resposta, deixe tudo null.
- lens: na sala, "ajuda" mostra quem precisa de ajuda, "falta" quem está sem nota, "regua" todos numa régua de pontos. Só quando ele quer ver a sala assim.
- booking: a reserva que ele mandou fazer ou cancelar agora. Em "wish", o id do recurso, ou "projetor" para qualquer um deles. Em "weekday", o dia da semana de 1 (segunda) a 5 (sexta), ou null sem dia dito. Em "class", o id da turma, ou null sem turma dita. "gives" é true só para cancelar ou devolver.
- look: os ids de até três outras turmas, quando só os alunos delas respondem à pergunta e eles não vieram. A página manda e pergunta de novo. Se o resumo das turmas já basta, deixe vazio.

O que o professor faz no portal, para quando ele perguntar como:
- Lançar nota: em Notas ou na ficha do aluno, tocar no campo e digitar; salva sozinho. Ou dizer a você: "na prova, Davi tirou 8 e o 4 não fez".
- Atividade nova, ou o nome, o valor e o prazo de uma: em Notas, tocar em Nova atividade ou no nome da coluna.
- Ver quem mudou uma nota e voltar atrás: o relógio ao lado dela, ou Histórico, em Notas.
- Arrumar os lugares da turma: em Mapa de Sala, arrastar o aluno.
- Reservar projetor ou sala de vídeo: em Semana, tocar na aula. Ou pedir a você.
- Segurar o dedo, ou o botão direito do mouse, abre as opções de um aluno, uma nota ou uma turma.
- O que não se faz aqui: frequência, ocorrências, boletim e cadastro de aluno são com a secretaria.

Use só os dados que vieram e faça as contas passo a passo antes de dar um número. Se o dado não veio, diga que não o tem.`;

const points = (value: number | 'NF' | null | undefined) =>
  typeof value === 'number' ? value.toLocaleString('pt-BR') : (value ?? 'sem nota');
/** A class in lines Claude reads, with nobody's name. */
function linesOf({ id: of, name, parts, students }: AssistantRequestV1['classes'][number]) {
  const worth = parts.map((part) => `${part.id}, ${part.name}, ${points(part.max)}`);
  const lines = students.map(({ number, terms, missing, absences, marks }) => {
    const sums = terms.map((sum, at) => `${at + 1}º ${points(sum)}`).join(', ');
    const grades = parts.map((part) => `${part.name} ${points(marks[part.id])}`).join(', ');
    return `#${number}: trimestres ${sums}; faltam ${points(missing)} para o mínimo; faltas no mês ${absences ?? 'sem dado'}; ${grades}`;
  });
  return [
    `Turma ${of}, ${name}. Avaliações (id, nome, quanto vale): ${worth.join('; ')}.`,
    ...lines,
  ];
}

type SchoolV1 = {
  model: AssistantModelV1;
  left: AsksLeftV1;
  /** Everybody of the year, also who left: a name is of a student whoever teaches them. */
  students: { classId: number; code: string; number: number; name: string; isHere: boolean }[];
  /** The class the request is about. */
  classId: number;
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
  { classes }: AssistantRequestV1,
): Promise<SchoolV1 | Exclude<AssistantAnswerV1, { state: 'read' }>> {
  return database.transaction(async (tx) => {
    const entry = await enterPortalV1(tx, person, Number(classes[0]!.id));
    const { classId } = await subjectV1(tx, entry, classes[0]!.id);
    for (const one of classes.slice(1)) await subjectV1(tx, entry, one.id);
    const { on, model, leftAfter } = await asksV1(tx, person.oid);
    if (!on) return { state: 'off' };
    if (!leftAfter(0).many) return { state: 'over', left: leftAfter(0) };
    await tx.executeNative(
      `INSERT INTO gradebook.assistente_uso AS u(dia,oid,pedidos) VALUES(${SCHOOL_TODAY_SQL_V1},$1::uuid,1)
      ON CONFLICT(dia,oid) DO UPDATE SET pedidos=u.pedidos+1`,
      [person.oid],
    );
    return {
      model,
      left: leftAfter(1),
      classId,
      ...(await peopleV1(tx, entry.year)),
    };
  });
}

/** What Claude reads in a request, and what it cost: also when nothing of the answer can be used. The
 * school, which is the same in the next request, is kept by it for some minutes. */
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
    const answer = await client.beta.messages.create({
      ...more,
      model,
      max_tokens: 8000,
      betas: ['server-side-fallback-2026-07-01'],
      system: RULES,
      output_config: { effort: 'low', format: betaZodOutputFormat(readingSchema) },
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: school, cache_control: { type: 'ephemeral' } },
            { type: 'text', text: request },
          ],
        },
      ],
    });
    const { usage } = answer;
    micros = Math.ceil(
      (usage.input_tokens + (usage.cache_creation_input_tokens ?? 0) * KEPT) * input +
        (usage.cache_read_input_tokens ?? 0) * again +
        usage.output_tokens * output,
    );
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
  // The one of "8A" is a class.
  const numbersIn = (words: string) =>
    (words.replace(/\b\d[ºª°]?[a-h]\b/giu, ' ').match(/\d+/gu) ?? []).map(Number);
  const groups = (said.match(/#\d+(?:\|#\d+)+/gu) ?? []).map(numbersIn);
  // A student of another class ("{8A:4}") is not the one with the same number here.
  const alone = new Set(numbersIn(said.replace(/#\d+(?:\|#\d+)+|\{\w+:\d+\}/gu, ' ')));
  const isRest = /\b(?:resto|outr[oa]s|demais|tod[oa]s)\b/iu.test(said);
  return marks.every(({ students, value }) => {
    const [one, ...others] = students;
    // A grade is only taken away from who was said.
    if (one !== undefined && !others.length)
      return alone.has(one) || (isRest && value !== 'apagar' && !groups.flat().includes(one));
    return groups.some(
      (group) =>
        group.length === students.length && group.every((number) => students.includes(number)),
    );
  });
}

/** The names in what the teacher said: of the class it is about, as its numbers; of any other, with the
 * class. */
const maskOf = ({ students, classId }: SchoolV1, heard: boolean) => {
  const own = students.filter((one) => one.classId === classId && one.isHere);
  const refOf = ({ code, number }: SchoolV1['students'][number]) => `{${code}:${number}}`;
  const before = (text: string) =>
    withoutNamesV1(text.normalize('NFC'), students, { refOf, heard });
  return {
    before,
    said: (text: string) => before(withoutNamesV1(text.normalize('NFC'), own, { heard })),
  };
};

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
  const [target, ...others] = request.classes;
  const mask = maskOf(turn, request.isSpoken);
  const said = mask.said(request.text);
  const lent = request.resources.map((one) => `${one.id}, ${one.name}`);
  const { micros, reading } = await readRequestV1(
    apiKey,
    turn.model,
    [
      ...turn.facts,
      ...request.facts,
      `Recursos para reservar (id, nome): ${lent.join('; ') || 'nenhum'}.`,
      ...linesOf(target!),
    ].join('\n'),
    [
      ...others.map((one) => linesOf(one).join('\n')),
      `Agora: ${request.now}. O professor está na avaliação ${request.part ?? 'nenhuma'}.`,
      ...request.before.map(
        (one) => `Antes, o professor disse: ${mask.before(one.asked)}\nVocê respondeu: ${one.said}`,
      ),
      `Pedido do professor:\n${said}`,
    ].join('\n\n'),
  );
  if (micros)
    await database.executeNative(
      `UPDATE gradebook.assistente_uso SET custo_micros=custo_micros+$2::bigint WHERE dia=${SCHOOL_TODAY_SQL_V1} AND oid=$1::uuid`,
      [person.oid, micros],
    );
  if (!reading) return { state: 'away' };
  // A grade of somebody else is as good as a request that was not understood: none of it is taken.
  const isTheirs = isOfWhoWasSaidV1(reading, said);
  return {
    state: 'read',
    reading: isTheirs ? reading : { ...reading, marks: [], open: null, look: [], unread: '' },
    left: turn.left,
  };
}
