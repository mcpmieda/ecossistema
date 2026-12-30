import type {
  ActionV1,
  AssistantActionV1,
  MeasureV1,
  WhenV1,
} from '../../../shared/teachers/assistant-v1';
import { plainV1 } from '../../../shared/teachers/names-v1';
import { SCHOOL, type ClassTerm } from '../school';
import { ALL, asCondition, inTerm, termsTold } from './answers';
import { isEnding, isOfEnd } from './measures';
import { NEAR } from './tips';
import { partIn } from './understand';

/*
 * What teachers ask the most, understood here: at once and for nothing. As with the grades, every word has
 * to be known. With one that is not, it may be asking something else, and Claude reads it.
 */
const setOf = (words: string) => new Set(words.split(/\s+/u));
/** What may be said around a question without changing it. */
const AROUND = setOf(
  `quem quais qual que quanto quantos quantas o a os as um uma e eh eu me mim foi foram sao esta estao ta tao
  tem tenho teve tiveram tirou tiraram ficou ficaram com de do da dos das no nu na nos nas em pra pro para agora
  ainda aqui daqui cade diga diz fala fale mostra mostre mostrar lista liste listar ver veja quero queria
  saber sera meus aluno alunos alguem turma turmas gente ai la entao robo voce pode poderia dizer falar nome nomes mas`,
);
/** And around what goes on from the question before: "eu falo da nota do ano". */
const AGAIN = setOf(
  `e mas nao eu quis dizer falo falei digo assim em relacao a o as os nota notas seria era sobre agora entao
  quero queria de do da dos das no na nos nas so com isso mesmo quanto qual quais como fica ficou sao`,
);
/** Without it "as notas do 8A" are a page to open, and not the question before. */
const CLEARS_UP = /\b(?:fal[eo]i?|digo|quis|relacao)\b/u;
/** And with the name of a student: never what may be a grade of theirs, or of what to do with one. */
const OF_SOMEBODY = setOf(
  `como vai anda situacao falta faltam faltas passar passando passou nao ou precisa pontos ponto nota notas
  media soma ficha cartao abre abra abrir aluna bem mal fica ficar passaram aprovado aprovada aprovados reprovado reprovada
  reprovados reprovou reprovaram`,
);
const TO_SEE = /\b(?:abr\w+|ficha|cartao|ver|veja|mostr\w+)\b/u;
/** And with a question mark: "a Ana não fez a prova?" is no grade. */
const DID = setOf('fez fizeram entregou');
/** And around who passed: "quem já passou", "ninguém reprovou?". */
const OF_THE_END = setOf(
  `depois apos fez fizeram fazer pegou pegaram precisou precisaram precisa vai vao fica ficam ficar ja fim final
  todos todas todo mundo ninguem so`,
);
const OF_LESSONS = setOf(
  `aula aulas horario horarios minha minhas meu meus proxima proximas quando semana feira dia dou pego hora horas
  comeca comecam comeco termina terminam termino acaba acabam acabo saio entro chego largo primeira ultima por
  estou to manha tarde noite cedo falta tempo acabar terminar volta voltam`,
);

const PLEASE = /\bpor favor\b/u;
const WHY = /\b(?:e )?(?:por ?que|(?:qual )?o? ?motivo)\b/u;
const asWords = (some: string) => new RegExp(String.raw`\b(?:${some})\b`, 'u');
const YEAR = asWords('(?:(?:n?[do]|n?es[st]e|de) )?ano(?: (?:todo|inteiro|letivo))?|anual|direto');
/** "Em 2026", in 2026. */
const thisYear = () => new RegExp(String.raw`\b(?:em |de )?${SCHOOL.year}\b`, 'u');
/** "1º", "segundo", and what of. */
const NTH = String.raw`(?:([123])\s?[ºo°]?|(primeiro|segundo|terceiro))`;
const UNIT = '(?: (?:tri(?:mestre)?|unidade))';
const TERM = new RegExp(String.raw`\b(?:n?d?o )?${NTH}${UNIT}\b`, 'u');
/** "No terceiro", with nothing after it. */
const NTH_ALONE = /\b[dn]?o (?:([123])[ºo°]|(primeiro|segundo|terceiro))(?=[\s.?!]*$)/u;
const THIS_TERM = /\b(?:n?d?[eo]s[st]e|n?d?o) tri(?:mestre)?(?: atual)?\b/u;
const THIS_MONTH = /\b(?:n?d?es[st]e|n?d?o) mes\b/u;
/** The one in sight, as when none is said. */
const THIS_CLASS = /\b[nd]?es[st]a turma\b/u;
/** "E como ficou o 6A?" is of its grades, whatever came before. */
const HOW_IS_IT = /\bcomo\b|\bfic(?:a|ou|aram)\b/u;
const HERE = /\b(?:[nd]?es[st]a turma|[nd]a (?:minha )?turma|d?aqui)\b/u;
/** Each apart from the others. */
const EACH = /\b(?:por|(?:em |de |na )?cada) (?:turma|sala|classe)\b/u;
const EVERYWHERE = /\b(?:todas )?(?:as )?minhas turmas(?: todas)?\b|\btodas as turmas\b/u;
const SCHOOL_YEARS = ['sexto', 'setimo', 'oitavo', 'nono'];
const SCHOOL_YEAR =
  /\b(?:(?:[dn]?[oa]s?|de|em) )?(?:([6-9])[ºo°]? anos?|(sexto|setimo|oitavo|nono)(?:s? anos?|s))\b/u;
/** "Do 1º pro 2º trimestre": what changed in the second of them. */
const SPAN = new RegExp(
  String.raw`\b(?:d?o )?${NTH}${UNIT}? (?:para|pra|pro|ao)(?: o)? ${NTH}${UNIT}?\b`,
  'u',
);
const TOP = /\b(?:os|as|top) (\d{1,2})\b/u;
const ABSENT = /\bmais de (\d{1,2}) faltas?\b/u;
/** "Tirou mais de 8", and not "60%". */
const THAN = '(mais|menos|acima|abaixo|maior|menor) (?:de|do que|que)';
const SCORE = new RegExp(
  String.raw`\b(?:tirou|tiraram|com|nota)(?: ${THAN})? (\d{1,2}(?:[.,]\d+)?)(?: pontos?)?\b(?!\s?%)`,
  'u',
);
const OF_WHOM = /\b(?:quem|qua(?:l|is)|quantos|alunos?|alguem)\b/u;
/** Shown on the page, and not only told: "bota na tela". */
const ON_SCREEN =
  /(?:(?:bot|coloc|jog|mostr|abr)[ae]\s+(?:a[ií]\s+)?)?(?<![\p{L}\d])na tela(?![\p{L}\d])/iu;
/** "Quantos por cento", "qual a taxa de": every count says how much of everybody it is. */
const PART_OF = '(?:porcentage(?:m|ns)|percentua(?:l|is)|taxas?|indices?)';
const SHARE = new RegExp(
  String.raw`\bquant[oa]s? (?:por ?cento|%)|\bem ${PART_OF}|(?:\bqua(?:l|is) (?:(?:e|foi|sao|foram) )?(?:[oa]s? )?)?\b${PART_OF}(?= (?:d[aeo]s?|abaixo|acima|que|com|sem)\b)`,
  'gu',
);
const SIGNS: Record<string, '>' | '<'> = {
  mais: '>',
  acima: '>',
  maior: '>',
  menos: '<',
  abaixo: '<',
  menor: '<',
};
const ORDER = ['primeiro', 'segundo', 'terceiro'];
/** Who passed and who did not: in a trimester or, once the final recovery begins, in the year. */
const PASSED =
  '(?:pass(?:ou|aram)|consegu(?:iu|iram) passar|aprov(?:ei|ad[oa]s?)|promovid[oa]s?|se salv(?:ou|aram))';
const DID_NOT = `nao (?:(?:fo(?:i|ram)|fic(?:ou|aram)) )?${PASSED}`;
const LOST = 'repet(?:iu|iram)|retid[oa]s?|perd(?:eu|eram) o ano';
const FAILED = `(?:${DID_NOT}|reprov(?:ou|ei|aram|ad[oa]s?)|va(?:i|o) reprovar|${LOST})`;
/** The final recovery, which is "a final" too. */
const FINAL = '(?:recuperac(?:ao|oes)(?: fina(?:l|is))?|(?:[nd]?a|pra|prova) final)';
/** Who took none: "direto", "por média", "pelo regimento", "não foi pra recuperação". */
const DIRECT = '(?:direto|por media|pelo regimento)';
const NEEDED_NONE =
  'nao (?:fo(?:i|ram)|fic(?:ou|aram|am?)|precis(?:ou|aram|am?)|peg(?:ou|aram)) (?:(?:pra|para|de|em) (?:a )?)?';
const WITHOUT = `(?:sem (?:ficar de |fazer |precisar de )?(?:a )?|${NEEDED_NONE})(?:recuperacao|final)`;
/** Who has no grade in it yet, and who did not come: "sem nota", "não fez", "faltou". */
const NO_GRADE = '(?:sem|nao tem|falt(?:a|am|ando)(?: lancar)?)(?: [ao]s?)? notas?';
const WAITS = 'aguardando(?: a)? notas?';
const NO_SHOW = String.raw`n ?\/? ?c`;
const NOT_YET = `${NO_GRADE}|${WAITS}|falt(?:a|am) fazer|ainda nao (?:fez|fizeram|fo(?:i|ram))`;
const CAME = '(?:fez|fizeram|fo(?:i|ram)|veio|vieram|compareceu|compareceram|apareceu|apareceram)';
const END = {
  failed: asWords(`${FAILED}|reprovac(?:ao|oes)`),
  passed: asWords(`${PASSED}|aprovac(?:ao|oes)`),
  /** Whoever was not direct took it, or failed: Claude reads it. */
  notDirect: asWords(`${DID_NOT} ${DIRECT}`),
  without: asWords(`${DIRECT}|${WITHOUT}`),
  recovery: asWords(`(?:prova d[ae] )?${FINAL}`),
  pending: asWords(NOT_YET),
  missed: asWords(`nao ${CAME}|falt(?:ou|aram)|${NO_SHOW}`),
  /** Whoever took it, and not the page of it to be opened: "mostra a recuperação". */
  taken: asWords('(?:de|em) recuperacao'),
  toTake: asWords('(?:de|em|pra|para a|peg(?:ou|aram)) recuperacao'),
  how: asWords('como (?:foi|foram|esta|ta)'),
  whole: asWords('resumo|resultados?(?: fina(?:l|is))?|como (?:termin|acab|fic)(?:ou|aram)'),
};
/** Said only of the final recovery: while it is open, every other grade is in. */
const onlyOfIt = () => asWords(SCHOOL.recovery.state === 'open' ? NOT_YET : `${WAITS}|${NO_SHOW}`);
/** Each thing that is asked has its own, and "quem é que" is one. */
const ASKS = /\b(?:quem|quant[oa]s|qua(?:l|is))\b(?! (?:e )?que)/u;
/** Some of whom the question before is of. */
const OF_THESE = /\b(?:(?:dentre|entre) )?(?:d?ess[ea]s|d?est[ea]s|d?el[ea]s)\b/giu;
/** Out loud "e" is often heard as "é". And "os 2 reprovados", "o aprovado", are the ones that were just
 * counted. */
const GOES_ON = /^\s*(?:(?:t[aá]|a[ií]|ok|ent[aã]o|certo)[\s,]+)?[eé]\s/iu;
const COUNTED = [
  /\b(?:quem|qua(?:l|is)) (?:(?:[eé]|foi|foram|s[aã]o) )?[oa]s?\s/iu,
  /\b[oa]s \d{1,2}\b/iu,
];
const isSaid = (said: string, ways: readonly RegExp[]) => ways.some((words) => words.test(said));
const DAYS = ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo'];
const LESSONS = asWords(
  'aulas?|horarios?|pego|proxima turma|que horas? (?:e )?(?:que )?(?:eu )?(?:saio|entro|chego|largo|comeco|termino|acabo)',
);
const HOUR = /\bque horas?\b/u;
/** Of the whole day, and not of the next lesson. */
const OF_THE_DAY = /\b(?:saio|entro|chego|largo|primeira|ultima)\b/u;
/** Whoever is in it, what was, and when the year of lessons ends: Claude reads it. */
const NOT_LESSONS = asWords(
  'quem|alunos?|alguem|foi|foram|falt(?:ou|am|aram|as)|falta(?! (?:pra|para))|aulas? falta|(?:pra|para) (?:a )?turma|quando (?:acab|termin|comec)\\w+|depois d[oa]',
);
/** Without asking, "a aula acaba agora" is said to the class. */
const ENDS_OR_BEGINS = /\b(?:acab|termin|comec)\w+/u;
const ASKS_WHEN = /\bque horas?\b|\bquanto tempo\b|\bqua(?:l|is)\b|\bquantas?\b/u;
/** "Com que turma eu estou agora", "quais turmas eu tenho hoje": the classes are of the lessons. */
const TURN = asWords(
  '(?:qual|quais|que|quantas) turmas? (?:e )?(?:que )?(?:eu )?(?:estou|to|tenho|dou|pego|vou ter|e)|tenho (?:qual|quais|que|quantas) turmas?|minhas? turmas?',
);
const IN_A_MOMENT = /\b(?:agora|depois|em seguida)\b/u;
const WILL_HAVE = /\bvou ter\b/u;
const OF_A_DAY = asWords(`hoje|amanha|(?:na|de|da|toda) (?:${DAYS.join('|')})s?`);

/*
 * A few questions are only taken in the ways they are asked, each word in its place: with the same words
 * in another order the teacher asks for something else.
 */
const LEAD =
  '(?:(?:e|ai|entao|mas|ok|robo|oi|olha|me|diz|diga|dizer|fala|fale|falar|mostra|mostre|mostrar|lista|liste|listar|ver|quero|queria|saber|sabe|voce|pode|poderia|sera que|d?n?[oa]) )*';
const TAIL = '(?: (?:robo|ai|entao|hein|mesmo|em|(?:[dn]|pel)?[oa]s?))*';
const inWays = (...ways: string[]) => new RegExp(`^${LEAD}(?:${ways.join('|')})${TAIL}$`, 'u');
const TAUGHT = '(?:disciplina|materia)s?';
const TEACH = '(?:tenho|dou aulas?|dou|pego|ensino|leciono|atendo)';
const STUDENTS = '(?:alunos?|estudantes?)';
const IN_ALL = '(?: ao todo| no total)?';
/** Of the classes, of the one in sight or said, and of all of theirs whatever is in sight. */
const SIZE = inWays(
  `quantos ${STUDENTS}(?: (?:que )?(?:tem|ha|existem|sao|estudam))?`,
  `(?:tem|sao|ha) quantos ${STUDENTS}`,
  `(?:qua(?:l|is) )?(?:e )?(?:o |a )?(?:total|numero|quantidade) de ${STUDENTS}(?: que tem)?`,
);
const SIZE_IN_ALL = inWays(`quantos ${STUDENTS}(?: (?:tem|sao))? (?:ao todo|no total)`);
const SIZES = inWays(
  `(?:eu )?(?:tenho )?quantas (?:turmas?|salas?)(?: (?:que )?(?:sao|eu ${TEACH}|${TEACH}))?${IN_ALL}`,
  `(?:em )?(?:quais|que) turmas?(?: que)? eu ${TEACH}|quais turmas (?:eu )?tenho`,
  `(?:quais |quantas )?(?:sao )?(?:as )?minhas turmas(?: sao)?`,
  `(?:qua(?:l|is)|que) (?:e |sao )?(?:as? )?(?:minhas? )?${TAUGHT}(?: (?:que )?eu ${TEACH})?`,
  `(?:eu )?(?:tenho |dou aulas? (?:pra|para) |ensino |atendo )quantos ${STUDENTS}${IN_ALL}`,
  `quantos ${STUDENTS} (?:que )?(?:eu )?${TEACH}${IN_ALL}`,
  `(?:qual )?(?:e )?(?:o )?(?:total|numero|quantidade) de (?:${STUDENTS} que (?:eu )?tenho|turmas(?: que (?:eu )?tenho)?)`,
  `(?:qual )?(?:e )?(?:a )?(?:minha )?(?:maior|menor) turma(?: que eu tenho)?`,
  `(?:qual|que) turma (?:que )?(?:e )?(?:a )?(?:que )?(?:tem (?:mais|menos) ${STUDENTS}|(?:mais )?(?:cheia|vazia)|maior|menor)`,
);
/** With a class said, only its students are counted. */
const COUNTED_IN = inWays(
  `(?:eu )?(?:tenho )?quantos ${STUDENTS}(?: (?:que )?(?:tem|sao|eu tenho|tenho))?${IN_ALL}`,
  `(?:qual )?(?:e )?(?:o )?(?:total|numero|quantidade) de ${STUDENTS}(?: que (?:eu )?tenho)?`,
  `quantas turmas?(?: (?:que )?(?:eu )?tenho)?`,
);
const BARE = inWays(`quantos ${STUDENTS}(?: sao)?`);
/** "E a menor?", "e ao todo?", after them. */
const SIZES_AGAIN = inWays(
  `(?:maior|menor)|(?:a )?que tem (?:mais|menos)(?: ${STUDENTS})?|ao todo|no total|(?:quantos )?(?:${STUDENTS} )?em cada(?: uma)?`,
);

const PUT = '(?:lancar|digitar|colocar|botar)';
const TYPED = '(?:lancei|digitei|coloquei|botei|fechei)';
const DONE = '(?:lancad|digitad)[oa]s?';
const LACKS = '(?:(?:ta|esta|estao) )?falt(?:a|am|ando)';
const BLANK = '(?:em branco|pendentes?|sem nota)';
/** What is to be typed: "o que", said alone, may be of the student that was just asked about. */
const LACKING = inWays(
  `(?:o )?que (?:e que )?(?:eu )?(?:ainda )?${LACKS}|${LACKS} (?:o )?que|${LACKS} (?:mais )?alguma coisa`,
);
const BLANKS = inWays(
  // "O que falta lançar", "quais notas faltam", "tem nota faltando".
  `(?:o )?que (?:e que )?(?:eu )?(?:ainda )?(?:me )?${LACKS}(?: eu)?(?: ainda)? ${PUT}(?: de nota)?(?: ainda)?`,
  `${LACKS}(?: eu)?(?: ainda)? ${PUT}(?: (?:mais )?(?:o que|alguma coisa|algo|(?:as |alguma |algumas |mais )?notas?))?`,
  `(?:quais|que|quantas)(?: sao)?(?: as)? notas? (?:que )?(?:eu )?(?:ainda )?${LACKS}(?: eu)?(?: ainda)?(?: ${PUT})?`,
  `(?:quais|que|quantas) notas? (?:que )?(?:ficou|ficaram|estao|tao|ta|esta) (?:${BLANK}|faltando)`,
  `(?:ainda )?${LACKS} (?:quantas |quais |(?:mais )?alguma |algumas |mais |as? )?notas?(?: (?:pra|para) (?:eu )?${PUT})?`,
  `(?:ainda )?tem (?:alguma )?notas? (?:faltando|${BLANK}|(?:pra|para|por) (?:eu )?${PUT})`,
  `(?:as )?notas (?:${BLANK}|faltando|que (?:ainda )?${LACKS}|por ${PUT})`,
  // "Já lancei tudo", "tá tudo lançado", "o que eu tenho que lançar".
  `(?:eu )?(?:ja )?${TYPED} (?:tudo|todas(?: as notas)?|as notas todas)|(?:eu )?ja ${TYPED} as notas`,
  `(?:ja )?(?:ta|esta) tudo ${DONE}|(?:as )?notas (?:ja )?(?:estao |tao |foram )(?:todas )?${DONE}`,
  `(?:eu )?(?:ja )?terminei de ${PUT}(?: tudo| (?:todas )?as notas)?`,
  `(?:o )?que (?:e que )?(?:eu )?(?:ainda )?(?:tenho|preciso) (?:que |de |pra |para )?${PUT}(?: ainda)?`,
  `(?:quais|que) notas? (?:que )?eu (?:ainda )?nao ${TYPED}(?: ainda)?|(?:o )?que (?:que )?eu (?:ainda )?nao ${TYPED}(?: ainda)?`,
  `(?:quais )?(?:sao )?(?:as )?(?:minhas )?pendencias|tem (?:alguma )?pendencia|(?:o )?que (?:ta|esta) pendente`,
  '(?:eu )?(?:to|estou) devendo (?:alguma )?notas?',
);
/** Which classes, of all of theirs. */
const BLANKS_WHERE = inWays(
  `(?:em |de )?(?:qual|quais|que) turmas? (?:que )?(?:ainda )?${LACKS}(?: eu)?(?: ${PUT})?(?: mais| alguma| as?)? ?(?:notas?)?`,
  `(?:em )?(?:qual|quais|que) turmas? (?:que )?(?:ta|esta|estao|tao|ficou|ficaram|tem|ainda tem)(?: com)? (?:notas? )?(?:${BLANK}|faltando)`,
  `(?:em |de )?onde (?:e que )?(?:ainda )?${LACKS}(?: ${PUT})? notas?|${LACKS}(?: ${PUT})?(?: [oa]s?)?(?: notas?)? (?:em|de) (?:qual|quais|que) turmas?`,
);
/** "Quais avaliações": of any of them. */
const WHICH_PART = /\b(?:qual|quais|que) (?:avaliac(?:ao|oes)|atividades?|provas?)\b/u;
const PART_LACKS = inWays(`(?:que )?(?:ainda )?${LACKS}(?: eu)?(?: ${PUT})?`);
/** "Já lancei a prova?" */
const PART_TYPED = inWays(`(?:eu )?ja ${TYPED}`);
/** "Pra fechar o trimestre": what for, and not what. */
const TO_CLOSE =
  /\b(?:pra|para) (?:eu )?(?:fechar|terminar|acabar|encerrar)(?: (?:o|as|esse|este) (?:trimestre|notas))?(?=[\s?.!]*$)/u;

const TERM_NAME = /\b(?:tri(?:mestre)?|unidade)\b/u;
/** In the place of the trimester, and of the final recovery, whichever they are. */
const [T, R] = ['ttt', 'rrr'];
const ONE = `(?:(?:o|a|esse|este|essa) )?(?:proximo )?(?:${T}|${R})`;
const OF_ONE = `(?: (?:(?:[dn][oa]|desse|deste) )?(?:${T}|${R}))?`;
const TURNS =
  '(?:(?:vai )?(?:fecham?|fechar|acabam?|acabar|terminam?|terminar|encerram?|encerrar|comecam?|comecar|abrem?|abrir)|fechou|acabou|terminou|encerrou|comecou|abriu)';
const CHANGE = '(?:lancar|digitar|mudar|alterar|corrigir)';
const LET = '(?:eu )?(?:ainda )?(?:posso|podemos|da (?:pra|para)|tenho (?:pra|para))';
const TERMS = inWays(
  `(?:quando|(?:em )?que dia|que data) (?:e que |que )?(?:${TURNS} (?:${ONE}|as notas)|${ONE} ${TURNS}|(?:e|vai ser|foi) (?:${ONE}|o (?:prazo|fechamento)(?: das notas)?${OF_ONE}))`,
  `(?:ate quando|ate que dia) (?:e que )?(?:(?:vai|vao) (?:${ONE}|as notas)|${LET} ${CHANGE}(?: (?:as? )?notas?)?${OF_ONE})`,
  `(?:qual|quando) (?:e )?(?:o |a )?(?:prazo|ultimo dia|data limite)(?: (?:das? notas?|(?:pra|para|de) (?:eu )?${CHANGE}(?: (?:as? )?notas?)?))?${OF_ONE}`,
  `(?:em )?(?:que|qual) (?:e )?(?:o )?${T}(?: (?:que )?(?:a gente |nos |eu )?(?:esta|ta|estamos|estou|e|e esse|e este|atual|esta aberto|ta aberto))?`,
  `(?:a gente |nos )?(?:esta|ta|estamos) em (?:que|qual) ${T}`,
  `(?:falta(?:m)? )?(?:muito|pouco|quanto|quanto tempo|quantos dias|quantas semanas) (?:ainda )?(?:faltam? |(?:eu )?tenho )?(?:pra|para|pro) (?:(?:o )?(?:fim|final)(?: d[oa])? (?:${T}|${R})|(?:o )?${ONE} (?:acabar|fechar|terminar)|(?:acabar|fechar|terminar|encerrar) (?:${ONE}|as notas)|${CHANGE}(?: (?:as )?notas?)?${OF_ONE})`,
  `${ONE} (?:ja |ainda )?(?:(?:ta|esta) (?:abert|fechad)[oa]|fechou|acabou|abriu|comecou|terminou)|ja (?:fechou|acabou|abriu|comecou|terminou) ${ONE}`,
  `(?:eu )?ainda (?:posso|da (?:pra|para)) ${CHANGE} (?:as? )?notas?${OF_ONE}|(?:eu )?(?:posso|da (?:pra|para)) ${CHANGE} (?:as? )?notas?${OF_ONE} ainda`,
);
const TERMS_ALONE = inWays(`(?:em )?(?:que|qual) (?:e )?(?:o )?${T}`);
/** "E o terceiro?", "e a recuperação?", after one of them. */
const TERMS_AGAIN = new RegExp(`^e (?:quando ${TURNS} )?(?:d?[oa] )?(?:${T}|${R})$`, 'u');
/** What the page said of a trimester: what comes next may be of another one. */
const isOfTerms = (last: AssistantActionV1 | null) =>
  last?.do === 'say' && [null, 1, 2, 3, 4].some((id) => termsTold(id) === last.line);

type OfStudents = MeasureV1 & Pick<ActionV1<'students'>, 'first' | 'where'>;
const by = (
  of: MeasureV1['of'],
  first: 'most' | 'least' = 'most',
  where: OfStudents['where'] = [],
): OfStudents => ({ of, part: '', first, where });
const is = (
  of: MeasureV1['of'],
  value: number,
  sign: OfStudents['where'][number]['is'] = '=',
): OfStudents['where'] => [{ of, part: '', is: sign, value }];
const POINTS = '(?:notas?|medias?|somas?|pontuac(?:ao|oes)|alunos?|desempenhos?|rendimentos?)';
/** "Maior nota", "notas mais altas". */
const endOf = (one: string, over: string) =>
  new RegExp(
    String.raw`\b(?:[oa]s? )?(?:${one})(?:es)? ${POINTS}\b|\b${POINTS} mais ${over}[ao]s?\b`,
    'u',
  );
/** "Os melhores", "o pior": of what, the question before may say. */
const alone = (one: string) => new RegExp(String.raw`\b(?:${one})es\b|\b[oa] (?:${one})\b`, 'u');
const BEST = by('sum');
const WORST = by('sum', 'least');
const ABSENTEES = by('absences');
const BELOW = by('missing', 'most', is('below', 1));
const ABOVE = by('sum', 'most', is('below', 0));
const ROSE = '(?:melhor|aument|avanc)(?:ou|aram)|(?:sub|cresc|evolu)(?:iu|eu|iram|eram)';
const FELL = '(?:pior|baix)(?:ou|aram)|ca(?:iu|iram)|desc(?:eu|eram)';
const OF_GRADES = '(?: (?:as?|de|na) notas?)?';
/** "Mais melhorou", "melhorou mais a nota". */
const most = (words: string) =>
  new RegExp(String.raw`\b(?:mais (?:${words})|(?:${words}) mais)${OF_GRADES}\b`, 'u');
/** "Subiu a nota", "caiu". */
const only = (words: string) => new RegExp(String.raw`\b(?:${words})${OF_GRADES}\b`, 'u');
/** The first that is there is the question. */
const OF_STUDENTS: readonly (readonly [words: RegExp, asked: OfStudents])[] = [
  [/\bmais (?:faltou|faltaram|(?:tem |teve )?faltas)\b|\b(?:faltou|faltaram) mais\b/u, ABSENTEES],
  [/\bt(?:em|eve) mais falta\b/u, ABSENTEES],
  [/\bquem (?:e que )?(?:mais faltam?|faltam? mais)\b/u, ABSENTEES],
  [endOf('maior|melhor', 'alt'), BEST],
  [endOf('menor|pior', 'baix'), WORST],
  [
    asWords(
      'abaixo(?: d[ao] (?:media|minimo))?|(?:no|de|em) vermelho|notas? vermelhas?|sem media|precis(?:a|am|ando) de (?:ajuda|notas?)',
    ),
    BELOW,
  ],
  [/\b(?:na|acima da|com a) media\b|\bnotas? azu(?:l|is)\b/u, ABOVE],
  [
    /\bnao (?:fez|fizeram)\b|\bdeix(?:ou|aram) de fazer\b|\bsem fazer\b/u,
    by('undone', 'most', is('undone', 0, '>')),
  ],
  [
    /\bsem nota\b|\bfalt(?:a|am|ando) (?:lancar )?(?:as? )?notas?\b|\bfalta lancar\b/u,
    by('blank', 'most', is('blank', 0, '>')),
  ],
  [/\bzer(?:ou|aram)\b/u, by('mark', 'most', is('mark', 0))],
  [
    /\bquase(?: (?:la|passando|na media|n[oa]s? \d{1,2}(?:[.,]\d)?))?\b/u,
    by('missing', 'least', [...is('missing', 0, '>'), ...is('missing', NEAR, '<=')]),
  ],
  [most(ROSE), by('change')],
  [most(FELL), by('change', 'least')],
  [only(ROSE), by('change', 'most', is('change', 0, '>'))],
  [only(FELL), by('change', 'least', is('change', 0, '<'))],
];
const ENDS: typeof OF_STUDENTS = [
  [alone('maior|melhor'), BEST],
  [alone('menor|pior'), WORST],
];
const SEEMS = '(?:que )?(?:esta |ta |vai |foi |e )?(?:a )?';
const PEOPLE = '(?:alunos? |gente )?(?:que )?';
const WHICH = String.raw`\b(?:qual|quais|que)(?: das minhas| minhas?)? turmas? (?:e )?(?:que )?(?:tem |teve |esta com |ta com |ficou com )?(?:[ao]s? )?`;
type OfClasses = Pick<ActionV1<'classes'>, 'of' | 'first'> & { isAll: boolean };
/** Which class, or how all of them are, is of all, whatever is in sight. */
const OF_CLASSES: readonly (readonly [words: RegExp, asked: OfClasses])[] = [
  [
    new RegExp(
      String.raw`\bmelhor(?:es)? turmas?\b|\bturma ${SEEMS}melhor\b|${WHICH}(?:maior|melhor)(?:es)? ${POINTS}\b`,
      'u',
    ),
    { of: 'share', first: 'most', isAll: true },
  ],
  [
    new RegExp(
      String.raw`\bpior(?:es)? turmas?\b|\bturma ${SEEMS}pior\b|${WHICH}(?:menor|pior)(?:es)? ${POINTS}\b`,
      'u',
    ),
    { of: 'share', first: 'least', isAll: true },
  ],
  [
    new RegExp(String.raw`${WHICH}mais (?:falta(?:s|m)?|faltou|faltaram)\b`, 'u'),
    { of: 'absences', first: 'most', isAll: true },
  ],
  [
    new RegExp(
      String.raw`${WHICH}mais (?:alunos? |gente )?(?:abaixo(?: da media)?|(?:no|de|em) vermelho|com notas? vermelhas?)\b`,
      'u',
    ),
    { of: 'below', first: 'most', isAll: true },
  ],
  ...(
    [
      ['mais', 'recovery', '(?:(?:de|em|na) )?recuperacao(?: final)?'],
      ['mais', 'failed', `(?:${FAILED}|reprovac(?:ao|oes))`],
      ['menos', 'failed', `(?:${FAILED}|reprovac(?:ao|oes))`],
      ['mais', 'passed', `(?:${PASSED}|aprovac(?:ao|oes))`],
      ['menos', 'passed', `(?:${PASSED}|aprovac(?:ao|oes))`],
    ] as const
  ).map(
    ([more, of, some]) =>
      [
        new RegExp(String.raw`${WHICH}${more} ${PEOPLE}${some}\b`, 'u'),
        { of, first: more === 'mais' ? 'most' : 'least', isAll: true },
      ] as const,
  ),
  [
    new RegExp(String.raw`${WHICH}(?:mais )?(?:${ROSE})(?: mais)?\b`, 'u'),
    { of: 'change', first: 'most', isAll: true },
  ],
  [
    new RegExp(String.raw`${WHICH}(?:mais )?(?:${FELL})(?: mais)?\b`, 'u'),
    { of: 'change', first: 'least', isAll: true },
  ],
  [
    /\bcomo (?:estao|tao|vao|andam|foram) (?:as )?minhas turmas\b/u,
    { of: 'share', first: 'least', isAll: true },
  ],
  [
    /\bcomo (?:esta|ta|vai|anda|foi) (?:a |essa |esta )?turma\b|\b(?:media|resumo|aproveitamento) da turma\b/u,
    { of: 'share', first: 'least', isAll: false },
  ],
  // "Como está o 8A", without the class, and "qual a média do 8A".
  [
    /\bcomo (?:esta|ta|vai|anda|foi)(?: [oa])?[\s.?!]*$/u,
    { of: 'share', first: 'least', isAll: false },
  ],
  [
    /^ *(?:(?:qual|quanto|me|diz|diga|mostra|ver|foi|e|a|o) )*(?:media|resumo|aproveitamento) d[oa]\b/u,
    { of: 'share', first: 'least', isAll: false },
  ],
];

/** Who is ill, or gave something, passed nothing. */
const NOT_PASSED = /\bpass(?:ou|aram|ando) (?:mal|aqui|a lista)\b(?! nes)/u;
/** A text that gives its pieces one by one: what is left has to be known. */
function pieces(said: string) {
  let text = ` ${plainV1(said)
    .replace(/\bnum (?=f[ei]z|fo[ir]|pass|ve[im]|apar)/gu, 'nao ')
    .replace(/\b(primeir|segund|terceir)a (?=unidade\b)/gu, '$1o ')
    .replace(PLEASE, ' ')} `;
  const isOther = NOT_PASSED.test(text);
  return {
    /** What was found, and `mark` in its place. */
    take: (words: RegExp, mark = '') => {
      const found = words.exec(text);
      // Said again it is the same, unless it is with another number.
      const isSame = (again: readonly unknown[]) =>
        found!.slice(1).every((value, at) => again[at + 1] === value);
      if (found)
        text = text.replace(new RegExp(words, 'gu'), (...again) =>
          isSame(again) ? ` ${mark} ` : String(again[0]),
        );
      return found;
    },
    /** An assessment of the trimester, by its name. */
    part: (term: ClassTerm) => {
      const found = partIn(text, term);
      if (found) text = found.rest;
      return found?.part.name ?? '';
    },
    // "Diz os nomes", and "no nome", which is how the microphone writes "no nono".
    knows: (...known: readonly ReadonlySet<string>[]) =>
      !isOther &&
      !/\b[nd][ao] nome\b/u.test(text) &&
      (text.match(/[a-z\d]+/gu) ?? []).every((word) => known.some((words) => words.has(word))),
    has: (words: RegExp) => words.test(text),
    /** The whole of it, word after word, without what goes before a class or a piece that was taken. */
    is: (ways: RegExp) => {
      const whole = text.replace(/\s(?:[dn]?[oa]s?|de|em|pr[oa])(?=\s{2,})/gu, ' ');
      return !isOther && ways.test((whole.match(/[a-z\d]+/gu) ?? []).join(' '));
    },
    many: (words: RegExp) => [...text.matchAll(new RegExp(words, 'gu'))].length,
  };
}
type Pieces = ReturnType<typeof pieces>;
/** The same question as a count, and whether it was of how much of everybody. */
function countIn(said: string): { said: string; isShare: boolean } {
  const plain = plainV1(said);
  const count = plain.replace(SHARE, ' quantos ').replace(/quantos\s+quantos/u, 'quantos');
  return count === plain ? { said, isShare: false } : { said: count, isShare: true };
}
/** What a request is asked with. */
type At = {
  /** The class it names. */
  named: string;
  /** Only the subject was said of it, and it is the one in sight. */
  isOfSubject?: boolean;
  /** A class is in sight, and not a page of all of them. */
  inSight?: boolean;
  shown: ClassTerm;
  /** What was done for the question before. */
  last: AssistantActionV1 | null;
};
const termOf = (number: string | undefined, word: string | undefined) =>
  word ? ORDER.indexOf(word) + 1 : Number(number);
function whenIn(text: Pieces, shown: ClassTerm): WhenV1 {
  // "No ano de 2026" says it twice.
  if ([YEAR, thisYear()].filter((words) => text.take(words)).length) return 'year';
  const said = text.take(TERM) ?? text.take(NTH_ALONE);
  if (said) return String(termOf(said[1], said[2])) as WhenV1;
  return text.take(THIS_TERM) ? (String(shown.id) as WhenV1) : '';
}
/** When something changed: in a trimester, from the one before. Of others, or of the year, Claude reads it. */
function changedIn(text: Pieces, shown: ClassTerm): WhenV1 | null {
  const said = text.take(SPAN);
  const when = whenIn(text, shown);
  if (!said) return when === 'year' ? null : when;
  const last = termOf(said[3], said[4]);
  return !when && last === termOf(said[1], said[2]) + 1 ? (String(last) as WhenV1) : null;
}
function dayIn(text: Pieces): number {
  const today = SCHOOL.today.weekday || 7;
  if (text.take(/\bhoje\b/u)) return today;
  if (text.take(/\bamanha\b/u)) return (today % 7) + 1;
  const found = DAYS.findIndex((day) => text.take(new RegExp(String.raw`\b${day}s?\b`, 'u')));
  return found + 1;
}
/** Null when "nessa turma" is of none. With a class that was said, "todas as turmas" stays there, and nobody here knows it. "No nono ano" is
 * every class of theirs of that year or, with none, a class they do not have. It is taken before the
 * period: "ano" would be the whole of this one. */
function placesIn(text: Pieces, { named, inSight = true, last }: At): string[] | null {
  if (named) return [named];
  if (text.take(THIS_CLASS)) return inSight ? [] : spokenOf(last);
  const isAll = text.take(EVERYWHERE) !== null;
  const said = text.take(SCHOOL_YEAR);
  if (!said) return isAll ? [ALL] : [];
  const year = said[1] ?? String(SCHOOL_YEARS.indexOf(said[2]!) + 6);
  const labels = [...new Set(SCHOOL.classes.map(({ label }) => label))];
  const ofYear = labels.filter((label) => label.startsWith(year));
  return ofYear.length ? ofYear : [`${year}º ano`];
}
/** The class that was just talked about; null when there was none, or more than one. */
function spokenOf(last: AssistantActionV1 | null): string[] | null {
  if (last?.do === 'lessons') return last.class ? [last.class] : null;
  const isOfClasses = last?.do === 'students' || last?.do === 'classes';
  const isOne = isOfClasses && last.classes.length === 1 && last.classes[0] !== ALL;
  return isOne ? last.classes : null;
}

function ofSomebody(said: string, who: string[], { shown, last }: At): AssistantActionV1 | null {
  const text = pieces(said);
  const isOfRecovery = text.take(END.recovery) !== null;
  const [when, part] = [whenIn(text, shown), text.part(shown)];
  // Of the recovery there is how the year ended.
  if (isOfRecovery && (part || Number(when))) return null;
  // "E a Ana?": the same of somebody else.
  if (last?.do === 'student' && !isOfRecovery && text.knows(AGAIN))
    return { ...last, who, when: when || last.when, part: part || last.part };
  // Whoever asks to see it sees the student's card.
  const open = text.has(TO_SEE);
  const known = [AROUND, OF_SOMEBODY, ...(said.includes('?') ? [DID] : [])];
  return text.knows(...known) ? { do: 'student', who, when, part, open } : null;
}
/** "Do 7C", after a name that is of students of several classes: whoever of them is of that one. */
function whoseIn(said: string, { named, last }: At): AssistantActionV1 | null {
  if (!named || !pieces(said).knows(AGAIN)) return null;
  const [label] = named.split(' ');
  const ofIt = (who: string) =>
    who
      .split('|')
      .filter((one) => one.includes(`${label}:`))
      .join('|');
  const isApart = (who: string) => new Set(who.match(/\b\w+(?=:)/gu)).size > 1;
  const isAnswer = (all: readonly string[]) => all.some(isApart) && all.every((who) => ofIt(who));
  if (last?.do === 'student' && isAnswer(last.who)) return { ...last, who: last.who.map(ofIt) };
  if (last?.do === 'grade' && isAnswer(last.marks.map(({ who }) => who)))
    return { ...last, marks: last.marks.map((mark) => ({ ...mark, who: ofIt(mark.who) })) };
  return null;
}
const classesBy = (
  of: MeasureV1['of'],
  classes: string[],
  when: WhenV1 = '',
): ActionV1<'classes'> => ({
  do: 'classes',
  classes,
  when,
  of,
  part: '',
  first: 'most',
  why: false,
  open: false,
});
/** With two subjects of theirs, "as turmas de redação" are of one. */
const isOfOne = ({ isOfSubject }: At) =>
  isOfSubject === true && new Set(SCHOOL.classes.map(({ subject }) => subject)).size > 1;
/** The class that is only pointed at: the one in sight or, on a page of all of them, the one just talked
 * about. None is pointed at when it is undefined, and null when there is none. */
function hereIn(text: Pieces, { inSight = true, last }: At): string[] | null | undefined {
  if (!text.take(HERE)) return undefined;
  return inSight ? [] : spokenOf(last);
}
/** How many classes and students there are, and which. */
function sizesIn(said: string, at: At): AssistantActionV1 | null {
  const { isOfSubject, inSight = true, last } = at;
  const text = pieces(said);
  const here = hereIn(text, at);
  const isEach = text.take(EACH) !== null;
  const isAgain = last?.do === 'classes' && last.of === 'size' && text.is(SIZES_AGAIN);
  // "Minhas turmas" is also a place, taken next.
  const isSizes = isAgain || text.is(SIZES);
  // What there is of the answer before is not how many there are: "quantos alunos?".
  const isBare = last !== null && !isEach && text.is(BARE);
  const places =
    here ?? (here === null ? null : placesIn(text, isOfSubject ? { ...at, named: '' } : at));
  if (!places || isBare || isOfOne(at)) return null;
  const isPlaced = here !== undefined || (places.length > 0 && places[0] !== ALL);
  const isCounted = text.is(SIZE) || text.is(SIZE_IN_ALL);
  const isOfMine = isSizes || text.is(SIZES) || (isCounted && (isEach || places[0] === ALL));
  if (!isOfMine && !isCounted) return null;
  // What is taught in one class is of its hours, and the largest is of them all.
  if (isPlaced) return isCounted || text.is(COUNTED_IN) ? classesBy('size', places) : null;
  if (isOfMine) return classesBy('size', [ALL]);
  // "Quantos alunos tem?" goes on from the class before; "ao todo", of the class or of them all.
  const spoken = inSight ? null : spokenOf(last);
  const isLost = text.is(SIZE_IN_ALL) ? inSight || spoken : last?.do === 'lessons' && !spoken;
  return isLost ? null : classesBy('size', text.is(SIZE_IN_ALL) ? [ALL] : (spoken ?? []));
}
/** What is still to be typed: of the classes or, of an assessment, of whom. */
function blanksIn(said: string, at: At): AssistantActionV1 | null {
  const { isOfSubject, shown, last } = at;
  const text = pieces(said);
  const here = hereIn(text, at);
  text.take(TO_CLOSE);
  const isAnyPart = text.take(WHICH_PART) !== null;
  const found = here === undefined ? placesIn(text, isOfSubject ? { ...at, named: '' } : at) : here;
  if (!found) return null;
  const places = here ?? samePlaces(said, found, last);
  const [when, part] = [whenIn(text, shown), text.part(shown)];
  const isWhich = text.is(BLANKS_WHERE);
  // "O que falta?" after a student is what they need, and after the final recovery it is of it.
  const isOfWhom = last?.do === 'student' || (last?.do === 'students' && last.where.some(tookIt));
  if (isOfWhom && !text.has(/\b(?:lanc|digit)\w+/u)) return null;
  const isOfPart = (isAnyPart && text.is(PART_LACKS)) || (part !== '' && text.is(PART_TYPED));
  const isAsked =
    isWhich || isOfPart || text.is(BLANKS) || (last?.do !== 'students' && text.is(LACKING));
  // The parallel test is not for everybody, and of the year a part of it is closed.
  const isOther = when === 'year' || (part && part === shown.parallel?.name) || isOfOne(at);
  if (!isAsked || isOther) return null;
  const classes = places.length || here || !isWhich ? places : [ALL];
  if (!part || isWhich) return { ...classesBy('blank', classes, when), part };
  const { first, where } = by('blank', 'most', [{ of: 'blank', part, is: '>', value: 0 }]);
  return { do: 'students', classes, when, of: 'blank', part, first, top: 0, where, open: false };
}
/** When a trimester, or the final recovery, opens and closes, and until when grades are typed. */
function termsIn(said: string, { named, last }: At): AssistantActionV1 | null {
  if (named) return null;
  const text = pieces(said);
  const isAgain = isOfTerms(last);
  // The day of a test is not of the trimester, and what a student lacks to close it is of their grades.
  if (text.has(/\bprovas?\b/u) || (last?.do === 'student' && text.has(/\bfaltam?\b/u))) return null;
  const term = text.take(TERM, T) ?? (isAgain ? text.take(NTH_ALONE, `o ${T}`) : null);
  const isOfLast = text.take(END.recovery, R) !== null;
  const isOfNow = text.take(TERM_NAME, T) !== null;
  // "A recuperação do trimestre" is not the final one.
  if (isOfLast && (term || isOfNow)) return null;
  // "Em qual trimestre?", after anything else, is of it.
  if (last && !isAgain && text.is(TERMS_ALONE)) return null;
  if (!(text.is(TERMS) || (isAgain && text.is(TERMS_AGAIN)))) return null;
  const final = isOfLast ? SCHOOL.terms.length + 1 : null;
  return { do: 'say', line: termsTold(term ? termOf(term[1], term[2]) : final) };
}
function lessonsIn(said: string, at: At): AssistantActionV1 | null {
  const { named: label, isOfSubject, last } = at;
  const named = isOfSubject ? '' : label;
  const text = pieces(said);
  // "A segunda aula" is the one after the first.
  if (text.has(/\b(?:segunda|quarta|quinta) aulas?\b|\bnotas?\b/u)) return null;
  if (text.has(NOT_LESSONS) || text.has(HERE) || text.many(ASKS) > 1 || isOfOne(at)) return null;
  // What a class has now, or after another, may be with somebody else.
  if (named && text.has(/\b(?:depois|agora|teve)\b/u)) return null;
  // "E quantas aulas?", after a class, is of it.
  if (!named && last?.do !== 'lessons' && GOES_ON.test(said) && spokenOf(last)) return null;
  const isHour = text.has(HOUR);
  const isTurn = text.has(TURN) && (text.has(OF_A_DAY) || text.has(IN_A_MOMENT));
  if (text.has(ENDS_OR_BEGINS) && !text.has(ASKS_WHEN)) return null;
  text.take(WILL_HAVE);
  if (text.has(/\b(?:qual|que)\b/u)) text.take(IN_A_MOMENT);
  const isOfDay = text.has(OF_THE_DAY);
  const day = dayIn(text);
  const before = last?.do === 'lessons' && GOES_ON.test(said) ? last.day : 0;
  const usual = before || (isOfDay ? SCHOOL.today.weekday || 7 : 0);
  if (text.has(LESSONS) || isTurn || (isHour && named !== ''))
    return text.knows(AROUND, OF_LESSONS)
      ? { do: 'lessons', day: day || (isHour ? usual : 0), class: named }
      : null;
  const isAgain = last?.do === 'lessons' && (day > 0 || named !== '') && !text.has(HOW_IS_IT);
  if (!isAgain || !text.knows(AGAIN, OF_LESSONS)) return null;
  // "8A", alone, is a class to open.
  if (!text.has(/[a-z]/u) && !day) return null;
  return { ...last, day: day || last.day, class: named || last.class };
}
function classesIn(said: string, at: At): AssistantActionV1 | null {
  const { named, shown } = at;
  const text = pieces(said);
  const asked = OF_CLASSES.find(([words]) => text.take(words))?.[1];
  if (!asked) return null;
  const { of, first, isAll } = asked;
  const why = text.take(WHY) !== null;
  const places = placesIn(text, at);
  if (!places) return null;
  const classes = isAll && !places.length ? [ALL] : places;
  const when = of === 'change' ? changedIn(text, shown) : whenIn(text, shown);
  const part = text.part(shown);
  // Of an assessment there is the average.
  const isOther = when === null || (part && of !== 'share') || (isAll && named);
  if (isOther || !text.knows(AROUND)) return null;
  return { do: 'classes', classes, when, of: part ? 'mark' : of, part, first, why, open: false };
}
type Question = ActionV1<'students'> | ActionV1<'classes'>;
/** With a measure of its own it is another question, and "as notas do 8A" are a page to open. */
function isAnother(text: Pieces, last: Question | ActionV1<'student'>): boolean {
  const isOfGrades = last.do === 'student' || !['absences', 'undone', 'blank'].includes(last.of);
  return (
    OF_STUDENTS.some(([words]) => text.has(words)) ||
    (text.has(/\bnotas\b/u) && !text.has(CLEARS_UP)) ||
    (text.has(/\bnota\b/u) && !isOfGrades)
  );
}
/** The same question from the other end, or of an assessment, where that is still the same question: the
 * best of who is below is not. */
function changedBy(last: Question, end: 'most' | 'least' | undefined, part: string) {
  const where = last.do === 'students' ? last.where : [];
  const hasEnds = ['sum', 'mark', 'share'].includes(last.of) && !where.length;
  const isOfPart = last.part !== '' || hasEnds;
  if ((end && !hasEnds) || (part && !isOfPart)) return null;
  const first = end ?? last.first;
  const of = part && !last.part ? ('mark' as const) : last.of;
  if (last.do === 'classes') return { ...last, first, of, part: part || last.part };
  const own = where.map((one) => (part && one.part ? { ...one, part } : one));
  return { ...last, first, of, part: part || last.part, where: own };
}
/** Only when, where, of what assessment or from the other end: the same question, changed by it, and
 * nothing of it in another one. */
function againIn(said: string, at: At): AssistantActionV1 | null {
  const { named, shown, last } = at;
  if (last?.do !== 'students' && last?.do !== 'classes' && last?.do !== 'student') return null;
  const text = pieces(said);
  if (isAnother(text, last)) return null;
  if (last.do === 'student' && isEnding() && text.take(END.recovery))
    return text.knows(AGAIN) ? { ...last, when: '', part: '' } : null;
  // How many there are, and what is to be typed, say nothing of how a class is.
  const isOfSize = last.do === 'classes' && last.of === 'size';
  const isOfWork = isOfSize || (last.do === 'classes' && last.of === 'blank');
  if (isOfWork && text.has(/\bcomo\b|\bfic\w+|\bnota\b/u)) return null;
  const classes = placesIn(text, at);
  if (!classes) return null;
  const [when, part] = [whenIn(text, shown) || last.when, text.part(shown)];
  // "8A", alone, is a class to open.
  if (named && !text.has(/[a-z]/u)) return null;
  const end = ENDS.find(([words]) => text.take(words))?.[1].first;
  if (isOfSize && (when !== last.when || part)) return null;
  const isChanged = when !== last.when || part || classes.length || end;
  if (!isChanged || !text.knows(AGAIN)) return null;
  if (last.do === 'student')
    return classes.length || end ? null : { ...last, when, part: part || last.part };
  const changed = changedBy(last, end, part);
  return changed && { ...changed, when, classes: classes.length ? classes : last.classes };
}
/** Who has more, or less, than a number that was said. */
function countedIn(text: Pieces): OfStudents | null {
  const absent = text.take(ABSENT)?.[1];
  if (absent) return by('absences', 'most', is('absences', Number(absent), '>'));
  // "Tirou 7 na prova" is the grade of somebody.
  const [, words = '', value] = (text.has(OF_WHOM) && text.take(SCORE)) || [];
  if (!value) return null;
  const sign = SIGNS[words] ?? '=';
  const score = is('mark', Number(value.replace(',', '.')), sign);
  return by('mark', sign === '<' ? 'least' : 'most', score);
}
/** What there is of an assessment: the grade, who did not do it and who has none. */
const isOfPart = ({ of, where }: OfStudents) =>
  !['absences', 'change', 'missing'].includes(of) && where.every((one) => one.of === of);
/** Of the classes, or beside what the class has: Claude reads it. */
const isOfClasses = (text: Pieces) =>
  OF_CLASSES.some(([words]) => text.has(words)) ||
  text.has(/\b(?:qual|quais|que|quantas) turmas?\b|\bmedia d[ae] (?:turma|sala|classe)\b/u) ||
  text.has(/\bqua(?:l|is) dos (?:sexto|setimo|oitavo|nono)s\b/u);
/** What is asked of the final recovery alone: who waits for a grade in it, who did not come or who took it. */
function takenIn(text: Pieces, asks: number, isAsked: boolean): OfStudents['where'] | null {
  const isPending = text.take(END.pending) !== null;
  const isMissed = text.take(END.missed) !== null;
  // "Quem fez e quem não fez" is everybody who took it.
  if (asks < 2 && isPending) return is('pending', 1);
  if (asks < 2 && isMissed) return is('missed', 1);
  return isAsked ? is('recovery', 1) : null;
}
const ifSo = (isSo: boolean, where: OfStudents['where']) => (isSo ? where : []);
/** What is said of how the year ended: of the final recovery, of what came of it and of it all. */
function saidOfEnd(text: Pieces) {
  const isOut = isEnding() && text.take(END.without) !== null;
  const isInIt = text.take(END.recovery) !== null || (isEnding() && text.has(onlyOfIt()));
  const isHow = isInIt && text.take(END.how) !== null;
  return {
    isOut,
    isInIt,
    isWhole: text.take(END.whole) !== null || isHow,
    took: [...ifSo(isOut, is('recovery', 0)), ...ifSo(isInIt && !isOut, is('recovery', 1))],
    came: [
      ...ifSo(text.take(END.failed) !== null, is('failed', 1)),
      ...ifSo(text.take(END.passed) !== null, is('passed', 1)),
    ],
  };
}
/** Who is asked about, of how the year ended; none when it is how it ended for all, and null when it is
 * nothing of it. */
function endingIn(text: Pieces, isEach: boolean): OfStudents['where'] | null {
  if (text.has(END.notDirect)) return null;
  const asks = text.many(ASKS);
  const isAsked = isEach || text.has(OF_WHOM) || text.has(END.taken);
  const { isOut, isInIt, isWhole, took, came } = saidOfEnd(text);
  const things = took.length + came.length;
  // "Quantos passaram e quantos ficaram de recuperação" is not who did both.
  if (things > 1 && asks >= things) return [];
  if (came.length > 1) return ifSo(isInIt && !isOut, took);
  if (came.length || isOut) return [...took, ...came];
  if (isInIt) return takenIn(text, asks, isAsked || isWhole);
  return isWhole ? [] : null;
}
/** What there is of a trimester too: who is below in it is to recover, and who is not passed. */
const OF_A_TERM = new Set<MeasureV1['of']>(['recovery', 'failed', 'passed']);
/** "E quem passou?", "quem são os reprovados", are of the class the question before is of. */
function samePlaces(said: string, places: string[], last: AssistantActionV1 | null): string[] {
  const isAsked = last?.do === 'students' || last?.do === 'classes';
  const isSame = isSaid(said, [GOES_ON, ...COUNTED]);
  return isAsked && isSame && !places.length ? last.classes : places;
}
type Look = OfStudents['where'][number];
/** Whoever is one of these took the final recovery. */
const IN_IT = new Set<MeasureV1['of']>(['recovery', 'pending', 'missed']);
const tookIt = ({ of, value }: Look) => IN_IT.has(of) && value === 1;
/** The year ends in no trimester, and whoever is to take the final recovery is so by the whole of it. */
function periodOf(said: string, when: WhenV1, look: Look | undefined): WhenV1 {
  if (isEnding() && !Number(when)) return '';
  const isFinal = look?.of === 'recovery' && /\bfinal\b/iu.test(said);
  return when || (isFinal ? 'year' : '');
}
/** The students asked about, how many there are in each class or, of nobody in particular, how the year ended. */
function endingAsked(
  where: OfStudents['where'],
  { classes, when, top, isEach }: { classes: string[]; when: WhenV1; top: number; isEach: boolean },
): Question {
  const rest = { when, part: '', open: false } as const;
  if (where.length && !isEach) {
    const first = where.at(-1)!.of === 'failed' ? 'least' : 'most';
    return { do: 'students', classes, ...by('final', first, where), top, ...rest };
  }
  const all = isEach && !classes.length ? [ALL] : classes;
  const of = where[0]?.of ?? 'final';
  return { do: 'classes', classes: all, of, first: 'most', why: false, ...rest };
}
const OF_MANY = /\b(?:quem|quantos|quais|alunos?)\b/u;
const WHICH_TERM = /\b(?:qual|quais|que) (?:o )?(?:tri(?:mestre)?|unidade)\b/u;
const RESULT = `(?:${PASSED}|${FAILED}|aprovac(?:ao|oes)|reprovac(?:ao|oes))`;
const OF_RESULT = asWords(RESULT);
/** "Passou na recuperação": of whoever took it. "Aprovação com a recuperação" is of everybody. */
const IN_IT_SAID = asWords(`${RESULT} na ${FINAL}`);
/** "Dos aprovados", "de quem ficou de recuperação": of some, and not of everybody. */
const OF_SOME = asWords(`d[eoa]s? (?:quem|que|turmas)|d[oa]s (?:nao )?(?:aprov|reprov|passa)\\w*`);
/** Whether a share is plainly of everybody in some classes: after a list it may be of whoever is in it. */
const isOfAll = (text: Pieces, said: string, { last }: At): boolean =>
  !text.has(OF_SOME) &&
  text.many(ASKS) < 2 &&
  !(last?.do === 'students' && last.where.length > 0 && !GOES_ON.test(said));
/** "E quantos por cento?": the answer before says how much of everybody it is. */
function shareIn(said: string, { last }: At): AssistantActionV1 | null {
  const count = countIn(said);
  const isAlone = count.isShare && pieces(count.said).is(/^(?:e )?quantos$/u);
  return isAlone && last?.do === 'students' && last.where.length ? last : null;
}
/** Who passed, who failed and who took the final recovery: in some classes, or how many in each. */
function endedIn(asked: string, at: At): Question | null {
  const { shown, last } = at;
  const { said, isShare } = countIn(asked);
  const text = pieces(said);
  // "Já tá de recuperação?", after a student, is of them.
  const isOfStudent = last?.do === 'student' && !text.has(OF_MANY);
  if (isOfClasses(text) || isOfStudent) return null;
  const isPlain =
    !isShare ||
    (isOfAll(text, said, at) &&
      !(text.has(END.recovery) && !text.has(IN_IT_SAID) && text.has(OF_RESULT)));
  const isEach = text.take(EACH) !== null;
  const places = placesIn(text, at);
  if (!places || !isPlain) return null;
  const classes = samePlaces(said, places, last);
  const top = Number(text.take(TOP)?.[1] ?? 0);
  const isToTake = text.has(END.toTake);
  const where = endingIn(text, isEach);
  const when = whenIn(text, shown);
  if (!where || !text.knows(AROUND, OF_THE_END)) return null;
  const [look] = where.length === 1 ? where : [];
  const isOfTerm = !isEnding() || Number(when) > 0;
  const isThere = look && OF_A_TERM.has(look.of) && (look.of !== 'recovery' || isToTake);
  if ((isOfTerm && !isThere) || (isEach && !look)) return null;
  return endingAsked(where, { classes, when: periodOf(said, when, look), top, isEach });
}
function studentsIn(request: string, at: At): Question | null {
  const { shown, last } = at;
  const { said, isShare } = countIn(request);
  const text = pieces(said);
  if (isOfClasses(text) || text.has(WHICH_TERM)) return null;
  if (isShare && !isOfAll(text, said, at)) return null;
  const places = placesIn(text, at);
  if (!places) return null;
  // "E quem faltou mais?" goes on in the same class.
  const classes = GOES_ON.test(said) ? samePlaces(said, places, last) : places;
  const isOfMonth = text.take(THIS_MONTH) !== null;
  const top = text.take(TOP)?.[1];
  const all = [...OF_STUDENTS, ...ENDS];
  const asked = countedIn(text) ?? all.find(([words]) => text.has(words))?.[1];
  // Said in another way it is still the same.
  for (const [words, same] of all) if (same === asked) text.take(words);
  // "Quem tá abaixo, quem não passou": so far, it is one question.
  if (asked === BELOW) text.take(END.failed);
  if (asked === ABOVE) text.take(END.passed);
  if (!asked || (isOfMonth && asked.of !== 'absences')) return null;
  // How much of something is not how much of everybody.
  if (isShare && (!asked.where.length || asked.of === 'change')) return null;
  const when = asked.of === 'change' ? changedIn(text, shown) : whenIn(text, shown);
  const part = text.part(shown);
  const isOther = when === null || (part ? !isOfPart(asked) : asked.of === 'mark');
  if (isOther || !text.knows(AROUND)) return null;
  return {
    do: 'students',
    classes,
    when,
    of: part && asked.of === 'sum' ? 'mark' : asked.of,
    part,
    first: asked.first,
    top: Number(top ?? 0),
    where: asked.where.map((one) => (part ? { ...one, part } : one)),
    open: false,
  };
}

/** What came of a year is one thing: who failed is none of those who passed. */
const RESULTS = new Set<MeasureV1['of']>(['passed', 'failed', 'pending', 'missed']);
/** Right after them, it is in it that they have no grade. */
const NOT_DONE = /\bsem nota\b|\bfaltam? (?:a )?nota\b|\bn[aã]o (?:fez|fizeram)\b/iu;
/** Whether a condition is said again in another way, or better. */
const takesPlaceOf = (look: Look, other: Look) =>
  (isOfEnd(look) && look.of === other.of) ||
  (RESULTS.has(look.of) && RESULTS.has(other.of)) ||
  (IN_IT.has(look.of) && other.of === 'recovery');
/** Of two periods at once, or of who both is and is not below, Claude reads it. */
function isOfBoth(now: ActionV1<'students'>, { where, when }: ActionV1<'students'>): boolean {
  const isSaidTwice = now.where.some(
    (look) => look.is === '=' && !isOfEnd(look) && where.some(({ of }) => of === look.of),
  );
  const isTooSoon = !isEnding() && now.where.some(isOfEnd);
  const isFirst = now.of === 'change' && when === '1';
  return isSaidTwice || isTooSoon || isFirst || (now.when !== '' && now.when !== when);
}
/** "Desses, quem passou?", or "e quem passou?" after who took the final recovery: of whoever answers the
 * question before, when it says who they are. */
function amongIn(said: string, at: At): AssistantActionV1 | null {
  if (at.last?.do !== 'students') return null;
  const last = inTerm(asCondition(at.last));
  const rest = said.replace(OF_THESE, ' ');
  const isOfThese = rest !== said;
  const isOfIt = last.where.some(tookIt);
  const goesOn = isOfIt && isSaid(said, [GOES_ON, ...COUNTED, NOT_DONE]);
  if (!last.where.length || !(isOfThese || goesOn)) return null;
  // The share is of everybody or, of what came of the final recovery, of whoever took it.
  if (countIn(said).isShare && last.where.some(({ of }) => of !== 'recovery')) return null;
  const inIt = isOfIt ? endedIn(`${rest} na recuperação`, at) : null;
  const now = inIt ?? (isOfThese ? (endedIn(rest, at) ?? studentsIn(rest, at)) : null);
  if (now?.do !== 'students' || isOfBoth(now, last)) return null;
  const others = last.where.filter((one) => !now.where.some((look) => takesPlaceOf(look, one)));
  return {
    ...now,
    when: last.when,
    classes: now.classes.length ? now.classes : last.classes,
    where: [...others, ...now.where],
  };
}

const AS_SAID: Partial<Record<MeasureV1['of'], readonly [same: string, other: string]>> = {
  passed: ['quem passou', 'quem reprovou'],
  failed: ['quem reprovou', 'quem passou'],
};
const NOT_THEM = /^\s*(?:[eé] )?(?:quem|os que) n[aã]o[\s.?!]*$/iu;
/** "E na recuperação?": of who passed, or did not, in it. And "e quem não?" is who did the other. */
function goesOnIn(said: string, at: At): AssistantActionV1 | null {
  const look = at.last?.do === 'students' ? at.last.where.at(-1) : undefined;
  const [same, other] = (look && AS_SAID[look.of]) ?? [];
  if (!same) return null;
  if (NOT_THEM.test(said)) return amongIn(`e ${other}`, at) ?? endedIn(`e ${other}`, at);
  return GOES_ON.test(said) ? endedIn(`e ${same} ${said}`, at) : null;
}

/** What the questions above look for. */
const LOOKED_FOR = setOf(
  `maior maiores melhor melhores menor menores pior piores mais menos alta altas baixa baixas abaixo acima vermelho
  vermelha azul ajuda faltou faltaram fez fizeram sem passaram lancar trimestre tri unidade mes ano primeiro segundo
  melhorou subiu aumentou cresceu evoluiu piorou caiu zerou quase recuperacao final aprovado aprovados aprovada
  porcentagem percentual taxa cento aprovacao reprovacao tela disciplina disciplinas materia materias total cada
  falta faltam faltando lancar lancei lancado lancadas digitar pendencias branco devendo terminei prazo limite fecha
  fechou fechar acaba acabou termina terminou abre abriu comeca comecou aberto fechado estamos dias semanas tempo
  aprovadas reprovado reprovados reprovou reprovaram passou direto desses dessas deles delas resultado
  terceiro ${DAYS.join(' ')} hoje amanha essa esse nessa nesse dessa desse`,
);
/** Whether a word is one of those a question is asked with. */
export const isAsking = (word: string) =>
  [AROUND, AGAIN, OF_SOMEBODY, OF_LESSONS, LOOKED_FOR].some((words) => words.has(plainV1(word)));

function askedIn(said: string, at: At): AssistantActionV1 | null {
  const who = said.match(/\{\w+:\d+\}(?:\|\{\w+:\d+\})*/gu) ?? [];
  const rest = said.replace(/\{\w+:\d+\}\|?/gu, ' ');
  if (who.length) return ofSomebody(rest, who, at);
  return (
    whoseIn(rest, at) ??
    shareIn(rest, at) ??
    sizesIn(rest, at) ??
    lessonsIn(rest, at) ??
    blanksIn(rest, at) ??
    termsIn(rest, at) ??
    classesIn(rest, at) ??
    againIn(rest, at) ??
    // "Quais deles são do 8A?"
    againIn(rest.replace(OF_THESE, ' '), at) ??
    amongIn(rest, at) ??
    endedIn(rest, at) ??
    goesOnIn(rest, at) ??
    studentsIn(rest, at)
  );
}
/** The question of a request, with every name as "{6A:4}" and without its class; null when it is none of
 * these. */
export function questionIn(said: string, at: At): AssistantActionV1 | null {
  const rest = said.replace(ON_SCREEN, ' ');
  if (rest === said) return askedIn(said, at);
  // "Mostra na tela", alone, is what was just asked.
  const action = /[\p{L}\d]/u.test(rest) ? askedIn(rest, at) : at.last;
  return action && 'open' in action ? { ...action, open: true } : action;
}
