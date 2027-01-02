// @vitest-environment jsdom
import { claudeSays, understood } from './invented-claude';
import { invented, NOW } from './invented-school';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import type { ComponentType } from 'react';
import type {
  ActionV1,
  AssistantAnswerV1,
  AssistantRequestV1,
  AssistantStepV1,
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
/** What came of what Claude wanted done. */
const went: AssistantStepV1[] = [];
let claude: AssistantAnswerV1 = { state: 'off' };
/** What it says once it hears what came of that. */
let then: AssistantAnswerV1 = { state: 'away' };
globalThis.fetch = vi.fn(async (address: RequestInfo | URL, options?: RequestInit) => {
  const url = String(address);
  if (!url.includes('/teachers-portal')) return new Response(null, { status: 404 });
  if (options?.method !== 'POST') return Response.json(url.includes('faltas') ? {} : invented());
  const body: unknown = JSON.parse(String(options.body));
  if (url.includes('registro')) return Response.json({ state: 'kept' });
  if (url.includes('passo')) {
    went.push(body as AssistantStepV1);
    return Response.json(then);
  }
  if (url.includes('pedido')) {
    asked.push(body as AssistantRequestV1);
    const its = understood((body as AssistantRequestV1).text);
    return Response.json(its ? claudeSays(its) : claude);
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
  went.length = 0;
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
/** What is said of it, and what Claude takes that for. */
const puts = async (text: string, more: Partial<ActionV1<'activity'>>) => {
  claude = claudeSays({ ...ACTIVITY, ...more });
  await say(text);
};
const begins = async (more: Partial<ActionV1<'activity'>> = {}) => {
  const its = { name: 'CAED', max: 5, from: '2027-03-12', ...more };
  await puts('cria para mim uma atividade nova o nome dela é kaedi valendo 5 pontos', its);
  expect(asked).toHaveLength(1);
  asked.length = 0;
};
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
  await begins();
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
it('saves it the first time it is told to', async () => {
  await begins();
  await say('pode gravar');
  expect([sent, asked]).toEqual([[CAED], []]);
});
it('saves it when Claude understands that it is the yes', async () => {
  await begins();
  claude = claudeSays({ do: 'save' });
  await say('pode estar gravando atividade?');
  expect(sent).toEqual([CAED]);
});
it('has what was not said over the card, and each answer goes in its place', async () => {
  // One that was called a column is that one.
  await puts('cria uma coluna de nota', {});
  expect(went).toEqual([]);
  expect(balloon()).toBe('Qual é o nome, quanto vale e que dia é?');
  await puts('kaedi', { name: 'CAED' });
  expect(balloon()).toBe('Quanto vale e que dia é?');
  await puts('5 pontos', { max: 5 });
  await say('grava');
  expect(sent).toEqual([]);
  await puts('sexta', { from: '2027-03-12' });
  await puts('não, é dia 15, e também no 8A', { classes: ['6A', '8A'], from: '2027-03-15' });
  await say('pode gravar');
  expect(sent).toEqual([{ ...CAED, also: ['2'], from: '2027-03-15' }]);
});
it('has Claude ask once which it is, when nothing of a column was said', async () => {
  then = claudeSays(ACTIVITY);
  await puts('cria uma atividade', {});
  expect(went[0]!.came[0]!.told).toMatch(/^Não abri o cartão.*Pergunte com ask/u);
  then = { state: 'away' };
});
it('asks before a weekend, and a yes in any words is one', async () => {
  await begins({ from: '2027-03-13' });
  expect(balloon()).toMatch(/Cai num sábado\. Gravo assim mesmo\?$/u);
  expect(screen.getByRole('button', { name: 'Gravar no sábado' })).toBeTruthy();
  claude = claudeSays({ do: 'save' });
  await say('é sábado mesmo');
  expect(sent).toEqual([{ ...CAED, from: '2027-03-13' }]);
});
it('asks before a holiday of the calendar', async () => {
  (SCHOOL.daysOff as Map<string, object>).set('2027-03-15', {
    kind: 'feriado',
    text: 'Padroeiro da cidade',
  });
  await begins({ from: '2027-03-15' });
  expect(balloon()).toMatch(
    /Nesse dia não tem aula \(Padroeiro da cidade\)\. Gravo assim mesmo\?$/u,
  );
  expect(card()!.textContent).toContain('Só no dia 15 de março, sem aula (Padroeiro da cidade).');
  await press('Gravar mesmo assim');
  expect(sent).toEqual([{ ...CAED, from: '2027-03-15' }]);
});
it('is changed by hand too, and stays with the reason when the school does not take it', async () => {
  await begins();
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
  await begins();
  await say('quem está abaixo?');
  expect(balloon()).toMatch(/^Abaixo de 60%/u);
  const first = 'Antes, grave ou cancele a atividade nova.';
  for (const other of ['abre o 8A', 'o 4 tirou 8 na prova']) {
    await say(other);
    expect(went.at(-1)!.came[0]).toMatchObject({ told: first, isDone: false });
  }
  await say('desfaz');
  expect(balloon()).toBe(first);
  expect([typed('Nome'), typed('Vale')]).toEqual(['CAED', '5']);
  await say('cancela');
  expect(card()).toBeNull();
  expect(sent).toEqual([]);
});
it('goes to Claude with what is in it, and comes back only with what changes', async () => {
  await begins();
  await puts('ah bota aí que é aquela da maquete que o Davi fez', { name: 'Maquete do {6A:4}' });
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
  await begins();
  await puts('hum não gostei desse título, queria um que falasse da água', {
    name: 'apagar',
    ideas: ['Água em casa', 'guardiões da água'],
  });
  expect(balloon()).toMatch(/^Que tal um destes nomes\?/u);
  expect(typed('Nome')).toBe('');
  claude = claudeSays({ do: 'choose', n: 2 });
  await say('o segundo');
  expect(typed('Nome')).toBe('Guardiões da água');
  expect(balloon()).toMatch(/Posso gravar\?$/u);
  expect(sent).toEqual([]);
});
it('is not made while the school does not let the robot take grades', async () => {
  SCHOOL.assistant = { ...SCHOOL.assistant, grades: false };
  await begins();
  expect(card()).toBeNull();
  expect(went[0]!.came[0]!.told).toMatch(/^A escola desligou/u);
});
