import { z } from 'zod';
import {
  MEASURES_V1,
  SEAT_WAYS_V1,
  type ActionV1,
  type AssistantActionV1,
  type AssistantCallV1,
} from '../../../../shared/teachers/assistant-v1';
import { LESSON_KINDS_V1 } from '../../../../shared/teachers/lesson-sheet-v1';
import { chartSchemaV1, mapSchemaV1 } from './drawing-shapes-v1';
import { ABOUT_FILES_V1, FILES_V1 } from './cloud/files-tool-v1';
import { ABOUT_SHOW_V1, SHOW_V1 } from './show-tool-v1';

/*
 * What the robot of the teachers' portal can do (BN-DEC-213): each tool of Claude is an action of the page, which does it
 * as the teacher would, and tells what came of it. A new one is an entry here, with when it is for, and what the page
 * does with it (`readAction` and `obeyed`). They are the same in every request of every teacher, as the rules are, and
 * nothing of a person, a class or a day goes in them.
 */
/** Of Claude's own call, where what it leaves out is what was not said. */
const or = <Kind extends z.ZodType, Empty>(kind: Kind, empty: Empty) =>
  kind.nullish().transform((value): z.output<Kind> | Empty => value ?? empty);
const words = or(z.string(), '');
const whole = or(z.number(), 0);
const flag = or(z.boolean(), false);
const floor = or(z.enum(['', 'cima', 'baixo']), '' as const).catch('');
// A page from before this field, and Claude with another measure there, ask for the whole of them.
const justAbsences = or(z.enum(['', 'absences']), '' as const).catch('');
const list = <Kind extends z.ZodType>(kind: Kind) => or(z.array(kind), []);
const WHENS = ['', '1', '2', '3', 'year'] as const;
const when = or(z.coerce.string().meta({ enum: WHENS }).pipe(z.enum(WHENS)), '' as const);
const first = or(z.enum(['most', 'least']), 'most' as const);
/** One that is not in the calendar is asked for, as if it had not been said. */
const isDay = (value: string) => value === '' || z.iso.date().safeParse(value).success;
const day = or(z.string().refine(isDay), '').catch('');
const dayIfAny = or(z.string().refine(isDay), undefined).catch(undefined);
const measure = { of: z.enum(MEASURES_V1), part: words };

/** Until the page asked no more which of the two it was, a `doubt` was told too. */
const written = or(z.enum(['', ...LESSON_KINDS_V1]), '' as const).catch('');
const KINDS = {
  students: z.object({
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
  student: z.object({
    do: z.literal('student'),
    who: list(z.string()),
    when,
    part: words,
    of: justAbsences,
    open: flag,
  }),
  classes: z.object({
    do: z.literal('classes'),
    classes: list(z.string()),
    when,
    ...measure,
    first,
    why: flag,
    open: flag,
  }),
  lessons: z.object({ do: z.literal('lessons'), day: whole, class: words, rooms: flag, floor }),
  rooms: z.object({ do: z.literal('rooms'), classes: list(z.string()), floor }),
  study: z.object({
    do: z.literal('study'),
    classes: list(z.string()),
    who: list(z.string()),
    when,
  }),
  look: z.object({ do: z.literal('look') }),
  note: z.object({ do: z.literal('note'), text: z.string() }),
  open: z.object({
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
  touch: z.object({ do: z.literal('touch'), n: whole, text: words }),
  press: z.object({
    do: z.literal('press'),
    button: z.enum(['historico', 'sorteio', 'umporum', 'avisos']),
  }),
  move: z.object({
    do: z.literal('move'),
    to: z.enum(['down', 'up', 'start', 'end', 'back', 'close']),
    little: flag,
  }),
  grade: z.object({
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
    classes: or(z.array(z.string()), undefined),
    // The page's own, of what the teacher touched.
    exact: or(z.boolean(), undefined),
  }),
  activity: z.object({
    do: z.literal('activity'),
    classes: list(z.string()),
    when,
    name: words,
    ideas: list(z.string()),
    max: whole,
    from: day,
    to: day,
  }),
  lesson: z.object({
    do: z.literal('lesson'),
    of: written,
    title: or(z.string(), undefined),
    wish: or(z.string(), undefined),
    classes: or(z.array(z.string()), undefined),
    empty: or(z.boolean(), undefined),
  }),
  sheet: z.object({
    do: z.literal('sheet'),
    title: words,
    put: list(
      z.object({
        n: whole,
        after: whole,
        is: or(z.enum(['section', 'text', 'item', 'question', 'figure']), 'question' as const),
        text: words,
        options: list(z.string()),
        lines: whole,
        answer: words,
        worth: or(z.number(), undefined),
        figure: or(
          z.object({
            at: or(z.enum(['', 'before', 'inside', 'after']), undefined),
            wide: or(z.number(), undefined),
            alt: or(z.string(), undefined),
            file: or(z.number(), undefined),
            same: or(z.number(), undefined),
            find: or(z.string(), undefined),
            draw: or(z.string(), undefined),
            chart: or(
              chartSchemaV1.partial().extend({ out: z.array(z.string()).optional() }),
              undefined,
            ),
            map: or(mapSchemaV1.partial(), undefined),
            source: or(z.enum(['', 'show', 'hide']), undefined),
          }),
          undefined,
        ),
      }),
    ),
    drop: list(z.number()),
    columns: or(z.number(), undefined),
    space: or(z.enum(['', 'tight', 'usual', 'wide']), undefined),
    key: or(z.enum(['', 'show', 'hide']), undefined),
    worth: or(z.number(), undefined),
    back: or(z.number(), undefined),
  }),
  files: FILES_V1,
  choose: z.object({ do: z.literal('choose'), n: z.number() }),
  seat: z.object({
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
  book: z.object({
    do: z.literal('book'),
    wish: words,
    day: whole,
    date: dayIfAny,
    class: words,
    gives: flag,
  }),
  save: z.object({ do: z.literal('save') }),
  drop: z.object({ do: z.literal('drop') }),
  undo: z.object({ do: z.literal('undo') }),
  aloud: z.object({ do: z.literal('aloud'), on: flag }),
  show: SHOW_V1,
  ask: z.object({ do: z.literal('ask'), line: z.string(), choices: list(z.string()) }),
  say: z.object({ do: z.literal('say'), line: z.string() }),
} as const satisfies {
  [Do in AssistantActionV1['do']]: z.ZodType<ActionV1<Do>> & { shape: { do: z.ZodLiteral<Do> } };
};
type KindV1 = keyof typeof KINDS;
export const actionSchemaV1: z.ZodType<AssistantActionV1> = z.union(Object.values(KINDS));

/** What each is for. An answer needs no tool: it is what Claude says at the end. */
const ABOUT: Readonly<Record<Exclude<KindV1, 'say'>, string>> = {
  students: `Quais, quantos ou a ordem dos alunos: a página calcula, mostra a lista e responde.
- of, o que comparar: sum (os pontos), missing (os pontos que faltam para o mínimo; 0 é quem já tem), below (1 é quem está abaixo da média no que já foi avaliado, 0 é quem está na média), share (o aproveitamento, em %), change (quanto o aproveitamento mudou desde o trimestre anterior), mark (a nota de uma avaliação), undone (avaliações que não fez), blank (notas que falta lançar), absences (as faltas do mês). Só com a recuperação final aberta ou fechada, como o ano terminou, cada um 1 ou 0: recovery (ficou de recuperação final), passed (aprovado, com ou sem ela), failed (reprovado), pending (aguarda nota nela), missed (não foi fazer); e final, os pontos do ano depois dela.
- part: a avaliação, como ele a chamou, quando fala de uma. where: as condições, que valem juntas. first: quem vem primeiro. top: quantos ele pediu. open: true só quando ele quer abrir ou ver na tela.
- "Abaixo", "no vermelho", "precisa de ajuda" é missing com below = 1. "Na média", "nota azul" é sum com below = 0. "Quase passando" é missing, least, com missing maior que 0 e até 2. "Passou", "reprovou", "ficou de recuperação" é final, com passed, failed ou recovery = 1. "Não fez a prova" é undone maior que 0 com part "prova"; "sem nota", "falta lançar", é blank. "Maior nota" sem avaliação é sum.`,
  student:
    'Como está, quanto falta ou que nota tirou cada aluno citado. of é absences quando ele só quer saber das faltas. open abre o cartão do aluno: true sempre que ele pede para ver, mostrar ou abrir.',
  classes:
    'Como está uma turma, a média dela, ou qual está melhor ou pior. of como em students; size diz quantas turmas ele tem, quais são e quantos alunos há em cada uma; blank diz o que falta lançar; final, quantos passaram e reprovaram. why é true quando ele quer o motivo.',
  lessons:
    'Aula e horário dele, também em dia sem aula. day vai de 1 (segunda) a 7 (domingo); 0 é a semana ou a próxima aula. rooms é true quando ele pergunta em que sala é. floor é "baixo" para o porão, que é como ali chamam as salas de baixo (7 e 8), e "cima" para as outras.',
  rooms:
    'Em que sala da escola fica cada turma dele; com floor, quais ficam no porão ("baixo") ou em cima.',
  study:
    'Lê as notas para você pensar ou usar: aluno por aluno, com cada avaliação, as faltas e como o ano terminou. Use antes de dar conselho, comparar o que as outras ferramentas não comparam, copiar ou mudar notas que já existem. who são os alunos; sem eles, as turmas em classes.',
  look: 'Lê tudo o que está escrito na tela agora: histórico, calendário, janela, mapa, aviso. Use para saber o que há ali, responder sobre isso ou conferir se o que você fez deu certo.',
  open: 'Abre uma página, uma turma, um trimestre (4 é a recuperação final; 5, o ano inteiro), um dia da agenda ou um jeito de ver a sala: ajuda, quem precisa; falta, quem está sem nota; regua, todos numa régua de pontos. Páginas: hoje, sala, mapa (lugares da sala), notas (tabela), semana (agenda e reservas), calendario (o ano em meses: feriados, sábados letivos, atividades), nuvem (os arquivos dele), folha (o Laboratório, onde está o que você escreveu para a aula), escola (em 3D). day, como 2027-03-12, vai com page semana. O Ano mostra, de cada aluno, a soma, quanto falta e a situação. line é o que dizer ao abrir.',
  touch:
    'Toca no que está em <tela>, pelo número, como ele faria com o dedo: aba, filtro, histórico, janela, opção, próxima semana. Num campo, text é o que escrever nele. Apagar e sair a página pergunta antes, sozinha. line é o que dizer quando der certo. Nota, atividade nova, reserva e lugares têm ferramenta própria, mais certa.',
  press:
    'Abre, de qualquer página: historico (quem mudou cada nota da turma), sorteio (sorteia um aluno), umporum (lançar as notas aluno por aluno) ou avisos (os avisos da escola). line é o que dizer quando der certo.',
  move: 'Rola e fecha: down (mostra o resto), up, start (o começo), end (o fim), back (a página de antes), close (fecha a resposta ou o cartão). little é true para só um pouco.',
  grade: `Prepara as notas que ele mandou lançar, corrigir ou apagar. A página põe cada uma no lugar, mostra o que havia antes e pergunta: nada é gravado aqui.
- marks: uma por aluno. "Não fez", "faltou", "NF" é "NF"; apagar a que existe é "apagar". rest é a nota do "resto", dos "outros" ou de "todos", sem contar quem foi citado; all é true quando ele diz todos ou a turma toda, e false quando é só quem ainda não tem nota; except, quem fica de fora.
- class, part e when só quando ele ou a conversa disseram. Uma avaliação em cada chamada.
- A nota vai no trimestre que está na tela. Se é de outro, ou se o da tela está fechado, abra antes o certo, com open. Com o Ano na tela, mande assim mesmo: a página põe no trimestre que recebe notas, e diz isso.
- A mesma nota em mais de uma turma vai numa chamada só, e nunca uma por turma: rest com a nota, marks vazio e, em classes, as turmas que ele disse ou ["todas"] ("todas as minhas turmas", "a escola toda", "em todas"). Com uma turma na tela, "todo mundo" é ela, e classes fica vazio; sem nenhuma, a página pergunta.
- Com "Notas que esperam o sim" ou "Notas que ele acabou de gravar", a correção é delas: quem não era vai com "tirar", e quem era, com a nota. "Também" só acrescenta.
- Nota que depende de outra ("a mesma do {8A:4}", "mais meio ponto", "arredonda"): leia com study, calcule e mande a nota final de cada um.
- Faltou a nota ou o aluno, ou o nome não foi entendido: não adivinhe. Mande o trecho em doubt, sem marks.`,
  activity: `Prepara a coluna onde entra a nota de um trabalho, ou muda o cartão dela que está aberto. Só quando ele fala de nota, de quanto vale e de que dia, de lançar, "pra eu dar nota", do diário. Fazer, montar, criar ou escrever algo sobre um assunto, com título, questões, texto ou o ano da turma, é lesson: é o papel que o aluno responde, e não a coluna. Se ele não disse nada que mostre qual das duas é, pergunte, como está em lesson. A página mostra o cartão, pergunta o que faltar e só grava com o sim dele.
- name: só o nome, como ele disse. max: quantos pontos vale. from e to: os dias, como 2027-03-15, contados pela data de "Agora"; um dia só vai em from, e um período vai inteiro: "semana que vem" é de segunda a sexta dela. O que ele não disse fica vazio.
- Com "Cartão aberto na tela", o pedido quase sempre corrige o cartão: preencha só o que muda; em classes, todas as turmas que ficam. Se ele pede ideia de nome, ponha três ou quatro em ideas, curtos, sobre o assunto, para 6º a 9º ano. Não quer o nome que está lá: name "apagar". Letras ditas uma a uma são uma palavra soletrada.
- A prova, o simulado e a paralela já existem e não se criam. Uma atividade que já existe se muda em Notas, em "Mudar a atividade", com touch.
- "Cria uma atividade chamada Leitura valendo 5 pra sexta" é aqui: o nome não é o que escrever. Com assunto ("sobre crase") é lesson, mesmo com valor e dia, e a coluna vem depois.`,
  lesson: `Inventa o que vai para a aula, numa folha que aparece na tela e vai para a Nuvem dele: questões novas, um texto, um plano, ou mudanças que pedem criar ("mais difícil", "troca a 3 por outra", "põe mais duas"). Quem escreve é outra IA, que recebe a conversa: não escreva as questões nem pergunte quantas são.
- of: test (prova, simulado), activity (atividade, lista, exercícios, questões), plan (plano de aula) ou text (texto de leitura) começam uma folha nova. Com uma folha aberta, mudar ou continuar o que está nela é of vazio.
- Folha aberta só com o título está esperando o conteúdo: "monta uma atividade de...", "faz uma prova sobre...", "dez questões de..." é para escrever nela, com of vazio e o título que ela tem. Não pergunte o título, nem comece outra.
- Folha ou coluna de nota? "Atividade", "avaliação" e "trabalho" são as duas coisas, e quem decide é o que ele disse, agora ou antes, e não a tela. Com assunto, título, questões, texto, papel ou Laboratório é aqui, mesmo que diga quanto vale. Com valor, dia, nota ou diário, e nada do que escrever, é activity. Sem nada disso ("cria uma atividade", "nova atividade", "faz um trabalho pro 7C"), não escolha por ele: ask, "É a coluna de atividade, para lançar nota, ou uma atividade de sala, no Laboratório?", com "Criar a coluna de atividade, em Notas" e "Fazer a atividade de sala, no Laboratório" em choices, e a turma em cada uma, se ele disse. Com folha ou cartão aberto, é deles que ele fala: não pergunte. Prova e lista de exercícios são sempre aqui.
- O assunto só ele sabe. Folha nova, e ele não disse sobre o que é, nem há isso na conversa, no título ou num arquivo? Não invente: ask, "Sobre qual assunto?", com três temas da matéria e do ano da turma em choices, cada um um pedido inteiro ("Atividade de sala sobre crase, para o 7C"). O nome da matéria e um título como "I ATIVIDADE DE PORTUGUÊS" não são assunto. Se ele responde que tanto faz ou que você escolhe, escolha e escreva. Mudar a que já está escrita não precisa de assunto.
- classes: as turmas de que ele falou, como na lista dele; um ano ("pro nono") são todas as dele daquele ano. Vazio, a da tela.
- empty: true quando ele quer só o papel com o título, sem conteúdo, ou respondeu só o título de uma folha em branco. Folha nova feita a partir de um arquivo (a paralela, a adaptada)? Leia o arquivo, comece com empty e next see, e escreva nela com sheet, tudo no mesmo pedido.
- Querer de volta o que já estava é undo, e nunca aqui.
- wish: o pedido inteiro do que escrever, com as palavras dele, quando a última fala sozinha não diz tudo: ele respondeu ao título, falou "aquilo de antes", mudou de ideia. Senão, vazio.
- title: só o nome, limpo, quando ele disse um, agora ou antes, ou escolheu uma das opções (copie a opção). Se não disse, vazio, e não pergunte: a página põe o título da escola, começa a escrever e avisa que dá para trocar.
- Recado ou bilhete, só quando ele dita o que escrever, e é text; sem isso, e também relatório sobre um aluno, é com a secretaria.`,
  sheet: `Escreve na folha o que ele ditou, com as palavras dele, ou arruma o que já está nela, pelo número da peça em "A folha". Sem folha aberta, começa uma. Tudo tem Desfazer.
- "Digita aí: questão 1, o que é...", "escreve no quadro", "põe um texto antes", "muda a b para...", "apaga essa questão" são aqui. O que é para inventar é lesson.
- title: o título novo, só o nome, sem o resto da frase. Título se muda, e não se apaga. "Salva com o nome X" é aqui: o arquivo tem sempre o nome do título, e vai sozinho para a Nuvem.
- put: cada peça. n é o número da que muda, e 0 é uma nova. after é a peça depois da qual ela fica: numa nova, 0 é no fim; numa que já existe, muda ela de lugar, e 0 a deixa onde está. Para só mudar de lugar, mande n e after, sem mais nada: "põe a 5 no começo" é ela depois do título, e trocar duas de lugar são as duas. Duplicar é uma nova, depois da primeira. is: question, section (um subtítulo), text ou item. text, sem o número da questão, que a página põe. Numa questão de marcar, options são as quatro alternativas, sem a letra, e answer é a letra certa: se ele não disse, resolva. Nas outras, lines são as linhas para responder. Na peça que muda, o que fica vazio continua como está.
- Figura é uma peça como as outras, com is figure: sai com drop, e vai junto quando a questão dela anda ou sai. O lugar dela são dois campos: after, a peça de referência (numa questão, 0 é a última, também a que você pôs nesta chamada), e figure.at, onde ela fica ali: inside, entre o enunciado e a resposta, que é o normal; before, antes da peça; after, depois dela. Mudar de lugar é n com esses dois. figure.wide é a largura em centímetros ("menor" é uns 3/4 da que está lá, e "maior", 4/3), até a da coluna. text é a legenda, e "apagar" a tira. figure.alt é o que ela mostra, só se ele disse.
- Qual é a figura, numa nova ou numa que troca a que está lá (n): figure.file, o número da imagem em "Arquivos" (ele falou de uma que está na Nuvem? find antes, com next see); figure.same, o número da peça que já tem essa figura, para repetir; figure.draw, o que desenhar; ou figure.find, as palavras para procurar na internet, como se procura ("ciclo da água desenho", "tirinha da Mafalda sobre leitura", "mapa do relevo da Bahia"), sem nome de aluno: a página mostra seis, e ele toca na que quer. Ele só disse "uma figura"? O draw ou o find sai do que a questão ou a folha diz. draw é para o que se faz com formas simples (figura geométrica com as medidas, reta numérica, linha do tempo, esquema, ciclo, objeto, bicho de traço): diga tudo o que o desenho tem de mostrar, e o que fica em branco para o aluno. Quem desenha é outra IA, em uns segundos. Numa figura que já é desenho seu (n), draw é só o que muda nela: "aumenta o triângulo", "escreve base embaixo", "muda a cor do sol". Foto, pessoa, lugar, obra e tirinha são find. figure.chart é gráfico, a partir dos números que ele ditou ou que você propõe: kind é bars, line, pie (setores) ou pictures (pictograma); rows, uma linha para cada nome, com value; unit, do que são os números; hasValues false deixa o aluno ler no eixo. Novo, a tabela aparece para ele conferir antes de entrar. Num que já existe (n), mande só o que muda: "a barra de março é 12" é rows com março, e as que saem vão em out; na mesma vez, acerte as questões e as respostas que dependem desses números, porque gabarito que não bate com o gráfico é erro grave. figure.map é mapa de contorno verdadeiro: of diz qual (bahia, brasil, um continente, mundo); names é all (com nomes), none (sem, para o aluno preencher) ou numbers; mark, os únicos lugares com nome ou número, também capitais e cidades da Bahia; paint, os pintados, por nome do lugar ou da região; regions, uma cor por região ou continente; cities, as capitais. Num que já existe (n), só o que muda. Mapa que não é um desses (histórico, de outro país, relevo) é find. Quer uma foto dele, ou não há de onde tirar o assunto? Mande sem nenhum, e a página abre para ele escolher, do aparelho ou da Nuvem. É uma vez para cada figura: não pergunte. figure.source: hide esconde de onde a figura veio, e show mostra. Você não a vê: se ele pergunta o que há nela, responda pelo que está escrito, e diga isso.
- columns é 1 ou 2; space é tight (caber em menos papel), usual ou wide (mais espaço); key, show ou hide, mostra ou esconde o gabarito. Vazio fica como está.
- worth: quanto vale a folha toda, em pontos; dentro de put, quanto vale aquela questão. -1 tira o valor; o que você não manda fica como está. A página escreve o valor no papel, no cabeçalho e em cada questão, e soma: não o escreva em text. Com o total dito, mande também o de cada questão, e a soma tem de dar o total.
- back: o número de um ponto do "Histórico da folha", quando ele quer a folha como era ali ("volta como estava antes de eu mexer no título"). Para a última mudança só, é undo.
- drop: os números das peças que saem. "Apaga isso" logo depois de algo que você fez é undo, e não a folha.`,
  files: ABOUT_FILES_V1,
  choose: `Escolhe uma das opções que você está oferecendo agora ("Você está perguntando a ele"), pelo número dela, quando a resposta dele quer dizer aquela, com as palavras que forem. Não serve para o sim de gravar, que é save.`,
  seat: `Prepara a mudança de alunos de carteira, ou diz quem senta onde. A sala tem 6 filas (a 1ª é a da porta) de 6 carteiras (a 1ª é a da frente). A página mostra no mapa e só grava com o sim dele.
- moves, uma mudança de cada vez: who é quem muda; to é swap (troca de lugar com of), beside, ahead ou behind (ao lado, na frente ou atrás de of), desk (a carteira desk da fila line; 0 é a que ele não disse), front, back, free (a carteira vazia mais perto) ou alphabetical (a turma toda, com who vazio).
- asks é true quando ele só pergunta: onde senta who, ou quem senta naquele lugar; com free e who vazio, quais estão vazias. Mandar o próprio aluno sentar é conversa com outra pessoa.`,
  book: 'Prepara a reserva de projetor ou sala de vídeo numa aula dele, ou devolve uma (gives true). wish é o id do recurso, ou "projetor" para qualquer um. day de 1 (segunda) a 7; 0 é o que ele não disse. date, como 2027-03-15, quando ele fala do dia do mês ou de outra semana.',
  save: 'O sim ao que já esperava por ele na tela quando ele falou: notas, cartão da atividade, reserva ou lugares. Pedir para gravar já é o sim, com as palavras que for. Nunca para o que você preparou agora, nem com "não", "espera" ou "depois".',
  drop: 'O não ao que espera na tela: as notas, o cartão ou a pergunta. Some, e dá para voltar atrás: não pergunte se descarta. "Descarta isso e me mostra a ficha do 9" é drop e, na mesma vez, o resto.',
  undo: 'Volta atrás na última coisa que foi feita, seja qual for. Com a folha aberta, ela fica exatamente como era antes da última mudança, e uma de cada vez: "aquela de antes era melhor", "volta ela", "ficou pior", "não é isso, desfaz". O texto de antes está guardado: nunca diga que não tem, e nunca escreva outro no lugar.',
  note: 'Guarda um recado para quem cuida do portal: uma reclamação, uma sugestão, um defeito, um pedido de coisa nova, "fala para os agentes que…". text é o que ele disse, inteiro, sem resumir. A página guarda e responde a ele.',
  aloud:
    'Passa a responder em voz alta (on true) ou só na tela (false), quando ele pede isso a você. Só com "Voz alta: ligada" um "silêncio" é para você; sem ela, é para a turma.',
  show: ABOUT_SHOW_V1,
  ask: 'Pergunta de volta, com duas a quatro opções curtas em choices, cada uma um pedido inteiro. Só quando o pedido serve para coisas bem diferentes e nem a tela nem a conversa decidem. Qual de dois alunos com o mesmo nome, a página pergunta sozinha.',
};
/** What only serves to go on, and what is the end by itself. */
const READS: ReadonlySet<KindV1> = new Set(['study', 'look']);
const ENDS: ReadonlySet<KindV1> = new Set(['ask']);
/** Of these the page has little to say by itself. */
const TOLD: ReadonlySet<KindV1> = new Set(['open', 'touch', 'press', 'sheet']);

/** How large each thing may be is only checked as it comes: it is not told with every request. */
const SIZES = new Set(['minimum', 'maximum', 'minLength', 'maxLength', 'maxItems']);
/** What may be left out is so in the form, and not also a null. */
const withoutNull = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(withoutNull);
  if (value === null || typeof value !== 'object') return value;
  const { anyOf, type, ...rest } = value as { anyOf?: { type?: string }[]; type?: unknown };
  const kinds = anyOf?.filter((one) => one.type !== 'null');
  const one = kinds?.length === 1 ? kinds[0] : kinds && { anyOf: kinds };
  const [kind = type] = Array.isArray(type) ? type.filter((each) => each !== 'null') : [];
  return Object.fromEntries(
    Object.entries({ ...(kind !== undefined && { type: kind }), ...rest, ...one })
      .filter(([key, item]) => !(SIZES.has(key) && typeof item === 'number'))
      .map(([key, item]) => [key, withoutNull(item)]),
  );
};
function toolOf(name: Exclude<KindV1, 'say'>) {
  const { properties = {}, required = [] } = z.toJSONSchema(KINDS[name], { io: 'input' });
  const { do: _, exact: __, ...fields } = withoutNull(properties) as Record<string, unknown>;
  const isMiddle = READS.has(name) || ENDS.has(name);
  const next = { type: 'string', enum: ['end', 'see'] };
  const line = { type: 'string' };
  return {
    name,
    description: ABOUT[name],
    input_schema: {
      type: 'object' as const,
      properties: { ...fields, ...(TOLD.has(name) && { line }), ...(!isMiddle && { next }) },
      required: [...required.filter((field) => field !== 'do'), ...(isMiddle ? [] : ['next'])],
      additionalProperties: false,
    },
  };
}
let tools: ReturnType<typeof toolOf>[] | null = null;
/** As Claude is told of them, always in the same order and the same words. */
export const toolsV1 = () =>
  (tools ??= (Object.keys(ABOUT) as Exclude<KindV1, 'say'>[]).map(toolOf));
/** What a call of Claude is for the page; null when it is out of its form. */
export function callV1(name: string, input: unknown): Omit<AssistantCallV1, 'id'> | null {
  const given = input as { next?: unknown; line?: unknown };
  const read = actionSchemaV1.safeParse({ ...given, do: name });
  if (!read.success) return null;
  const { data: action } = read;
  if (action.do === 'files' && !action.steps.length) return null;
  const isReading =
    READS.has(action.do) ||
    (action.do === 'files' && action.steps.some((one) => one.do === 'read'));
  // What is made up for a lesson is the end of it; the paper alone may be where what comes next goes.
  const isWriting = action.do === 'lesson' && !action.empty;
  const ends = !isReading && (isWriting || ENDS.has(action.do) || given.next !== 'see');
  const says = TOLD.has(action.do) && typeof given.line === 'string' ? given.line.trim() : '';
  return { action, ends, line: says };
}
