import type {
  ActionV1,
  AssistantActionV1,
  MeasureV1,
  WhenV1,
} from '../../../shared/teachers/assistant-v1';
import { plainV1 } from '../../../shared/teachers/names-v1';
import { SCHOOL, type ClassTerm } from '../school';
import { ALL, asCondition } from './answers';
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
  vai vao fica ficam ficar saber aluno alunos alguem turma turmas gente ai la entao robo voce pode poderia dizer falar nome nomes mas`,
);
/** And around what goes on from the question before: "eu falo da nota do ano". */
const AGAIN = setOf(
  `e mas nao eu quis dizer falo falei digo assim em relacao a o as os nota notas seria era sobre agora entao
  quero queria de do da dos das no na nos nas so com isso mesmo quanto qual quais como fica ficou`,
);
/** Without it "as notas do 8A" are a page to open, and not the question before. */
const CLEARS_UP = /\b(?:fal[eo]i?|digo|quis|relacao)\b/u;
/** And with the name of a student: never what may be a grade of theirs, or of what to do with one. */
const OF_SOMEBODY = setOf(
  `como vai anda situacao falta faltam faltas passar passando passou nao ou precisa pontos ponto nota notas
  media soma ficha abre abra abrir aluna bem mal aprovado aprovada reprovado reprovada reprovou`,
);
/** And with a question mark: "a Ana não fez a prova?" is no grade. */
const DID = setOf('fez fizeram entregou');
/** And around how the year ended. */
const OF_THE_END = setOf(
  `depois apos fez fizeram fazer pegou pegaram precisou precisaram fim final como resultado resultados`,
);
const OF_LESSONS = setOf(
  `aula aulas horario horarios minha minhas meu meus proxima proximas quando semana feira dia dou pego`,
);

const PLEASE = /\bpor favor\b/u;
const WHY = /\b(?:e )?(?:por ?que|(?:qual )?o? ?motivo)\b/u;
const YEAR = /\b(?:n?[do] |de )?ano(?: (?:todo|inteiro|letivo))?\b|\banual\b|\bdireto\b/u;
/** "Em 2026", in 2026. */
const thisYear = () => new RegExp(String.raw`\b(?:em |de )?${SCHOOL.year}\b`, 'u');
/** "1º", "segundo", and what of. */
const NTH = String.raw`(?:([123])\s?[ºo°]?|(primeiro|segundo|terceiro))`;
const UNIT = '(?: (?:tri(?:mestre)?|unidade))';
const TERM = new RegExp(String.raw`\b(?:n?d?o )?${NTH}${UNIT}\b`, 'u');
const THIS_TERM = /\b(?:n?d?[eo]s[st]e|n?d?o) trimestre(?: atual)?\b/u;
const THIS_MONTH = /\b(?:n?d?es[st]e|n?d?o) mes\b/u;
const EVERYWHERE = /\b(?:todas )?(?:as )?minhas turmas(?: todas)?\b|\btodas as turmas\b/u;
const SCHOOL_YEARS = ['sexto', 'setimo', 'oitavo', 'nono'];
const SCHOOL_YEAR = /\b(?:([6-9])[ºo°]? anos?|(sexto|setimo|oitavo|nono)(?:s|s? anos?))\b/u;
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
const PASSED = '(?:pass(?:ou|aram)|aprov(?:ei|ad[oa]s?)|promovid[oa]s?)';
const GOT_TO = '(?:(?:foi|foram|consegu(?:iu|iram)) )?';
const FAILED = `(?:nao ${GOT_TO}(?:passar|${PASSED})|reprov(?:ou|ei|aram|ad[oa]s?)|repet(?:iu|iram)|retid[oa]s?)`;
const HAS_PASSED = new RegExp(String.raw`\b(?:${GOT_TO}passar|${PASSED})\b`, 'u');
const HAS_FAILED = new RegExp(String.raw`\b${FAILED}\b`, 'u');
const TAKES_IT = '(?:de|em|pra) recuperacao';
const RECOVERY = /\b(?:prova d[ae] )?recuperac(?:ao|oes)(?: fina(?:l|is))?\b/u;
const DIRECT =
  /\bdireto\b|\bpor media\b|\bsem (?:ficar de |fazer |precisar de )?(?:a )?recuperacao\b/u;
/** Whoever has no grade in the final recovery: "sem nota", "não fez", "faltou". */
const NO_GRADE = '(?:sem|nao tem|falt(?:a|am|ando)(?: lancar)?)(?: [ao]s?)? notas?';
const NOT_THERE =
  '(?:nao (?:fez|fizeram|foi|foram|veio|vieram|compareceu|compareceram)|falt(?:ou|aram))';
const IS_PENDING = new RegExp(String.raw`\b(?:${NO_GRADE}|${NOT_THERE}|n ?\/? ?c)\b`, 'u');
/** Of the final recovery, whatever came of it: "os de recuperação", "como foi". */
const HOW_IT_WENT = new RegExp(
  String.raw`\b(?:${TAKES_IT}|como (?:foi|foram|ficou|esta|ta)|resultados?)\b`,
  'u',
);
/** Some of whom the question before is of. */
const OF_THESE = /\b(?:(?:dentre|entre) )?(?:d?ess[ea]s|d?est[ea]s|d?el[ea]s)\b/giu;
const DAYS = ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo'];
const LESSONS = /\baulas?\b|\bhorarios?\b|\bpego\b/u;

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
const ROSE = '(?:melhor|aument|avanc)(?:ou|aram)|(?:sub|cresc|evolu)(?:iu|eu|iram|eram)';
const FELL = '(?:pior|baix)(?:ou|aram)|ca(?:iu|iram)|desc(?:eu|eram)';
const LOW = `no vermelho|notas? vermelhas?|sem media|precisam? de ajuda|${TAKES_IT}`;
const OF_GRADES = '(?: (?:as?|de|na) notas?)?';
/** "Mais melhorou", "melhorou mais a nota". */
const most = (words: string) =>
  new RegExp(String.raw`\b(?:mais (?:${words})|(?:${words}) mais)${OF_GRADES}\b`, 'u');
/** "Subiu a nota", "caiu". */
const only = (words: string) => new RegExp(String.raw`\b(?:${words})${OF_GRADES}\b`, 'u');
/** The first that is there is the question. */
const OF_STUDENTS: readonly (readonly [words: RegExp, asked: OfStudents])[] = [
  [/\bmais (?:faltou|faltaram|(?:tem |teve )?faltas)\b|\b(?:faltou|faltaram) mais\b/u, ABSENTEES],
  [/\bquem (?:e que )?(?:mais faltam?|faltam? mais)\b/u, ABSENTEES],
  [endOf('maior|melhor', 'alt'), BEST],
  [endOf('menor|pior', 'baix'), WORST],
  [
    new RegExp(String.raw`\babaixo(?: d[ao] (?:media|minimo))?\b|\b(?:${LOW}|${FAILED})\b`, 'u'),
    by('missing', 'most', is('below', 1)),
  ],
  [
    new RegExp(String.raw`\b(?:(?:na|acima da|com a) media|notas? azu(?:l|is)|${PASSED})\b`, 'u'),
    by('sum', 'most', is('below', 0)),
  ],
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
      String.raw`${WHICH}mais (?:alunos? |gente )?(?:abaixo(?: da media)?|no vermelho|com notas? vermelhas?)\b`,
      'u',
    ),
    { of: 'below', first: 'most', isAll: true },
  ],
  [
    new RegExp(
      String.raw`${WHICH}mais ${PEOPLE}(?:(?:de|em|na|pra) )?(?:a )?recuperacao(?: final)?\b`,
      'u',
    ),
    { of: 'recovery', first: 'most', isAll: true },
  ],
  [
    new RegExp(String.raw`${WHICH}mais ${PEOPLE}(?:${FAILED}|reprovac(?:ao|oes))\b`, 'u'),
    { of: 'failed', first: 'most', isAll: true },
  ],
  [
    new RegExp(
      String.raw`${WHICH}(?:mais ${PEOPLE}(?:${PASSED}|aprovac(?:ao|oes))|menos ${PEOPLE}(?:${FAILED}|reprovac(?:ao|oes)))\b`,
      'u',
    ),
    { of: 'failed', first: 'least', isAll: true },
  ],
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

/** A text that gives its pieces one by one: what is left has to be known. */
function pieces(said: string) {
  let text = ` ${plainV1(said)
    .replace(/\bnum (?=f[ei]z|pass)/gu, 'nao ')
    .replace(PLEASE, ' ')} `;
  return {
    take: (words: RegExp) => {
      const found = words.exec(text);
      // Said again it is the same, unless it is with another number.
      const isSame = (again: readonly unknown[]) =>
        found!.slice(1).every((value, at) => again[at + 1] === value);
      if (found)
        text = text.replace(new RegExp(words, 'gu'), (...again) =>
          isSame(again) ? ' ' : String(again[0]),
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
      !/\b[nd][ao] nome\b/u.test(text) &&
      (text.match(/[a-z\d]+/gu) ?? []).every((word) => known.some((words) => words.has(word))),
    has: (words: RegExp) => words.test(text),
  };
}
type Pieces = ReturnType<typeof pieces>;
/** What a request is asked with. */
type At = {
  /** The class it names. */
  named: string;
  shown: ClassTerm;
  /** What was done for the question before. */
  last: AssistantActionV1 | null;
};
const termOf = (number: string | undefined, word: string | undefined) =>
  word ? ORDER.indexOf(word) + 1 : Number(number);
function whenIn(text: Pieces, shown: ClassTerm): WhenV1 {
  // "No ano de 2026" says it twice.
  if ([YEAR, thisYear()].filter((words) => text.take(words)).length) return 'year';
  const said = text.take(TERM);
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
/** With a class that was said, "todas as turmas" stays there, and nobody here knows it. "No nono ano" is
 * every class of theirs of that year or, with none, a class they do not have. It is taken before the
 * period: "ano" would be the whole of this one. */
function placesIn(text: Pieces, named: string): string[] {
  if (named) return [named];
  if (text.take(EVERYWHERE)) return [ALL];
  const said = text.take(SCHOOL_YEAR);
  if (!said) return [];
  const year = said[1] ?? String(SCHOOL_YEARS.indexOf(said[2]!) + 6);
  const labels = [...new Set(SCHOOL.classes.map(({ label }) => label))];
  const ofYear = labels.filter((label) => label.startsWith(year));
  return ofYear.length ? ofYear : [`${year}º ano`];
}

function ofSomebody(said: string, who: string[], { shown, last }: At): AssistantActionV1 | null {
  const text = pieces(said);
  const isOfRecovery = text.take(RECOVERY) !== null;
  const [when, part] = [whenIn(text, shown), text.part(shown)];
  // Of the recovery there is how the year ended.
  if (isOfRecovery && (part || Number(when))) return null;
  // "E a Ana?": the same of somebody else.
  if (last?.do === 'student' && !isOfRecovery && text.knows(AGAIN))
    return { ...last, who, when: when || last.when, part: part || last.part };
  const open = text.has(/\babr\w+\b|\bficha\b/u);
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
function lessonsIn(said: string, { named, last }: At): AssistantActionV1 | null {
  const text = pieces(said);
  const isAsked = text.has(LESSONS);
  // "A segunda aula" is the one after the first.
  if (text.has(/\b(?:segunda|quarta|quinta) aulas?\b|\bnotas?\b/u)) return null;
  const day = dayIn(text);
  if (isAsked) return text.knows(AROUND, OF_LESSONS) ? { do: 'lessons', day, class: named } : null;
  if (last?.do !== 'lessons' || !(day || named) || !text.knows(AGAIN, OF_LESSONS)) return null;
  // "8A", alone, is a class to open.
  if (!text.has(/[a-z]/u) && !day) return null;
  return { ...last, day: day || last.day, class: named || last.class };
}
function classesIn(said: string, { named, shown }: At): AssistantActionV1 | null {
  const text = pieces(said);
  const asked = OF_CLASSES.find(([words]) => text.take(words))?.[1];
  if (!asked) return null;
  const { first, isAll } = asked;
  const why = text.take(WHY) !== null;
  const places = placesIn(text, named);
  const classes = isAll && !places.length ? [ALL] : places;
  const when = asked.of === 'change' ? changedIn(text, shown) : whenIn(text, shown);
  // Of a trimester, or before the final recovery begins, it is who is below.
  const of = isOfEnd(asked) && (!isEnding() || Number(when)) ? 'below' : asked.of;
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
function againIn(said: string, { named, shown, last }: At): AssistantActionV1 | null {
  if (last?.do !== 'students' && last?.do !== 'classes' && last?.do !== 'student') return null;
  const text = pieces(said);
  if (isAnother(text, last)) return null;
  const classes = placesIn(text, named);
  const [when, part] = [whenIn(text, shown) || last.when, text.part(shown)];
  // "8A", alone, is a class to open. And the year ends in no trimester.
  if (named && !text.has(/[a-z]/u)) return null;
  if (last.do !== 'student' && isOfEnd(last) && Number(when)) return null;
  const end = ENDS.find(([words]) => text.take(words))?.[1].first;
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
  text.has(/\b(?:qual|quais|que) turmas?\b|\bmedia d[ae] (?:turma|sala|classe)\b/u) ||
  text.has(/\bqua(?:l|is) dos (?:sexto|setimo|oitavo|nono)s\b/u);
/** What is asked of how the year ended: who took the final recovery, who has no grade in it and who passed.
 * Nothing when it is said both ways. */
function endingIn(text: Pieces): OfStudents['where'] {
  const isDirect = text.take(DIRECT) !== null;
  // "A recuperação do 8A", alone, is a page to open.
  const isAsked = [OF_WHOM, HOW_IT_WENT].some((words) => text.has(words));
  const isInIt = text.take(RECOVERY) !== null;
  const isFailed = text.take(HAS_FAILED) !== null;
  const isPassed = text.take(HAS_PASSED) !== null || isDirect;
  if (isInIt && !isFailed && !isPassed && text.take(IS_PENDING)) return is('pending', 1);
  const isKnown = isFailed !== isPassed;
  if (!isKnown && !(isInIt && isAsked)) return [];
  return [
    ...(isInIt || isDirect ? is('recovery', isInIt ? 1 : 0) : []),
    ...(isKnown ? is('failed', isFailed ? 1 : 0) : []),
  ];
}
function endedIn(said: string, { named, shown }: At): AssistantActionV1 | null {
  const text = pieces(said);
  if (!isEnding() || isOfClasses(text)) return null;
  const classes = placesIn(text, named);
  const where = endingIn(text);
  const isOther = !where.length || Number(whenIn(text, shown)) > 0;
  if (isOther || !text.knows(AROUND, OF_THE_END)) return null;
  const first = where.at(-1)!.of === 'failed' && where.at(-1)!.value ? 'least' : 'most';
  return { do: 'students', classes, when: '', ...by('final', first, where), top: 0, open: false };
}
function studentsIn(said: string, { named, shown }: At): AssistantActionV1 | null {
  const text = pieces(said);
  if (isOfClasses(text)) return null;
  const classes = placesIn(text, named);
  const isOfMonth = text.take(THIS_MONTH) !== null;
  const top = text.take(TOP)?.[1];
  const all = [...OF_STUDENTS, ...ENDS];
  const asked = countedIn(text) ?? all.find(([words]) => text.has(words))?.[1];
  // Said in another way it is still the same.
  for (const [words, same] of all) if (same === asked) text.take(words);
  if (!asked || (isOfMonth && asked.of !== 'absences')) return null;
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

/** "Desses, quem passou?", or "e quem passou?" after who took the final recovery: of whoever answers the
 * question before, when it says who they are. */
function amongIn(said: string, at: At): AssistantActionV1 | null {
  if (at.last?.do !== 'students') return null;
  const { where, when, classes } = asCondition(at.last);
  const rest = said.replace(OF_THESE, ' ');
  const isOfThese = rest !== said;
  const isOfRecovery = where.some(({ of, value }) => of === 'recovery' && value === 1);
  if (!isOfThese && !(isOfRecovery && /^\s*e\b/iu.test(said))) return null;
  const now = endedIn(rest, at) ?? (isOfThese ? studentsIn(rest, at) : null);
  const isOfOther = now?.do !== 'students' || (now.when !== '' && now.when !== when);
  if (!where.length || isOfOther) return null;
  // "Desses, quem reprovou?", after who passed, is of the ones before both.
  const others = where.filter(({ of }) => now.where.every((one) => one.of !== of));
  return {
    ...now,
    when,
    classes: now.classes.length ? now.classes : classes,
    where: [...others, ...now.where],
  };
}

/** What the questions above look for. */
const LOOKED_FOR = setOf(
  `maior maiores melhor melhores menor menores pior piores mais menos alta altas baixa baixas abaixo acima vermelho
  vermelha azul ajuda faltou faltaram fez fizeram sem passaram lancar trimestre tri unidade mes ano primeiro segundo
  melhorou subiu aumentou cresceu evoluiu piorou caiu zerou quase recuperacao final aprovado aprovados aprovada
  aprovadas reprovado reprovados reprovou reprovaram passou direto desses dessas deles delas
  terceiro ${DAYS.join(' ')} hoje amanha essa esse nessa nesse dessa desse`,
);
/** Whether a word is one of those a question is asked with. */
export const isAsking = (word: string) =>
  [AROUND, AGAIN, OF_SOMEBODY, OF_LESSONS, LOOKED_FOR].some((words) => words.has(plainV1(word)));

/** The question of a request, with every name as "{6A:4}" and without its class; null when it is none of
 * these. */
export function questionIn(said: string, at: At): AssistantActionV1 | null {
  const who = said.match(/\{\w+:\d+\}(?:\|\{\w+:\d+\})*/gu) ?? [];
  const rest = said.replace(/\{\w+:\d+\}\|?/gu, ' ');
  if (who.length) return ofSomebody(rest, who, at);
  return (
    whoseIn(rest, at) ??
    lessonsIn(rest, at) ??
    classesIn(rest, at) ??
    againIn(rest, at) ??
    amongIn(rest, at) ??
    endedIn(rest, at) ??
    studentsIn(rest, at)
  );
}
