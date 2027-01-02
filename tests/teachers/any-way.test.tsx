// @vitest-environment jsdom
import { claudeSays } from './invented-claude';
import { invented, NOW } from './invented-school';
import { InventedServer } from './invented-server';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import type { ComponentType } from 'react';
import type {
  ActionV1,
  AssistantActionV1,
  AssistantAnswerV1,
  AssistantRequestV1,
  AssistantStepV1,
} from '../../shared/teachers/assistant-v1';
import type { TeachersPortalChangeV1 } from '../../shared/teachers/portal-v1';
import { openSchool } from '../../src/teachers/school';

/*
 * What teachers ask in their own words, and the page does once Claude says what it is: the same requests with which the
 * robot is measured on the site.
 */
vi.mock('../../src/teachers/home/robot/scene', () => ({
  mountRobot: () => ({
    feel: vi.fn(),
    touch: vi.fn(),
    tick: vi.fn(),
    look: vi.fn(),
    live: vi.fn(),
    dispose: vi.fn(),
  }),
}));
type Read = Extract<AssistantAnswerV1, { state: 'read' }>;
/** What Claude says, one answer after the other, and what it was told. */
let script: Read[] = [];
let asked: AssistantRequestV1[] = [];
let went: AssistantStepV1[] = [];
let sent: TeachersPortalChangeV1[] = [];
let server = new InventedServer();
globalThis.fetch = vi.fn(async (address: RequestInfo | URL, options?: RequestInit) => {
  const url = String(address);
  if (!url.includes('/teachers-portal')) return new Response(null, { status: 404 });
  if (options?.method !== 'POST') return Response.json(url.includes('faltas') ? {} : invented());
  if (url.includes('registro')) return Response.json({ state: 'kept' });
  const body: unknown = JSON.parse(String(options.body));
  if (url.includes('pedido')) asked.push(body as AssistantRequestV1);
  if (url.includes('passo')) went.push(body as AssistantStepV1);
  if (/pedido|passo/u.test(url)) return Response.json(script.shift() ?? { state: 'away' });
  const change = body as TeachersPortalChangeV1 & { id: string };
  sent.push(change);
  return Response.json(
    change.operation === 'marks' ? server.take(change) : { state: 'saved', booking: '7' },
  );
});

let Portal: ComponentType<{ now: number; onLeave: () => void }>;
beforeAll(async () => {
  window.matchMedia = (query: string) =>
    ({
      matches: query.includes('reduce'),
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }) as unknown as MediaQueryList;
  window.scrollTo = () => undefined;
  Element.prototype.scrollIntoView = () => undefined;
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  openSchool(invented());
  Portal = (await import('../../src/teachers/home/portal')).HomePortal;
});
beforeEach(() => {
  [script, asked, went, sent] = [[], [], [], []];
  server = new InventedServer();
  localStorage.clear();
});
afterEach(cleanup);
const open = (hash: string, seats: string[] = []) => {
  const school = invented();
  openSchool({
    ...school,
    classes: school.classes.map((one, at) => (at ? one : { ...one, seats })),
  });
  history.replaceState(null, '', `#${hash}`);
  render(<Portal now={NOW} onLeave={() => undefined} />);
};
const say = async (text: string, ...answers: Read[]) => {
  script = answers;
  const field = screen.getByLabelText('Peça ao portal');
  fireEvent.change(field, { target: { value: text } });
  await act(async () => fireEvent.submit(field.closest('form')!));
};
const balloon = () => document.querySelector('.ta-answer')?.textContent ?? '';
const told = (line: RegExp) => vi.waitFor(() => expect(balloon()).toMatch(line), 6000);
/** All of these at once, in this order. */
const calls = (...actions: AssistantActionV1[]): Read => ({
  ...claudeSays(actions[0]!),
  calls: actions.flatMap((action, at) =>
    claudeSays(action, { ends: at === actions.length - 1 }).calls.map((one) => ({
      ...one,
      id: `call-${at}`,
    })),
  ),
});
const WEEK = { do: 'open', page: 'semana', class: '', term: 0, lens: '' } as const;
const BOOK = { do: 'book', wish: 'projetor', day: 0, class: '8A', gives: false } as const;
const GRADE: ActionV1<'grade'> = {
  do: 'grade',
  class: '',
  part: 'prova',
  when: '',
  marks: [],
  rest: null,
  all: false,
  except: [],
  doubt: '',
};
const ACTIVITY: ActionV1<'activity'> = {
  do: 'activity',
  classes: [],
  when: '',
  name: '',
  ideas: [],
  max: 0,
  from: '',
  to: '',
};
const typed = (label: string) => screen.getByLabelText<HTMLInputElement>(label).value;

it('opens another week and asks only of the booking, which is of the day that was said', async () => {
  open('hoje');
  await say(
    'vai lá pra semana do dia 23 e já pega o projetor pro 8A',
    calls({ ...WEEK, day: '2027-03-23' }, { ...BOOK, date: '2027-03-23' }),
  );
  await told(/^Projetor 1 para o 8A, terça, 23 de março, .*Posso reservar\?/u);
  expect(location.hash).toBe('#semana');
  expect([asked.length, went.length, sent.length]).toEqual([1, 0, 0]);
  await say('pode');
  await vi.waitFor(() => expect(sent).toMatchObject([{ operation: 'book', day: '2027-03-23' }]));
});
it('says it when there is no lesson on the day that was said, and books no other', async () => {
  open('hoje');
  await say(
    'pega o projetor pro 8A dia 22',
    calls({ ...BOOK, date: '2027-03-22' }),
    claudeSays({ do: 'say', line: 'O 8A não tem aula sua no dia 22. Quer no 23?' }),
  );
  await told(/^O 8A não tem aula sua no dia 22/u);
  expect(went[0]!.came[0]!.told).toBe('O 8A não tem aula sua nesse dia.');
  expect(sent).toEqual([]);
});
it('puts some grades and the rest in one card, and only where there is none', async () => {
  open('notas');
  const marks = [
    { who: '6A:4', value: 6 },
    { who: '6A:9', value: 8 },
  ];
  await say(
    'na prova o 4 ficou com 6, o 9 com 8, e quem sobrou sem nota é porque não fez',
    claudeSays({ ...GRADE, marks, rest: 'NF' }),
  );
  // Three of the class had none.
  await told(/^5 notas/u);
  expect(sent).toEqual([]);
  await say('sim');
  await vi.waitFor(() => expect(sent).toHaveLength(1), 4000);
  const { marks: gone } = sent[0] as Extract<TeachersPortalChangeV1, { operation: 'marks' }>;
  expect(gone.map(({ student, to }) => [student, to]).sort()).toEqual([
    ['1004', 6],
    ['1009', 8],
    ['1026', 'NF'],
    ['1027', 'NF'],
    ['1028', 'NF'],
  ]);
});
it('opens the card with all that was said, and changes it while it still asks for the day', async () => {
  open('notas');
  const name = 'Seminário';
  await say(
    'me cria aí um seminário de 3 pontos pra semana que vem',
    claudeSays({ ...ACTIVITY, name, max: 3, from: '2027-03-15', to: '2027-03-19' }),
  );
  await told(/^“Seminário”, 3 pontos, de segunda, 15 de março a sexta, 19 de março, para o 6A/u);
  await say('cancela');
  await say('me cria aí um seminário de 3 pontos', claudeSays({ ...ACTIVITY, name, max: 3 }));
  await told(/^Que dia é\?/u);
  await say(
    'melhor deixar valendo 2, e põe pro 8A também',
    claudeSays({ ...ACTIVITY, max: 2, classes: ['6A', '8A'] }),
  );
  await told(/^“Seminário”, 2 pontos, para 6A e 8A\. Que dia é\?/u);
  expect([typed('Nome'), typed('Vale')]).toEqual([name, '2']);
  expect(sent).toEqual([]);
});
it('takes the last of what was put right in the same breath, and then who it really was', async () => {
  open('notas');
  await say(
    'o 4 ficou com 5, não, 6, aliás quem ficou com 6 foi o 5, na prova',
    claudeSays({ ...GRADE, marks: [{ who: '6A:5', value: 6 }] }),
  );
  await told(/^Mudar Elisa.* de 3,0 para 6,0\?/u);
  const right = claudeSays({
    ...GRADE,
    marks: [
      { who: '6A:5', value: 'tirar' },
      { who: '6A:9', value: 6 },
    ],
  });
  await say('ih, falei errado, era o 9', right);
  await vi.waitFor(() => expect(balloon()).not.toMatch(/Elisa/u), 4000);
  expect(balloon()).toMatch(/6,0/u);
  await say('sim');
  await vi.waitFor(
    () => expect(sent).toMatchObject([{ marks: [{ student: '1009', to: 6 }] }]),
    4000,
  );
});
it('opens the year and tells what it is asked, and not only the page', async () => {
  open('notas');
  const line = 'Hoje, 18 estariam no caminho e 10 não.';
  const year = { do: 'open', page: 'notas', class: '', term: 5, lens: '', day: '' } as const;
  await say(
    'põe aí na tela como é que eles terminariam se fosse hoje',
    claudeSays({ do: 'study', classes: ['6A'], who: [], when: '' }),
    claudeSays(year, { line }),
  );
  await told(/^Hoje, 18 estariam no caminho e 10 não\./u);
  expect(went[0]!.came[0]!.told).toContain('{6A:4}');
});
it('shows how the class would sit in alphabetical order, and asks, when it does not sit so', async () => {
  const seat: ActionV1<'seat'> = {
    do: 'seat',
    class: '',
    moves: [{ who: '', to: 'alphabetical', of: '', line: 0, desk: 0 }],
    asks: false,
  };
  open('mapa', ['1002', '1001']);
  await say('arruma a turma toda aí pela ordem do alfabeto', claudeSays(seat));
  await told(/volta à ordem alfabética.*Posso mudar\?/u);
  await say('não');
  cleanup();
  open('mapa');
  await say('arruma a turma toda aí pela ordem do alfabeto', claudeSays(seat));
  await told(/^O 6A já está assim\./u);
  expect(sent).toEqual([]);
});
it('gives up on what waits and opens what was asked with it, with no question', async () => {
  const marks = [4, 5].map((number) => ({ who: `6A:${number}`, value: 6 }));
  open('notas');
  await say('na prova bota 6 pro 4 e pro 5', claudeSays({ ...GRADE, marks }));
  await told(/2 notas|6,0/u);
  const student: AssistantActionV1 = {
    do: 'student',
    who: ['6A:9'],
    when: '',
    part: '',
    of: '',
    open: true,
  };
  await say('joga isso fora e abre aí a ficha do 9', calls({ do: 'drop' }, student));
  const [name] = invented().classes[0]!.students[8]!.name.split(' ');
  const card = await screen.findByRole('heading', { name: new RegExp(`^${name}`, 'iu') });
  expect(card).toBeTruthy();
  await vi.waitFor(() => expect(balloon()).not.toMatch(/Gravar|Continuando|falta/u), 4000);
  expect(sent).toEqual([]);
  // And they come back, when it is wanted.
  await say('desfaz');
  await told(/Gravar/u);
});
it('waits when it is told to, and keeps what somebody says to who takes care of the portal', async () => {
  open('notas');
  await say('espera aí');
  await told(/^Tá, eu espero\./u);
  expect(asked).toEqual([]);
  const text = 'a letra da tabela está pequena';
  await say(
    'fala pra quem mexe nisso que a letra da tabela tá pequena',
    claudeSays({ do: 'note', text }),
  );
  await told(/^Anotei/u);
});
it('puts a grade that was said over the year in its trimester, and says so', async () => {
  open('notas');
  fireEvent.click(screen.getByRole('radio', { name: 'Ano' }));
  await say(
    'na prova o 4 ficou com 6',
    claudeSays({ ...GRADE, marks: [{ who: '6A:4', value: 6 }] }),
  );
  await told(/6,0.*Prova, 1º tri \(no Ano não se lança\)/u);
  expect(screen.getByRole('radio', { name: /^1º/u }).getAttribute('aria-checked')).toBe('true');
  expect(sent).toEqual([]);
  await say('sim');
  await vi.waitFor(
    () => expect(sent).toMatchObject([{ marks: [{ student: '1004', to: 6 }] }]),
    4000,
  );
});
