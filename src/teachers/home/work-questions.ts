import type {
  ActionV1,
  AssistantActionV1,
  MeasureV1,
  WhenV1,
} from '../../../shared/teachers/assistant-v1';
import { plainV1 } from '../../../shared/teachers/names-v1';
import { SCHOOL } from '../school';
import { ALL, termsTold } from './answers';
import { tookIt } from './measures';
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
  setOf,
  spokenOf,
  TERM,
  termOf,
  whenIn,
  type At,
  type Pieces,
} from './question-text';
import { asWords } from './wordings';

/*
 * What teachers ask of their own work: the classes and the students they have, their lessons, the rooms they
 * are in, what is still to be typed and until when. Most of these are only taken in the ways they are asked, each word in
 * its place: with the same words in another order the teacher asks for something else.
 */
const LEAD =
  '(?:(?:e|ai|entao|mas|ok|se|robo|oi|olha|me|diz|diga|dizer|fala|fale|falar|mostra|mostre|mostrar|lista|liste|listar|ver|quero|queria|saber|sabe|voce|pode|poderia|sera que|d?n?[oa]) )*';
const TAIL = '(?: (?:robo|ai|entao|hein|mesmo|n?es[st]e ano|em|(?:[dn]|pel)?[oa]s?))*';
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
  if (isSizes || text.is(SIZES) || (isAll && text.is(SIZE_OF_ALL))) return classesBy('size', [ALL]);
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
  estou to manha tarde noite cedo falta tempo dias turmas acabar terminar volta voltam onde como essa nessa dessa rotina agenda`,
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
const WILL_HAVE = /\bvou ter\b/u;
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
/** Of whoever else is in it, or two questions at once: Claude reads it. */
function isNotOfLessons(text: Pieces, said: string, { named, last }: At): boolean {
  return (
    // "A segunda aula" is the one after the first.
    text.has(/\b(?:segunda|terceira|quarta|quinta|sexta|\da?) (?:aula|turma)\b|\bnotas?\b/u) ||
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
/** The lessons of the teacher: of a day, of a class, or the next one. */
function lessonsIn(said: string, given: At): AssistantActionV1 | null {
  const at = given.isOfSubject ? { ...given, named: '' } : given;
  const { named, last } = at;
  const text = pieces(said);
  if (isOfOne(at) || isNotOfLessons(text, said, at)) return null;
  const isHour = text.has(HOUR);
  const isAsked = asksLessons(text, named);
  // Of a class, what is asked is when the next one is.
  const isOfDay = named === '' && text.has(OF_THE_DAY);
  text.take(WILL_HAVE);
  if (text.has(/\b(?:qual|que)\b/u)) text.take(IN_A_MOMENT);
  const day = dayIn(text);
  if (!isAsked) return lessonsAgain(text, day, at);
  if (!text.knows(AROUND, OF_LESSONS)) return null;
  // "E que horas eu saio?", "quantas aulas são?", are of the day before, and without one of today.
  const isSame = GOES_ON.test(said) || text.has(/\bquantas aulas sao\b/u);
  const before = last?.do === 'lessons' && isSame ? last.day : 0;
  const usual = before || (isOfDay ? today() : 0);
  const isOfThatDay = isHour || text.has(/\b(?:primeira|ultima|quantas)\b/u);
  return { do: 'lessons', day: day || (isOfThatDay ? usual : 0), class: named };
}

/** "Sala" is mostly the class itself, and is read with the same word. Here it is the room it is in, in the ways
 * only a room is asked for. */
const ROOM = 'sss';
const SAID_ROOM = /\bsalas?\b/giu;
const ASKS_ROOM = asWords(
  'onde|(?:qua(?:l|is)|que) (?:(?:e|sao|as?|o|minhas?|proximas?|es[st]a|numero|da) )*salas?|sala .*(?:qual|onde)|numero da sala',
);
/** "Me diz a sala do 8A": to show it is to open it. */
const TELLS_ROOM = asWords('(?:saber|di(?:z|ga|zer)|fal(?:a|e|ar)) (?:as?|o numero da) salas?');
/** After the lessons, or after other rooms. */
const AND_ROOMS = /^\s*e as? salas?\b/u;
const AFTER_WHICH: ReadonlySet<string | undefined> = new Set(['lessons', 'rooms']);
const WHICH_ROOM = `(?:qua(?:l|is)|que) ${ROOM}`;
const STAYS = '(?:e|sao|ficam?|esta|estao|ta|tao|estudam?|usam?)';
/** "Qual é a sala do 8A", "em que sala fica", "a sala do 8A é qual". */
const ROOM_OF = inWays(
  `(?:qua(?:l|is)|que) (?:(?:e|sao) )?(?:as? |(?:o )?numero da )?${ROOM}(?: (?:que )?${STAYS})?`,
  `em ${WHICH_ROOM}(?: (?:que )?${STAYS})?|${STAYS} (?:em )?${WHICH_ROOM}`,
  `${ROOM} (?:qual(?: e)?|${STAYS} (?:qual|onde))|numero da ${ROOM}`,
);
const ROOM_TOLD = inWays(`(?:as )?${ROOM}`);
const TAUGHT_IN = `(?:em )?${WHICH_ROOM} (?:e que |que )?(?:eu )?(?:dou|tenho|vou dar) aulas?`;
const GO = '(?:e que |que )?(?:eu )?(?:vou|entro|tenho que (?:ir|entrar|estar)|devo ir)';
const GOES_TO = `(?:(?:em|pra|para) )?${WHICH_ROOM} (?:${GO}|(?:eu )?(?:estou|to|fico))`;
/** "Onde fica" may be of anything: it has to say of which class. */
const PLACE_OF = inWays(
  `onde (?:que )?${STAYS}(?: (?:a )?(?:${ROOM}|turma))?|${STAYS} onde`,
  `(?:em )?${WHICH_ROOM} tem aulas?`,
  TAUGHT_IN,
  GOES_TO,
);
const MINE = inWays(TAUGHT_IN);
const MY_NEXT = inWays(GOES_TO);
/** And so does "onde eu vou". */
const MY_NEXT_AT = inWays(`(?:(?:pra|para) )?onde ${GO}`);
const THIS_ONE = /\bes[st]a\b(?! turma)/u;
const roomsBy = (classes: string[], day = 0): ActionV1<'rooms'> => ({ do: 'rooms', classes, day });
/** Where some lessons are. What is said of the next one has its room already. */
function whereAre(lessons: ActionV1<'lessons'>): AssistantActionV1 {
  if (lessons.class) return roomsBy([lessons.class]);
  return lessons.day ? roomsBy([], lessons.day) : lessons;
}
/** "Em que sala eu dou aula na segunda?" is of its lessons, and "que horas e em que sala", of the next one. */
function lessonRooms(said: string, at: At): AssistantActionV1 | null {
  const lessons = lessonsIn(said, at);
  if (lessons?.do !== 'lessons') return null;
  return HOUR.test(plainV1(said)) && lessons.class ? lessons : whereAre(lessons);
}
/** "E o 8A?", "e na terça?", after other rooms. */
function roomsAgain(text: Pieces, day: number, { named, last }: At): AssistantActionV1 | null {
  const isSaid = day > 0 || (named !== '' && text.has(/[a-z]/u));
  const isOther = text.has(HOW_IS_IT) || text.has(/\bnotas?\b/u);
  if (last?.do !== 'rooms' || !isSaid || isOther || !text.knows(AGAIN)) return null;
  return named ? roomsBy([named]) : roomsBy([], day);
}
/** With no class said: the rooms of a day, of all of theirs or of what was just talked about. */
function ownRooms(
  text: Pieces,
  said: string,
  { day, isAsked }: { day: number; isAsked: boolean },
  at: At,
): AssistantActionV1 | null {
  const { last } = at;
  const isTimed = text.take(IN_A_MOMENT) !== null || day > 0;
  const isMine = text.is(MINE);
  if (text.is(MY_NEXT) || (isTimed && (isAsked || isMine || text.is(MY_NEXT_AT))))
    return whereAre({ do: 'lessons', day, class: '' });
  if (isMine) return roomsBy([ALL]);
  if (!isAsked) return null;
  if (last?.do === 'lessons' && (at.isGoingOn || GOES_ON.test(said))) return whereAre(last);
  return roomsBy((at.isGoingOn && spokenOf(last)) || samePlaces(said, [], at));
}
/** The room each class is in, and the ones of the lessons of a day. */
function roomsIn(said: string, at: At): AssistantActionV1 | null {
  const plain = plainV1(said);
  const text = pieces(said.replace(SAID_ROOM, ROOM));
  const day = dayIn(text);
  const isTold = TELLS_ROOM.test(plain) || (AFTER_WHICH.has(at.last?.do) && AND_ROOMS.test(plain));
  if (isOfOne(at)) return null;
  if (!isTold && !ASKS_ROOM.test(plain)) return roomsAgain(text, day, at);
  const isEach = text.take(EACH) !== null;
  text.take(THIS_ONE, 'aqui');
  const found = whereIn(text, at);
  if (!found) return null;
  const places = isEach ? [ALL] : found.places;
  const isAsked = text.is(ROOM_OF) || (isTold && text.is(ROOM_TOLD));
  if (!found.isHere && !places.length)
    return ownRooms(text, said, { day, isAsked }, at) ?? lessonRooms(said, at);
  text.take(IN_A_MOMENT);
  return isAsked || text.is(ROOM_OF) || text.is(PLACE_OF) ? roomsBy(places) : lessonRooms(said, at);
}

export const workIn = (said: string, at: At): AssistantActionV1 | null =>
  roomsIn(said, at) ??
  sizesIn(said, at) ??
  lessonsIn(said, at) ??
  blanksIn(said, at) ??
  termsIn(said, at);
