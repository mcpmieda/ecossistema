import {
  isMissing,
  markOf,
  pointsText,
  SCHOOL,
  type ClassTerm,
  type Mark,
  type Part,
  type SchoolClass,
  type Student,
} from '../school';
import { subjectName } from '../subjects';
import { RESOURCES } from './bookings';
import { partToType, passingShare, standingOf, type Lens } from './standing';

export type Page = 'hoje' | 'sala' | 'mapa' | 'notas' | 'semana';
/** What was understood of a request, before the page checks it against the class. */
export type Reading = {
  page: Page | null;
  lens: Lens | null;
  /** The id of the assessment it is about. */
  part: string | null;
  marks: { number: number; value: Mark }[];
  /** A name that is of more than one student, and the grade waiting for one of them. */
  doubt: { numbers: number[]; value?: Mark } | null;
  file: number | null;
  found: { number: number; text: string }[];
  /** A projector or the video room asked for a lesson, on a day or on the next one there is. */
  booking: { wish: string; weekday: number | null } | null;
  line: string;
};
export const NOTHING: Reading = {
  page: null,
  lens: null,
  part: null,
  marks: [],
  doubt: null,
  file: null,
  found: [],
  booking: null,
  line: '',
};

const PAGES: readonly Page[] = ['hoje', 'sala', 'mapa', 'notas', 'semana'];
const LENSES: readonly Lens[] = ['todos', 'ajuda', 'falta', 'regua'];
const oneOf = <T extends string>(all: readonly T[], value: unknown): T | null =>
  all.find((item) => item === value) ?? null;

export const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/gu, '')
    .toLowerCase();

/** The class a request is about: the one it names, of the subject it names, or the open one. */
export function classIn(text: string, open: SchoolClass): SchoolClass {
  // "do 6 a 9" is about students: apart from the number, only a capital letter is a class.
  const said = /\b([6-9])[ºo°]?([a-d])\b/iu.exec(text) ?? /\b([6-9])[ºo°]?\s([A-D])\b/u.exec(text);
  const label = said ? `${said[1]}${said[2]!.toUpperCase()}` : open.label;
  const wanted = plain(text);
  const subject =
    SCHOOL.classes.find((group) => wanted.includes(plain(subjectName(group.subject))))?.subject ??
    open.subject;
  return (
    SCHOOL.classes.find((group) => group.label === label && group.subject === subject) ??
    SCHOOL.classes.find((group) => group.label === label) ??
    open
  );
}

const LINKS = new Set(['da', 'das', 'de', 'do', 'dos', 'e']);
/** The request with each student's name changed for the number in the call ("#4"), so no name leaves
 * the school; a name of more than one student becomes all of them ("#1|#2"). */
export function withoutNames(text: string, students: readonly Student[]): string {
  const people = students.map(({ number, name }) => ({
    number,
    names: plain(name)
      .split(' ')
      .filter((word) => !LINKS.has(word)),
  }));
  const words = [...text.matchAll(/\p{L}+/gu)].map(({ 0: word, index }) => ({
    word: plain(word),
    index,
    end: index + word.length,
  }));
  let result = '';
  let done = 0;
  for (let at = 0; at < words.length; at += 1) {
    const { word, index } = words[at]!;
    const first = people.filter(({ names }) => names[0] === word);
    let who = first.length ? first : people.filter(({ names }) => names.includes(word));
    if (!who.length) continue;
    for (;;) {
      const next = at + (LINKS.has(words[at + 1]?.word ?? '') ? 2 : 1);
      const still = who.filter(({ names }) => names.includes(words[next]?.word ?? ''));
      if (!still.length) break;
      who = still;
      at = next;
    }
    result += text.slice(done, index) + who.map(({ number }) => `#${number}`).join('|');
    done = words[at]!.end;
  }
  return result + text.slice(done);
}

/** The assessment a request names: by its own name or, without it, by what teachers call each kind. */
const KIND_WORDS = [
  [/simulado|segunda avaliacao|avaliacao 2|2a avaliacao/u, 'segunda'],
  [/paralela/u, 'paralela'],
  [/prova|teste|avaliacao/u, 'primeira'],
] as const;
export function partIn(text: string, { parts, parallel }: ClassTerm): Part | undefined {
  const wanted = plain(text);
  const all = parallel ? [...parts, parallel] : parts;
  // The longest name first: "Mapa mudo" before "Mapa".
  const named = all
    .filter(({ name }) => wanted.includes(plain(name)))
    .sort((a, b) => b.name.length - a.name.length)[0];
  if (named) return named;
  const kind = KIND_WORDS.find(([words]) => words.test(wanted))?.[1];
  if (kind) return all.find((part) => part.kind === kind);
  const activities = parts.filter((part) => part.kind === 'atividade');
  return /atividade/u.test(wanted) && activities.length === 1 ? activities[0] : undefined;
}

const dash = (mark: Mark) => mark ?? '-';
const situationOf = (student: Student, term: ClassTerm) =>
  ({
    none: 'sem nota',
    below: `abaixo de ${Math.round(passingShare(term))}%`,
    passing: `${Math.round(passingShare(term))}% ou mais`,
  })[standingOf(student, term).level];

/** Everything Claude gets: what to answer with, how the class is, by number, and the request. */
export function instructions({
  request,
  group,
  students,
  term,
  part,
  page,
  waiting,
}: {
  request: string;
  group: SchoolClass;
  students: readonly Student[];
  term: ClassTerm;
  part: Part | undefined;
  page: string;
  /** Grades said before and not saved yet. */
  waiting: string;
}): string {
  const { parts } = term;
  const least = `${Math.round(passingShare(term))}%`;
  const [resources, any] = [
    RESOURCES.map(({ id, name }) => `"${id}" (${name})`).join(', '),
    'projetor',
  ];
  return `Você é o assistente do Portal do Professor de uma escola. O professor escreve ou dita um pedido e você responde só com um JSON. O portal mostra na tela o que você entendeu, o professor confere e só ele grava.

FORMATO, com os campos nesta ordem e nada fora do JSON:
{"tela":null,"ver":null,"avaliacao":"${part?.id ?? ''}","notas":[],"duvida":null,"ficha":null,"destacar":[],"reserva":null,"fala":""}

tela: a página que ele pediu para abrir: "hoje", "sala", "mapa", "notas" ou "semana". Senão, null.
ver: "ajuda" se ele quer ver quem precisa de ajuda ou está abaixo de ${least}; "falta" se quer ver quem está sem nota; "regua" se quer a turma na régua dos pontos; "todos" se quer ver a turma toda. Senão, null.
avaliacao: o código da avaliação do pedido, desta lista: ${parts.map(({ id, name, kind }) => `"${id}" (${name}${kind === 'primeira' ? ', que ele também chama de prova ou teste' : ''})`).join(', ')}. Se ele não disser, a escolhida.
notas: as notas que ele deu, uma por aluno, em ordem de número: {"n":4,"v":7.5}. Em "v" vai o número com ponto, "NF" se o aluno faltou ou não fez, ou null se é para apagar. Copie a nota como foi dita, mesmo acima do máximo, porque o portal avisa. Nunca invente, arredonde ou calcule uma nota. "O resto" e "os outros" são os alunos que ele não citou e que ainda estão sem nota nessa avaliação; se ninguém está sem nota, são todos os que ele não citou. "Todos" é a turma inteira, menos quem ele citou.
duvida: quando um nome serve para mais de um aluno ("#1|#2"): {"alunos":[1,2],"v":8}, sem "v" se ele não deu nota. Esses alunos não vão em notas.
ficha: o número do aluno, quando ele pergunta de um aluno só, sem dar nota. Senão, null.
destacar: quando ele pergunta quais alunos têm alguma coisa que não está em "ver", todos os que respondem à pergunta, conferidos um por um na lista: {"n":7,"t":"4 faltas"}. Em "t" vai o dado que responde, com até 10 letras.
reserva: quando ele pede para reservar ou agendar um projetor ou a sala de vídeo: {"o":"projetor","dia":4}. Em "o" vai "${any}" (qualquer um livre) ou um destes: ${resources}. Em "dia", o dia da semana que ele disse, de 1 (segunda) a 5 (sexta), ou null. Hoje é ${SCHOOL.today.weekday}. O portal acha a aula e o horário. Senão, null.
fala: uma frase simples de até 90 letras com a resposta ou o que você entendeu. Não diga que gravou. Se não der para atender, diga o que o portal faz.

No pedido, "#5" é o aluno de número 5 e "#1|#2" é um nome de mais de um aluno.

AGORA
Turma: ${group.label}, ${subjectName(group.subject)}, ${students.length} alunos. Página aberta: ${page}. Avaliação escolhida: ${part?.id ?? 'nenhuma'}.
Máximo: ${parts.map(({ id, max }) => `${id} ${max ?? 'sem valor'}`).join(', ')}. Para passar no trimestre: ${pointsText(term.min)} de ${pointsText(term.max)} pontos.
Notas ditas antes e ainda não gravadas: ${waiting || 'nenhuma'}.

ALUNOS (número: ${parts.map(({ id }) => id).join(', ')}; faltas no mês; situação)
${students
  .map(
    (student) =>
      `${student.number}: ${parts.map(({ id }) => dash(markOf(student, id))).join(', ')}; ${student.absences ?? '-'}; ${situationOf(student, term)}`,
  )
  .join('\n')}

PEDIDO DO PROFESSOR
${request}`;
}

const MARK = /\{\s*"n"\s*:\s*(\d+)\s*,\s*"v"\s*:\s*(null|"NF"|\d+(?:\.\d+)?)\s*\}/gu;
/** The grades already written in an answer that is still coming. */
export const marksSoFar = (answer: string): Reading['marks'] =>
  [...answer.matchAll(MARK)].map(([, number, value]) => ({
    number: Number(number),
    value: JSON.parse(value!) as Mark,
  }));

const isMark = (value: unknown): value is Mark =>
  value === null || value === 'NF' || (typeof value === 'number' && value >= 0);
const list = (value: unknown): Record<string, unknown>[] => (Array.isArray(value) ? value : []);

const WISHES = ['projetor', ...RESOURCES.map(({ id }) => id)];
function bookingIn(said: { o?: unknown; dia?: unknown } | null): Reading['booking'] {
  const wish = oneOf(WISHES, said?.o);
  const day = said?.dia;
  if (!wish) return null;
  return { wish, weekday: typeof day === 'number' && day >= 1 && day <= 5 ? day : null };
}

/** The whole answer, field by field; null when it is not one. */
export function read(answer: string): Reading | null {
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(answer.slice(answer.indexOf('{'), answer.lastIndexOf('}') + 1));
  } catch {
    return null;
  }
  const doubt = data.duvida as { alunos?: unknown; v?: unknown } | null;
  const numbers = list(doubt?.alunos).map(Number);
  return {
    page: oneOf(PAGES, data.tela),
    lens: oneOf(LENSES, data.ver),
    part: typeof data.avaliacao === 'string' ? data.avaliacao || null : null,
    marks: list(data.notas).flatMap(({ n, v }) =>
      isMark(v) ? [{ number: Number(n), value: v }] : [],
    ),
    doubt: numbers.length ? { numbers, ...(isMark(doubt!.v) ? { value: doubt!.v } : {}) } : null,
    file: typeof data.ficha === 'number' ? data.ficha : null,
    found: list(data.destacar).map(({ n, t }) => ({
      number: Number(n),
      text: String(t ?? '').slice(0, 12),
    })),
    booking: bookingIn(data.reserva as { o?: unknown; dia?: unknown } | null),
    line: String(data.fala ?? '').slice(0, 160),
  };
}

const decimalOf = (text: string) => Number(text.replace(',', '.'));
const DAY_WORDS = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
/** "Reserve o projetor 2 para quinta": what is wanted and the day, when one is said. */
function wished(text: string): Reading['booking'] {
  const said = /(projetor|data ?show)\s*(\d)?|sala de video/u.exec(text);
  if (!said || !/reserv|agend|marc|quero|preciso|separ/u.test(text)) return null;
  const kind = said[1] ? 'projetor' : 'sala';
  const numbered = RESOURCES.find(
    (item) => item.kind === kind && (kind === 'sala' || item.name.at(-1) === said[2]),
  );
  const wish = numbered?.id ?? 'projetor';
  const named = DAY_WORDS.findIndex((day) => text.includes(day));
  let weekday = named > 0 && named < 6 ? named : null;
  if (/\bamanha\b/u.test(text)) weekday = SCHOOL.today.weekday + 1;
  if (/\bhoje\b/u.test(text)) weekday = SCHOOL.today.weekday;
  return { wish, weekday };
}
/** Without Claude, only the plainest requests: the demonstration still works. */
export function guess(
  request: string,
  students: readonly Student[],
  term: ClassTerm,
): Reading | null {
  const text = plain(request);
  const booking = wished(text);
  if (booking) return { ...NOTHING, booking };
  const page = /\b(abr|mostr|vai|ver)/u.test(text)
    ? PAGES.find((name) => new RegExp(`\\b${name}\\b`, 'u').test(text))
    : undefined;
  if (page) return { ...NOTHING, page };
  if (/ajuda|abaixo/u.test(text)) return { ...NOTHING, lens: 'ajuda' };
  if (/sem nota|falta(m)? (a |as )?nota|falta lancar/u.test(text))
    return { ...NOTHING, lens: 'falta' };
  if (/regua/u.test(text)) return { ...NOTHING, lens: 'regua' };
  const said = [
    ...text.matchAll(
      /(#?\d{1,2}(?:\|#\d{1,2})*)\s*(?:tirou|fez|ficou com|com|foi|e|:|=|-)?\s*(\d{1,2}(?:[.,]\d+)?|faltou|nao fez|nf)\b/gu,
    ),
  ].map(([, who, value]) => ({
    numbers: who!.replaceAll('#', '').split('|').map(Number),
    value: /^\d/u.test(value!) ? decimalOf(value!) : ('NF' as const),
  }));
  const doubt = said.find(({ numbers }) => numbers.length > 1) ?? null;
  const marks = said.flatMap(({ numbers, value }) =>
    numbers.length === 1 ? [{ number: numbers[0]!, value }] : [],
  );
  const rest = /(resto|outros|demais|todos)\D*(\d+(?:[.,]\d+)?)/u.exec(text);
  const part = partIn(request, term)?.id ?? null;
  if (rest) {
    const others = students.filter(({ number }) => !marks.some((item) => item.number === number));
    // Those who already have a grade keep it, unless the whole class has one or all are said.
    const at = term.parts.find(({ id }) => id === part) ?? partToType(students, term);
    const waiting = others.filter((one) => at && isMissing(one, at));
    for (const { number } of waiting.length && rest[1] !== 'todos' ? waiting : others)
      marks.push({ number, value: decimalOf(rest[2]!) });
  }
  return marks.length || doubt ? { ...NOTHING, part, marks, doubt } : null;
}
