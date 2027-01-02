import { plainV1 } from '../../../shared/teachers/names-v1';
import { pointsText, SCHOOL } from '../school';
import { subjectName } from '../subjects';
import { PAGE_LINES, periodOf, type OnPage } from './on-page';
import { nameOf } from './measures';
import { asWords } from './wordings';

/*
 * What there is on each page, for whoever asks what it is in their own words: "esse menos doze do lado do nome é o que?",
 * "o botãozinho com um predinho". Only for what nothing else here understands, so that a word is enough to know which
 * thing it is.
 */
type Thing = {
  /** The pages it is on; on all of them without it. */
  on?: readonly string[];
  said: RegExp;
  /** Its words are of many questions: it has to be pointed at, with no class named. */
  isCommon?: true;
  line: string | ((at: OnPage) => string);
};
const OF_CLASS = ['sala', 'mapa', 'notas'];
const STUDENTS = ['hoje', 'sala', 'mapa', 'resposta'];
const termIn = ({ known }: OnPage) =>
  known.seen?.term ?? known.termOf((known.seen?.group ?? known.group).id);

const ofSubject = ({ known: { group } }: OnPage) =>
  `Os botões de cima são as suas matérias. A que está na tela é ${subjectName(group.subject)}, no ${nameOf(group)}.`;

const OF_CALENDAR =
  'Vermelho é feriado, azul é recesso, amarelo é sábado letivo, com aula, e só o contorno é dia sem aula.';
const COLOURS =
  'cor|cores|vermelh[oa]s?|verdes?|azu(?:l|is)|amarel[oa]s?|cinzas?|color[a-z]+|pintad[oa]s?';
/** The pages that are called by their names from any of them. */
const CALLED =
  /(?:pra|para) que (?:e que )?(?:que )?serve\b.*\b(mapa|nuvem|calendario)\b|\b(nuvem)\b.*\b(?:pra|para) /u;

const THINGS: readonly Thing[] = [
  {
    said: CALLED,
    line: ({ request }) => {
      const [, one, other] = CALLED.exec(plainV1(request)) ?? [];
      return PAGE_LINES[one ?? other ?? ''] ?? '';
    },
  },
  {
    said: asWords('ano (?:todo|inteiro)|so (?:d?o|esse) (?:trimestre|tri|pedaco)'),
    isCommon: true,
    line: (at) => `É ${periodOf(at).line}.`,
  },
  {
    on: ['notas'],
    said: asWords('botao .*(?:risquinhos?|lista|numeros?)'),
    line: 'É o Lançar um por um: eu vou aluno por aluno, na ordem da chamada, e você só diz a nota.',
  },
  {
    on: ['semana'],
    said: asWords('projetor(?:es)?|sala de video|reservas?'),
    isCommon: true,
    line: 'Na reserva, azul é sua, cinza é de outro professor, e livre é o que ninguém pegou.',
  },
  {
    said: asWords('sino|sininho'),
    line: 'O sino são os avisos da escola. Com o ponto, há aviso novo para ler.',
  },
  {
    said: asWords('predio|predinho|escolinha|casinha'),
    line: 'É a escola em 3D, com a sala de cada turma sua.',
  },
  {
    said: asWords('robozinho|bonequinho vermelho|ess[ea] robo'),
    line: 'Sou eu, o seu assistente. Com a lanterna, mostro onde está o que você pediu.',
  },
  {
    on: ['folha'],
    said: asWords('pontinhos'),
    line: 'São as opções da questão: trocar por outra, mais fácil, mais difícil, mudar de lugar ou tirar.',
  },
  {
    said: asWords('bol(?:a|as|inha|inhas)|pontos? (?:amarel|vermelh)[a-z]+|pontinhos?'),
    on: ['calendario'],
    line: 'O ponto verde é uma atividade sua naquele dia.',
  },
  {
    said: asWords('bol(?:a|as|inha|inhas)|pontos? (?:amarel|vermelh)[a-z]+|pontinhos?'),
    line: 'O ponto amarelo na turma avisa que falta nota para lançar nela. O vermelho é a turma da aula de agora.',
  },
  {
    on: ['notas'],
    said: asWords('prl|paralela|pe erre ele'),
    line: 'PRL é a prova paralela. Quando a nota dela é maior, vale no lugar das avaliações.',
  },
  {
    on: ['notas', 'resposta'],
    said: asWords('nf|n f|ene efe'),
    line: 'NF é “não fez”: conta como zero, menos na paralela. No campo da nota, marque com N, # ou *, ou com duas vírgulas.',
  },
  {
    on: ['resposta'],
    said: asWords('pontilhad[oa]s?|tracejad[oa]s?|linha|linhazinha|risquinhos?'),
    line: (at) => `É a linha do mínimo: ${pointsText(termIn(at).min)} pontos em cada trimestre.`,
  },
  {
    on: ['notas', 'resposta'],
    said: asWords('tracos?|tracinhos?|risquinhos?'),
    line: 'O traço quer dizer que ainda não há nota.',
  },
  {
    on: ['notas'],
    said: asWords('setas?|setinhas?|flechas?|flechinhas?'),
    line: 'As setinhas ao lado do nome são de quem trocou de turma.',
  },
  {
    on: ['notas', 'resposta'],
    said: asWords('relogios?|relo[gj]inhos?|historico'),
    line: 'O relógio é o histórico: quem mudou cada nota, e quando. Dali também se volta atrás.',
  },
  {
    on: ['notas'],
    said: asWords('salvo|certinho|salvou'),
    isCommon: true,
    line: 'Salvo quer dizer que a escola já tem todas as notas da tela. Pode fechar sem medo.',
  },
  {
    on: ['notas'],
    said: asWords('(?:sinal de |botao de |ess[ea] )mais(?: (?:ai|aqui|em cima))*$|cruzinha'),
    line: 'O + cria uma atividade nova, com nome, valor e data. Ele não soma ponto em ninguém.',
  },
  {
    on: ['sala'],
    said: asWords('regua'),
    line: 'A régua põe a turma numa linha de pontos, do menor ao maior.',
  },
  {
    on: ['sala', 'hoje'],
    said: asWords('aproveitamento|porcentagem|por cento'),
    isCommon: true,
    line: 'Aproveitamento é quanto a turma fez, em média, dos pontos que já foram lançados.',
  },
  {
    on: ['sala', 'hoje'],
    said: asWords(String.raw`menos \d[\d ]*|sinal de menos`),
    line: (at) =>
      `É quanto falta para o aluno chegar ao mínimo do ${termIn(at).name}, que é ${pointsText(termIn(at).min)}.`,
  },
  {
    on: ['hoje', 'sala'],
    said: asWords('precisam? de (?:mim|ajuda|voce)|em alerta|ess[ea] lista'),
    line: 'São os alunos abaixo do mínimo, com quanto falta, e os que faltaram muito no mês.',
  },
  {
    on: ['sala', 'mapa'],
    said: asWords(
      '(?:cadeiras?|carteiras?|quadrad(?:o|os|inho|inhos)|lugar(?:es)?)(?: (?:e|ess[ea]))* vazi[oa]s?|buracos?|sem foto|sem ninguem',
    ),
    line: 'São carteiras sem aluno. A do xerife, a primeira perto da porta, fica sempre vazia.',
  },
  {
    on: ['sala', 'mapa'],
    said: asWords('(?:senta|sentam|sentad[oa]s?|lugar|lugares)'),
    isCommon: true,
    line: 'É o lugar de cada um no Mapa de Sala. Mudou lá, muda aqui.',
  },
  {
    on: ['notas', 'resposta', 'mapa'],
    said: asWords(String.raw`numeros? (?:na frente|do lado|antes|ao lado|(?:\d{1,2}|quatro) e)`),
    line: 'É o número do aluno na chamada.',
  },
  {
    on: ['notas', 'resposta'],
    said: asWords('total'),
    isCommon: true,
    line: (at) => {
      const { name, min, max } = termIn(at);
      return `O total soma tudo o que o aluno fez no ${name}, que vale ${pointsText(max)}. O mínimo é ${pointsText(min)}.`;
    },
  },
  {
    on: ['notas'],
    said: asWords('medias?'),
    isCommon: true,
    line: 'A média embaixo do nome da avaliação é a da turma nela, só de quem já tem nota.',
  },
  {
    on: ['semana'],
    said: asWords('livres?'),
    line: 'Livre é o que ninguém reservou nessa aula: toque para reservar.',
  },
  {
    on: ['semana', 'calendario'],
    said: asWords('feriados?|recessos?|sabados?'),
    isCommon: true,
    line: OF_CALENDAR,
  },
  { on: ['calendario'], said: asWords(COLOURS), line: OF_CALENDAR },
  {
    on: ['semana'],
    said: asWords(COLOURS),
    isCommon: true,
    line: `${OF_CALENDAR} Na reserva, azul é sua, e cinza é de outro professor.`,
  },
  {
    on: ['notas'],
    said: asWords(COLOURS),
    line: 'Na nota, azul é 60% ou mais do que ela vale, e vermelho é abaixo. Na linha do aluno vale o total: verde está bem, vermelho está abaixo, e amarelo está bem, mas falta nota.',
  },
  {
    on: STUDENTS,
    said: asWords(COLOURS),
    line: 'Verde é quem tem 60% ou mais do que já foi lançado, vermelho é quem está abaixo disso, e cinza é quem ainda não tem nota.',
  },
  {
    said: asWords(String.raw`ano letivo|que ano|(?:dois|2) mil|20\d\d`),
    isCommon: true,
    line: () => `É o ano letivo de ${SCHOOL.year}. Toque nele, em cima, para ver outro.`,
  },
  {
    on: ['hoje'],
    said: asWords('horarios?|linha|aulas?'),
    isCommon: true,
    line: 'É o seu dia: as aulas de hoje, na ordem, com a hora de cada uma.',
  },
  {
    on: OF_CLASS,
    said: asWords('materias?|disciplinas?'),
    isCommon: true,
    line: ofSubject,
  },
  { said: asWords('tela|pagina'), isCommon: true, line: ({ page }) => PAGE_LINES[page] ?? '' },
];
const POINTS_AT = asWords(
  'ess[ea]s?|est[ea]s?|ness[ea]s?|dess[ea]s?|isso|isto|aqui|ai|ali|em cima|embaixo|do lado',
);
/** Somebody asks what a thing is: with the words of it or, as it is said, with no more than "é", "né", "e esse risquinho". */
const ASKS = asWords(
  'o que|oq|que e|quer(?:em)? dizer|signific[a-z]+|de quem|de que|do que|pra que|para que|por que|porque|serve|sera|entend[a-z]+|nao sei|num sei|qual|e onde',
);
const SAYS_IT_IS = /\?|(?<!\p{L})(?:é|são|era|né)(?!\p{L})|^\s*e ess[ea]s? /iu;
const COMMANDS = asWords(
  String.raw`(?:mud|troc|coloc|lanc|corrig|corrij|apag|alter|reserv|cancel|anot|exclu|abr|grav|diminu|aument|junt)[a-z]*|bot(?:a|ar|e|ou)|cri(?:a|ar|e)|marca|marcar|lista|listar|salvar|poe|ponha|tira|tirar|tirou|mostra|mostrar|desce|sobe|fecha|quem(?! (?:e|eh|que)\b)(?!$)|quais|quant[oa]s|os nomes?|que horas|como (?:e que )?(?:ta|esta|foi|vai)|faz|senta (?:ai|direito|n[oa])|para de|silencio`,
);
/** Who compares, doubts, supposes or misses something wants more than what a thing is: Claude answers that. */
const IS_MORE = asWords(
  'diferenca|igual|iguais|mesm[oa] (?:coisa|trem|nota)|compar[a-z]+|sumiu|defeito|errad[oa]|(?:num|nao) (?:tem|ta|vai|veio)|toda vazia|se (?:eu|ele|ela|o|a|os|as)|entao|repetid[oa]',
);
/** "Do lado do sino" is where it is, and not what it is. */
const WHERE =
  /\b(?:(?:do lado|ao lado|em cima|em riba|embaixo|perto|dentro|em volta) (?:d[aeo]s? )?)+[a-z]+/gu;
/** What the thing that is asked about is; null when none of them is. */
export function thingIn(at: OnPage): string | null {
  const plain = plainV1(at.request)
    .replace(/[^a-z\d\s]/gu, ' ')
    .replace(/\s+/gu, ' ')
    .trim();
  if (
    /^(?:e )?quando\b/u.test(plain) ||
    COMMANDS.test(plain) ||
    !(ASKS.test(plain) || SAYS_IT_IS.test(at.request))
  )
    return null;
  if (IS_MORE.test(plain)) return null;
  const own = plain.replace(WHERE, ' ');
  const isPointed = POINTS_AT.test(plain) && !at.named.length;
  const thing = THINGS.find(
    ({ on, said, isCommon }) =>
      (!on || on.includes(at.page)) && (!isCommon || isPointed) && said.test(own),
  );
  if (thing) return (typeof thing.line === 'string' ? thing.line : thing.line(at)) || null;
  // "Isso é de português ou de redação?".
  const isOfSubject = SCHOOL.classes.some(({ subject }) =>
    asWords(plainV1(subjectName(subject))).test(own),
  );
  return isOfSubject && isPointed && OF_CLASS.includes(at.page) ? ofSubject(at) : null;
}
