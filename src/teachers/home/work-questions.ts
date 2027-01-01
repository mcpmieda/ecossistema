import type {
  ActionV1,
  AssistantActionV1,
  FloorV1,
  MeasureV1,
  WhenV1,
} from '../../../shared/teachers/assistant-v1';
import { plainV1 } from '../../../shared/teachers/names-v1';
import { DAY_NAMES, longDay, SCHOOL } from '../school';
import { ALL, termsTold } from './answers';
import { capital, tookIt } from './measures';
import {
  AGAIN,
  AROUND,
  ASKS,
  EACH,
  GOES_ON,
  NTH_ALONE,
  pieces,
  placesIn,
  RECOVERY,
  samePlaces,
  severalOf,
  spokenOf,
  TERM,
  termOf,
  whenIn,
  type At,
  type Pieces,
} from './question-text';
import { asWords, setOf } from './wordings';

/*
 * What teachers ask of their own work: the classes and the students they have, their lessons, the rooms they
 * are in, what is still to be typed and until when. Most of these are only taken in the ways they are asked, each word in
 * its place: with the same words in another order the teacher asks for something else.
 */
const LEAD =
  '(?:(?:e|ai|entao|mas|ok|se|robo|oi|olha|me|diz|diga|dizer|fala|fale|falar|mostra|mostre|mostrar|lista|liste|listar|ver|quero|queria|saber|sabe|voce|pode|poderia|sera que|d?n?[oa]) )*';
const TAIL =
  '(?: (?:robo|ai|entao|hein|mesmo|n?es[st]e ano|junt[oa]s|cada(?: uma?)?|em|(?:[dn]|pel)?[oa]s?))*';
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
const SIZE_OF_ALL = new RegExp(`${SIZE.source}|${SIZE_IN_ALL.source}`, 'u');
const SIZES = inWays(
  `(?:eu )?(?:tenho )?quant[oa]s (?:turmas?|salas?)(?: (?:que )?(?:sao|eu ${TEACH}|${TEACH}))?${IN_ALL}`,
  // Without the teacher in it, "em quantas turmas?" is of what was asked before.
  `(?:em|pra|para) quant[oa]s turmas? (?:que )?(?:eu )?${TEACH}|(?:eu )?dou aulas? (?:em|pra|para) quant[oa]s turmas?`,
  `(?:em )?(?:quais|que) turmas?(?: que)? eu ${TEACH}|quais turmas (?:eu )?tenho`,
  `(?:quais |quantas )?(?:sao )?(?:as )?minhas turmas(?: sao)?|quais turmas sao (?:as )?minhas`,
  `(?:qua(?:l|is)|que) (?:e |sao )?(?:as? )?(?:minhas? )?${TAUGHT}(?: (?:que )?eu ${TEACH})?`,
  `(?:eu )?(?:tenho |dou aulas? (?:pra|para) |ensino |atendo )quantos ${STUDENTS}${IN_ALL}`,
  `quantos ${STUDENTS} (?:que )?(?:eu )?${TEACH}${IN_ALL}`,
  `(?:qual )?(?:e )?(?:o )?(?:total|numero|quantidade) de (?:${STUDENTS} que (?:eu )?tenho|turmas(?: que (?:eu )?tenho)?)`,
  `(?:qual )?(?:e )?(?:a )?(?:minha )?(?:maior|menor) turma(?: que eu tenho| minha)?`,
  `(?:qual|que) turma (?:que )?(?:e )?(?:a )?(?:que )?(?:tem (?:mais|menos) ${STUDENTS}|(?:mais )?(?:cheia|vazia)|maior|menor)`,
);
/** With a class said, only its students are counted. */
const COUNTED_IN = inWays(
  `(?:eu )?(?:tenho )?quantos ${STUDENTS}(?: (?:que )?(?:tem|sao|eu tenho|tenho))?${IN_ALL}`,
  `(?:qual )?(?:e )?(?:o )?(?:total|numero|quantidade) de ${STUDENTS}(?: que (?:eu )?tenho)?`,
  `(?:eu )?(?:tenho )?quant[oa]s turmas?(?: (?:que )?(?:eu )?tenho)?`,
  `quantos (?:(?:eu )?tenho|tem|sao)|(?:tem|sao|ha) quantos`,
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
  `(?:o )?que (?:e que )?(?:eu )?(?:ainda )?(?:me )?${LACKS}(?:(?: eu)?(?: ainda)? ${PUT}(?: de nota)?(?: ainda)?| de nota)`,
  `${LACKS}(?: eu)?(?: ainda)? ${PUT}(?: (?:mais )?(?:o que|alguma coisa|algo|(?:as |alguma |algumas |mais |quantas |muitas? )?notas?))?`,
  `(?:quais|que|quantas)(?: sao)?(?: as)? notas? (?:que )?(?:eu )?(?:ainda )?${LACKS}(?: eu)?(?: ainda)?(?: ${PUT})?`,
  `(?:quais|que|quantas) notas? (?:que )?(?:ficou|ficaram|estao|tao|ta|esta) (?:${BLANK}|faltando)`,
  `(?:ainda )?${LACKS} (?:${PUT} )?(?:quantas |quais |(?:mais )?alguma |algumas |mais |muitas? |as? )?notas?(?: (?:pra|para) (?:eu )?${PUT})?(?: de (?:algum alunos?|alguem))?`,
  `tem (?:alguma )?notas? que (?:eu )?(?:ainda )?nao ${TYPED}(?: ainda)?`,
  `(?:ainda )?(?:tem|tenho) (?:alguma )?notas? (?:faltando|${BLANK}|(?:pra|para|por) (?:eu )?${PUT})(?: ainda)?`,
  `(?:as )?notas (?:${BLANK}|faltando|que (?:ainda )?${LACKS}|por ${PUT})`,
  // "Já lancei tudo", "tá tudo lançado", "o que eu tenho que lançar".
  `(?:eu )?(?:ja )?${TYPED} (?:tudo|todas(?: as notas)?|as notas todas)|(?:eu )?ja ${TYPED} as notas`,
  `(?:ja )?(?:ta|esta) tudo ${DONE}|(?:as )?notas (?:ja )?(?:estao |tao |foram )(?:todas )?${DONE}`,
  `(?:eu )?(?:ja )?terminei de ${PUT}(?: tudo| (?:todas )?as notas)?`,
  `(?:o )?que (?:e que )?(?:eu )?(?:ainda )?(?:tenho|preciso) (?:que |de |pra |para )?${PUT}(?: ainda)?`,
  `(?:quais|que) notas? (?:que )?eu (?:ainda )?nao ${TYPED}(?: ainda)?|(?:o )?que (?:que )?(?:eu )?(?:ainda )?nao ${TYPED}(?: ainda)?`,
  `(?:eu )?esqueci (?:de )?${PUT}(?: (?:a |as |alguma )?notas?)?(?: de alguem| de alguma turma)?|(?:eu )?esqueci (?:alguma )?nota(?: de alguem)?`,
  `(?:quais )?(?:sao )?(?:as )?(?:minhas )?pendencias|tem (?:alguma )?pendencia|(?:o )?que (?:ta|esta) pendente`,
  '(?:eu )?(?:to|estou) devendo (?:alguma )?notas?',
);
/** Which classes, of all of theirs. */
const BLANKS_WHERE = inWays(
  `(?:em |de )?(?:qual|quais|que) turmas? (?:que )?(?:ainda )?${LACKS}(?: eu)?(?: ${PUT})?(?: mais| alguma| as?)? ?(?:notas?)?`,
  `(?:em )?(?:qual|quais|que) turmas? (?:que )?(?:ainda )?(?:ta|esta|estao|tao|ficou|ficaram|tem)(?: com)? (?:notas? )?(?:${BLANK}|faltando)`,
  `(?:em )?(?:qual|quais|que) turmas? (?:que )?(?:ainda )?(?:eu )?(?:tem|tenho) notas? (?:pra|para|por) ${PUT}`,
  `(?:em )?(?:qual|quais|que) turmas? (?:que )?(?:eu )?(?:ainda )?nao (?:terminei(?: de ${PUT})?|${TYPED})(?: (?:tudo|as notas))?`,
  `(?:em |de )?onde (?:e que )?(?:ainda )?${LACKS}(?: ${PUT})? notas?|${LACKS}(?: ${PUT})?(?: [oa]s?)?(?: notas?)? (?:em|de) (?:qual|quais|que) turmas?`,
);
/** "Quais avaliações": of any of them. */
const WHICH_PART = /\b(?:qual|quais|que) (?:avaliac(?:ao|oes)|atividades?|provas?)\b/u;
const PART_LACKS = inWays(`(?:que )?(?:ainda )?${LACKS}(?: eu)?(?: ${PUT})?`);
/** "Já lancei a prova?", "de quem falta o caderno?". */
const PART_TYPED = inWays(
  `(?:eu )?ja ${TYPED}|de quem (?:que )?(?:ainda )?${LACKS}(?: ${PUT})?|${LACKS}(?: ${PUT})? de (?:quem|alguem)`,
);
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
const CHANGE = '(?:lancar|digitar|mudar|alterar|corrigir|fechar)';
const LET = '(?:eu )?(?:ainda )?(?:posso|podemos|da (?:pra|para)|tenho (?:pra|para))';
const TERMS = inWays(
  `(?:quando|(?:em )?que dia|que data) (?:e que |que )?(?:${TURNS} (?:${ONE}|as notas)|${ONE} ${TURNS}|(?:e|vai ser|foi) (?:${ONE}|o (?:prazo|fechamento)(?: das notas)?${OF_ONE}))`,
  `(?:ate quando|ate que dia) (?:e que |que )?(?:(?:vai|vao) (?:${ONE}|as notas|o prazo${OF_ONE})|${LET} ${CHANGE}(?: (?:as? )?notas?)?${OF_ONE})`,
  `(?:qual|quando) (?:e )?(?:o |a )?(?:prazo|ultimo dia|data limite)(?: (?:das? notas?|(?:pra|para|de) (?:eu )?${CHANGE}(?: (?:as? )?notas?)?))?${OF_ONE}`,
  `(?:em )?(?:que|qual) (?:e )?(?:o )?${T}(?: (?:que )?(?:a gente |nos |eu )?(?:esta|ta|estamos|estou|e|e esse|e este|atual|esta aberto|ta aberto))?`,
  `(?:a gente |nos )?(?:esta|ta|estamos) em (?:que|qual) ${T}`,
  `${ONE} ${TURNS} (?:quando|(?:em )?que dia)|(?:quantos dias|quanto tempo) (?:ainda )?faltam? (?:pra|para) (?:fechar|acabar)`,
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
/** The classes it is of, and whether they were only pointed at: "aqui" is the class in sight or, on a page of
 * all of them, the one just talked about. Null when it is none. */
function whereIn(text: Pieces, at: At): { places: string[]; isHere: boolean } | null {
  // Only the subject was said: it is of every class.
  const own = at.isOfSubject ? { ...at, named: '' } : at;
  // "Aqui no 8A" is there.
  const isHere = text.take(HERE) !== null && !own.named;
  const near = at.inSight ? [] : spokenOf(at.last);
  const places = isHere ? near : placesIn(text, own);
  return places && { places, isHere };
}
/** "Quais são as minhas turmas?" is to see them, and not "qual é a maior?" or "quantos alunos eu tenho?". */
const isToSee = (said: string): boolean =>
  /\b(?:turmas|salas)\b/iu.test(said) &&
  !/\b(?:alun[oa]s?|estudantes?|maior|menor|mais|menos)\b/iu.test(said);
/** "E no total?", after some of them, is of those. */
const allOf = (isAgain: boolean, last: AssistantActionV1 | null): string[] =>
  (isAgain && severalOf(last)) || [ALL];
/** How many classes and students there are, and which. */
function sizesIn(said: string, at: At): AssistantActionV1 | null {
  const { last } = at;
  const text = pieces(said);
  const isEach = text.take(EACH) !== null;
  const isAgain = last?.do === 'classes' && last.of === 'size' && text.is(SIZES_AGAIN);
  // "Minhas turmas" is also a place, taken next.
  const isSizes = isAgain || text.is(SIZES);
  // What there is of the answer before is not how many there are: "quantos alunos?".
  const isBare = last !== null && !isEach && text.is(BARE);
  const found = whereIn(text, at);
  if (!found || isBare || isOfOne(at)) return null;
  const { places, isHere } = found;
  const isAll = isEach || places[0] === ALL;
  // What is taught in one class is of its hours, and the largest is of them all.
  if (isHere || (places.length > 0 && places[0] !== ALL))
    return text.is(SIZE) || text.is(COUNTED_IN) ? classesBy('size', places) : null;
  if (isSizes || text.is(SIZES) || (isAll && text.is(SIZE_OF_ALL)))
    return { ...classesBy('size', allOf(isAgain, last)), open: isToSee(said) };
  return sizeAround(text, said, at);
}
/** "Quantos alunos tem?" goes on from the class before; "ao todo", of the class or of them all. */
function sizeAround(text: Pieces, said: string, at: At): AssistantActionV1 | null {
  const near = samePlaces(said, [], at);
  if (text.is(SIZE_IN_ALL)) return at.inSight || near.length ? null : classesBy('size', [ALL]);
  // Of the lessons just told, nobody here knows which class it is of.
  const isLost = at.last?.do === 'lessons' && !near.length;
  return text.is(SIZE) && !isLost ? classesBy('size', near) : null;
}
/** After a student, what is lacking is what they need and, after the final recovery, it is of it. */
const isOfWhom = (last: AssistantActionV1 | null) =>
  last?.do === 'student' || (last?.do === 'students' && last.where.some(tookIt));
const TO_TYPE = /\b(?:lanc|digit)\w+/u;
/** What is still to be typed: of the classes or, of an assessment, of whom. */
function blanksIn(said: string, at: At): AssistantActionV1 | null {
  const { shown, last } = at;
  const text = pieces(said);
  text.take(TO_CLOSE);
  const isAnyPart = text.take(WHICH_PART) !== null;
  const found = whereIn(text, at);
  if (!found || isOfOne(at) || (isOfWhom(last) && !text.has(TO_TYPE))) return null;
  const { isHere } = found;
  const places = isHere ? found.places : samePlaces(said, found.places, at);
  const [when, part] = [whenIn(text, shown), text.part(shown)];
  // Of the year a part of it is closed, and the parallel test is not for everybody.
  if (when === 'year' || (part && part === shown.parallel?.name)) return null;
  if (text.is(BLANKS_WHERE))
    return { ...classesBy('blank', places.length || isHere ? places : [ALL], when), part };
  const isOfPart = isAnyPart ? text.is(PART_LACKS) : part !== '' && text.is(PART_TYPED);
  if (!isOfPart && !text.is(BLANKS) && !(last?.do !== 'students' && text.is(LACKING))) return null;
  return part ? blankOf(part, places, when) : classesBy('blank', places, when);
}
/** Whoever has no grade in an assessment. */
const blankOf = (part: string, classes: string[], when: WhenV1): ActionV1<'students'> => ({
  do: 'students',
  classes,
  when,
  of: 'blank',
  part,
  first: 'most',
  top: 0,
  where: [{ of: 'blank', part, is: '>', value: 0 }],
  open: false,
});
/** When a trimester, or the final recovery, opens and closes, and until when grades are typed. */
function termsIn(said: string, { named, last }: At): AssistantActionV1 | null {
  if (named) return null;
  const text = pieces(said);
  const isAgain = isOfTerms(last);
  // The day of a test is not of the trimester, and what a student lacks to close it is of their grades.
  if (text.has(/\bprovas?\b/u) || (last?.do === 'student' && text.has(/\bfaltam?\b/u))) return null;
  const term = text.take(TERM, T) ?? (isAgain ? text.take(NTH_ALONE, `o ${T}`) : null);
  const isOfLast = text.take(RECOVERY, R) !== null;
  const isOfNow = text.take(TERM_NAME, T) !== null;
  // "A recuperação do trimestre" is not the final one. And "em qual trimestre?", after anything else, is of it.
  if (isOfLast && (term || isOfNow)) return null;
  if (last && !isAgain && text.is(TERMS_ALONE)) return null;
  if (!text.is(TERMS) && !(isAgain && text.is(TERMS_AGAIN))) return null;
  const final = isOfLast ? SCHOOL.terms.length + 1 : null;
  return { do: 'say', line: termsTold(term ? termOf(term[1], term[2]) : final) };
}

export const OF_LESSONS = setOf(
  `aula aulas horario horarios minha minhas meu meus proxima proximas quando semana feira dia dou pego hora horas
  comeca comecam comeco termina terminam termino acaba acabam acabo saio entro chego largo primeira ultima por
  estou to manha tarde noite cedo falta tempo dias turmas acabar terminar volta voltam onde como essa nessa dessa rotina agenda
  vai ser vem`,
);
export const DAYS = ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo'];
const MY_DAY = '(?:saio|entro|chego|largo|comeco|termino|acabo)';
const LESSONS = asWords(
  `aulas?|horarios?|pego|proxima turma|que horas? (?:e )?a proxima|meu dia|minha (?:${DAYS.join('|')})|minha (?:rotina|agenda)(?= (?:d[eao] |n[ao] )?(?:hoje|amanha|semana|${DAYS.join('|')}))|que horas? (?:e )?(?:que )?(?:eu )?${MY_DAY}|${MY_DAY} (?:a |de )?que horas?`,
);
const HOUR = /\bque horas?\b/u;
/** Of the whole day, and not of the next lesson. */
const OF_THE_DAY = /\b(?:saio|entro|chego|largo|primeira|ultima)\b/u;
/** Whoever is in it, what was, and when the year of lessons ends: Claude reads it. */
const NOT_LESSONS = asWords(
  String.raw`(?<!(?:com|pra|para) )quem|alunos?|alguem|foi|foram|falt(?:ou|am|aram|as)|falta(?! (?:pra|para))|aulas? falta|(?:pra|para) (?:a )?turma|quando (?:acab|termin|comec)\w+|depois d[oa]`,
);
/** Without asking, "a aula acaba agora" is said to the class. */
const ENDS_OR_BEGINS = /\b(?:acab|termin|comec)\w+/u;
const ASKS_WHEN = /\bque (?:horas?|turma)\b|\bquanto tempo\b|\bqua(?:l|is)\b|\bquantas?\b/u;
/** "Com que turma eu estou agora", "quais turmas eu tenho hoje": the classes are of the lessons. */
const TURN = asWords(
  `(?:qual|quais|que|quantas) turmas? (?:e )?(?:que )?(?:eu )?(?:estou|to|tenho|dou|pego|vou ter|e)|tenho (?:qual|quais|que|quantas) turmas?|minhas? turmas?|(?:qual|que) turma(?= agora)|${MY_DAY} (?:em|com|n[ao]) (?:qual|que) turma|(?:estou|to) com (?:quem|(?:qual|que) turma)`,
);
const IN_A_MOMENT = /\b(?:agora|depois|em seguida)\b/u;
const WILL_HAVE = /\bvou (?:ter|dar)\b/u;
const OF_A_DAY = asWords(`hoje|amanha|(?:na|de|da|toda) (?:${DAYS.join('|')})s?`);
/** "E como ficou o 6A?" is of its grades, whatever came before. */
const HOW_IS_IT = /\bcomo\b|\bfic(?:a|ou|aram)\b/u;
const HERE = /\b(?:[nd]?es[st]a (?:turma|sala)|[nd]a (?:minha )?turma|d?aqui)\b/u;
const today = () => SCHOOL.today.weekday || 7;
function dayIn(text: Pieces): number {
  if (text.take(/\bhoje\b/u)) return today();
  if (text.take(/\bamanha\b/u)) return (today() % 7) + 1;
  const found = DAYS.findIndex((day) => text.take(new RegExp(String.raw`\b${day}s?\b`, 'u')));
  return found + 1;
}
/** "A segunda aula" is the one after the first. */
const NTH_LESSON = /\b(?:segunda|terceira|quarta|quinta|sexta|\da?) (?:aula|turma)\b/u;
/** Of whoever else is in it, or two questions at once: Claude reads it. */
function isNotOfLessons(text: Pieces, said: string, { named, last }: At): boolean {
  return (
    text.has(NTH_LESSON) ||
    // "A aula da sexta A" may be of the 6A.
    text.has(/\b(?:notas?|medias?|como estao as minhas turmas)\b|\bsexta a(?=[\s?.!]*$)/u) ||
    text.has(NOT_LESSONS) ||
    text.has(HERE) ||
    text.many(ASKS) > 1 ||
    // "Quantas turmas eu tenho e que horas entro amanhã?"
    (text.has(TURN) && text.has(HOUR)) ||
    (text.has(ENDS_OR_BEGINS) && !text.has(ASKS_WHEN)) ||
    // What a class has now, or after another, may be with somebody else.
    (named !== '' && text.has(/\b(?:depois|agora|teve)\b/u)) ||
    // "E na aula de hoje?", after who is absent.
    (last?.do !== 'lessons' && /^\s*e (?:n[ao]|d[aeo]) aula\b/iu.test(said)) ||
    // "E quantas aulas?", after a class, is of it.
    (named === '' && last?.do !== 'lessons' && GOES_ON.test(said) && spokenOf(last) !== null)
  );
}
/** "E na terça?", "e do 8A?", after other lessons. */
function lessonsAgain(text: Pieces, day: number, { named, last }: At): AssistantActionV1 | null {
  // "8A", alone, is a class to open.
  const isSaid = day > 0 || (named !== '' && text.has(/[a-z]/u));
  if (last?.do !== 'lessons' || !isSaid || text.has(HOW_IS_IT)) return null;
  return text.knows(AGAIN, OF_LESSONS)
    ? { ...last, day: day || last.day, class: named || last.class }
    : null;
}
/** "Tenho aula", "que turma eu pego hoje", "que horas entro no 8B", "tenho o 8B hoje?". */
function asksLessons(text: Pieces, named: string): boolean {
  const isOfDay = text.has(OF_A_DAY);
  const isTurn = text.has(TURN) && (isOfDay || text.has(IN_A_MOMENT));
  const isThere = text.has(HOUR) || (isOfDay && text.has(/\b(?:tenho|pego)\b/u));
  return text.has(LESSONS) || isTurn || (named !== '' && isThere);
}
/** "Que dia eu dou aula lá?" is of the class just talked about. */
const THERE = /\bla(?=[\s?.!]*$|\s+(?:hoje|amanha|n[ao]|de)\b)/u;
/** The class the lessons are of; null when it is not known which one. */
function classThere(text: Pieces, { named, last }: At): string | null {
  if (named || !text.take(THERE)) return named;
  return spokenOf(last)?.[0] ?? null;
}
/** "De tarde" is in what there is in the day. */
const OF_SHIFT = /\b(?:manha|tarde|noite)\b/u;
/** The day that is not said: "e que horas eu saio?" and "quantas aulas são?" are of the one before and, without it,
 * of today. None for the next lesson. */
function dayMeant(text: Pieces, said: string, named: string, last: At['last']): number {
  const isSame = GOES_ON.test(said) || text.has(/\bquantas aulas sao\b/u);
  const before = last?.do === 'lessons' && isSame ? last.day : 0;
  const isOfShift = named === '' && text.has(OF_SHIFT) && !text.has(/\bproxima\b/u);
  // Of a class, what is asked is when the next one is.
  const isOfDay = isOfShift || (named === '' && text.has(OF_THE_DAY));
  const isOfHours = text.has(/\bhorarios?\b/u) && !text.has(/\bsemana\b/u);
  const isOfThatDay =
    isOfShift || isOfHours || text.has(HOUR) || text.has(/\b(?:primeira|ultima|quantas)\b/u);
  if (!isOfThatDay) return 0;
  return before || (isOfDay ? today() : 0);
}
const SAYS_ROOM = /\bsalas?\b|\ba?onde\b/iu;
/** The lessons of the teacher: of a day, of a class, or the next one. */
function lessonsIn(said: string, given: At): AssistantActionV1 | null {
  const at = given.isOfSubject ? { ...given, named: '' } : given;
  const { last } = at;
  const text = pieces(said);
  // Of one class at a time.
  if (at.all || isOfOne(at) || isNotOfLessons(text, said, at)) return null;
  const named = classThere(text, at);
  if (named === null) return null;
  const isAsked = asksLessons(text, named);
  const usual = dayMeant(text, said, named, last);
  text.take(WILL_HAVE);
  if (text.has(/\b(?:qual|que)\b/u)) text.take(IN_A_MOMENT);
  const day = dayIn(text);
  if (!isAsked) return lessonsAgain(text, day, at);
  if (!text.knows(AROUND, OF_LESSONS)) return null;
  const isSame = last?.do === 'lessons' && GOES_ON.test(said);
  const rooms = SAYS_ROOM.test(said) || (isSame && last.rooms);
  return { do: 'lessons', day: day || usual, class: named, rooms };
}

/** "Sala" is mostly the class itself, and is read with the same word. Here it is the room it is in, in the ways
 * only a room is asked for. */
const ROOM = 'sss';
const SAID_ROOM = /\bsalas?\b/giu;
const WHICH_ROOM = `(?:qua(?:l|is)|que) ${ROOM}`;
const ASKS_ROOM = asWords(
  `onde|(?:qua(?:l|is)|que) (?:(?:e|sao|as?|o|minhas?|proximas?|es[st]a|numero|da) )*${ROOM}|${ROOM} .*(?:qual|onde)|numero da ${ROOM}`,
);
/** "Me diz a sala do 8A": to show it is to open it. */
const TELLS_ROOM = asWords(
  '(?:saber|esqueci|lembro|di(?:z|ga|zer)|fal(?:a|e|ar)|(?:pass|mand|inform)(?:a|e|ar)|me d[ae]) (?:as?|o numero da) salas?',
);
const NOT_KNOWN = /^\s*(?:eu\s+)?(?:n[aã]o\s+(?:sei|lembro)|esqueci|preciso\s+saber)(?=\s)/iu;
const AND_ROOMS = /^\s*e as? salas?\b/iu;
const STAYS = '(?:e|sao|ficam?|esta|estao|ta|tao|estudam?|usam?)';
/** "Qual é a sala do 8A", "em que sala fica", "a sala do 8A é qual". */
const ROOM_OF = inWays(
  `(?:qua(?:l|is)|que) (?:(?:e|sao) )?(?:as? |(?:o )?numero da )?${ROOM}(?: (?:que )?${STAYS})?`,
  `em ${WHICH_ROOM}(?: (?:que )?${STAYS})?|${STAYS} (?:em )?${WHICH_ROOM}`,
  `${ROOM} (?:qual(?: e)?|${STAYS} (?:qual|onde))|numero da ${ROOM}`,
);
const ROOM_TOLD = inWays(`(?:(?:pass|mand|inform)(?:a|e|ar) )?(?:as? )?${ROOM}`);
/** "Onde fica" may be of anything: it has to say of which class, or go on from one. */
const WHERE_IS = inWays(`onde (?:que )?${STAYS}(?: (?:a )?(?:${ROOM}|turma))?|${STAYS} onde`);
const TAUGHT_IN = inWays(
  `(?:em )?${WHICH_ROOM} (?:e que |que )?(?:eu )?(?:dou|tenho|vou dar) aulas?`,
);
/** "O 6D é a sala 1": whether it is or not, where it is tells. */
const IS_ROOM = inWays(String.raw`(?:e mesmo )?${STAYS} (?:n?a )?${ROOM} (?:numero )?\d{1,2}`);
const LESSON_IN = inWays(
  `(?:em )?${WHICH_ROOM} tem aulas?|(?:qual )?(?:e )?(?:a )?${ROOM} da aula`,
);
const GO = '(?:e que |que )?(?:eu )?(?:vou|entro|tenho que (?:ir|entrar|estar)|devo ir)';
const AM = '(?:eu )?(?:estou|to|fico)';
const GOES_TO = inWays(
  `(?:(?:em|pra|para) )?${WHICH_ROOM} (?:${GO}|${AM})|(?:${GO}|${AM}) (?:(?:em|pra|para) )?${WHICH_ROOM}`,
);
/** And so does "onde eu vou", without a time. */
const GOES_WHERE = inWays(`(?:(?:pra|para) )?onde ${GO}`);
/** "São na mesma sala?", "a sala é a mesma?", of two of them. */
const SAME_ROOM = inWays(
  `(?:${STAYS} )?(?:n?a )?mesm[ao] ${ROOM}`,
  `(?:as? )?${ROOM} ${STAYS} (?:as? )?mesmas?`,
);
const OF_A_CLASS = [ROOM_OF, WHERE_IS, IS_ROOM, TAUGHT_IN, LESSON_IN, GOES_TO, SAME_ROOM];
const ROOM_OR_WHERE = asWords(`${ROOM}|onde`);
const THIS_ONE = /\bes[st]a\b(?! turma)/u;
const THE_CLASSES = /(?<!todas )\bas turmas\b/u;
const OF_THE_WEEK = /\b(?:n?es[st]a semana|semana que vem|(?:n?a|por|toda) semana)\b/u;
const TAUGHT_WHERE = inWays('onde (?:e que |que )?(?:eu )?(?:dou|tenho|vou dar) aulas?');
const ASKS_WHEN_TOO = /\b(?:quando|que dias?|horas?|horarios?)\b/u;
const roomsBy = (classes: string[]): ActionV1<'rooms'> => ({ do: 'rooms', classes });
const lessonRooms = (day: number): ActionV1<'lessons'> => ({
  do: 'lessons',
  day,
  class: '',
  rooms: true,
});
/** "E o 8A?", "e os nonos?", "e na terça?", after other rooms. */
function roomsAgain(
  text: Pieces,
  { day, places }: { day: number; places: string[] },
  { all, last }: At,
): AssistantActionV1 | null {
  // "8A", alone, is a class to open.
  const isSaid = day > 0 || all !== undefined || (places.length > 0 && text.has(/[a-z]/u));
  // "Quais são as minhas turmas?" asks for something else.
  const isOther = text.has(HOW_IS_IT) || text.has(ASKS) || text.has(/\bnotas?\b/u);
  if (last?.do !== 'rooms' || !isSaid || isOther || !text.knows(AGAIN)) return null;
  return places.length ? roomsBy(places) : lessonRooms(day);
}
/** "Em que sala?", alone, is of what was just talked about, when that is of a class or of lessons: of anything else that is
 * still on the page, Claude reads it. */
function roomsOfThose(goesOn: boolean, isMany: boolean, at: At): AssistantActionV1 | null {
  const { last, inSight } = at;
  if (goesOn && last?.do === 'lessons') return { ...last, rooms: true };
  // After "quantas turmas eu tenho?" too. After whose grade is missing, they are the classes.
  const isOfAll = last?.do === 'rooms' || (last?.do === 'classes' && last.of === 'size');
  if (isMany && (!goesOn || isOfAll)) return roomsBy([ALL]);
  const near = goesOn ? spokenOf(last) : [];
  const isInSight = inSight && last !== null && 'classes' in last && !last.classes.length;
  return near || isInSight ? roomsBy(near ?? []) : null;
}
/** What is said of a room: of which classes, or when; and that it is to be told. */
type OfRoom = {
  text: Pieces;
  isTold: boolean;
  day: number;
  isOfWeek: boolean;
  isHere: boolean;
  places: string[];
};
function ofRoom(said: string, at: At): OfRoom | null {
  const text = pieces(said.replace(NOT_KNOWN, ' ').replace(SAID_ROOM, ROOM));
  if (isOfOne(at) || text.has(NTH_LESSON)) return null;
  const isAgain = at.last?.do === 'lessons' || at.last?.do === 'rooms';
  const isTold = TELLS_ROOM.test(plainV1(said)) || (isAgain && AND_ROOMS.test(said));
  const day = dayIn(text);
  const isOfWeek = text.take(OF_THE_WEEK) !== null;
  const isEach = [EACH, THE_CLASSES].some((words) => text.take(words) !== null);
  text.take(THIS_ONE, 'aqui');
  const found = whereIn(text, at);
  // "As turmas do 8º ano" are the ones of it.
  const isOfAll = isEach && !found?.places.length;
  return found && { text, isTold, day, isOfWeek, ...found, ...(isOfAll && { places: [ALL] }) };
}
/** With no class said: the rooms of a day, of all of theirs or of what was just talked about. */
function ownRooms(
  { text, day, isOfWeek }: OfRoom,
  isAsked: boolean,
  said: string,
  at: At,
): AssistantActionV1 | null {
  const isTimed = text.take(IN_A_MOMENT) !== null || day > 0;
  if (text.is(GOES_TO) || (isTimed && (isAsked || text.is(GOES_WHERE)))) return lessonRooms(day);
  if (isTimed) return null;
  if (text.is(TAUGHT_IN) || (isOfWeek && text.is(TAUGHT_WHERE))) return roomsBy([ALL]);
  const goesOn = at.isGoingOn === true || GOES_ON.test(said);
  const isOfThose = isAsked || (goesOn && text.is(WHERE_IS));
  return isOfThose ? roomsOfThose(goesOn, /\bsalas\b/iu.test(said), at) : null;
}
/** The rooms of the classes that are said, or pointed at. */
function theirRooms(
  { text, day, places }: OfRoom,
  isAsked: boolean,
  said: string,
  at: At,
): AssistantActionV1 | null {
  text.take(/\bagora\b/u);
  // "Onde é a aula do 8A?" is only where, and not when.
  const isOfLessons =
    !day && !text.has(ASKS_WHEN_TOO) && lessonsIn(said, { ...at, all: undefined }) !== null;
  const isOfThem = isAsked || isOfLessons || OF_A_CLASS.some((ways) => text.is(ways));
  return isOfThem ? roomsBy(places) : null;
}
/** A floor of the school, as teachers there say it: the rooms below are the "porão". */
const FLOORS: readonly (readonly [words: RegExp, floor: FloorV1])[] = [
  [
    asWords(
      '(?:(?:n|d|pr)?o |ao |para o |em )?porao|(?:la |aqui |ali )?(?:em ?baixo|(?:[nd]?[ao]|pr[ao]) (?:parte|andar) de baixo)|de baixo',
    ),
    'baixo',
  ],
  [
    asWords('(?:la |aqui |ali )?(?:em ?cima|(?:[nd]?[ao]|pr[ao]) (?:parte|andar) de cima)|de cima'),
    'cima',
  ],
];
/** "O que tem embaixo?" is of the page, and "embaixo" alone moves it: these are of the school. */
const OF_SCHOOL = /\b(?:porao|salas?|turmas?|aulas?|quem (?:e que )?(?:eu )?tenho)\b/u;
const SOME = '(?:(?:algum|minh|noss)as? |mais )*';
const I_TEACH = '(?:eu )?(?:tenho|dou|vou dar|pego|tem)';
const LESSONS_THERE = inWays(
  `(?:${I_TEACH} )?(?:${SOME}|quantas |quais |que )aulas?(?: (?:que )?(?:${I_TEACH}|sao|ficam))?(?: (?:em|n[ao]s?) ${SOME}(?:salas?|turmas?))?`,
  `(?:qual )?(?:e )?(?:a )?(?:minha )?(?:primeira|proxima|ultima) aula`,
  `(?:quando|(?:em )?que dias?) (?:e que )?(?:${I_TEACH} aulas?|(?:eu )?(?:desco|subo|vou|fico))`,
);
/** With a day said: "hoje eu desço pro porão?". */
const GOES_THERE = inWays(
  '(?:eu )?(?:(?:tenho que|preciso|vou) )?(?:des[cç]o|descer|subo|subir|vou|ir|fico|ficar|entro)',
);
const CLASSES_THERE = inWays(
  // "Abre o porão", "na sala de baixo?".
  '(?:abr(?:e|a|ir)|mostr(?:a|e|ar)|ver)?(?: ?(?:n?[ao]s? )?(?:minhas )?(?:salas?|turmas?))?',
  `(?:qual|quais|que|quantas)(?: sao)?(?: as)?(?: minhas)? (?:turmas?|salas?)(?: minhas?)?(?: (?:que )?(?:${I_TEACH}|${STAYS}))?(?: n?a (?:sala|turma))?`,
  `(?:quem|o que) (?:e que )?(?:${I_TEACH}|${STAYS})`,
  `(?:${I_TEACH} )?(?:aulas? (?:pra|para) )?${SOME}(?:turmas?|salas?)(?: minhas?)?(?: ${STAYS})?`,
);
const IS_THERE = inWays(
  `(?:(?:a )?(?:sala|turma) )?${STAYS}(?: mesmo)?(?: (?:em|n?a) sala)?|(?:a )?sala`,
);
/** "E em cima?", "e amanhã no porão?", after other rooms or lessons. */
type OfFloor = ActionV1<'rooms'> | ActionV1<'lessons'> | null;
function floorAgain(day: number, { last }: At): OfFloor {
  if (last?.do === 'lessons') return { ...last, day: day || last.day };
  if (last?.do !== 'rooms') return null;
  return day ? lessonRooms(day) : last;
}
/** "Qual turma fica na sala 4?": whoever of theirs is there. */
const N = '(?:numero )?([1-9])';
const IN_ROOM = new RegExp(
  `^${LEAD}(?:(?:quem|(?:qual|quais|que) turmas?)(?: (?:e|eu tenho))?(?: que)? ${STAYS} (?:n?a )?${ROOM} ${N}|(?:n?a )?${ROOM} ${N} (?:e|fica) (?:de|com) (?:quem|qual turma))$`,
  'u',
);
function inRoom(said: string, { named }: At): AssistantActionV1 | null {
  const [, last, first] = IN_ROOM.exec(pieces(said.replace(SAID_ROOM, ROOM)).whole()) ?? [];
  const room = last ?? first;
  if (!room || named) return null;
  const there = SCHOOL.classes.filter((one) => one.room === Number(room));
  const labels = [...new Set(there.map(({ label }) => label))];
  if (labels.length) return roomsBy(labels);
  return { do: 'say', line: `Nenhuma turma sua fica na sala ${room}.` };
}
/** What is asked of a floor: of the classes that are said, of the lessons or of all the classes. */
function floorAsked(text: Pieces, day: number, { named, all }: At): OfFloor {
  const places = all ? [...all] : [named].filter(Boolean);
  if (places.length) return text.is(IS_THERE) ? roomsBy(places) : null;
  if (text.is(LESSONS_THERE) || (day > 0 && text.is(GOES_THERE))) return lessonRooms(day);
  return !day && text.is(CLASSES_THERE) ? roomsBy([ALL]) : null;
}
/** Which classes, or lessons, are on a floor of the school; null when none is said. */
function onFloor(said: string, at: At): AssistantActionV1 | null {
  const text = pieces(said);
  const isOfSchool = text.has(OF_SCHOOL) || at.named !== '';
  const floor = FLOORS.find(([words]) => text.take(words))?.[1];
  if (!floor || isOfOne(at)) return null;
  const day = dayIn(text);
  const again = !at.named && text.knows(AGAIN) ? floorAgain(day, at) : null;
  const asked = again ?? (isOfSchool ? floorAsked(text, day, at) : null);
  return asked && { ...asked, floor };
}
/** The room each class is in, and the ones of the lessons of a day. */
export function roomsIn(said: string, at: At): AssistantActionV1 | null {
  const there = onFloor(said, at) ?? inRoom(said, at);
  if (there) return there;
  const asked = ofRoom(said, at);
  if (!asked) return null;
  const { text, isTold, isHere, places } = asked;
  // "A sala dos nonos", or "do 7A e do 7B", is of each of them, and no page to open.
  const isWhole = places.length > 1 || (places.length > 0 && places[0] !== at.named);
  if (!isTold && !text.has(ROOM_OR_WHERE)) return roomsAgain(text, asked, at);
  const isOfRoom = text.has(ASKS_ROOM) || (places.length > 0 && text.is(IS_ROOM));
  if (!isTold && !isWhole && !isOfRoom) return null;
  const isAsked = text.is(ROOM_OF) || ((isTold || isWhole) && text.is(ROOM_TOLD));
  const roomsOf = isHere || places.length > 0 ? theirRooms : ownRooms;
  return roomsOf(asked, isAsked, said, at);
}
/** "Qual a sala do 8A e a média?": who does not know the whole of it does not answer half. */
const ROOM_AND_MORE = asWords('qua(?:l|is) (?:e )?(?:a |o numero da )?sala d[aeo]s?');
export const isOfRoomToo = (said: string, { named }: At): boolean =>
  named !== '' && ROOM_AND_MORE.test(plainV1(said)) && !/\baulas?\b/iu.test(said);

const A_DAY = '(hoje|amanha|ontem)';
const WHICH_DAY = '(?:o |a )?(?:dia|data)(?: (?:da semana|do mes))?';
const THE_DATE = inWays(
  `(?:qua(?:l|is)|que) (?:e )?${WHICH_DAY} (?:e |foi |vai ser )?${A_DAY}`,
  `${A_DAY} (?:e|foi|vai ser) (?:que|qual) ${WHICH_DAY}`,
);
const FROM_TODAY: Record<string, readonly [away: number, is: string]> = {
  ontem: [-1, 'foi'],
  hoje: [0, 'é'],
  amanha: [1, 'é'],
};
/** "Que dia é hoje?". */
function dateIn(said: string): string | null {
  const [, first, last] = THE_DATE.exec(pieces(said).whole()) ?? [];
  const day = first ?? last;
  if (!day) return null;
  const [away, is] = FROM_TODAY[day]!;
  const { date } = SCHOOL.today;
  const that = new Date(date.getFullYear(), date.getMonth(), date.getDate() + away);
  const name = day === 'amanha' ? 'Amanhã' : capital(day);
  return `${name} ${is} ${DAY_NAMES[that.getDay()]}, ${longDay(that)} de ${that.getFullYear()}.`;
}
const LEARNS = /\bvoce (?:[a-z]+ ){0,2}aprend(?:e|er|eu|endo)\b|\bte ensin(?:o|ei|ar)\b/u;
const TAUGHT_BY =
  'Aprendo o que a Secretaria me ensina no Painel, e vale na hora. Da nossa conversa guardo só como você fala os nomes dos alunos.';
/** "O que você sabe fazer?", "me mostra alguma coisa então": what there is to ask for, each of them a touch away. */
const YOU = '(?:(?:que )?voce )?';
const FOR_ME =
  '(?: (?:por|pra|para) mim| aqui| (?:[dn]a|[dn]?es[st]a) (?:pagina|tela)(?: dinamica)?)*';
const HELPS = inWays(
  `(?:(?:no|em|o) )?que(?: que)?(?: mais)? ${YOU}(?:mais )?(?:(?:sabe|pode|consegue)(?: (?:me )?(?:fazer|mostrar|ajudar|responder|dizer))?|faz(?:er)?|(?:me )?ajuda)${FOR_ME}`,
  `(?:o )?que (?:mais )?(?:eu )?posso (?:te )?(?:pedir|perguntar|fazer)(?: (?:pra|para|a) voce)?${FOR_ME}`,
  `${YOU}(?:pode )?(?:me )?ajuda(?:r)?(?: (?:com|em) (?:uma|alguma) coisa| aqui)?`,
  '(?:mostra )?alguma coisa(?: entao| ai)*',
);
export const HELP: ActionV1<'ask'> = {
  do: 'ask',
  line: 'Mostro notas, faltas e como está cada aluno ou turma, e digo suas aulas e salas. Com o seu sim, lanço notas, crio atividades e reservo projetor. Por exemplo:',
  choices: [
    'Como estão as minhas turmas?',
    'Quem está abaixo da média?',
    'O que falta lançar?',
    'Qual é a minha próxima aula?',
  ],
};
/** What the Conselho decided is not of this portal. */
const OF_COUNCIL = inWays(
  '(?:quem|quantos|quais)(?: alunos)?(?: que)? o conselho (?:aprovou|reprovou|passou)',
  '(?:quem|quantos|quais)(?: alunos)? (?:foi|foram|passou|passaram)(?: aprovad[oa]s?)? (?:pelo|no) conselho',
);
const COUNCIL = 'O que o Conselho decidiu não aparece aqui no portal: quem tem é a Secretaria.';
const YOU_THERE = '(?:(?:voce|ce|tu) )?';
const ARE = `${YOU_THERE}(?:esta|ta|vai|anda)(?: voce)?`;
const WITH_YOU = '(?: (?:com voce|contigo|por ai))?(?: hoje)?(?: e (?:com )?voce)?';
const FINE = `(?:(?:esta|ta) )?(?:tudo (?:bem|bom|certo|ok|joia|beleza|tranquilo)|beleza)${WITH_YOU}`;
/** "Tá certo", "tudo bem", after an answer: it is only taken. */
const TAKEN = inWays(FINE, '(?:(?:esta|ta) )?(?:certo|bom|entendido)|entendi');
/** What is said to the robot as to anybody, and what it says back. */
const SMALL_TALK: readonly (readonly [words: RegExp, line: string])[] = [
  [
    inWays(
      FINE,
      `como (?:que )?${ARE}(?: se sentindo)?${WITH_YOU}`,
      // Of "bom dia, tudo bem com você?" the greeting is taken first.
      '(?:eu )?(?:estou|to) (?:bem|otim[oa]) e voce|com voce|contigo',
    ),
    'Tudo certo por aqui, e com a bateria cheia! O que você precisa?',
  ],
  [
    inWays(
      `${YOU_THERE}(?:ainda )?(?:esta|ta) (?:ai|aqui|me ouvindo|me escutando|acordado|dormindo)`,
      `${YOU_THERE}me (?:ouve|escuta)|(?:esta|ta) ouvindo|(?:alo )?tem alguem ai|alo`,
    ),
    'Estou aqui! Pode falar.',
  ],
  [
    inWays(
      '(?:(?:qual|como)(?: que)? )?(?:e )?(?:o )?(?:seu|teu) nome(?: e qual)?',
      `como (?:que )?${YOU_THERE}se chama(?: voce)?|${YOU_THERE}tem (?:um )?nome`,
    ),
    'Ainda não me deram um nome. Pode me chamar de robô, que eu atendo.',
  ],
  [
    inWays(
      'quem (?:(?:e|foi) )?(?:que )?(?:te|lhe) (?:fez|criou|inventou|programou|construiu)',
      'quem (?:(?:e|foi) )?(?:que )?(?:fez|criou|inventou|programou) voce|de onde voce (?:veio|e)',
    ),
    'Fui feito aqui na escola, para cuidar da parte repetitiva e deixar você com os alunos. Nas perguntas difíceis, peço ajuda ao Claude, uma inteligência artificial.',
  ],
  [
    inWays(
      '(?:quem|o que) (?:e )?voce(?: e)?',
      'voce e (?:(?:um|uma|o|a) ?)?(?:pessoa|gente|humano|maquina|ia|inteligencia artificial|(?:pessoa )?de verdade|chat ?gpt|gemini|claude|alexa|siri)?',
    ),
    'Sou o robô do Portal do Professor: procuro, conto e anoto. Quem decide é sempre você.',
  ],
];
/** What is of no class: the date, and the robot itself. */
export function plainIn(said: string, { named, isGoingOn }: At): AssistantActionV1 | null {
  if (named) return null;
  const text = pieces(said);
  if (text.is(HELPS)) return HELP;
  if (isGoingOn && !said.includes('?') && text.is(TAKEN))
    return { do: 'say', line: 'Certo! É só chamar.' };
  const [, talk] = SMALL_TALK.find(([words]) => text.is(words)) ?? [];
  if (talk) return { do: 'say', line: talk };
  const taught = LEARNS.test(plainV1(said)) ? TAUGHT_BY : null;
  const line = taught ?? (text.is(OF_COUNCIL) ? COUNCIL : dateIn(said));
  return line ? { do: 'say', line } : null;
}

export const workIn = (said: string, at: At): AssistantActionV1 | null =>
  sizesIn(said, at) ?? lessonsIn(said, at) ?? blanksIn(said, at) ?? termsIn(said, at);
