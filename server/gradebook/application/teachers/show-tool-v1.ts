import { z } from 'zod';
import { MEASURES_V1 } from '../../../../shared/teachers/assistant-v1';
import {
  DRAWS_V1,
  FLOWS_V1,
  LOOKS_V1,
  BEGINS_V1,
  readShowV1,
  ROWS_V1,
  TONES_V1,
  type ShowV1,
} from '../../../../shared/teachers/shown-v1';

/*
 * The tool Claude draws a page with (BN-DEC-228): its form, as Claude is told of it, and when and how to use it. What it
 * writes is read by `readShowV1`, here and on the page: a piece out of its form is left out, and the rest stays.
 */
const text = { type: 'string' } as const;
const whole = { type: 'integer' } as const;
const oneOf = (all: readonly string[]) => ({ type: 'string', enum: [...all] }) as const;
const list = <Of extends object>(items: Of) => ({ type: 'array', items }) as const;
const measure = { of: oneOf(MEASURES_V1), part: text };
const condition = {
  type: 'object',
  properties: { ...measure, is: oneOf(['>', '>=', '<', '<=', '=']), value: { type: 'number' } },
  required: ['of', 'is', 'value'],
} as const;
const counted = {
  type: 'object',
  properties: {
    by: oneOf(ROWS_V1),
    ...measure,
    when: oneOf(['', '1', '2', '3', 'year']),
    classes: list(text),
    who: list(text),
    where: list(condition),
    first: oneOf(['most', 'least']),
    top: whole,
    day: whole,
  },
} as const;
const box = {
  type: 'object',
  properties: {
    n: whole,
    after: whole,
    wide: whole,
    size: whole,
    look: oneOf(LOOKS_V1),
    tone: oneOf(TONES_V1),
    icon: text,
    title: text,
    draw: oneOf(DRAWS_V1),
    of: list(text),
    lit: list(text),
    notes: list({ type: 'object', properties: { at: text, text } }),
    text,
    items: list(text),
    rows: list(list(text)),
    ways: list(text),
    many: { type: 'boolean' },
    flow: oneOf(FLOWS_V1),
    has: list({ type: 'object' }),
  },
} as const;
/** A field of it, as Claude is told and as it is read. */
const field = <Name extends keyof ShowV1>(name: Name, form: Record<string, unknown>) =>
  z
    .unknown()
    .optional()
    .meta(form)
    .transform((value): ShowV1[Name] => readShowV1({ [name]: value })[name]);

export const SHOW_V1 = z.object({
  do: z.literal('show'),
  title: field('title', text),
  tone: field('tone', oneOf(TONES_V1)),
  begins: field('begins', oneOf(BEGINS_V1)),
  data: field('data', { type: 'object', additionalProperties: counted }),
  page: field('page', list(box)),
  drop: field('drop', list(whole)),
});

export const ABOUT_SHOW_V1 = `Desenha na tela a página da sua resposta. É sua: você escolhe o que mostrar, em que ordem, de que tamanho, de que cor e o que dizer. É o seu jeito de responder a uma pergunta aberta: como está, por quê, quem eu olho primeiro, compara, explica, me ajuda com isto, me dá uma ideia. students, student e classes ficam para o pedido seco de um dado, e o que cabe numa frase se diz numa frase. Precisa saber antes de afirmar? Leia com study, ou com students e next see, e depois desenhe.
Desenhe como quem conhece este professor e acabou de pensar nisto: uma ideia só, dita logo de cara, e o que a prova. Cada página nasce do pedido e não se parece com a anterior: mude a abertura, a cor, o ritmo e o jeito de mostrar. Não empilhe gráficos; dois ou três bons, com uma frase sua entre eles, valem mais. Três a seis caixas. Fale como colega: o título conclui ("O 8A cansou"), e não anuncia ("Dados do 8A"). Termine com algo a fazer, quando houver.
- data: o que a página conta para você, cada coisa com uma letra, antes de page. by diz o que é cada linha: students (padrão), classes, terms (trimestre a trimestre), parts (a nota em cada avaliação), bands (quantos alunos em cada faixa de 10%) ou lessons (as aulas de um dia: day 0 é hoje, 1 é segunda, 7 é domingo). of é o mesmo de students: sum, missing, share, change (compara a %), mark com part, undone, blank, absences (só as do mês); em classes, below conta quantos estão abaixo e size, quantos são. Ele falou de uma avaliação (a avaliação, o simulado, um trabalho)? É a nota dela, mark com part, e não a soma do trimestre; como ela se espalhou na turma é by students, em dots, porque bands é só do todo. where, first e top são como lá, e where só vale em students ou, para contar quantos em cada turma, em classes com size. who, "8A:4", é de alunos citados. A ordem é de quem tem mais, ou de quem tem menos com first least. Sem when, é o trimestre da tela; avaliação não tem ano.
- page: caixas, uma embaixo da outra. Cada uma pode ter title, text, items (lista), rows (tabela de palavras, a primeira linha é o cabeçalho), icon (um emoji), draw (um desenho de data) e has (outras caixas dentro). Escreva wide, size, look e tone primeiro, e has por último.
- draw, com of a letra de data ("a", ou "a.1" para só a primeira linha): number (um número; "a.n", "a.mean" e "a.1.v" dizem qual), bars, columns, lines (by terms; várias turmas ou alunos dão várias linhas), dots (todos numa régua), ring (parte de um todo), people (um bonequinho para cada um), way (o caminho até o mínimo, com sum), cross (duas letras dos mesmos alunos: a primeira deitada, a segunda em pé), heat (by parts ou terms, com várias classes ou vários who), table (uma coluna para cada letra), faces (fotos com o valor), podium, wall (mosaico de fotos), school (a escola em 3D, com a sala da turma acesa), day (by lessons).
- lit destaca linhas: "1" é a primeira, ou "8A", "8A:4". notes escreve à mão ao lado de uma linha: {at, text}.
- flow diz como as caixas de has ficam: down, side (lado a lado, com wide de 1 a 4 quartos), rail (arrasta para o lado), steps (uma de cada vez, com Próxima), choose (o title de cada uma vira um botão, e a tocada aparece), line (linha do tempo) ou versus (frente a frente).
- ways são as respostas possíveis a uma pergunta sua, em text ou title: o que ele tocar volta a você como fala dele. many deixa marcar várias. Sem title nem text, ways são atalhos para o que ele pode querer depois. Pergunte só o que muda o que você faria.
- look: plain (direto na parede), glass, solid (cor cheia), board (lousa), paper (folha de caderno) ou band (faixa de lado a lado). tone: blue, sky, green, gold, red, violet ou night, pelo peso da notícia; o de cima é o da página. size de 1 a 4; 4 é enorme, e uma por página. begins: title (o título grande vem primeiro), box (a primeira caixa vem antes dele) ou none (sem título à vista: a primeira caixa fala por ele).
- Número e nome são da página, e não seus: escreva a referência, em qualquer texto, também em ways. {8A:4} é o nome do aluno; {a.n}, quantos são (com where, quantos passam nele, mesmo que top mostre menos); {a.all}, de quantos; {a.mean}, a média de todos; {a.1}, a primeira linha (o aluno, a turma); {a.1.v}, o que ela tem, só o número, com % quando é share ou change, e a hora numa aula. A página confere cada um: de quem é, e do que é. Cai a frase com número que não se contou, com o de outro aluno, com a unidade ou o período trocado, com conta de cabeça (metade, o dobro) ou com o lugar do aluno na turma ("o 3º da turma"), e ela diz a você o que caiu. O que o título afirma, leia antes, ou diga com a referência ("{a.1} acendeu a luz vermelha"). **negrito** destaca.
- Você não sabe se o aluno é ele ou ela. Escreva sem gênero ("{8A:4} subiu", "a nota de {8A:4}") ou com a marca que a página troca: {8A:4|ele|ela}, {a.1|sozinho|sozinha}.
- Do aluno e da turma, afirme só o que os dados mostram. Comportamento, motivo, família e sentimento nenhum dado mostra: nada de "está distraído" ou "eles pedem isso desde sexta". Opinião, ideia e incentivo são bem-vindos, e têm cara disso: "vale perguntar o que houve", "eu começaria por aqui", "será que foi o conteúdo?".
- Exemplo, para "quem eu elogio essa semana?": {"title":"{u.1} merece ouvir isso","tone":"green","begins":"box","data":{"u":{"of":"change","classes":["todas"],"top":3}},"page":[{"draw":"podium","of":["u"]},{"size":3,"text":"{u.1} subiu {u.1.v} de um trimestre para o outro. {u.2} e {u.3} vêm junto."},{"look":"paper","title":"Diga assim","text":"Eu vi o seu esforço. Curto, e na frente da turma."}]}
- A página é a resposta inteira: termine nela, com next end. see é só para quando você ainda vai fazer outra coisa; aí a sua última frase é uma só, curta, e não repete o que a página já diz.
- O text de uma caixa com desenho aparece embaixo dele: escreva a conclusão, e não um anúncio com dois-pontos.
- Para mudar a página que está na tela, e não fazer outra: caixas com n (o lugar da que troca) ou after (depois de qual; 0 é no começo), e drop para tirar.`;
