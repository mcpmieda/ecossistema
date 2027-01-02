import { plainV1 } from '../../../../shared/teachers/names-v1';
import { inDigitsV1 } from '../../../../shared/teachers/numbers-v1';
import type { Unit } from './series';

/*
 * The numbers that a sentence says, each with what it is of: "9 alunos abaixo", "52% de aproveitamento", "nota 8,5". What
 * is of nobody, as how a lesson goes, is not a claim.
 */
export type Claim = {
  value: number;
  unit: Unit | null;
  /** It is of the school, and not of somebody: "o mínimo é 18", "de 30". */
  isRule: boolean;
  /** "Estes 5": as many as are in sight. */
  isPointed: boolean;
  /** "Nº 7". */
  isNumber: boolean;
  /** "Três jeitos": of something that the school does not count. */
  isOfThings: boolean;
};

const TENS: Readonly<Record<string, number>> = {
  cinquenta: 50,
  sessenta: 60,
  setenta: 70,
  oitenta: 80,
  noventa: 90,
  cem: 100,
  cento: 100,
};
/** From fifty on, which nobody says of somebody's number. */
const MORE = new RegExp(String.raw`\b(${Object.keys(TENS).join('|')})\b(?: e (\d{1,2})\b)?`, 'gu');
/** "Só um aluno": with these before it, the word is a number. */
const ONE = /\b(so|apenas|tem|ha|falta|faltou|somente) uma?\b/gu;
/** Without accents and with every number in digits. */
export const inNumbers = (text: string) =>
  inDigitsV1(plainV1(text))
    .replace(/\bduas\b/gu, '2')
    .replace(ONE, '$1 1')
    .replace(MORE, (_, ten: string, unit = '0') => String(TENS[ten]! + Number(unit)));

const ofStart = (...starts: string[]) => new RegExp(`^(?:${starts.join('|')})`, 'u');
/** What comes after a number, by how its word begins. */
const AFTER: readonly (readonly [RegExp, Unit])[] = [
  [ofStart('alun', 'estudant', 'menin', 'crianca', 'pessoa', 'colega', 'nomes?$'), 'aluno'],
  [ofStart('turma', 'salas?$'), 'turma'],
  [ofStart('faltas?$'), 'falta'],
  [ofStart('pontos?$'), 'ponto'],
  [ofStart('notas?$'), 'nota'],
  [ofStart('avaliac', 'provas?$', 'atividades?$'), 'avaliação'],
  [ofStart('aulas?$'), 'aula'],
  [ofStart('dias?$'), 'dia'],
  [ofStart('semanas?$'), 'semana'],
  [ofStart('trimestres?$'), 'trimestre'],
  // "9 abaixo", "5 não entregaram", "3 seguram": whoever does something is somebody.
  [ofStart('abaixo', 'acima', 'del[ea]s', 'que$', 'nao$', 'ainda$', 'ja$'), 'aluno'],
  [ofStart('[a-z]{2,}(?:am|em|[rtv]ao)$', 'vao$', 'sao$', 'esta$', 'tem$'), 'aluno'],
];
const unitOf = (word: string): Unit | null =>
  AFTER.find(([start]) => start.test(word))?.[1] ?? null;
/** Before it: "nota 8,5", "média de 7", "faltas no mês: 5". */
const BEFORE: readonly (readonly [RegExp, Unit])[] = [
  [/\b(?:notas?|medias?|soma|tir(?:ou|ar|aram)|total)(?: (?:de|e|foi|era|so|ja))*[ :]*$/u, 'ponto'],
  [/\bfaltas?(?: no mes)?(?: sao)?[ :]*$/u, 'falta'],
];
const RULE = /\b(?:minimo|maximo|val(?:e|em|ia)|cheg\w+)\b[^\d.,;]{0,14}$/u;
/** "Faltam 2 semanas" is so or not, and "duas semanas para" is a plan. */
const PLANNED = new Set<Unit | null>(['dia', 'semana']);
const LEFT = /\b(?:falt\w+|rest\w+|ha|daqui a|em|so|apenas) $/u;
const POINTED = /\b(?:est[ea]s|ess[ea]s|aquel[ea]s|d?[oa]s|todos os) $/u;
/** How a lesson goes, and what is of it. */
const OF_LESSON = [
  /\b\d+ ?(?:minut\w*|min)\b/gu,
  /\b(?:grupos|duplas|trios|equipes|times|partes|etapas|passos|rodas) (?:de|com) \d+/gu,
  /\b(?:em|faca|monte|forme|divida em) \d+ (?:grupos|partes|etapas|passos|equipes|times|estacoes)\b/gu,
  /\b(?:cham\w+|escolh\w+|sortei\w+|separ\w+|junt\w+|convid\w+) \d+ \w+/gu,
];
/** "8A", "9º ano", "a 1ª avaliação": what has a number in it and is no number. */
const CALLED = [
  /\b\d ?[ºª°]? ?[a-h]\b/gu,
  /\b\d ?[ºª°] ?(?:ano|trimestre|tri|unidade|avaliacao|aula|prova)?/gu,
];
const NUMBER = /(?<![\d.,])\d+(?:[.,]\d+)?/gu;
/** "De 30 pontos", after a number: of how many it is. */
const OF_ALL = /^ ?de (\d+(?:[.,]\d+)?)(?: (\w+))?/u;
const NEXT = /^ ?(%|por cento|\w+)/u;
const numberOf = (text: string) => Number(text.replace(',', '.'));

/** The numbers of a sentence that is in digits (`inNumbers`). */
export function claimsIn(plain: string): Claim[] {
  const left = [...OF_LESSON, ...CALLED].reduce((text, form) => text.replace(form, ' '), plain);
  return [...left.matchAll(NUMBER)].flatMap(({ 0: number, index }) => {
    const [before, after] = [left.slice(0, index), left.slice(index + number.length)];
    const [, whole, word = ''] = OF_ALL.exec(after) ?? [];
    const [, next = ''] = whole ? [] : (NEXT.exec(after) ?? []);
    const own = unitOf(whole ? word : next);
    const isShare = next === '%' || next === 'por cento';
    const unit = isShare ? '%' : (own ?? BEFORE.find(([end]) => end.test(before))?.[1] ?? null);
    if (PLANNED.has(unit) && !LEFT.test(before)) return [];
    const claim = {
      value: numberOf(number),
      unit,
      isRule: RULE.test(before),
      isPointed: POINTED.test(before),
      isOfThings: !unit && /^[a-z]{3,}/u.test(next),
      isNumber: /\b(?:n[ºo°.]?|numero) ?$/u.test(before),
    };
    // "8 de 30 pontos", "9 de 24": the second is of all there is.
    return whole ? [claim, { ...claim, value: numberOf(whole), isRule: true }] : [claim];
  });
}
/** What no number is checked in, and says how much all the same. */
export const isLoose = (plain: string) =>
  /\b(?:metade|terco|dobro|triplo|duzia|dezenas?|centenas?)\b/u.test(plain);
/** Words that begin in one of these ways and end in one of those. */
const wordsOf = (starts: readonly string[], ends: readonly string[]) =>
  String.raw`\b(?:${starts.join('|')})(?:${ends.join('|')})`;
const ORDER = wordsOf(['primeir', 'segund', 'terceir', 'quart', 'quint', 'ultim'], ['o', 'a']);
const AMONG = wordsOf(
  ['d', 'n', 'lugar', 'melhor', 'pior', 'maior', 'menor', 'colocad'],
  ['o', 'a', ''],
);
const PLACE = new RegExp(String.raw`(?:\b\d ?[ºª°]|${ORDER}) ${AMONG}\b`, 'u');
/** The place somebody has among others, which nobody counted. */
export const isPlace = (plain: string) => PLACE.test(plain);
const DONE = wordsOf(
  [
    'fic',
    'pass',
    'sub',
    'ca',
    'cresc',
    'melhor',
    'pior',
    'tir',
    'entreg',
    'precis',
    'perd',
    'ganh',
    'dev',
  ],
  ['ou', 'aram', 'iu', 'iram', 'eu', 'eram', 'am', 'em'],
);
/** Of the students, the classes and how they are: there a number has to be somebody's. */
const ABOUT = [
  /\b(?:alun|estudant|menin|turma|falt|pontos?\b|notas?\b|medias?\b|minimo|abaixo|acima)/u,
  /\b(?:aprov|reprov|recuper|aproveit)/u,
  new RegExp(String.raw`${DONE}\b`, 'u'),
  /\b(?:fez|fizeram|tem|estao) \d|\d ?(?:%|por cento)/u,
  // "São 25."
  /\b(?:sao|eram|foram|faltam|restam|sobram|ha|so|apenas) \d+(?:,\d+)?(?:[.!?,;]|$)/u,
];
export const isAbout = (plain: string) => ABOUT.some((form) => form.test(plain));
/** The one period that it speaks of: of "do 1º para o 2º" there is none. */
export function periodIn(plain: string): 'year' | '1' | '2' | '3' | null {
  const found = [
    /\b(?:n[oa]|d[oa]|neste|deste|este) ano\b(?! passado)/u.test(plain) && ('year' as const),
    /\b(?:1 ?[ºª°]|primeiro) (?:tri|unidade)/u.test(plain) && ('1' as const),
    /\b(?:2 ?[ºª°]|segundo) (?:tri|unidade)/u.test(plain) && ('2' as const),
    /\b(?:3 ?[ºª°]|terceiro) (?:tri|unidade)/u.test(plain) && ('3' as const),
  ].filter((one) => one !== false);
  return found.length === 1 ? found[0]! : null;
}
/** Whether it speaks of one student as of a girl, of a boy, or the other way round. */
export const isOfOther = (plain: string, sex: 'F' | 'M') =>
  sex === 'F'
    ? /\b(?:[dn]?ele|o aluno|o menino|sozinho)\b/u.test(plain)
    : /\b(?:[dn]?ela|a aluna|a menina|sozinha)\b/u.test(plain);
/** How somebody is inside, or at home. */
const INNER =
  /\b(?:distraid|preguic|desinteress|desmotiv|relaxad|bagunc|indisciplin|timid|ansios|triste|deprim|familia|em casa)/u;
const AS_IDEA = [
  /\?/u,
  /\b(?:talvez|sera|pode ser|vale|veja)\b/u,
  /\b(?:pergunt|convers|ouc|procur|lig|cham|tent)\w/u,
  /\bfal[ae]/u,
];
/** What no grade shows of a student, said as if it were known: asked or suggested, it is an idea. */
export const isGuess = (plain: string) =>
  INNER.test(plain) && !AS_IDEA.some((form) => form.test(plain));
/** Which way it says that something went: 1 up, -1 down and 0 when it does not say. */
export function wayOf(plain: string): number {
  if (/\b(?:sub|cresc|melhor(?:ou|aram)|avanc)/u.test(plain)) return 1;
  return /\b(?:cai|cair|pior(?:ou|aram)|desc|queda|perd)/u.test(plain) ? -1 : 0;
}
