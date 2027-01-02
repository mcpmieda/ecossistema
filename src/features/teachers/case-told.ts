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
  note: ['Recado', 'accent'],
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
  press: 'apertar o botão',
  lesson: 'escrever para a aula',
  sheet: 'mudar a folha',
  choose: 'escolher uma opção',
  show: 'desenhar uma página',
  files: 'mexer nos arquivos',
  save: 'gravar o que esperava',
  drop: 'descartar o que esperava',
  undo: 'desfazer',
  touch: 'tocar na tela',
  look: 'ler a tela',
  note: 'guardar um recado',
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
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
/** "40 s", "3 min". */
const agoOf = (time: number) => (time < 90 ? `${time} s` : `${Math.round(time / 60)} min`);
/** Each page with its article. */
const PAGES: Readonly<Record<string, readonly [the: 'a' | 'o' | 'as', name: string]>> = {
  hoje: ['a', 'página Hoje'],
  sala: ['a', 'Sala'],
  mapa: ['o', 'Mapa de Sala'],
  notas: ['as', 'Notas'],
  semana: ['a', 'Agenda'],
  calendario: ['o', 'calendário do ano'],
  nuvem: ['a', 'Nuvem'],
  escola: ['a', 'escola em 3D'],
  folha: ['a', 'folha da aula'],
  resposta: ['a', 'resposta do robô'],
};
/** "Notas do 6A", and "as Notas do 6A" or "nas Notas do 6A" with what goes before it. */
function placeOf(page: string, label: string | null, before: '' | 'the' | 'in' = ''): string {
  const [the, name] = PAGES[page] ?? ['a', page];
  const article = { '': '', the, in: `n${the}` }[before];
  return joined([article, name, label && `do ${label}`], ' ');
}
/** "Pasta principal, 12 itens", "2 pastas abaixo, 1 item". */
const folderOf = ({ deep, many }: NonNullable<MomentV1['at']['folder']>) =>
  joined(
    [
      deep > 0 ? `${count(deep, 'pasta', 'pastas')} abaixo` : 'pasta principal',
      count(many, 'item', 'itens'),
    ],
    ', ',
  );
const screenOf = (where: string, at: MomentV1['at'] | undefined) =>
  joined([
    at ? capital(placeOf(at.page, at.class)) : where,
    at?.subject,
    at && (at.term === 'year' ? 'ano todo' : `${at.term}º trimestre`),
    at?.student && `aluno ${at.student} aberto`,
    at?.window && joined([WINDOWS[at.window], at.file && `(.${at.file})`], ' '),
    at?.folder && folderOf(at.folder),
    at?.waits && WAITS[at.waits],
  ]);
const readOf = (read: MomentV1['read'], { unknown, extra }: CaseWordsV1) =>
  joined([
    unknown.length > 0 && `Não conhece ${unknown.map(quoted).join(', ')}`,
    read?.as && extra && `Sem ${quoted(extra)}, ia ${ACTS[read.as]}`,
    read?.several && 'Citava mais de uma turma',
  ]);
/** "Abriu a Sala do 6A com o dedo". */
function didOf({ did, to }: AfterV1, kind: MomentV1['device']['kind']): string {
  if (did === 'undid') return 'Desfez';
  if (!to) return 'Fechou a resposta';
  const what = to.student
    ? `um aluno ${placeOf(to.page, to.class, 'in')}`
    : placeOf(to.page, to.class, 'the');
  return `Abriu ${what} com o ${kind === 'phone' ? 'dedo' : 'mouse'}`;
}
const nextOf = ({ untilNext, moment }: CaseV1, { next }: CaseWordsV1) => {
  const after = moment?.after;
  return joined([
    after && `${didOf(after, moment!.device.kind)}, ${after.in} s depois`,
    next && untilNext !== null && untilNext < 60 && `Pediu ${quoted(next)}, ${untilNext} s depois`,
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
    [
      'A própria voz',
      !isSafe && voice?.dropped && `Não ouviu ${voice.dropped.map(quoted).join(', ')}`,
    ],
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

/** "1 vez", "3 vezes". */
export const count = (many: number, one: string, more: string) =>
  `${many} ${many === 1 ? one : more}`;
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
