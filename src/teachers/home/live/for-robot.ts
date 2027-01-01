import { plainV1 } from '../../../../shared/teachers/names-v1';
import { NAMED, type Hearing } from '../hearing';
import { rightIn } from '../put-right';
import { asAsked } from '../question-mark';
import { AGAIN, AROUND, setOf } from '../question-text';
import { seatsIn } from '../seats/said';
import { fluent } from '../speech';
import { partIn } from '../understand';
import { asStart, asWords, plainly } from '../wordings';

/*
 * Whom something said in the classroom is for. With the microphone open the robot hears the whole class, and
 * what it does not understand alone would go to Claude, which is paid. It goes only with a sign that it is a
 * request; without one it is of the room, and the page shows that it was heard. Nothing here says what is done.
 */
/** `ask` may go to Claude, `room` is for somebody else, and is shown, and `murmur` only shows that somebody listens;
 * `hold` and `end` are for the conversation itself, to go on listening in silence or not to listen any more, and `stop`
 * does not say which of them; and `noise` is what Whisper writes when nobody speaks. */
export type Meant = 'ask' | 'room' | 'murmur' | 'hold' | 'end' | 'stop' | 'noise';
/** What there is on the page when it is said. */
export type Now = {
  /** The robot asked something, and waits for it. */
  isAsked: boolean;
  /** Grades, or a card, wait for the teacher. */
  isWaiting: boolean;
  /** How long ago the last request was taken, in ms. */
  sinceLast: number;
};

const any = (...ways: string[]) => `(?:${ways.join('|')})`;
/** Only the words. */
const bare = (text: string) =>
  plainV1(text)
    .replace(/[^a-z\d]+/gu, ' ')
    .trim();
const isOnly = (words: readonly string[], its: ReadonlySet<string>, around?: ReadonlySet<string>) =>
  words.some((one) => its.has(one)) && words.every((one) => its.has(one) || around?.has(one));

/** What Whisper writes when nobody speaks. */
const INVENTED = asWords(
  any(
    'amara ?org|^(?:legendas?|transcricao) .*(?:por|pela|adriana|comunidade)|^legendado',
    '^obrigad[oa] por assistir|^inscreva se|^ate o proximo video|^(?:tchau ?){2,}$|^musica$',
  ),
);
/** What only shows that somebody listens: a yes, when the robot has asked; and a sound, which is none. */
const AGREES = setOf(
  'ta tao bom bem aham uhum hm e ok okay certo isso mesmo entao pronto beleza claro combinado',
);
const SOUNDS = setOf(
  'hum ah oh eh o a ai ih ue ne hein nossa vixe eita opa poxa puxa psiu shh shhh ha haha hahaha olha so',
);

const ROBOT = asWords('robo(?:zinho)?');
/** Called by its name, and not "ele tem um robô". */
const TO_ROBOT = asWords(
  any(
    '^(?:(?:o|ei|oi|ai|e|entao) )*robo(?:zinho)?',
    String.raw`(?<!\b(?:o|um|d?ess[ea]|[dn]o|pro|com|de|eh?) )robo(?:zinho)?$`,
  ),
);
/** With nothing else asked of it. */
const FEW = 6;
const BEFORE =
  '(?:(?:robo(?:zinho)?|nao|opa|ei|ai|ta|ok|bom|so|e|era|ja|agora|entao|pronto|resolvido|por favor|me|muito|obrigad[oa]|valeu) )*';
/** "Espera aí", "só um minutinho que chegou gente", "já volto". "Espera o colega" is said to a student. */
const HOLDS = [
  asStart(
    String.raw`${BEFORE}${any(
      '(?:(?:es)?pera|guenta|aguenta|segura|aguarda|pausa|calma)(?: ?a?i| na linha)?',
      '(?:da |espera |aguarda )?(?:so )?(?:um|1|uns|dois|2) (?:minut|moment|instant|segund|temp)[a-z]*',
    )}(?= *$| (?:que|enquanto|ate|so|um|robo|por|eu|ja|e (?:ja|depois)|ta|(?:es)?perai?|agora|mais)\b)`,
  ),
  asWords(
    '(?:ja|daqui a pouco|depois)(?: ja)?(?: eu| a gente)? (?:volto|continu[oa]|te (?:chamo|falo))|te chamo (?:ja|depois)|fica (?:na escuta|ai ouvindo)|me espera|nao (?:faz nada|fala nada|responde) (?:ainda|agora)|aguardando|ja falo com voce|deixa eu (?:pensar|resolver|achar|procurar|atender)|deixa eu ver$',
  ),
];
const HOLDS_ROBOT = asWords('(?:es)?perai?|guenta|aguenta|segura|aguarda|calma|quiet[a-z]*');
const AFTER =
  '(?: (?:robo(?:zinho)?|por (?:favor|hoje|enquanto|agora|aqui)|obrigad[oa]|valeu|ai|agora|nao|tchau|a (?:conversa|partir de agora)|ta|bom|viu|ja))* *$';
/** "Desligar", and what says in so many words that nobody is to be heard any more: nothing else ends it. */
const ENDS = asStart(
  `${BEFORE}${any(
    '(?:pode |quero )?deslig(?:a|ar|ue)(?: tudo)?',
    '(?:pode |quero )?(?:deslig|fech|par|encerr|finaliz|desativ)(?:a|ar|e|ue) (?:com )?(?:o |a |ess[ea] )?(?:(?:modo |voz )?ao vivo|microfone|robo|escuta|conversa|gravacao)',
    String.raw`(?:pode )?(?:par(?:a|e|ar) de|fica sem|nao precisa(?: mais)?) (?:me )?(?:ouvir|escutar|gravar)(?= *$| (?:que|agora|mais|por|a partir|a aula|a gente|o que a gente)\b).*|nao (?:me )?(?:ouve|escuta) mais`,
  )}${AFTER}`,
);
/** "Não desliga", and "desliga não", as it is said in Bahia. */
const STAYS = asWords('nao deslig[a-z]+|deslig[a-z]+(?: (?:tudo|ainda|agora))? nao');
/** To stop, with no word of what: it goes on, and says how to end it. */
const STOPS = asStart(
  `${BEFORE}${any(
    'pode (?:parar|encerrar|descansar)|(?:encerr|finaliz)(?:a|ar|e|ou)|nao (?:preciso|quero) (?:de )?mais(?: de)? nada|nao precisa mais',
    '(?:pode )?(?:deslig|par|encerr|desativ)(?:a|ar|ue) (?:a |ess[ea] )?voz',
    'chega por hoje|por hoje (?:e |ta |chega)?(?:so|bom)?|so isso(?: mesmo)?|(?<=era )isso(?: mesmo)?|por enquanto e so|isso e tudo|acabamos|terminei com voce|sai do modo (?:de )?voz|(?<=(?:valeu|obrigad[oa]) )ate (?:mais|logo|amanha)',
  )}${AFTER}`,
);
/** What is said to the class too: it is for the robot by its name. */
const STOPS_ROBOT = asWords(
  'tchau|falou|ate (?:mais|logo|amanha|depois|a proxima)|par[ae]|terminei|acabei|acabou|dorm(?:e|ir)|descans(?:a|ar)|chega|sai(?:r)?',
);

/** Calling all of them: "gente, silêncio", and not "tem gente" nor "da turma". */
const CALLS = asStart(
  String.raw`(?:(?:entao|olha|bom dia|boa tarde|bora|ei|o) )*(?:gente|pessoal|turma|galera|meninos|menin[oa]|criancas?)\b(?! (?:com|sem|mais|que|d[aeo]s?|n[ao]s?|em|abaixo|t[ae]m?)\b)`,
);
/** "Pró", with its accent, and "tia". */
const TEACHER = /(?<!\p{L})(?:pró|tia|tio)(?!\p{L})/iu;
/** Somebody called by the name, without "o" or "a", and not for a grade: "Camila, mostra o mapa". */
const CALLED = new RegExp(
  String.raw`^[^\w{]*${NAMED.source},? (?!(?:era|tira|ta|esta|na|falta|anda|passa|fica|precisa|da|e|a|merece|melhora|ainda|nunca|nota|media|abaixo) )(?:voce|tu|me|qual|quem|que|por que|[a-z]+[ae]) `,
  'u',
);
/** Said to the class, by it, or of what is in the room: no request has these. */
const OF_ROOM = asWords(
  any(
    // To somebody there, or to all of them.
    String.raw`voces|cal(?:a|e|em)|silencio|quiet[oa]s?|(?<!\b(?:onde|quem)\b.{0,30})sent(?:a|e|em|ar|ad[oa]s?)|levant(?:a|e|em|ar)|prest(?:a|e|em|ar|ando) atencao|convers(?:a|em|ando|inha)|barulho|bagunca|cuidado|de castigo|diretoria|vamos`,
    'copi(?:a|e|em|ar|ando)|escrev(?:a|e|am)|leiam?|le (?:o|a)|respond(?:a|am|e)|pint(?:a|e|em|ar)|desenh(?:a|e|em|ar)|guard(?:a|e|em|ar)|repit(?:a|am)|estudem|anotem|larg[ae]|cospe',
    'abram|fechem|peg(?:a|ue|uem) (?:o|a|os|as|seu|sua|um|uma)|facam|formem|entreguem|arrum(?:a|em) (?:a|o|as|os|essa|esse|sua)|vir(?:a|em) (?:pra|a)|v(?:em|enha) (?:ca|aqui)|venham|fiquem|esperem|esper[ae] [oa]s?|olhem|tragam|bone|celular|whatsapp',
    'devolv[ae] (?:a|o|isso|ess[ea])|par(?:a|e|em) (?:de|com) (?!me |ouv|escut)|(?:no |pr?o )?(?:seu|teu) (?:nome|lugar|caderno|lapis|livro|trabalho|grupo)|(?:sua|tua) (?:mae|prova|nota|mochila|folha|vez)|de lugar|lugar d(?:ele|ela)|lado d(?:ele|ela|a|o)',
    '(?:voce|tu) (?:tirou|ficou|passou|faltou|precisa|foi|fez|nao|viu|vai|esta|ta (?!me|ouv|escut)|e|tem que|trouxe|quer|pode (?:ficar|ir|sair|sentar|pegar|entregar|trazer))',
    // By them.
    'professora?|a senhora|o senhor|posso (?:ir|sair|beber|sentar|pegar|copiar|entrar|ler|levar|ficar|fazer (?:de|a|no|em))|(?<!que )eu (?:tirei|passei|fiquei|faltei|fiz|nao fiz|trouxe)|empresta|(?:eh|ta) impossivel|limp[ao]s?|chao|televisao|calor|frio|esqueci(?! de lanc)|ja terminei(?! de)|e pra (?:fazer|copiar|entregar|responder|hoje)',
    'minha (?:mae|caneta|nota|vez|prova)|meu (?:lapis|caderno|trabalho|pai|grupo)',
    // What is there, and what the day is made of.
    String.raw`livros?|pagina (?:\d|de tras|do lado|ao lado|quanto)|quadro|lousa|giz|banheiro|agua|porta|janela|ventilador|ar condicionado|luz|cadeiras?|carteira|mochila|lapis|canetas?|borracha|folhas?|cartolina|chave|cabo|lixo`,
    'exercicios?|quest(?:ao|oes)|texto|paragrafo|recreio|intervalo|merenda|lanche|almoco|cafe|fome|sinal|fila|quadra|jogo|jogar|bola|filme|festa|onibus|dever|tarefa de casa|licao|resposta|desenho|cabecalho|margem|assunto|duplas?|grupos?|roda',
  ),
);
/** What is told to the class of a test or a grade: "a recuperação é na sexta", with its "é" as "eh". */
const TO_CLASS = asWords(
  any(
    String.raw`valem? (?:nota|quant[oa]s?|\d|dez|cinco|meio|um|dois|ponto)|(?:prova|trabalho|nota|recuperacao|simulado)s? (?:eh|vai ser|sai|vai) (?:na|no|de|em|pra|segunda|terca|quarta|quinta|sexta|amanha|hoje|semana)`,
    'vai (?:ter|cair)|cai na prova|quando (?:eh|vai ser|sera) a (?:prova|recuperacao)|vou (?:tirar|dar|chamar|corrigir|passar|entregar|somar|olhar|anotar|mandar|repetir)',
    '(?<!falta )quem (?:nao )?(?:quiser|tiver|terminar|terminou|fizer|trouxer|conversar|tirar|entregar|estiver|acabar|acabou|ficar|passar|chegar|precisar|souber)|nao pode (?!ser$)|presente|parabens|(?:vai ficar|fica) (?:sem|com zero)|(?:hoje|amanha|agora) a gente vai|sem conversa|(?:eu )?quero (?:todo mundo|todos|que|silencio)',
  ),
);

const IS = /(?<!\p{L})é(?!\p{L})/giu;
const isToClass = (text: string) => TO_CLASS.test(bare(text.replace(IS, 'eh')));
const isOfClass = (text: string) => OF_ROOM.test(bare(text)) || isToClass(text);
const isCalling = (text: string, { heard }: Hearing) =>
  CALLS.test(bare(text)) || TEACHER.test(text) || CALLED.test(plainV1(heard.said.masked));

/** Nothing but a request begins so, whatever was told before: "a outra professora saiu, me diz quem passou". */
const ASKS_ROBOT = asWords(
  '(?:(?:quero|queria|preciso|precisava|reserv[ae]r?|agend[ae]r?|cancel[ae]r?) .*(?:projetor|sala de video|reserva)|querendo saber|me (?:diz|diga|fala|fale|mostra|mostre|lista|passa|da)|ve (?:pra mim|ai)|abre ai|(?:quero|queria|gostaria de|preciso|precisava) (?:saber|ver))',
);
const ORDERS = asWords(
  any(
    'me (?:mostr|diz|dig|fal|da|de|pass|explic|ajud|lembr|cont|list|avis|inform|traz|trag)[a-z]*|(?:mostr|list|abr|lanc|bot|registr|acrescent|aument|som|zer|cancel|orden|organiz|compar|salv|grav|mand|prepar|filtr|junt|calcul|volt|cri|arredond|tir|verific)(?:a|e|ar)|abrir|coloc(?:a|ar)|coloque|poe|ponha',
    'reserv(?:a|e|ar) (?:o|a|pra|um projetor|uma sala)|corrig(?:e|ir)|corrija|troc(?:a|ar)|troque|mud(?:a|e|ar)|apag(?:a|ue|ar)|desfaz(?:er)?|imprim(?:e|a|ir)|escond(?:e|a|er)|exclu(?:i|a|ir)|resum(?:e|a|ir)|explic(?:a|ar)|confer(?:e|ir)',
    String.raw`le pra mim|da (?=\d|zero|um |dois|tres|quatro|cinco|seis|sete|oito|nove|dez)|separ(?:a|e) (?:ai|os|as|quem|pra mim)|deixa (?:so|sem)|repet(?:e|ir)|mont(?:a|e|ar) (?:um|uma)|faz(?:er)? (?:um|uma)|(?:vai|passa|pula) pr[oa] (?:turma|o|a|sexto|setimo|oitavo|nono|\d)`,
    '(?:eu )?(?:quero|queria|gostaria|preciso|precisava)|ve (?:pra|para|ai|quem|se)|ver|tem como|da (?:pra|para)|(?:voce )?(?:pode|poderia|consegue)',
  ),
);
/** "Bota dez pra todo mundo que fez": a grade, for some of them. */
const GIVES = asWords(
  String.raw`(?:lanca|lance|coloca|coloque|bota|bote|registra|da|poe|ponha|deixa) .*\d.* (?:todo mundo|todos|todas|quem|resto|turma)`,
);
/** A question with no word of its own for it: "alguém gabaritou", "tem aula na quinta". */
const IS_THERE = asStart(
  '(?:(?:e|mas|ai|entao|hoje|amanha) )*(?:alguem|alguma?|tem|teve|tenho|existe|ha|sera)',
);
const WHICH = asWords('qua(?:l|is)|quant[oa]s|algum(?:a|as|ns)?|a?onde');
/** Of the robot itself, and of how the page works: "onde que eu clico", "por que não deixa". */
const OF_PAGE = asWords(
  any(
    '(?:o que|como) (?:e que )?voce|voce (?:ta |esta )?(?:me )?(?:ouv|escut|entend|aprend|sabe)[a-z]*|me ajuda',
    '(?:como|a?onde)(?: e)?(?: que)? (?:eu|se|a gente) (?:clic|lanc|vej|ach|mud|coloc|bot|reserv|apag|cri|abr|salv|grav|corrig|encontr|troc|consig|digit|exclu|volt|faz|faco)[a-z]*',
    '(?:da (?:pra|para)|tem como|como) (?:eu |a gente )?(?:desfazer|copiar|mandar|importar|imprimir|exportar|apagar|mudar|trocar|corrigir|criar|lancar|ver|voltar|baixar|salvar)|o que (?:quer dizer|significa|acontece)|nao (?:deixa|aparece|abre|salv|grav|carreg|consigo (?:lanc|ver|abr|salv|grav|reserv|ach))[a-z]*|ess[ae] (?:cor|coluna|linha)|clic[a-z]+|na tela',
  ),
);
/** What the robot knows of: with any question; and with an order, when it is of a lesson too. */
const THINGS = asWords(
  any(
    'notas?|medias?|trimestres?|tri|unidade|abaixo|recuperacao|recuperar|paralela|conselho|avaliac(?:ao|oes)|provas?|simulado|trabalhos?|atividades?|seminario|falt(?:a|as|ou|aram|osos|ando)|presenca|tir(?:ou|aram)|zer(?:o|ou|aram)|gabarit[a-z]+|chance',
    'reprov[a-z]+|aprov[a-z]+|pass(?:ou|aram|ar|am?)|nao (?:me )?(?:fez|fizeram|entreg[a-z]+)|pendencias|pendentes?|em branco|alunos?|turmas?|projetor|data ?show|sala de video|reservas?|agenda|horario|aulas?|lanc(?:ar|ei|ado|ada|adas|ou)|prazo|feriado|avisos?|sistema|portal|chamada',
  ),
);
const ALSO = asWords(
  'melhor[a-z]*|pior[a-z]*|subiu|caiu|quase|ano|final|caderno|pontos?|tabela|mapa|grafico|resumo|situacao|desempenho|pagina|60 por cento',
);
/** Where somebody sits: said of them, it is no order to them. */
const OF_SEATS = asWords('lugar|carteira|cadeira|fila|fileira|lado|atras|frente|fundo|mapa');
/** What is seen, and who was spoken of: "dele", "essa tela". */
const ON_PAGE = asWords(
  'tela|pagina|lista|del[ea]s?|ess[ae]s?|ver|desc[a-z]+|sob[ea]|rol[ae]|volta',
);
const NAMED_IN = new RegExp(NAMED.source, 'u');
/** Somebody spoken of, "a Camila", "do Davi", and not spoken to. */
const OF_SOMEBODY = /(?<![a-z])(?:[dn]?[oa]|pr[oa]|com) \{/iu;
const POINTS = /(?<![:\d])\d{1,2}(?:[.,]\d+)?(?![\d}:])/gu;

/** What goes on from what was just said, in no more words than these: "e no outro", "não, do segundo". */
const SHORT = 9;
const NEXT = asStart(
  `(?:(?:nao|mas|ta|ah|ai|agora|entao|tambem) )*${any(
    'e (?:se|el[ea]s?|o que|com|sem|contando|tirando|mais|menos|antes|os?|as?|n[oa]s?|d[oa]s?|em|pr[ao]|quem|qual|quais|quant[oa]s|ontem|hoje|amanha|isso|depois)|(?:d|n|pr)[oa]s?(?! que)|so (?:os?|as?|n[oa]|d[eoa]|quem|dess[ea]s|isso)|(?:o|a|os|as) (?:proxim|anterior|outr|resto|contrario|mesm|segund|terceir|primeir|ultim)[a-z]*',
    String.raw`(?:em|por) ordem|explica|detalh[a-z]+|fala mais(?! baixo| alto)|(?:tem )?mais alguem|tem certeza|desde quando|quant[oa]s (?:sao|deram|no total|ao todo)|quem (?:e|sao) [oa]s?|(?:mostra|apaga|lanca|tira|reserva)(?= *$| (?:de novo|ess|isso|\d|zero))|junta|dess[ea]s?|ess[ea]s?(?= *$| (?:ai|mesm[oa]s?|nao|dois|duas)\b)|aquel[ea]|faz (?:igual|a mesma|o mesmo)|repete|volta|abre|poe|bota|coloca|foi (?:em|no|na|de|quando|quem)|qual del[ea]s|(?:um|uma|zero|\d+)(?: e mei[oa])?$|deles|delas|eu (?:quis dizer|falei)|nao e ess[ea]|por que|como(?: assim)?$`,
  )}`,
);
const ANSWERS = setOf(
  `sim nao pode ser quero claro isso esse essa outro outra ambos dois duas primeiro segundo terceiro ultimo ultima
  primeira segunda terca terceira quarta quinta sexta deixa depois nenhum nenhuma tanto faz hoje amanha reserva
  reservar numero letra confirmo confirma confirmar certeza opcao tarde manha noite cancela cancelar salva salvar
  grava gravar muda mudar troca trocar certo certa errado errada precisa nem fechou beleza ok bora serve aquele aquela mesmo mesma todo toda
  todos todas ambas cima baixo melhor positivo negativo quieto manda ver ainda meio quarto quinto feira ontem`,
);

/** Whether something is asked, or ordered, with the words of a request. */
const isAsking = (text: string) =>
  asAsked(text).endsWith('?') || IS_THERE.test(bare(text)) || WHICH.test(bare(text));
const wordsOf = (text: string) => plainly(bare(fluent(text)));
/** What is of the conversation itself, whatever there is on the page, and is known before the request is read; null when
 * it is none of it. "Pera, e quem faltou na prova?" is a request. */
export function orderIn(text: string): 'hold' | 'end' | 'stop' | 'noise' | null {
  const said = bare(text);
  if (!said || INVENTED.test(said)) return 'noise';
  const isToRobot = ROBOT.test(said) && said.split(' ').length <= FEW;
  if (ENDS.test(said)) return STAYS.test(said) ? 'stop' : 'end';
  if (STOPS.test(said) || (isToRobot && STOPS_ROBOT.test(said))) return 'stop';
  const isHeld = HOLDS.some((one) => one.test(said)) || (isToRobot && HOLDS_ROBOT.test(said));
  const isMore = (isAsking(text) || ORDERS.test(said)) && THINGS.test(wordsOf(text));
  // "Não, pera, era o Davi."
  return isHeld && !isMore && !rightIn(text) ? 'hold' : null;
}
/** Whether it has the sign of a request: something asked or ordered, of what the robot knows. */
function isRequest(text: string, said: string, hearing: Hearing): boolean {
  if (isCalling(text, hearing)) return false;
  const { heard, aim } = hearing;
  const clean = wordsOf(text);
  const { masked, isSaid } = heard.said;
  const isOfIt = THINGS.test(clean) || isSaid;
  if (ASKS_ROBOT.test(said) && isOfIt) return true;
  // "Muda o Davi de lugar", and not "muda de lugar, menino".
  if (OF_SEATS.test(said) && OF_SOMEBODY.test(masked) && ORDERS.test(said)) return true;
  if (isOfClass(text)) return false;
  const isOfPart = ALSO.test(clean) || partIn(text, aim.term) !== undefined;
  const isOfSomebody = OF_SOMEBODY.test(masked);
  const points = masked.match(POINTS)?.length ?? 0;
  const isGrade = masked.includes('{') ? points > 0 : points > 1 && /\bnota/u.test(said);
  if (isGrade && (isOfIt || isOfPart)) return true;
  const isOrder = ORDERS.test(said);
  return (
    OF_PAGE.test(said) ||
    GIVES.test(plainV1(heard.clean)) ||
    ((isOrder || isAsking(text)) && (isOfIt || isOfSomebody)) ||
    (isOrder && isOfPart)
  );
}
/** For as long as this, whoever asked something is still talking with the robot. */
const GOING_ON_MS = 60_000;
const isTalking = ({ isAsked, isWaiting, sinceLast }: Now) =>
  isAsked || isWaiting || sinceLast < GOING_ON_MS;
/** Any sign that it is of the page, while they talk: an order, a question, somebody or something that the robot knows. */
function hasSign(text: string, said: string, { heard, aim }: Hearing): boolean {
  const clean = wordsOf(text);
  return (
    [ORDERS, OF_PAGE, ON_PAGE].some((some) => some.test(said)) ||
    [THINGS, ALSO].some((some) => some.test(clean)) ||
    NAMED_IN.test(heard.said.masked) ||
    partIn(text, aim.term) !== undefined
  );
}
/** Whether it goes on from what is on the page or, with no word that could be of anything else, answers it. */
function isNext(said: string, { isAsked }: Now): boolean {
  const words = said.split(' ');
  if (words.length > SHORT) return false;
  const isKnown = (one: string) =>
    [AROUND, AGAIN, ANSWERS].some((some) => some.has(one)) || THINGS.test(one) || /^\d/u.test(one);
  return NEXT.test(said) || (isAsked && words.every(isKnown));
}
/** Whether it is said to the class, or by it, whatever else it may seem: then not even what the robot understands
 * alone is done. */
export const isOfRoom = (text: string, hearing: Hearing): boolean =>
  isCalling(text, hearing) || (isOfClass(text) && seatsIn(hearing, { isOnMap: false }) === null);
/** Whom it is for, of what the robot did not understand alone (`hear`). */
export function meantBy(text: string, hearing: Hearing, now: Now): Meant {
  const order = orderIn(text);
  if (order) return order;
  const said = bare(text);
  const words = said.split(' ');
  if (isOnly(words, SOUNDS)) return 'murmur';
  if (isOnly(words, AGREES, SOUNDS)) return now.isAsked ? 'ask' : 'murmur';
  if (isRequest(text, said, hearing) || TO_ROBOT.test(said)) return 'ask';
  if (!isTalking(now) || isCalling(text, hearing)) return 'room';
  // "Qual é a minha próxima aula depois do intervalo": the break is of the room, and the question is not.
  const isAsked = (isAsking(text) || ORDERS.test(said)) && !isToClass(text);
  if (isAsked && (THINGS.test(wordsOf(text)) || hearing.heard.said.isSaid)) return 'ask';
  if (isOfRoom(text, hearing)) return 'room';
  const rest = bare(hearing.heard.said.masked.replace(NAMED, ' '));
  return isNext(rest, now) || hasSign(text, said, hearing) ? 'ask' : 'room';
}
