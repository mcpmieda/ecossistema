import {
  ALOUD_CLASS_V1,
  aloudCalledV1,
  aloudClassV1,
  type AloudOwnV1,
} from '../../../../shared/teachers/aloud-v1';
import { plainV1, PRIVATE_V1 } from '../../../../shared/teachers/names-v1';
import { seal, unseal } from '../../../auth/sealed';
import type { PortalPersonV1 } from './portal-v1';

/*
 * What Claude wrote, to be said out loud (BN-DEC-218). Google may have a first name, a grade, a class and the absences,
 * and nothing else of a student. So a sentence goes only when each of its words is one of those: with any other it does
 * not, and the robot says something else.
 */
type PersonV1 = { classId: number; code: string; number: number; name: string };
type KnownV1 = {
  students: readonly PersonV1[];
  /** The classes of the teacher: of any other student nothing is said. */
  own: ReadonlySet<number>;
  /** Takes out the names of everybody in the school, now and in other years. */
  mask: (text: string) => string;
};
/** One breath: what is longer is only read. */
const LONGEST = 140;
const setOf = (words: string) => new Set(words.trim().split(/\s+/u));
/** Every word there may be: of grades, classes, lessons and absences, and the ones that tie them. Whatever else somebody
 * may say of a student (how they are, who they live with, why they were absent) has a word that is not here. Reasons have
 * no way in: there is no "porque", no "por causa", no "devido". Nor has what is harmless only of a class: "difícil", "foco",
 * "atenção", "jeito" and "problema" are of a test in one sentence, and of a child in the next. */
const KNOWN = setOf(`
  a o as os um uma uns umas ao aos da das de do dos na nas no nos num numa em e ou com sem por pra pro pras pros para pela pelas
  pelo pelos ate desde entre sobre que quem qual quais quanto quanta quantos quantas quando onde como se mas nem ja ainda so
  apenas tambem mais menos muito muita muitos muitas pouco pouca poucos poucas bem melhor melhores pior piores igual iguais
  quase cerca todo toda todos todas cada outro outra outros outras mesmo mesma mesmos mesmas algum alguma alguns algumas
  nenhum nenhuma ninguem nada tudo ele ela eles elas dele dela deles delas nele nela neles nelas esse essa esses essas este esta estes
  estas isso isto desse dessa desses dessas deste desta nesse nessa neste nesta aquele aquela voce voces seu sua seus suas eu me meu minha
  nao sim aqui ai la agora hoje ontem amanha antes depois logo sempre nunca entao assim primeiro primeira segundo segunda terceiro
  terceira quarto quarta quinta sexta sabado domingo feira ultimo ultima ultimos ultimas proximo proxima proximos proximas
  zero dois duas tres quatro cinco seis sete oito nove dez onze doze treze catorze quatorze quinze dezesseis dezessete dezoito
  dezenove vinte trinta quarenta cinquenta sessenta setenta oitenta noventa cem meio meia metade dobro
  esta estao estava estavam foi foram fica ficam ficou ficaram ficar tem tenho tinha tinham ter teve tiveram ha houve ser sao era eram
  tirou tiraram tirar fez fizeram fazer feito precisa precisam precisar falta faltam faltar faltou faltaram faltas passa passam passou passaram
  passar sobe subiu subiram subir cai caiu cairam cair melhorou melhoraram melhorar piorou pioraram vai vao ir vem empatou empataram
  recuperou recuperaram recuperar reforcar reforce comece comecar comeca olhe olhar veja ver pode podem poderia consegue consigo
  conseguir posso mostrar mostro abrir abro lancar lance lancado lancada lancados lancadas gravar gravada gravadas responder quer
  quero sei sabe saber diga dizer fale falar escolha escolher decide decidir fecha fechar fechou abre abriu termina acaba comecou
  costuma deve devem chega chegam soma somam somar vale valem conta contar arredondar mandar acho parece
  nota notas ponto pontos media medias total minimo maximo valor turma turmas aluno aluna alunos alunas aula aulas horario horarios
  prova provas simulado simulados paralela paralelas caderno cadernos atividade atividades trabalho trabalhos teste testes avaliacao
  avaliacoes recuperacao conselho bimestre trimestre trimestres semestre ano anual final finais fim mes meses semana semanas dia hora
  horas manha tarde letivo feriado recesso calendario tabela tela sala salas mapa lista grafico resultado resultados aproveitamento
  desempenho diferenca situacao conteudo conteudos materia materias disciplina disciplinas prazo maior menor maiores menores baixo baixa baixos baixas bom boa bons boas otimo otima regular abaixo acima dentro fora perto longe frente
  aprovado aprovada aprovados aprovadas reprovado reprovada reprovados reprovadas branco pendente pendentes lugar numero numeros vez vezes
  cento percentual parte resto grupo geral mensagem certo certa claro ok pronto
  janeiro fevereiro marco abril maio junho julho agosto setembro outubro novembro dezembro
  portugues matematica ciencias historia geografia arte artes ingles educacao fisica lingua portuguesa inglesa
  smecel caed prl nf nc mudou mudaram mudar
  mim vou vamos temos vejo imagino for seja sejam faz fazem faca dar mande mostra mostram mostre diz deixe lembre confira conferir
  tanto tanta tantos tantas enquanto porem portanto somente mundo maioria cima lado atras contra parcial inteiro inteira inteiros
  inteiras cedo tempo limite ritmo nivel caminho passo quadro data datas aberto aberta abertos abertas aceita aceitam entra entram
  serve servem depende sobra sobram garante garantir manter mantenha alcanca alcancar chegar chegando comecando faltando indo valer
  errar errou erraram perde presenca presencas avancar avancou evolucao urgente prioridade priorizar priorize foque focar
  estudo estudar estude retomar retome retomada retomando revisar revise revisem revisao rever reveja reforco reforcando planejar planeje
  plano acompanhar acompanhe acompanhando combinar combine junte juntar separe separar divida dividir grupos dupla duplas trabalhe
  aplicar aplique lancando comparar compare comparacao decisao exercicio exercicios questoes texto textos duvida duvidas pergunta
  perguntas pergunte correcao corrigir curto curta curtos curtas seminario seminarios redacao ajuda chance chances ideia ideias forma
  formas aprovar reprovar toque digite digitar escreva voltar clipe foto fotos campo botao relogio aviso avisos agenda reserva reservas
  reservar projetor dados base escreve feita feitas avaliar avaliado avaliada assunto somando pedir mudancas bastante usar usaria
  vejam use historico sexto setimo oitavo nono
`);
/** What is written with a capital in the middle of a sentence, and is of nobody. */
const CAPITALS = setOf(`
  prova simulado paralela caderno atividade trabalho teste recuperacao conselho smecel caed prl nf nc portugues matematica ciencias
  historia geografia arte artes ingles educacao fisica lingua portuguesa inglesa seminario redacao
`);
/** A word with a capital that is not the first one of a sentence. */
const INSIDE = /(?<=[\p{L}\d,;:)] )\p{Lu}[\p{L}'’-]*/gu;
/** "7B", "7º B". */
const CLASS = /\b([6-9])[ºª°]?\s?([A-H])\b/gu;
/** One student, and not "one of these". */
const ONE = /(?:(?<!\p{L})([oaà]|[dn][oa]|pel[oa]) )?\{(\w+):(\d+)\}/giu;

const MONTHS =
  'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(
    ' ',
  );
const YEARS = ['sexto', 'sétimo', 'oitavo', 'nono'];
/** What is written in signs, as it is said, and "sétimo D" as the class it is: "15/12", "7/10" (of a grade), "59%", "13h30". */
const withoutSigns = (line: string) =>
  line
    .replace(
      /((?:\b(?:dia|em|até|desde|antes de|depois de) )?)(?<![\d/,])(\d{1,2})\/(\d{1,2})(?:\/\d{2,4})?(?![\d/]|,\d)/giu,
      (_, before: string, day: string, month: string) => {
        const isDate = before || Number(day) > Number(month);
        const name = isDate && MONTHS[Number(month) - 1];
        return `${before}${Number(day)} de ${name || Number(month)}`;
      },
    )
    .replace(
      /\b([Ss]exto|[Ss]étimo|[Oo]itavo|[Nn]ono) ([A-H])\b/gu,
      (_, year: string, letter: string) => `${6 + YEARS.indexOf(year.toLowerCase())}${letter}`,
    )
    .replace(/(\d) ?%/gu, '$1 por cento')
    .replace(/\b(\d{1,2})(?:h|:)(\d\d)\b/gu, '$1 e $2')
    .replace(/\b(\d{1,2})h\b/gu, '$1 horas');
/** The first sentences that may be said, in one breath; null when not even the first one may. */
export function ownWordsV1(line: string, known: KnownV1): string | null {
  let breath = '';
  for (const sentence of withoutSigns(line.normalize('NFC'))
    .trim()
    .split(/(?<=[.!?…])\s+/u)) {
    const said = sentenceOf(sentence, known);
    const longer = `${breath} ${said}`.trim();
    if (said === null || longer.length > LONGEST) break;
    breath = longer;
  }
  return breath || null;
}
/** A sentence as it is said, or null when it is not surely free of what may not go. */
function sentenceOf(sentence: string, { students, own, mask }: KnownV1): string | null {
  const words = sentence.replace(/\{\w+:\d+\}/gu, '');
  const isOdd =
    !sentence ||
    // A name of more than one, of who only studied here before, or something quoted: of a file, or of an assessment.
    /[{}|“”"«»<>@/\\#*_]|https?:/u.test(words) ||
    /\d{4,}/u.test(words) ||
    new RegExp(PRIVATE_V1.source, 'u').test(words) ||
    (plainV1(words.replace(CLASS, ' ')).match(/[a-z]+/gu) ?? []).some((word) => !KNOWN.has(word)) ||
    [...words.matchAll(INSIDE)].some(
      ([word]) => !CAPITALS.has(plainV1(word)) && !/^[A-H]$/u.test(word),
    ) ||
    mask(words) !== words;
  if (isOdd) return null;
  let isLost = false;
  const said = sentence.replace(
    ONE,
    (_, word: string | undefined, code: string, number: string) => {
      const group = students.filter((one) => one.code === code && own.has(one.classId));
      const student = group.find((one) => one.number === Number(number));
      if (!student) {
        isLost = true;
        return '';
      }
      const { name, sex } = aloudCalledV1({ ...student, sex: null }, group);
      // "A número quatro" is nobody: it is "o número", whoever it is of.
      const before = sex
        ? word?.replace(/a$/u, 'o').replace(/A$/u, 'O').replace(/^à$/u, 'ao')
        : word;
      return before ? `${before} ${name}` : name;
    },
  );
  if (isLost) return null;
  return (
    said
      .replace(CLASS, (code, year: string, letter: string) =>
        ALOUD_CLASS_V1.test(year + letter) ? aloudClassV1(year + letter) : code,
      )
      // Alone, "para" tells the robot to be quiet.
      .replace(/\b([Pp])ara o(s?)\b/gu, '$1ro$2')
      .replace(/\b([Pp])ara(?: a(s?)\b)?(?!\p{L})/gu, '$1ra$2')
  );
}

/** To be said once more, and not in another day. */
const LASTS_MS = 30 * 60_000;
type SealedV1 = { text: string; oid: string; until: number };
/** The words with the seal that says they came from here, for this person. */
export const sealWordsV1 = async (
  text: string,
  { oid }: Pick<PortalPersonV1, 'oid'>,
  secret: string,
): Promise<AloudOwnV1> => ({
  say: 'own',
  text,
  seal: await seal(
    { text, oid, until: Date.now() + LASTS_MS } satisfies SealedV1,
    secret,
    'robot-words',
  ),
});
/** What a seal says; null when it is not from here, is of somebody else or is old. */
export async function wordsInV1(
  sealed: string,
  { oid }: Pick<PortalPersonV1, 'oid'>,
  secret: string,
): Promise<string | null> {
  const words = await unseal<SealedV1>(sealed, secret, 'robot-words');
  return words?.oid === oid && words.until > Date.now() ? words.text : null;
}
