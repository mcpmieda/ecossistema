import type { AssistantActionV1 } from '../../../shared/teachers/assistant-v1';
import { plainV1 } from '../../../shared/teachers/names-v1';
import { pointsText, SCHOOL, type ClassTerm, type SchoolClass } from '../school';
import { subjectName } from '../subjects';
import type { Known } from './answers';
import { nameOf } from './measures';
import { TERM, termOf } from './question-text';
import { averageShare, meanOf, passingShare, standingOf, stillToType } from './standing';
import { halves } from './on-screen';
import { asWords, setOf } from './wordings';

/*
 * "Que turma é essa?", "isso é do ano?", "o que é esse 58%?", "pra que serve essa tela?": what is asked of the page itself,
 * and answered from what it shows, at once. Of a student it is `on-screen.ts`, and of each thing of it, `page-things.ts`.
 */
export type OnPage = {
  known: Known;
  page: string;
  /** The classes that are named. */
  named: readonly string[];
  request: string;
  /** The answer that is still on the page, and what it is of. */
  last: AssistantActionV1 | null;
};

/** Each page, for whoever does not know it yet. */
export const PAGE_LINES: Readonly<Record<string, string>> = {
  hoje: 'Esta é a tela Hoje: suas aulas do dia, seus lembretes e quem precisa de você.',
  sala: 'Esta é a Sala: a turma sentada nos lugares dela, com a cor de cada aluno pelas notas. Toque num aluno para ver tudo dele.',
  mapa: 'Este é o Mapa de Sala: onde cada aluno senta. Os padrinhos da turma arrastam para mudar.',
  notas: 'Esta é a tabela de notas da turma: toque num campo para digitar, que salva sozinho.',
  semana: 'Esta é a sua Agenda: as aulas de cada dia e as reservas de projetor e sala de vídeo.',
  calendario:
    'Este é o calendário do ano: feriados, recessos, sábados letivos e as suas atividades.',
  nuvem: 'Esta é a sua Nuvem: os seus arquivos da escola, guardados no OneDrive.',
  folha:
    'Esta é a folha do que eu escrevo para a sua aula. Peça mudanças falando, ou toque no texto para mudar você mesmo.',
  escola: 'Esta é a escola em 3D, com a sala de cada turma sua. Toque numa para entrar.',
};

const POINTS_AT = asWords(
  'ess[ea]s?|est[ea]s?|ness[ea]s?|nest[ea]s?|dess[ea]s?|dest[ea]s?|isso|isto|aqui|ai|tela|pagina',
);
/** What may be said around which class, which trimester and which assessment it is. */
const AROUND = setOf(
  `que qual quais e eh sao era a o as os um uma do da de dos das no na em esse essa esses essas este esta estes estas desse
  dessa deste desta nesse nessa neste nesta isso isto aqui ai la eu me to estou ta tou estamos gente agora mesmo ne entao ou
  robo tela pagina aberto aberta vendo mostrando olhando nota notas aluno alunos resultado lista resposta tabela turma turmas
  trimestre tri unidade ano anual inteiro todo so diz fala saber sera por favor primeiro segundo terceiro grande grandao
  letra letras`,
);
/** "É", and not "e": "e esse ano?" goes on from the question before. */
const IS = /(?<!\p{L})(?:é|são|era|eram|tá|está|tô|estou|tou|estamos|eh)(?!\p{L})/iu;
const WHICH = asWords('que|qual');
const A_PERIOD = asWords('trimestre|tri|unidade|ano');
const THE_PAGE = new RegExp(
  `^(?:(?:robo|e|mas|entao|me|diz|fala|explica) )*(?:${[
    'o que (?:e|eh|significa|quer dizer|e que e) (?:isso|isto|ess[ea] (?:tela|pagina|guia|aba)|est[ea] (?:tela|pagina))',
    '(?:pra|para) que (?:que )?serve (?:isso|isto|aqui|ess[ea] (?:tela|pagina|guia|aba)|est[ea] (?:tela|pagina))',
    '(?:que|qual) (?:tela|pagina|guia|aba)(?: (?:e|eh) (?:ess[ea]|est[ea]|isso))?(?: que (?:eu )?(?:to|estou|tou) vendo)?',
    '(?:isso|isto)(?: aqui| ai)? (?:e|eh) o que',
    '(?:pra|para) que isso serve',
    'em que (?:tela|pagina|guia|aba) (?:que )?eu (?:to|estou|tou)',
    'onde (?:e que |que )?eu (?:to|estou|tou)',
    'o que (?:e que |que )?eu (?:to|estou|tou) vendo',
    'o que (?:e que |que )?(?:da|eu posso|posso|eu consigo|consigo) (?:pra |para )?fazer (?:aqui|(?:n|d)?ess[ea] (?:tela|pagina|guia|aba))',
    'como (?:e que |que )?(?:funciona|usa|uso|se usa|mexe|eu uso) (?:isso|aqui|ess[ea] (?:tela|pagina|guia|aba))',
  ].join('|')})(?: (?:aqui|ai|robo|mesmo|agora|que apareceu|aberta))*$`,
  'u',
);

const wordsOf = (plain: string) => plain.match(/[a-z]+|\d+/gu) ?? [];
const A_CLASS = /\b[6-9] ?[a-h]\b/gu;
/** "Essa sala é de que turma?" is of the class; "que sala é essa?", of the room. */
const ITS_ROOM = /\bsala\b(?=.*\bturma\b)/u;
const isKnown = (plain: string) =>
  wordsOf(plain.replace(A_CLASS, ' ').replace(ITS_ROOM, ' ')).every(
    (word) => /^(?:\d+|meio|meia)$/u.test(word) || AROUND.has(word),
  );
const answer = (wanted: boolean | null, line: string): string => {
  if (wanted === null) return `É ${line}.`;
  return wanted ? `É, sim: ${line}.` : `Não: é ${line}.`;
};

/** "Que turma é essa?", "isso aqui é do 8A?". */
function classIn(plain: string, { known, named, page, request }: OnPage): string | null {
  const isAsked = (WHICH.test(plain) && /\bturma\b/u.test(plain)) || named.length > 0;
  if (!isAsked || !IS.test(request) || A_PERIOD.test(plain)) return null;
  const group = known.seen?.group ?? (known.inSight ? known.group : null);
  // What is drawn may be of more than one class.
  if (!group)
    return page === 'resposta' ? null : 'Nenhuma turma está aberta: esta tela é de todas as suas.';
  const at = group.room ? `, sala ${group.room}` : '';
  const line = `o ${nameOf(group)}, de ${subjectName(group.subject)}${at}`;
  // "É do 7A ou do 7B?" is answered with the one it is.
  return answer(named.length === 1 ? named[0] === group.label : null, line);
}
/** What is seen is of this trimester, or of the year. Of an answer it is the one that it was counted in. */
export function periodOf({ known, last }: OnPage): { period: string; line: string } {
  const shown = known.isYear ? 'year' : String(known.termOf(known.group.id).id);
  const own = last && 'when' in last ? last.when : '';
  const period = own || shown;
  const line =
    period === 'year'
      ? 'do ano inteiro'
      : `do ${SCHOOL.terms.find(({ id }) => String(id) === period)!.name}`;
  return { period, line };
}
/** "Que trimestre é esse?", "isso é do ano?". */
function periodIn(plain: string, at: OnPage): string | null {
  if (!A_PERIOD.test(plain) || !IS.test(at.request)) return null;
  const { period, line } = periodOf(at);
  const [, digit, word] = TERM.exec(plain) ?? [];
  const isYear = /\bano\b/u.test(plain);
  const isTerm = Boolean(digit ?? word);
  const wanted = isTerm ? String(termOf(digit, word)) : 'year';
  // "É do ano ou do trimestre?" says both, and is answered with the one it is.
  const isGuess = isYear !== /\b(?:trimestre|tri|unidade)\b/u.test(plain) || isTerm;
  return answer(isGuess && (isTerm || isYear) ? wanted === period : null, line);
}
/** What each number of the class is, in the trimester that is seen. */
function numbersOf(group: SchoolClass, term: ClassTerm, { grades }: Known) {
  const students = grades[group.id]!;
  const standings = students.map((student) => standingOf(student, term));
  const many = (level: string) => standings.filter((one) => one.level === level).length;
  const least = `${Math.round(passingShare(term))}%`;
  const share = averageShare(standings);
  const missing = stillToType(group, students, term);
  const parts = [...term.parts, ...(term.parallel ? [term.parallel] : [])];
  return [
    [
      share === null ? null : Math.round(share),
      'o aproveitamento da turma: quanto ela fez, em média, do que já foi lançado',
    ],
    [many('passing'), `quantos alunos têm ${least} ou mais do que já foi lançado`],
    [many('below'), `quantos alunos estão abaixo de ${least} do que já foi lançado`],
    [standings.filter(({ needsHelp }) => needsHelp).length, 'quantos alunos precisam de ajuda'],
    [many('none'), 'quantos alunos ainda não têm nota'],
    [missing, 'quantas notas faltam lançar'],
    [students.length, 'quantos alunos a turma tem'],
    [term.min, `o mínimo do ${term.name}`],
    [term.max, `quanto vale o ${term.name}`],
    ...parts.map(({ name, max }) => [max, `quanto vale ${name}`] as const),
    ...parts.map((part) => [meanOf(students, part), `a média da turma em ${part.name}`] as const),
    [group.room, 'o número da sala da turma'],
  ] as const;
}
/** "O que é esse 58%?", "de onde saiu esse 13?". */
function numberIn(plain: string, { known, request }: OnPage): string | null {
  const [, digits] =
    /(?<![\d:,./ºª°])(\d{1,3}(?:[.,]\d{1,2})?)(?![\d:/ºª°])/u.exec(halves(request)) ?? [];
  const isAsked =
    /\bo que (?:e|eh|sao|signific|quer)|\be o que\b|\bde onde\b|\bque numero\b|\bpor que\b/u.test(
      plain,
    );
  if (!digits || !isAsked || !POINTS_AT.test(plain) || !known.inSight || known.isYear) return null;
  const value = Number(digits.replace(',', '.'));
  const { group, termOf: termIn } = known;
  const isShare = /%|por cento/u.test(request);
  const all = numbersOf(group, termIn(group.id), known);
  const found = all
    .slice(0, isShare ? 1 : undefined)
    .filter(([number]) => Math.abs((number ?? Number.NaN) - value) < 0.05);
  return found.length ? `É ${found[0]![1]}, no ${nameOf(group)}.` : null;
}
/** "Quanto vale essa prova?", "que avaliação é essa?": of the one the grades go to. */
function partIn(plain: string, { known }: OnPage): string | null {
  const isAsked =
    /\b(?:quanto (?:e que )?vale|vale quanto|que|qual)\b.*\b(?:avaliacao|prova|coluna|atividade)\b.*|\bvale quanto\b/u.test(
      plain,
    );
  if (!isAsked || !POINTS_AT.test(plain) || !known.inSight) return null;
  const words = plain.replace(/\b(?:quanto|vale|avaliacao|prova|coluna|atividade)\b/gu, ' ');
  const part = known.partOf(known.group);
  if (!part || !isKnown(words)) return null;
  const worth = part.max === null ? '' : `, que vale ${pointsText(part.max)}`;
  return `É ${part.name}${worth}, no ${known.termOf(known.group.id).name}.`;
}
/** What is answered of the page; null when it is asked of something else. */
export function toldOfPage(at: OnPage): string | null {
  const plain = plainV1(at.request)
    .replace(/[^a-z\d\s]/gu, ' ')
    .replace(/\s+/gu, ' ')
    .trim();
  if (THE_PAGE.test(plain)) return PAGE_LINES[at.page] ?? null;
  const number = numberIn(plain, at);
  if (number) return number;
  const part = partIn(plain, at);
  if (part) return part;
  if (!isKnown(plain) || !POINTS_AT.test(plain)) return null;
  return classIn(plain, at) ?? periodIn(plain, at);
}
