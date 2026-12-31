import { z } from 'zod';
import type { PaperPhotoV1, PaperReadV1 } from '../../../../shared/teachers/paper-v1';
import type { GradebookPostgresTransactionalPortV1 } from '../../persistence/postgres/postgres-database-v1';
import { payAskV1, takeAskV1 } from './asks-v1';
import { enterPortalV1, type PortalPersonV1 } from './portal-v1';

/*
 * The photo of a list of grades, read by Claude (BN-DEC-182). It only writes down what is on the paper: the page finds
 * whose each grade is, and none is saved before the teacher says yes. At the same time, and apart, it says where each
 * line is, for the page to light it.
 */
/** One of the two questions. Its price is in US$ for a million tokens, which is also millionths of a dollar for each
 * one: as they are read, and as they are written. */
type QuestionV1 = {
  model: string;
  price: readonly [read: number, written: number];
  /** How long it may take, and how many times it is asked again when nobody answers. */
  most: { timeout: number; maxRetries: number };
  rules: string;
  asked: string;
};
/** Not the model chosen for the requests: of all that were measured, the one that does not put a grade on the line of
 * another student. It takes 5 s, and 12 at the most that was seen. */
const COPY: QuestionV1 = {
  model: 'claude-opus-5-6',
  price: [4, 20],
  most: { timeout: 20_000, maxRetries: 1 },
  asked: 'Copie a lista desta foto.',
  rules: `Você copia para o computador a foto de uma folha com nomes de alunos e notas. Escreva só o que está na folha, letra por letra e número por número: não corrija, não complete, não calcule e não adivinhe.

Responda só com a tabela, sem nenhuma palavra antes ou depois. Cada linha da folha é uma linha, e as colunas são separadas por uma barra em pé:
número | nome | nota | nota

1. O que está escrito em cima da lista (escola, turma, matéria, trimestre) vem primeiro, cada coisa na sua linha, sem barra.
2. Depois, uma linha com o nome das colunas, como está na folha. Se as colunas não têm nome: Nº | Nome | Nota.
3. Toda linha tem todas as colunas, na ordem da folha. O que está em branco fica em branco: 7 | Ana Souza | | 8,0. Sem número na folha, comece com a barra: | Ana Souza | 8,0
4. A nota é a da linha do aluno. A folha pode estar torta: siga a linha dela de ponta a ponta, sem pular nem repetir nenhum aluno, também os que estão sem nota.
5. Copie a nota como está: 8 | 8,0 | 7.5 | 7½ | 10 | NF | F | faltou | -
6. Nota riscada não vale: escreva a que ficou no lugar dela.
7. Olhe cada algarismo com calma. Se ele pode ser dois (1 ou 7, 5 ou 6, 3 ou 8, 4 ou 9, 0 ou 6), escreva os dois, com "ou" no meio, mesmo que um pareça mais provável: 1,0 ou 7,0. Quem escreveu é que vai dizer qual é. Algarismo que não dá para ler: ?
8. Se há duas listas lado a lado, copie uma inteira e depois a outra.
9. Se a foto não é uma lista de nomes com notas, responda só: NADA`,
};
/** To see where the lines are, a smaller photo and a cheaper model are enough: 4 s, for a quarter of the price. */
const FIND: QuestionV1 = {
  model: 'claude-sonnet-5-6',
  price: [2, 10],
  most: { timeout: 10_000, maxRetries: 0 },
  asked: 'Onde está cada linha?',
  rules: `A foto mostra uma folha com uma lista de alunos e notas. Diga onde cada linha da lista está na foto.

Responda só com isto, uma linha para cada aluno, também os que estão sem nota, de cima para baixo, sem pular nem repetir nenhum:
x1,y1,x2,y2 | primeiro nome

x1,y1 é onde a linha do aluno começa, à esquerda do número ou do nome, e x2,y2 é onde ela termina, à direita da última nota, em pixels da foto, contados do canto de cima à esquerda. y1 e y2 são a altura do meio do que está escrito em cada ponta: numa folha torta, são diferentes.
Copie o primeiro nome como está escrito, letra por letra.
Se há duas listas lado a lado, diga uma inteira e depois a outra. Se a foto não é uma lista de nomes, responda só: NADA`,
};
/** The grades do not wait for their light longer than this. */
const LATE_MS = 1500;

/** The photos as the page sends them, in base64, and room to spare. */
export const PHOTO_MOST_V1 = 3_500_000;
/** As a JPEG begins. */
const jpeg = z.base64().startsWith('/9j/');
export const paperPhotoSchemaV1 = z
  // A page from before the light goes on without it.
  .object({ photo: jpeg, small: jpeg.or(z.literal('')).default('') })
  .strict() satisfies z.ZodType<PaperPhotoV1>;

/** What is said of a photo, and what it cost: also when it cannot be used, for it was declined or cut off. */
type SaidV1 = { cost: number; text: string | null };
const NOTHING: SaidV1 = { cost: 0, text: null };
async function askV1(
  apiKey: string,
  { model, price: [read, written], most, rules, asked }: QuestionV1,
  photo: string,
): Promise<SaidV1> {
  try {
    // Only here: the rest of the Centro starts without the library.
    const { default: Anthropic } = await import('@anthropic-ai/sdk');
    const { content, usage, stop_reason } = await new Anthropic({
      apiKey,
      ...most,
    }).messages.create({
      model,
      max_tokens: 8000,
      system: rules,
      output_config: { effort: 'low' },
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: photo } },
            { type: 'text', text: asked },
          ],
        },
      ],
    });
    const text = content.map((part) => (part.type === 'text' ? part.text : '')).join('');
    return {
      cost: usage.input_tokens * read + usage.output_tokens * written,
      text: stop_reason === 'end_turn' ? text : null,
    };
  } catch (cause) {
    // What failed, and nothing of the photo.
    const { status, name } = cause as Error & { status?: number };
    console.error('photo-away', status ?? name);
    return NOTHING;
  }
}

/** What is written in the photo of a paper: one more of today's requests, and what it cost in the month. */
export async function readPhotoV1(
  database: GradebookPostgresTransactionalPortV1,
  apiKey: string | undefined,
  person: PortalPersonV1,
  { photo, small }: PaperPhotoV1,
): Promise<PaperReadV1> {
  if (!apiKey) return { state: 'off' };
  const asks = await database.transaction(async (tx) => {
    await enterPortalV1(tx, person);
    return takeAskV1(tx, person.oid);
  });
  if ('state' in asks) return asks;
  const copying = askV1(apiKey, COPY, photo);
  const finding = small ? askV1(apiKey, FIND, small) : NOTHING;
  // With nothing read there is nothing to light.
  const late = copying.then(
    ({ text }) =>
      new Promise<SaidV1>((done) => {
        setTimeout(done, text === null ? 0 : LATE_MS, NOTHING);
      }),
  );
  const [{ text, cost: copied }, { text: places, cost: found }] = await Promise.all([
    copying,
    Promise.race([finding, late]),
  ]);
  const cost = copied + found;
  await payAskV1(database, person.oid, cost);
  return text === null
    ? { state: 'away' }
    : { state: 'read', text, places: places ?? '', left: asks.left, cost };
}
