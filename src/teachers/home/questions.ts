import type {
  ActionV1,
  AssistantActionV1,
  MeasureV1,
  WhenV1,
} from '../../../shared/teachers/assistant-v1';
import { plainV1 } from '../../../shared/teachers/names-v1';
import { SCHOOL, type ClassTerm } from '../school';
import { ALL } from './answers';
import { partIn } from './understand';

/*
 * What teachers ask the most, understood here: at once and for nothing. As with the grades, every word has
 * to be known. With one that is not, it may be asking something else, and Claude reads it.
 */
const setOf = (words: string) => new Set(words.split(/\s+/u));
/** What may be said around a question without changing it. */
const AROUND = setOf(
  `quem quais qual que quanto quantos quantas o a os as um uma e eh eu me mim foi foram sao esta estao ta tao
  tem tenho teve tiveram tirou tiraram ficou ficaram com de do da dos das no na nos nas em pra pro para por
  favor agora ainda aqui daqui cade diga diz fala fale mostra mostre mostrar lista liste listar ver veja
  quero queria saber aluno aluna alunos alunas alguem turma turmas gente ai la entao robo voce pode poderia
  dizer falar nome nomes`,
);
/** And around what goes on from the question before: "eu falo da nota do ano". */
const AGAIN = setOf(
  `e mas nao eu quis dizer falo falei digo assim em relacao a o as os nota notas seria era sobre agora entao
  quero queria de do da no na so com isso mesmo ver quanto qual quais como fica ficou`,
);
/** And with the name of a student: never what may be a grade of theirs. */
const OF_SOMEBODY = setOf(
  `como vai anda situacao falta faltam faltas passar passando passou nao ou precisa pontos ponto nota notas
  media soma ficha abre abra abrir tirar bem mal`,
);
const OF_LESSONS = setOf(
  `aula aulas horario horarios minha minhas meu meus proxima proximas quando semana feira dia dou pego`,
);

const YEAR = /\b(?:n?[do] |de )?ano(?: (?:todo|inteiro|letivo))?\b|\banual\b|\bdireto\b/u;
const TERM =
  /\b(?:n?d?o )?(?:([123])\s?[ºo°]?|(primeiro|segundo|terceiro)) (?:tri(?:mestre)?|unidade)\b/u;
const THIS_TERM = /\b(?:n?d?[eo]s[st]e|n?d?o) trimestre(?: atual)?\b/u;
const THIS_MONTH = /\b(?:n?d?es[st]e|n?d?o) mes\b/u;
const EVERYWHERE =
  /\b(?:em |de |n?d?as )?(?:todas )?(?:as )?minhas turmas(?: todas)?\b|\b(?:em |de )?todas as turmas\b|\bem geral\b/u;
const TOP = /\b(?:os|as|top) (\d{1,2}|dois|tres|quatro|cinco|dez)\b/u;
const ABSENT = /\bmais de (\d{1,2}|dois|tres|quatro|cinco|dez) faltas?\b/u;
const NUMBERS: Record<string, number> = { dois: 2, tres: 3, quatro: 4, cinco: 5, dez: 10 };
const numberOf = (word: string) => NUMBERS[word] ?? Number(word);
const ORDER = ['primeiro', 'segundo', 'terceiro'];
const DAYS = ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo'];
const LESSONS = /\baulas?\b|\bhorarios?\b|\bpego\b/u;

type OfStudents = MeasureV1 & Pick<ActionV1<'students'>, 'first' | 'where'>;
const by = (
  of: MeasureV1['of'],
  first: 'most' | 'least' = 'most',
  where: OfStudents['where'] = [],
): OfStudents => ({ of, part: '', first, where });
const is = (of: MeasureV1['of'], value: number, sign: '=' | '>' = '='): OfStudents['where'] => [
  { of, part: '', is: sign, value },
];
/** "Maior nota", "notas mais altas", "os melhores". */
const endOf = (one: string, over: string) => {
  const points = '(?:notas?|somas?|pontuac(?:ao|oes)|alun[oa]s?|desempenhos?|rendimentos?)';
  return new RegExp(
    String.raw`\b(?:[oa]s? )?(?:${one})(?:es)? ${points}\b|\b${points} mais ${over}[ao]s?\b|\b(?:${one})es\b|\b[oa] (?:${one})\b`,
    'u',
  );
};
/** The first that is there is the question. */
const OF_STUDENTS: readonly (readonly [words: RegExp, asked: OfStudents])[] = [
  [
    /\bmais (?:falt(?:ou|aram|a|am)|(?:tem |teve )?faltas)\b|\b(?:falt(?:ou|aram|a|am)|faltando) mais\b/u,
    by('absences'),
  ],
  [endOf('maior|melhor', 'alt'), by('sum')],
  [endOf('menor|pior', 'baix'), by('sum', 'least')],
  [
    /\babaixo(?: d[ao] (?:media|minimo))?\b|\bno vermelho\b|\bnotas? vermelhas?\b|\bsem media\b|\bnao pass(?:ou|aram)\b|\bprecisam? de ajuda\b/u,
    by('missing', 'most', is('below', 1)),
  ],
  [
    /\b(?:na|acima da|com a) media\b|\bnotas? azu(?:l|is)\b|\bpass(?:ou|aram)\b/u,
    by('sum', 'most', is('below', 0)),
  ],
  [
    /\bnao (?:fez|fizeram)\b|\bdeix(?:ou|aram) de fazer\b|\bsem fazer\b/u,
    by('undone', 'most', is('undone', 0, '>')),
  ],
  [/\bsem nota\b/u, by('blank', 'most', is('blank', 0, '>'))],
];
const SEEMS = '(?:que )?(?:esta |ta |vai |foi |e )?(?:a )?';
/** Which class, or how all of them are, is of all, whatever is in sight. */
const OF_CLASSES: readonly (readonly [words: RegExp, first: 'most' | 'least', isAll: boolean])[] = [
  [new RegExp(String.raw`\bmelhor(?:es)? turmas?\b|\bturma ${SEEMS}melhor\b`, 'u'), 'most', true],
  [new RegExp(String.raw`\bpior(?:es)? turmas?\b|\bturma ${SEEMS}pior\b`, 'u'), 'least', true],
  [/\bcomo (?:estao|tao|vao|andam|foram) (?:as )?minhas turmas\b/u, 'least', true],
  [
    /\bcomo (?:esta|ta|vai|anda|foi) (?:a |essa |esta )?turma\b|\b(?:media|resumo|aproveitamento) da turma\b/u,
    'least',
    false,
  ],
];

/** A text that gives its pieces one by one: what is left has to be known. */
function pieces(said: string) {
  let text = ` ${plainV1(said).replace(/\bnum (?=f[ei]z|pass)/gu, 'nao ')} `;
  return {
    take: (words: RegExp) => {
      const found = words.exec(text);
      if (found) text = text.replace(words, ' ');
      return found;
    },
    /** An assessment of the trimester, by its name. */
    part: (term: ClassTerm) => {
      const found = partIn(text, term);
      if (found) text = found.rest;
      return found?.part.name ?? '';
    },
    knows: (...known: readonly ReadonlySet<string>[]) =>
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
function whenIn(text: Pieces, shown: ClassTerm): WhenV1 {
  if (text.take(YEAR)) return 'year';
  const said = text.take(TERM);
  if (said) return String(said[2] ? ORDER.indexOf(said[2]) + 1 : said[1]) as WhenV1;
  return text.take(THIS_TERM) ? (String(shown.id) as WhenV1) : '';
}
function dayIn(text: Pieces): number {
  const today = SCHOOL.today.weekday || 7;
  if (text.take(/\bhoje\b/u)) return today;
  if (text.take(/\bamanha\b/u)) return (today % 7) + 1;
  const found = DAYS.findIndex((day) => text.take(new RegExp(String.raw`\b${day}s?\b`, 'u')));
  return found + 1;
}
function placesIn(text: Pieces, named: string): string[] {
  if (text.take(EVERYWHERE)) return [ALL];
  return named ? [named] : [];
}

function ofSomebody(said: string, who: string[], { shown, last }: At): AssistantActionV1 | null {
  const text = pieces(said);
  const [when, part] = [whenIn(text, shown), text.part(shown)];
  // "E a Ana?": the same of somebody else.
  if (last?.do === 'student' && text.knows(AGAIN))
    return { ...last, who, when: when || last.when, part: part || last.part };
  const open = text.has(/\babr\w+\b|\bficha\b/u);
  return text.knows(AROUND, OF_SOMEBODY) ? { do: 'student', who, when, part, open } : null;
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
  const isAnswer = (all: readonly string[]) =>
    all.some((who) => who.includes('|')) && all.every((who) => ofIt(who));
  if (last?.do === 'student' && isAnswer(last.who)) return { ...last, who: last.who.map(ofIt) };
  if (last?.do === 'grade' && isAnswer(last.marks.map(({ who }) => who)))
    return { ...last, marks: last.marks.map((mark) => ({ ...mark, who: ofIt(mark.who) })) };
  return null;
}
function lessonsIn(said: string, { named, last }: At): AssistantActionV1 | null {
  const text = pieces(said);
  const isAsked = text.has(LESSONS);
  const day = dayIn(text);
  if (isAsked) return text.knows(AROUND, OF_LESSONS) ? { do: 'lessons', day, class: named } : null;
  if (last?.do !== 'lessons' || !(day || named) || !text.knows(AGAIN, OF_LESSONS)) return null;
  return { ...last, day: day || last.day, class: named || last.class };
}
function classesIn(said: string, { named, shown }: At): AssistantActionV1 | null {
  const text = pieces(said);
  const asked = OF_CLASSES.find(([words]) => text.take(words));
  if (!asked) return null;
  const [, first, isAll] = asked;
  const [when, part] = [whenIn(text, shown), text.part(shown)];
  const classes = isAll ? [ALL] : placesIn(text, named);
  const of = part ? 'mark' : 'share';
  return text.knows(AROUND)
    ? { do: 'classes', classes, when, of, part, first, why: false, open: false }
    : null;
}
/** Only when, where, of what assessment or from the other end: the same question, changed by it. */
function againIn(said: string, { named, shown, last }: At): AssistantActionV1 | null {
  if (last?.do !== 'students' && last?.do !== 'classes' && last?.do !== 'student') return null;
  const text = pieces(said);
  const [when, part] = [whenIn(text, shown) || last.when, text.part(shown)];
  const classes = placesIn(text, named);
  const isMost = text.take(/\b(?:maior|melhor)(?:es)?\b/u) !== null;
  const isLeast = !isMost && text.take(/\b(?:menor|pior)(?:es)?\b/u) !== null;
  const isChanged = when !== last.when || part || classes.length || isMost || isLeast;
  if (!isChanged || !text.knows(AGAIN)) return null;
  if (last.do === 'student')
    return classes.length ? null : { ...last, when, part: part || last.part };
  const end = isMost ? 'most' : 'least';
  const more = {
    when,
    classes: classes.length ? classes : last.classes,
    first: isMost || isLeast ? end : last.first,
    ...(part && { part, of: last.part ? last.of : ('mark' as const) }),
  } as const;
  if (last.do === 'classes') return { ...last, ...more };
  const where = last.where.map((one) => (part && one.part ? { ...one, part } : one));
  return { ...last, ...more, where };
}
function studentsIn(said: string, { named, shown }: At): AssistantActionV1 | null {
  const text = pieces(said);
  const [when, classes] = [whenIn(text, shown), placesIn(text, named)];
  const isOfMonth = text.take(THIS_MONTH) !== null;
  const top = text.take(TOP)?.[1];
  const absent = text.take(ABSENT)?.[1];
  const asked = absent
    ? by('absences', 'most', is('absences', numberOf(absent), '>'))
    : OF_STUDENTS.find(([words]) => text.take(words))?.[1];
  if (!asked || (isOfMonth && asked.of !== 'absences')) return null;
  // Of an assessment there are the grade, who did not do it and who has none.
  const isOfPart = asked.of !== 'absences' && asked.where.every(({ of }) => of === asked.of);
  const part = isOfPart ? text.part(shown) : '';
  if (!text.knows(AROUND)) return null;
  return {
    do: 'students',
    classes,
    when,
    of: part && asked.of === 'sum' ? 'mark' : asked.of,
    part,
    first: asked.first,
    top: top ? numberOf(top) : 0,
    where: asked.where.map((one) => (part ? { ...one, part } : one)),
    open: false,
  };
}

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
    studentsIn(rest, at)
  );
}
