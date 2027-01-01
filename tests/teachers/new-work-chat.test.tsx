// @vitest-environment jsdom
import { invented, NOW } from './invented-school';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import type { ComponentType } from 'react';
import type {
  ActionV1,
  AssistantAnswerV1,
  AssistantRequestV1,
} from '../../shared/teachers/assistant-v1';
import type {
  PartV1,
  TeachersPortalAnswerV1,
  TeachersPortalChangeV1,
} from '../../shared/teachers/portal-v1';
import { openSchool, SCHOOL } from '../../src/teachers/school';

// The robot is not drawn here: there is no 3D in the page of a test.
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

/** What the school was asked to save, and the one thing it does not take, when there is one. */
const sent: TeachersPortalChangeV1[] = [];
let refusal: TeachersPortalAnswerV1 | null = null;
const taken = (change: TeachersPortalChangeV1): TeachersPortalAnswerV1 => {
  if (change.operation !== 'activity') return { state: 'saved', parts: {} };
  const partsIn = (id: string): PartV1[] => [
    ...SCHOOL.classes.find((one) => one.id === id)!.parts,
    // Somebody else made this one meanwhile.
    { ...change, id: `${id}899`, kind: 'atividade', name: 'Ditado' },
    { ...change, id: `${id}900`, kind: 'atividade' },
  ];
  const ids = [change.id, ...change.also];
  return { state: 'saved', parts: Object.fromEntries(ids.map((id) => [id, partsIn(id)])) };
};
const asked: AssistantRequestV1[] = [];
let claude: AssistantAnswerV1 = { state: 'off' };
globalThis.fetch = vi.fn(async (address: RequestInfo | URL, options?: RequestInit) => {
  const url = String(address);
  if (!url.includes('/teachers-portal')) return new Response(null, { status: 404 });
  if (options?.method !== 'POST') return Response.json(url.includes('faltas') ? {} : invented());
  const body: unknown = JSON.parse(String(options.body));
  if (url.includes('registro')) return Response.json({ state: 'kept' });
  if (url.includes('pedido')) {
    asked.push(body as AssistantRequestV1);
    return Response.json(claude);
  }
  sent.push(body as TeachersPortalChangeV1);
  return Response.json(refusal ?? taken(body as TeachersPortalChangeV1));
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
  Portal = (await import('../../src/teachers/home/portal')).HomePortal;
});
beforeEach(() => {
  openSchool(invented());
  localStorage.clear();
  sent.length = 0;
  asked.length = 0;
  refusal = null;
  claude = { state: 'off' };
  history.replaceState(null, '', '#sala');
  render(<Portal now={NOW} onLeave={() => undefined} />);
});
afterEach(cleanup);

const say = async (text: string) => {
  const field = screen.getByLabelText('Peça ao portal');
  fireEvent.change(field, { target: { value: text } });
  await act(async () => {
    fireEvent.submit(field.closest('form')!);
    await new Promise((done) => setTimeout(done, 60));
  });
  // The first one waits for what is only brought once somebody asks.
  await waitFor(() =>
    expect(document.querySelector('.ta-answer')?.textContent ?? '').not.toMatch(/^Entendendo/u),
  );
};
const press = async (name: string) =>
  act(async () => {
    fireEvent.click(screen.getByRole('button', { name }));
    await new Promise((done) => setTimeout(done, 0));
  });
const card = () => screen.queryByRole('dialog', { name: 'Nova atividade' });
const typed = (label: string) => within(card()!).getByLabelText<HTMLInputElement>(label).value;
const balloon = () => document.querySelector('.ta-answer')!.textContent;
const CAED = {
  operation: 'activity',
  id: '1',
  also: [],
  part: null,
  term: 1,
  name: 'CAED',
  max: 5,
  from: '2027-03-12',
  to: null,
};

it('opens with what was said, and only the teacher saves it', async () => {
  await say(
    'cria para mim uma atividade nova o nome dela é kaedi ela vai valer 5 pontos pra sexta',
  );
  expect([typed('Nome'), typed('Vale'), typed('Início, dia')]).toEqual(['CAED', '5', '12']);
  expect(balloon()).toBe('“CAED”, 5 pontos, sexta, 12 de março, para o 6A. Posso gravar?');
  expect(sent).toEqual([]);
  await press('Gravar');
  expect(sent).toEqual([CAED]);
  expect(card()).toBeNull();
  expect(balloon()).toMatch(/^Atividade criada: “CAED”/u);
  await say('desfaz');
  expect(sent.at(-1)).toEqual({ operation: 'drop-activity', id: '1', part: '1900' });
});
it.each([
  'pode estar gravando atividade?',
  'grave para mim atividade',
  'sim quando eu pedi para gravar você pode gravar sem ficar perguntando duas vezes',
])('saves it the first time it is told to: %s', async (yes) => {
  await say('cria uma atividade chamada kaedi valendo 5 pontos pra sexta');
  await say(yes);
  expect(sent).toEqual([CAED]);
  expect(asked).toEqual([]);
});
it('asks what was not said, and each answer goes in its place', async () => {
  await say('cria uma atividade');
  expect(balloon()).toBe('Qual é o nome, quanto vale e que dia é?');
  await say('kaedi');
  expect(balloon()).toBe('Quanto vale e que dia é?');
  await say('5 pontos');
  await say('grava');
  expect(sent).toEqual([]);
  await say('sexta');
  await say('não, é dia 15, e também no 8A');
  await say('pode gravar');
  expect(sent).toEqual([{ ...CAED, also: ['2'], from: '2027-03-15' }]);
});
it('asks before a weekend, and a yes in any words is one', async () => {
  await say('cria uma atividade chamada caedi valendo 5 pontos dia 13');
  expect(balloon()).toMatch(/Cai num sábado\. Gravo assim mesmo\?$/u);
  expect(screen.getByRole('button', { name: 'Gravar no sábado' })).toBeTruthy();
  await say('é sábado mesmo');
  expect(sent).toEqual([{ ...CAED, from: '2027-03-13' }]);
});
it('asks before a holiday of the calendar', async () => {
  (SCHOOL.daysOff as Map<string, object>).set('2027-03-15', {
    kind: 'feriado',
    text: 'Padroeiro da cidade',
  });
  await say('cria uma atividade chamada caedi valendo 5 pontos dia 15');
  expect(balloon()).toMatch(
    /Nesse dia não tem aula \(Padroeiro da cidade\)\. Gravo assim mesmo\?$/u,
  );
  expect(card()!.textContent).toContain('Só no dia 15 de março, sem aula (Padroeiro da cidade).');
  await press('Gravar mesmo assim');
  expect(sent).toEqual([{ ...CAED, from: '2027-03-15' }]);
});
it('is changed by hand too, and stays with the reason when the school does not take it', async () => {
  await say('cria uma atividade chamada caedi valendo 5 pontos pra sexta');
  await act(async () => {
    fireEvent.change(within(card()!).getByLabelText('Vale'), { target: { value: '2,5' } });
  });
  expect(balloon()).toBe('Posso gravar?');
  // What is over the card is always what is in the box.
  const title = within(card()!).getByRole('heading');
  expect(title.textContent).toBe('CAED');
  await act(async () => {
    fireEvent.change(within(card()!).getByLabelText('Nome'), { target: { value: 'CAED de' } });
  });
  expect(title.textContent).toBe('CAED de');
  await act(async () => {
    fireEvent.change(within(card()!).getByLabelText('Nome'), { target: { value: 'CAED' } });
  });
  refusal = { state: 'refused', reason: 'over-balance' };
  await press('Gravar');
  expect(sent).toEqual([{ ...CAED, max: 2.5 }]);
  expect(within(card()!).getByRole('alert').textContent).toBe(
    'Passa dos pontos que ainda dá para distribuir.',
  );
});
it('is over the page: what is only asked is answered, and nothing else changes', async () => {
  await say('cria uma atividade chamada caedi valendo 5 pontos pra sexta');
  await say('quem está abaixo?');
  expect(balloon()).toMatch(/^Abaixo de 60%/u);
  for (const other of ['abre o 8A', 'o Davi Barreto tirou 8 na prova', 'desfaz']) {
    await say(other);
    expect([other, balloon()]).toEqual([other, 'Antes, grave ou cancele a atividade nova.']);
  }
  expect([typed('Nome'), typed('Vale')]).toEqual(['CAED', '5']);
  await say('cancela');
  expect(card()).toBeNull();
  expect(sent).toEqual([]);
});
it('goes to Claude with what is in it, and comes back only with what changes', async () => {
  const action: ActionV1<'activity'> = {
    do: 'activity',
    classes: [],
    when: '',
    name: 'Maquete do {6A:4}',
    ideas: [],
    max: 0,
    from: '',
    to: '',
  };
  claude = { state: 'read', action, left: { many: 9, until: 'day', ending: false }, cost: 1 };
  await say('cria uma atividade chamada caedi valendo 5 pontos pra sexta');
  await say('ah bota aí que é aquela da maquete que o Davi fez');
  expect(asked[0]!.now.at(-1)).toBe(
    'Cartão aberto na tela: atividade nova, ainda sem gravar. Tem: “CAED”, 5 pontos, sexta, 12 de março, para o 6A. Falta: só o sim do professor. Ainda há 11,5 pontos para distribuir em atividades no 6A.',
  );
  expect([typed('Nome'), typed('Vale'), typed('Início, dia')]).toEqual([
    'Maquete do Davi',
    '5',
    '12',
  ]);
  expect(sent).toEqual([]);
});
it('has other names to choose from, when the teacher asks for one', async () => {
  const action: ActionV1<'activity'> = {
    do: 'activity',
    classes: [],
    when: '',
    name: 'apagar',
    ideas: ['Água em casa', 'guardiões da água'],
    max: 0,
    from: '',
    to: '',
  };
  claude = { state: 'read', action, left: { many: 9, until: 'day', ending: false }, cost: 1 };
  await say('cria uma atividade chamada caedi valendo 5 pontos pra sexta');
  await say('hum não gostei desse título, queria um que falasse da água, você pode me recomendar?');
  expect(balloon()).toMatch(/^Que tal um destes nomes\?/u);
  expect(typed('Nome')).toBe('');
  await say('o segundo');
  expect(typed('Nome')).toBe('Guardiões da água');
  expect(balloon()).toMatch(/Posso gravar\?$/u);
  expect(asked).toHaveLength(1);
  expect(sent).toEqual([]);
});
it('is not made while the school does not let the robot take grades', async () => {
  SCHOOL.assistant = { ...SCHOOL.assistant, grades: false };
  await say('cria uma atividade chamada caedi valendo 5 pontos');
  expect(card()).toBeNull();
  expect(balloon()).toMatch(/^A escola desligou/u);
});
