import { z } from 'zod';
import type { PaperPhotoV1, PaperReadV1 } from '../../../../shared/teachers/paper-v1';
import type { GradebookPostgresTransactionalPortV1 } from '../../persistence/postgres/postgres-database-v1';
import { payAskV1, takeAskV1 } from './asks-v1';
import { enterPortalV1, type PortalPersonV1 } from './portal-v1';

/*
 * The photo of a list of grades, copied by Claude (BN-DEC-182). It only writes down what is on the paper: the page finds
 * whose each grade is, and none is saved before the teacher says yes. The model is not the one chosen for the requests:
 * of all that were measured, it is the one that does not put a grade on the line of another student.
 */
const MODEL = 'claude-opus-5-6';
/** In US$ for a million tokens, which is also millionths of a dollar for each one. */
const [READ, WRITTEN] = [4, 20];
/** It takes 5 s, and 12 at the most that was seen. */
const TOO_LONG_MS = 20_000;
/** The photo as the page sends it, in base64, and room to spare. */
export const PHOTO_MOST_V1 = 3_000_000;
/** As a JPEG begins. */
export const paperPhotoSchemaV1 = z
  .object({ photo: z.base64().startsWith('/9j/') })
  .strict() satisfies z.ZodType<PaperPhotoV1>;

const RULES = `Você copia para o computador a foto de uma folha com nomes de alunos e notas. Escreva só o que está na folha, letra por letra e número por número: não corrija, não complete, não calcule e não adivinhe.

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
9. Se a foto não é uma lista de nomes com notas, responda só: NADA`;
const ASKED = 'Copie a lista desta foto.';

/** What is written in a photo, and what it cost: also when it cannot be used, for it was declined or cut off. */
async function copyV1(apiKey: string, photo: string) {
  try {
    // Only here: the rest of the Centro starts without the library.
    const { default: Anthropic } = await import('@anthropic-ai/sdk');
    const client = new Anthropic({ apiKey, timeout: TOO_LONG_MS, maxRetries: 1 });
    const { content, usage, stop_reason } = await client.messages.create({
      model: MODEL,
      max_tokens: 8000,
      system: RULES,
      output_config: { effort: 'low' },
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: photo } },
            { type: 'text', text: ASKED },
          ],
        },
      ],
    });
    const text = content.map((part) => (part.type === 'text' ? part.text : '')).join('');
    return {
      cost: usage.input_tokens * READ + usage.output_tokens * WRITTEN,
      text: stop_reason === 'end_turn' ? text : null,
    };
  } catch (cause) {
    // What failed, and nothing of the photo.
    const { status, name } = cause as Error & { status?: number };
    console.error('photo-away', status ?? name);
    return { cost: 0, text: null };
  }
}

/** What is written in the photo of a paper: one more of today's requests, and what it cost in the month. */
export async function readPhotoV1(
  database: GradebookPostgresTransactionalPortV1,
  apiKey: string | undefined,
  person: PortalPersonV1,
  { photo }: PaperPhotoV1,
): Promise<PaperReadV1> {
  if (!apiKey) return { state: 'off' };
  const asks = await database.transaction(async (tx) => {
    await enterPortalV1(tx, person);
    return takeAskV1(tx, person.oid);
  });
  if ('state' in asks) return asks;
  const { cost, text } = await copyV1(apiKey, photo);
  await payAskV1(database, person.oid, cost);
  return text === null ? { state: 'away' } : { state: 'read', text, left: asks.left, cost };
}
