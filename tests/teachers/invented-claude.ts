import type {
  ActionV1,
  AssistantActionV1,
  AssistantAnswerV1,
} from '../../shared/teachers/assistant-v1';
import type { FilesHand } from '../../src/teachers/cloud/robot/hand';

/** What comes back from the school once Claude said what to do next or, with a `say`, its last words. Without `ends` it
 * wants to see what came of it. */
export const claudeSays = (
  action: AssistantActionV1,
  { ends = action.do !== 'study' && action.do !== 'look', cost = 1, line = '' } = {},
): Extract<AssistantAnswerV1, { state: 'read' }> => ({
  state: 'read',
  calls: action.do === 'say' ? [] : [{ id: `call-${action.do}`, action, ends, line }],
  line: action.do === 'say' ? action.line : '',
  thread: 'assinada',
  left: { many: 40, until: 'day', ending: false },
  cost,
});
/** A hand on the files that knows only what it is given. */
export const inventedHand = (own: Partial<FilesHand> = {}): FilesHand => ({
  does: async () => ({ line: '', told: '', read: [], by: 'claude', cost: 0 }),
  ends: async () => null,
  told: () => [],
  notice: () => null,
  review: () => null,
  folder: () => null,
  ...own,
});

type Some<Do extends AssistantActionV1['do']> = Partial<ActionV1<Do>>;
export const opens = (more: Some<'open'>): ActionV1<'open'> => ({
  do: 'open',
  page: '',
  class: '',
  term: 0,
  lens: '',
  day: '',
  ...more,
});
export const student = (who: string, more: Some<'student'> = {}): ActionV1<'student'> => ({
  do: 'student',
  who: [who],
  when: '',
  part: '',
  of: '',
  open: false,
  ...more,
});
export const students = (more: Some<'students'>): ActionV1<'students'> => ({
  do: 'students',
  classes: [],
  of: 'sum',
  part: '',
  first: 'most',
  where: [],
  when: '',
  top: 0,
  open: false,
  ...more,
});
export const grades = (
  marks: ActionV1<'grade'>['marks'],
  more: Some<'grade'> = {},
): ActionV1<'grade'> => ({
  do: 'grade',
  class: '',
  part: '',
  when: '',
  marks,
  rest: null,
  all: false,
  except: [],
  doubt: '',
  ...more,
});
/** A grade that was said of somebody, `from`, and is of another one. */
export const moved = (from: number, to: number, value: number) =>
  grades([
    { who: `6A:${from}`, value: 'tirar' },
    { who: `6A:${to}`, value },
  ]);
const seats = (
  move: Partial<ActionV1<'seat'>['moves'][number]>,
  asks = false,
): ActionV1<'seat'> => ({
  do: 'seat',
  class: '',
  moves: [{ who: '', to: 'swap', of: '', line: 0, desk: 0, ...move }],
  asks,
});
const books = (more: Some<'book'>): ActionV1<'book'> => ({
  do: 'book',
  wish: 'sala',
  day: 0,
  class: '',
  gives: false,
  ...more,
});
const is = (of: 'below' | 'passed' | 'failed' | 'recovery') =>
  ({ of, part: '', is: '=', value: 1 }) as const;
const BELOW = students({ of: 'missing', where: [is('below')] });
const ENDED = students({ of: 'final' });
const ALANA = '{6A:1}|{6A:9}|{6A:17}|{6A:25}';
/** What it says to do for what many tests ask, which are of what the page does with it. */
const UNDERSTOOD: Readonly<Record<string, AssistantActionV1>> = {
  'quais alunos estão abaixo da média': BELOW,
  'quem está abaixo da média no 6a': { ...BELOW, classes: ['6A'] },
  'quem tá abaixo no 6a': { ...BELOW, classes: ['6A'] },
  'mostra quem precisa de ajuda na sala': BELOW,
  'como está a alana prado do 6a': student(ALANA),
  'abre a ficha da alana prado do 6a': student(ALANA, { open: true }),
  'quanto o breno barreto tirou na prova': student('6A:2', { part: 'Prova' }),
  'como está o breno barreto do 6a': student('6A:2'),
  'como está o breno barreto do 8a': student('8A:2'),
  'deixa eu ver davi': student('6A:4'),
  'quais alunos tiveram a maior nota': students({}),
  'quem tirou a maior nota': students({}),
  'e no 8a': students({ classes: ['8A'] }),
  'quem mais faltou nas minhas turmas': students({ classes: ['todas'], of: 'absences' }),
  'quantos alunos ficaram de recuperação em 2027': { ...ENDED, where: [is('recovery')] },
  'quem foi aprovado na recuperação': { ...ENDED, where: [is('recovery'), is('passed')] },
  'quem reprovou na recuperação': {
    ...ENDED,
    first: 'least',
    where: [is('recovery'), is('failed')],
  },
  'quem reprovou': { ...ENDED, first: 'least', where: [is('failed')] },
  'quem passou': { ...ENDED, where: [is('passed')] },
  'troca o 1 de lugar com o 2': seats({ who: '6A:1', of: '6A:2' }),
  'troca o 26 com o 27': seats({ who: '6A:26', of: '6A:27' }),
  'põe todo mundo em ordem alfabética': seats({ to: 'alphabetical' }),
  'qual tá vazia': seats({ to: 'free' }, true),
  'põe o 1 no fundo': seats({ who: '6A:1', to: 'back' }),
  'onde senta o 1': seats({ who: '6A:1', to: 'desk' }, true),
  'abre o 6a': opens({ class: '6A' }),
  'abre o 8a': opens({ class: '8A' }),
  'abre o 9a': opens({ class: '9A' }),
  'abre as notas': opens({ page: 'notas' }),
  'abre as notas do 6a': opens({ page: 'notas', class: '6A' }),
  'abre as notas do 8a': opens({ page: 'notas', class: '8A' }),
  'abre a sala': opens({ page: 'sala' }),
  'abre a sala do 9a': opens({ page: 'sala', class: '9A' }),
  'abre a semana': opens({ page: 'semana' }),
  'abrir a semana': opens({ page: 'semana' }),
  'abre o segundo trimestre': opens({ term: 2 }),
  '9a 2 tri': opens({ class: '9A', term: 2 }),
  'qual é a sala do 8a': { do: 'rooms', classes: ['8A'] },
  'onde fica o 8a': { do: 'rooms', classes: ['8A'] },
  'reserva o projetor': books({ wish: 'projetor' }),
  'reserve a sala de vídeo para o 9a': books({ class: '9A' }),
  'cancela a reserva da sala de vídeo': books({ gives: true }),
  'todo mundo tirou 5 na prova': grades([], { part: 'prova', rest: 5, all: true }),
  '6a: todo mundo tirou 5 na prova': grades([], { class: '6A', part: 'prova', rest: 5, all: true }),
  'o 2 e o 3 tiraram 7 na prova': grades(
    [
      { who: '6A:2', value: 7 },
      { who: '6A:3', value: 7 },
    ],
    { part: 'prova' },
  ),
};
/** "Na prova o 26 tirou 8 e o 27 tirou 7": each of the 6A by the number in the call. */
function gradesIn(said: string): AssistantActionV1 | null {
  const marks = [...said.matchAll(/o (\d+) tirou (\d+)/gu)].map(([, number, value]) => ({
    who: `6A:${number}`,
    value: Number(value),
  }));
  const [part = ''] = /prova|simulado/u.exec(said) ?? [];
  const isWhole =
    /^(?:6a: )?(?:na prova |simulado: )?o \d+ tirou \d+(?: e o \d+ tirou \d+)*(?: na prova)?$/u;
  return isWhole.test(said) ? grades(marks, { part }) : null;
}
/** What Claude understands of it, as the real one did; null of anything else. */
export function understood(text: string): AssistantActionV1 | null {
  const said = text.toLowerCase().replace(/[.?!]+$/u, '');
  return UNDERSTOOD[said] ?? gradesIn(said);
}
