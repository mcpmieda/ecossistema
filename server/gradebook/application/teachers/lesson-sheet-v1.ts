import { z } from 'zod';
import type { AssistantModelV1 } from '../../../../shared/teachers/assistant-v1';
import {
  blocksV1,
  FIGURE_PLACES_V1,
  FIGURE_WIDE_V1,
  LESSON_KINDS_V1,
  LESSON_LINES_V1,
  LESSON_PIECES_V1,
  LESSON_TEXT_V1,
  LESSON_WORTH_V1,
  withChangeV1,
  type LessonAskV1,
  type LessonChangeV1,
  type LessonEventV1,
  type LessonPieceV1,
  type LessonSheetV1,
  type MadeV1,
} from '../../../../shared/teachers/lesson-sheet-v1';
import { mapOfV1 } from '../../../../shared/teachers/maps-v1';
import { chartToldV1, chartWrongV1 } from '../../../../shared/teachers/charts-v1';
import { FIGURE_ADDRESS_V1, FIGURE_WORDS_V1 } from '../../../../shared/teachers/figures-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';
import type { GradebookPostgresTransactionalPortV1 } from '../../persistence/postgres/postgres-database-v1';
import { payAskV1 } from './asks-v1';
import { microsOfV1, MODELS, takeTurnV1, withNamesV1 } from './assistant-v1';
import { marksV1 } from './cloud/cloud-robot-v1';
import { chartSchemaV1, madeSchemaV1, mapSchemaV1 } from './drawing-shapes-v1';
import { LESSON_RULES_V1 } from './lesson-sheet-rules-v1';
import type { PortalPersonV1 } from './portal-v1';

/*
 * The robot writes for a lesson (BN-DEC-200). Claude writes it a piece in each line, and each goes to the page as soon
 * as it is whole and right: what is out of its form does not show, and is asked for once more. No name of a student
 * leaves the school, and of the class only its year and its subject do.
 */
type DatabaseV1 = GradebookPostgresTransactionalPortV1;
/** What goes on after the answer began, with the database open until it ends: also when the page goes. */
export type LaterV1<With = DatabaseV1> = (work: (held: With) => Promise<void>) => void;

/** All of it, also what is asked for once more: a long test takes half a minute. */
const WHOLE_MS = 90_000;
/** More than the longest test there is, so that nothing is paid without an end. */
const TOKENS_MOST = 20_000;
/** Of what was written before it was stopped, by the letters: how many go in one token. */
const LETTERS = 3;

const words = z.string().trim().min(1).max(LESSON_TEXT_V1);
const loose = z.string().trim().max(LESSON_TEXT_V1);
const choices = z
  .array(words)
  .max(4)
  .refine((all) => !all.length || (all.length === 4 && new Set(all).size === 4));
const question = { options: choices, lines: z.number().int().min(0).max(LESSON_LINES_V1) };
const worth = z.number().min(0).max(LESSON_WORTH_V1).optional();
const isRight = ({ options, answer }: { options: readonly string[]; answer: string }) =>
  !options.length || /^[a-d]$/u.test(answer);
const piece = z.union([
  z.object({ is: z.literal('title'), text: words, of: z.enum(LESSON_KINDS_V1), worth }).strict(),
  z.object({ is: z.enum(['section', 'text', 'item']), text: words }).strict(),
  z
    .object({
      is: z.literal('figure'),
      text: loose,
      alt: loose,
      mark: z.string().regex(/^[\da-f]{32}$/u),
      tall: z.number().positive(),
      wide: z.number().min(FIGURE_WIDE_V1.least).max(FIGURE_WIDE_V1.most),
      at: z.enum(FIGURE_PLACES_V1).optional(),
      source: z
        .object({
          page: z.url({ protocol: /^https$/u }).max(FIGURE_ADDRESS_V1),
          isHidden: z.boolean().optional(),
        })
        .strict()
        .optional(),
      made: madeSchemaV1.optional(),
      key: loose.optional(),
    })
    .strict(),
  z
    .object({
      is: z.literal('question'),
      text: words,
      ...question,
      answer: loose,
      why: loose,
      worth,
    })
    .strict()
    .refine(isRight),
]) satisfies z.ZodType<LessonPieceV1>;
const said = z.string().trim().min(1).max(2000);
/** A long sheet, and the conversation until now. */
export const LESSON_MOST_V1 = 250_000;
export const lessonAskSchemaV1 = z
  .object({
    text: said,
    isSpoken: z.boolean(),
    about: z
      .string()
      .regex(/^[1-9]\d{0,9}$/u)
      .nullable(),
    sheet: z
      .array(z.object({ id: z.number().int().min(1).max(1_000_000), piece }).strict())
      .max(LESSON_PIECES_V1)
      .refine((sheet) => new Set(sheet.map(({ id }) => id)).size === sheet.length),
    // A page from before it goes on without it.
    before: z
      .array(z.object({ asked: said, said }).strict())
      .max(12)
      .default([]),
  })
  .strict() satisfies z.ZodType<LessonAskV1>;

const KINDS = { atividade: 'activity', prova: 'test', plano: 'plan', texto: 'text' } as const;
const PLAIN = { secao: 'section', texto: 'text', item: 'item' } as const;
const CALLED = { title: 'titulo', section: 'secao', text: 'texto', item: 'item' } as const;
const PLACES = { over: 'antes', in: 'dentro', under: 'depois' } as const;
const place = z.number().int().min(1).optional();
const at = { n: place, depois: place };
/** A line of Claude's. What it leaves out is what there is none of. */
const LINE = z.discriminatedUnion('t', [
  z.object({
    t: z.literal('titulo'),
    x: words,
    de: z.enum(['atividade', 'prova', 'plano', 'texto']).optional(),
    questoes: z.number().int().min(0).max(LESSON_PIECES_V1).default(0),
    vale: worth,
    ...at,
  }),
  z.object({ t: z.enum(['secao', 'texto', 'item']), x: words, ...at }),
  z.object({
    t: z.literal('questao'),
    x: words,
    op: choices.default([]),
    linhas: question.lines.default(0),
    r: loose.default(''),
    por: loose.default(''),
    vale: worth,
    ...at,
  }),
  z.object({
    t: z.literal('figura'),
    busca: z.string().trim().max(FIGURE_WORDS_V1).default(''),
    desenho: z.string().trim().max(2000).default(''),
    grafico: chartSchemaV1.partial({ title: true, unit: true, hasValues: true }).optional(),
    mapa: mapSchemaV1.partial().required({ of: true }).optional(),
    depois: place,
  }),
  z.object({ t: z.literal('fora'), n: z.number().int().min(1) }),
  z.object({ t: z.literal('fala'), x: words }),
]);
type LineV1 = z.output<typeof LINE>;
function lineV1(said: string): LineV1 | null {
  try {
    return LINE.parse(JSON.parse(said));
  } catch {
    return null;
  }
}
/** The chart, or the map, that a line says; nothing when it cannot be drawn. */
function madeOfV1({ grafico, mapa }: Extract<LineV1, { t: 'figura' }>): MadeV1 | undefined {
  if (mapa) return { is: 'map', ...mapOfV1(mapa.of), ...mapa };
  const chart = grafico && { title: '', unit: '', hasValues: true, ...grafico };
  return chart && !chartWrongV1(chart) ? { is: 'chart', ...chart } : undefined;
}
/** The piece a line is of, in the place of the `old` one; null when there is no right answer in it. */
function pieceV1(
  line: Exclude<LineV1, { t: 'fora' | 'fala' | 'figura' }>,
  old: LessonPieceV1 | undefined,
): LessonPieceV1 | null {
  if (line.t === 'titulo') {
    const before = old?.is === 'title' ? old : { of: 'text' as const, worth: undefined };
    const of = line.de ? KINDS[line.de] : before.of;
    return { is: 'title', text: line.x, of, worth: line.vale || before.worth };
  }
  if (line.t !== 'questao') return { is: PLAIN[line.t], text: line.x };
  const { x: text, op: options, linhas: lines, por: why } = line;
  // "B", "b)" and "b" are the same.
  const answer = options.length ? line.r.toLowerCase().replace(/\)$/u, '') : line.r;
  // Not said again is as it was: taking it off is of the `sheet`.
  const own = line.vale || (old?.is === 'question' ? old.worth : undefined);
  const found = { is: 'question' as const, text, options, lines, answer, why, worth: own };
  return isRight(found) ? found : null;
}
const isQuestion = ({ piece: { is } }: LessonSheetV1[number]) => is === 'question';
/** A piece in the form Claude writes it or, of a figure, what it may know of it; of the question of that `number`. */
function toldV1(one: LessonPieceV1, number: number | null) {
  if (one.is === 'figure') {
    const where = one.at && number ? `${PLACES[one.at]} da questão ${number}` : undefined;
    // Of a chart, and of a map with numbers, it knows them: what is asked about them has to be right.
    const key = one.key && ` (os números são: ${one.key})`;
    const mostra = one.made?.is === 'chart' ? chartToldV1(one.made, true) : one.alt + (key ?? '');
    return { t: 'figura', x: one.text, mostra, onde: where };
  }
  if (one.is !== 'question')
    return { t: CALLED[one.is], x: one.text, ...(one.is === 'title' && { vale: one.worth }) };
  const { text: x, options: op, lines: linhas, answer: r, why: por, worth: vale } = one;
  return { t: 'questao', x, op, linhas, r, por, vale };
}
/** The sheet as Claude wrote it, each piece by its place and a question also by the number the teacher sees. */
function shownV1(sheet: LessonSheetV1, mask: (text: string) => string): string {
  let asked = 0;
  return blocksV1(sheet)
    .flatMap((block) => {
      const isAsked = block.some(isQuestion);
      if (isAsked) asked += 1;
      const number = isAsked ? asked : null;
      return block.map((one) => {
        const line = JSON.stringify(withNamesV1(toldV1(one.piece, number), mask));
        return isQuestion(one) ? `(questão ${number}) ${line}` : line;
      });
    })
    .map((line, index) => `${index + 1}. ${line}`)
    .join('\n');
}

type StudentV1 = { code: string; number: number; name: string };
/** A name after one of these, or before another that is not theirs, is of somebody the lesson is about: "Dom Pedro",
 * "São Paulo", "Cecília Meireles". */
const IN_HISTORY =
  /(?:^|[^\p{L}])(?:dom|d\.|s[aã]o|sant[oa]|rei|rainha|papa|padre|imperador|presidente) $/iu;
const GOES_ON = /^ (?:d[aeo]s? )?\p{Lu}/u;
const namesOf = ({ name }: StudentV1) => plainV1(name).split(/[^a-z]+/u);
/** Takes the names of the students out of a request and of a sheet, and puts them back. One alone is theirs only when
 * it is the first of a student of the teacher's: a lesson is of Vargas, of Machado and of Drummond too. */
const marksOf = (own: readonly StudentV1[], ...others: (readonly StudentV1[])[]) =>
  marksV1([own, ...others], (written, who, before, after) => {
    // More than one of their names.
    if (/\p{L}[^\p{L}]+\p{L}/u.test(written)) return true;
    const word = plainV1(written);
    const isLast = (one: StudentV1) => namesOf(one).includes(word) && namesOf(one)[0] !== word;
    return (
      own.includes(who[0]!) &&
      !who.every(isLast) &&
      !IN_HISTORY.test(before) &&
      !GOES_ON.test(after)
    );
  });

type SchoolV1 = {
  students: readonly (StudentV1 & { classId: number; isHere: boolean })[];
  former: readonly StudentV1[];
  /** The classes of the teacher. */
  own: ReadonlySet<number>;
};
export const marksInV1 = ({ students, former, own }: SchoolV1) =>
  marksOf(
    students.filter(({ classId, isHere }) => isHere && own.has(classId)),
    students,
    former,
  );
/** All in capitals, or with one in each word, nothing tells a name from what is written after it. */
function inSmallV1(text: string): string {
  const words = text.match(/\p{L}{4,}/gu) ?? [];
  const isFlat = words.length > 2 && words.every((word) => /^\p{Lu}/u.test(word));
  return isFlat || !/\p{Ll}/u.test(text) ? text.toLocaleLowerCase('pt-BR') : text;
}
/** A telephone or a document, however it is written; the years of a time line are neither. */
const LONG_NUMBER = /\+?\d(?:[\s().-]*\d){7,}/gu;
const YEARS = /^(?:(?:1\d|20)\d\d\D*)+$/u;
/** What may be asked of somebody out of the school: a text with no name of a student in it, and no number of anybody. */
export function withoutNamesV1(text: string, school: SchoolV1): { words: string; isCut: boolean } {
  const masked = marksInV1(school).all(false)(inSmallV1(text));
  const open = masked
    .replace(/\{P[\d-]+\}/gu, ' ')
    .replace(LONG_NUMBER, (number) => (YEARS.test(number) ? number : ' '));
  return { words: open.replace(/\s+/gu, ' ').trim(), isCut: open !== masked };
}

/** "7º ano, Matemática", of the class in sight or, without it, of each that the teacher has. */
export function aboutV1(
  taught: readonly { id: string; code: string; subject: string }[],
  about: string | null,
): string {
  const yearOf = (code: string) => (/^\d/u.test(code) ? `${code[0]}º ano` : code);
  const of = taught.find(({ id }) => id === about);
  if (of) return `Turma na tela: ${yearOf(of.code)}, ${of.subject}.`;
  const all = new Set(taught.map(({ code, subject }) => `${yearOf(code)}, ${subject}`));
  return `Nenhuma turma na tela. O professor dá: ${[...all].join('; ')}.`;
}

type WrittenV1 = { micros: number; end: string | null };
/** Asks Claude once, by these rules, and gives each line of it as it comes. What it cost is known also when it was
 * stopped. */
export async function writtenV1(
  apiKey: string,
  chosen: AssistantModelV1,
  { rules, request }: { rules: string; request: string },
  onLine: (line: string) => void,
  signal: AbortSignal,
): Promise<WrittenV1> {
  const { id: model, input, again, output, ...more } = MODELS[chosen];
  // Only here: the rest of the Centro starts without the library.
  const { default: Anthropic } = await import('@anthropic-ai/sdk');
  const stream = new Anthropic({ apiKey, timeout: WHOLE_MS, maxRetries: 1 }).beta.messages.stream(
    {
      ...more,
      model,
      max_tokens: TOKENS_MOST,
      betas: ['server-side-fallback-2026-07-01'],
      system: rules,
      // More than for a request: it works each question out before it writes it.
      output_config: { effort: 'medium' },
      messages: [{ role: 'user', content: request }],
    },
    { signal },
  );
  let letters = 0;
  let rest = '';
  try {
    for await (const event of stream) {
      if (event.type !== 'content_block_delta' || event.delta.type !== 'text_delta') continue;
      letters += event.delta.text.length;
      const lines = (rest + event.delta.text).split('\n');
      rest = lines.pop()!;
      lines.forEach(onLine);
    }
    onLine(rest);
    const { usage, stop_reason: end } = await stream.finalMessage();
    return { micros: microsOfV1({ input, again, output }, usage), end };
  } catch (cause) {
    // What failed, and nothing of the request.
    const { status, name } = cause as Error & { status?: number };
    console.error('lesson-away', status ?? name);
    const usage = stream.currentMessage?.usage;
    if (!usage) return { micros: 0, end: null };
    const output_tokens = Math.max(usage.output_tokens, Math.ceil(letters / LETTERS));
    return { micros: microsOfV1({ input, again, output }, { ...usage, output_tokens }), end: null };
  }
}

/** Reads what Claude writes into the sheet: each line that is right is told, and what is not is kept to be asked for
 * again. The numbers it says are of the sheet as it was `shown`. */
function readerV1(
  shown: LessonSheetV1,
  back: (text: string) => string,
  tell: (event: Exclude<LessonEventV1, { do: 'end' | 'say' }>) => void,
) {
  let sheet = shown;
  let next = Math.max(0, ...shown.map(({ id }) => id));
  const lost: string[] = [];
  let said = '';
  let questions: number | null = null;
  /** Two that go after the same piece stay in the order they came. */
  const lastAfter = new Map<number, number>();
  const change = (one: LessonChangeV1) => {
    sheet = withChangeV1(sheet, one);
    tell(one);
  };
  /** The piece it is put beside, or the last one there is; in a question, before its answers. */
  const finds = (line: Extract<LineV1, { t: 'figura' }>): boolean => {
    const { busca, desenho, depois } = line;
    const beside = depois ? shown[depois - 1] : sheet.at(-1);
    const made = madeOfV1(line);
    const text = (made && JSON.stringify(made)) || desenho || busca;
    if (!beside || !text) return false;
    const isAsked = beside.piece.is === 'question';
    const at = isAsked ? 'in' : undefined;
    tell({ do: 'find', text, isDrawn: desenho !== '', made, beside: beside.id, at });
    return true;
  };
  /** The title is changed, and never taken out: without it the sheet has no name. */
  const leaves = (old: LessonSheetV1[number] | undefined): boolean => {
    if (old && old.piece.is !== 'title') change({ do: 'drop', id: old.id });
    return old !== undefined;
  };
  /** False when it is of no piece there is, or has no right answer. */
  const take = (line: LineV1): boolean => {
    if (line.t === 'fala') {
      said = line.x;
      return true;
    }
    if (line.t === 'figura') return finds(line);
    // With nothing on the page there is no number to speak of: whatever comes is new.
    const old = shown.length && line.n ? shown[line.n - 1] : undefined;
    if (shown.length && line.n && !old) return false;
    if (line.t === 'fora') return leaves(old);
    // It is the teacher's: Claude does not see it, and only takes it out.
    if (old?.piece.is === 'figure') return false;
    const found = pieceV1(line, old?.piece);
    if (!found) return false;
    if (line.t === 'titulo' && !shown.length) questions = line.questoes;
    const place = (!old && line.depois && shown[line.depois - 1]?.id) || null;
    const after = place && (lastAfter.get(place) ?? place);
    const id = old?.id ?? ++next;
    if (place) lastAfter.set(place, id);
    change({ do: 'put', id, after, piece: found });
    return true;
  };
  return {
    onLine(line: string) {
      const json = line.trim();
      // Anything around the pieces is of nobody.
      if (!json.startsWith('{')) return;
      const found = lineV1(json);
      // A name that nobody has cannot be put back.
      const named = found && withNamesV1(found, back);
      if (!named || /\{P\d/u.test(JSON.stringify(named)) || !take(named)) lost.push(json);
    },
    sheet: () => sheet,
    said: () => said,
    lost,
    questions: () => questions,
  };
}

/** The sheet of a request, as it is written, a line of JSON for each thing that comes of it: one more of today's
 * requests, and what it cost in the month. */
export async function writeLessonV1(
  database: DatabaseV1,
  apiKey: string | undefined,
  person: PortalPersonV1,
  asked: LessonAskV1,
  later: LaterV1,
): Promise<ReadableStream<Uint8Array>> {
  const encoder = new TextEncoder();
  const bytesOf = (event: LessonEventV1) => encoder.encode(`${JSON.stringify(event)}\n`);
  const only = (event: LessonEventV1) => new Response(bytesOf(event)).body!;
  if (!apiKey) return only({ do: 'end', state: 'off' });
  const turn = await takeTurnV1(database, person, asked.about);
  if ('state' in turn)
    return only(turn.state === 'over' ? { do: 'end', ...turn } : { do: 'end', state: 'off' });

  const { all, inFile, back } = marksInV1(turn);
  const about = aboutV1(turn.taught, asked.about);
  const earlier = asked.before.map(
    (one) => `Professor: ${all(asked.isSpoken)(one.asked)}\nVocê: ${inFile(one.said)}`,
  );
  const wish = [
    earlier.length && `A conversa até aqui:\n${earlier.join('\n')}`,
    `Pedido do professor:\n${all(asked.isSpoken)(asked.text)}`,
  ]
    .filter(Boolean)
    .join('\n\n');
  const onPage = (sheet: LessonSheetV1) =>
    sheet.length && `A folha que está na tela:\n${shownV1(sheet, inFile)}`;
  const requestOf = (...parts: (string | 0 | false)[]) => parts.filter(Boolean).join('\n\n');

  const stop = new AbortController();
  let isGone = false;
  const write = async (
    tell: (event: LessonEventV1) => void,
  ): Promise<Extract<LessonEventV1, { do: 'end'; state: 'written' | 'away' }>> => {
    const ask = async (request: string, reader: ReturnType<typeof readerV1>) =>
      writtenV1(
        apiKey,
        turn.model,
        { rules: LESSON_RULES_V1, request },
        reader.onLine,
        stop.signal,
      );
    /** Asked for once, also when what is missing is asked for again. */
    const found = new Set<string>();
    const tellOnce: typeof tell = (event) => {
      if (event.do === 'find' && found.has(event.text)) return;
      if (event.do === 'find') found.add(event.text);
      tell(event);
    };
    const first = readerV1(asked.sheet, back, tellOnce);
    let { micros, end } = await ask(requestOf(about, onPage(asked.sheet), wish), first);
    let sheet = first.sheet();
    const many = first.questions() ?? 0;
    const isShort = () => sheet.filter(isQuestion).length < many;
    let isWhole = end === 'end_turn' && !first.lost.length && !isShort();
    // Cut off, or with something out of its form: only what is missing is asked for, once.
    if (!isWhole && end !== null && end !== 'refusal') {
      const second = readerV1(sheet, back, tellOnce);
      const lost = first.lost.join('\n');
      const missing = requestOf(
        about,
        onPage(sheet),
        wish,
        'Você já escreveu a folha acima para este pedido, e faltou uma parte. Mande só o que falta, cada peça com "n" ou "depois", e nenhuma "fala".',
        lost && `Estas linhas não entraram, porque estão fora do formato:\n${lost}`,
        isShort() && `São ${many} questões, e a folha tem ${sheet.filter(isQuestion).length}.`,
      );
      const more = await ask(missing, second);
      micros += more.micros;
      end = more.end;
      sheet = second.sheet();
      isWhole = end === 'end_turn' && !second.lost.length && !isShort();
    }
    if (first.said()) tell({ do: 'say', line: first.said() });
    const isAnything = first.said() !== '' || sheet !== asked.sheet;
    const state = end === null || !isAnything ? 'away' : 'written';
    return { do: 'end', state, isWhole, left: turn.left, cost: micros };
  };
  return new ReadableStream<Uint8Array>({
    start(control) {
      const tell = (event: LessonEventV1) => {
        if (!isGone) control.enqueue(bytesOf(event));
      };
      later(async (open) => {
        const late = setTimeout(() => stop.abort(), WHOLE_MS);
        try {
          const end = await write(tell);
          await payAskV1(open, person.oid, end.cost).catch((cause: Error) =>
            console.error('lesson-unpaid', cause.name),
          );
          tell(end);
        } finally {
          clearTimeout(late);
          if (!isGone) control.close();
        }
      });
    },
    // The page went: nobody reads the rest, and what was written is still paid.
    cancel() {
      isGone = true;
      stop.abort();
    },
  });
}
