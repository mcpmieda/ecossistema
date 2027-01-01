import {
  HIDDEN_WORD_V1,
  type CaseGroupV1,
  type CaseV1,
  type CaseWordsV1,
  type ReasonV1,
} from '../../../shared/teachers/improve-v1';
import type { ActV1, AfterV1, MomentV1 } from '../../../shared/teachers/moment-v1';
import type { DeskToneV1 } from '../../shared/ui/desk-v1';
import { price, seconds } from './asked';
import { when } from './parts';

/*
 * A request that did not go well, told in words: on the screen of the administration as it was, and with nobody's name
 * for the AI that is to put it right (BN-DEC-210).
 */
export const REASONS: Readonly<Record<ReasonV1, readonly [label: string, tone: DeskToneV1]>> = {
  denied: ['A página faz, e a IA disse que não', 'danger'],
  name: ['Nome não achado', 'warning'],
  unknown: ['Palavra desconhecida', 'warning'],
  screen: ['Falava do que estava na tela', 'warning'],
  extra: ['Palavras a mais', 'warning'],
  corrected: ['Corrigiu depois', 'danger'],
  undone: ['Desfez', 'danger'],
  repeated: ['Repetiu', 'warning'],
  nobody: ['Ninguém entendeu', 'danger'],
  way: ['Só a IA entendeu', 'accent'],
  slow: ['Demorou', 'neutral'],
};
const ACTS: Readonly<Record<ActV1, string>> = {
  students: 'mostrar os alunos',
  student: 'mostrar o aluno',
  classes: 'mostrar as turmas',
  lessons: 'mostrar as aulas',
  rooms: 'mostrar as salas',
  grade: 'lançar a nota',
  activity: 'criar a atividade',
  seat: 'mudar de lugar',
  book: 'reservar',
  open: 'abrir a página',
  aloud: 'falar em voz alta',
  study: 'analisar as notas',
  ask: 'perguntar',
  say: 'responder',
  move: 'rolar a tela',
};
const WINDOWS: Readonly<Record<NonNullable<MomentV1['at']['window']>, string>> = {
  file: 'arquivo aberto',
  history: 'histórico aberto',
  activity: 'janela de atividade aberta',
  lesson: 'aula aberta',
  other: 'janela aberta',
};
const WAITS: Readonly<Record<NonNullable<MomentV1['at']['waits']>, string>> = {
  grades: 'notas esperando o sim',
  activity: 'atividade esperando o sim',
  seats: 'troca de lugar esperando o sim',
  question: 'uma pergunta do robô esperando resposta',
};
const joined = (some: readonly (string | false | null | undefined)[], by = ' · ') =>
  some.filter(Boolean).join(by);
const quoted = (text: string) => `“${text}”`;
/** "40 s", "12 min", "3 h": how long ago what was asked before it was. */
function agoOf(time: number): string {
  if (time < 90) return `${time} s`;
  const minutes = Math.round(time / 60);
  return minutes < 60 ? `${minutes} min` : `${Math.round(minutes / 60)} h`;
}
const screenOf = (where: string, at: MomentV1['at'] | undefined) =>
  joined([
    where,
    at?.subject,
    at && (at.term === 'year' ? 'ano todo' : `${at.term}º trimestre`),
    at?.student && `aluno ${at.student} aberto`,
    at?.window && joined([WINDOWS[at.window], at.file && `(.${at.file})`], ' '),
    at?.waits && WAITS[at.waits],
  ]);
const readOf = (read: MomentV1['read'], { unknown, extra }: CaseWordsV1) =>
  joined([
    unknown.length > 0 && `Não conhece ${unknown.map(quoted).join(', ')}`,
    read?.as && extra && `Sem ${quoted(extra)}, ia ${ACTS[read.as]}`,
    read?.several && 'Citava mais de uma turma',
  ]);
const AFTERS: Readonly<Record<AfterV1['did'], string>> = {
  undid: 'Desfez',
  closed: 'Fechou',
  went: 'Foi pela mão a',
};
const nextOf = ({ untilNext, moment }: CaseV1, { next }: CaseWordsV1) => {
  const after = moment?.after;
  return joined([
    after && `${joined([AFTERS[after.did], after.to], ' ')}, em ${after.in} s`,
    next && untilNext !== null && untilNext < 60 && `Em ${untilNext} s, pediu ${quoted(next)}`,
  ]);
};
/** How it was made. */
export const wayOf = ({ from, moment }: CaseV1) => {
  if (from !== 'voice') return 'Escreveu';
  if (!moment?.voice) return 'Falou';
  return moment.voice.quiet === null ? 'Falou segurando' : 'Falou ao vivo';
};
/** What Claude chose, in plain words or, for an AI, whole. */
const choiceOf = ({ by, cost }: CaseV1, did: string | null, isSafe: boolean) => {
  if (by !== 'claude') return null;
  const act = did && !isSafe && ACTS[(JSON.parse(did) as { do: ActV1 }).do];
  return joined([isSafe ? did : act && `Escolheu ${act}`, cost > 0 && price(cost)]);
};
/** What there was around a request, a line each: only what is known. */
export function linesOf(
  one: CaseV1,
  isSafe = false,
): readonly (readonly [label: string, value: string])[] {
  const { moment, where, sinceBefore } = one;
  const words = isSafe ? one.safe : one.words;
  const { voice, device } = moment ?? {};
  const { before, others, did } = words;
  const all: readonly (readonly [string, string | false | null | undefined])[] = [
    ['Na tela', screenOf(where, moment?.at)],
    ['Antes', before && `${quoted(before)}, há ${agoOf(sinceBefore ?? 0)}`],
    ['A página', readOf(moment?.read ?? null, words)],
    ['A IA', choiceOf(one, did, isSafe)],
    ['O microfone', others.length > 0 && `Também ouviu ${others.map(quoted).join(', ')}`],
    ['Silêncio', typeof voice?.quiet === 'number' && `${seconds(voice.quiet)} até responder`],
    ['Depois', nextOf(one, words)],
    [
      'Aparelho',
      device &&
        joined([
          device.kind === 'phone' ? 'Celular' : 'Computador',
          device.system,
          device.browser,
          `site ${device.version}`,
        ]),
    ],
  ];
  return all.flatMap(([label, value]) => (value ? [[label, value] as const] : []));
}

const count = (many: number, one: string, more: string) => `${many} ${many === 1 ? one : more}`;
/** "3 vezes · 2 pessoas · US$ 0,0030". */
export const howMuch = ({ many, people, cost }: CaseGroupV1) =>
  joined([
    count(many, 'vez', 'vezes'),
    people > 1 && count(people, 'pessoa', 'pessoas'),
    cost > 0 && price(cost),
  ]);
/** What a group is called: its words or, without them, the last of its requests. */
export const titleOf = ({ words, cases }: CaseGroupV1, isSafe = false) => {
  const [last] = cases as [CaseV1];
  if (isSafe || !words.length) return quoted((isSafe ? last.safe : last.words).text);
  return words.map(quoted).join(', ');
};
/** A group as it goes to an AI, with no name of anybody, and how many words were left out of it for it. */
export function toldToAi(group: CaseGroupV1): { text: string; hidden: number } {
  const cases = group.cases.map((one, at) => {
    const { safe } = one;
    return [
      `${at + 1}. Pedido: ${quoted(safe.text)} (${joined([wayOf(one).toLowerCase(), when(one.at)], ', ')})`,
      `Resposta: ${quoted(safe.said)} (${seconds(one.answered)})`,
      ...linesOf(one, true).map(([label, value]) => `${label}: ${value}`),
    ].join('\n   ');
  });
  const text = [
    `Robô do Portal do Professor, o que melhorar: ${REASONS[group.reason][0].toLowerCase()}. ${howMuch(group)}.`,
    ...cases,
    'Como corrigir: docs/teachers/README.md, “O que melhorar”. Corrija o grupo inteiro, e não só a frase, com nomes inventados no teste.',
  ].join('\n\n');
  return { text, hidden: text.split(HIDDEN_WORD_V1).length - 1 };
}
