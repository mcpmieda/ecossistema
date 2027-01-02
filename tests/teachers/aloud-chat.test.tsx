// @vitest-environment jsdom
import { claudeSays, student, understood } from './invented-claude';
import { invented, NOW } from './invented-school';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import type { ComponentType } from 'react';
import type { AssistantAnswerV1, AssistantRequestV1 } from '../../shared/teachers/assistant-v1';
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

/** What was said out loud, by the browser's own voice. */
const said: string[] = [];
vi.stubGlobal('speechSynthesis', {
  speak: ({ text }: { text: string }) => void said.push(text),
  cancel: () => undefined,
  getVoices: () => [{ name: 'Luciana', lang: 'pt-BR', localService: true }],
});
vi.stubGlobal(
  'SpeechSynthesisUtterance',
  class {
    constructor(readonly text: string) {}
  },
);
vi.stubGlobal(
  'AudioContext',
  class {
    state = 'running';
  },
);
const asked: AssistantRequestV1[] = [];
let claude: AssistantAnswerV1 = { state: 'off' };
/** What is answered first, one each time. */
const first: AssistantAnswerV1[] = [];
globalThis.fetch = vi.fn(async (address: RequestInfo | URL, options?: RequestInit) => {
  const url = String(address);
  if (url.includes('/teachers-aloud')) return Response.json({ state: 'away' });
  if (!url.includes('/teachers-portal')) return new Response(null, { status: 404 });
  if (options?.method !== 'POST') return Response.json(url.includes('faltas') ? {} : invented());
  if (url.includes('passo')) return Response.json(claude);
  if (!url.includes('pedido')) return Response.json({ state: 'kept' });
  asked.push(JSON.parse(String(options.body)) as AssistantRequestV1);
  const its = understood(asked.at(-1)!.text);
  return Response.json(its ? claudeSays(its) : (first.shift() ?? claude));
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
  said.length = 0;
  asked.length = 0;
  claude = { state: 'off' };
  history.replaceState(null, '', '#sala');
  render(<Portal now={NOW} onLeave={() => undefined} />);
});
afterEach(cleanup);

const balloon = () => document.querySelector('.ta-answer')!.textContent;
const pass = () => act(() => new Promise<void>((done) => setTimeout(done, 60)));
const say = async (text: string) => {
  const field = screen.getByLabelText('Peça ao portal');
  fireEvent.change(field, { target: { value: text } });
  fireEvent.submit(field.closest('form')!);
  await pass();
  // While it still reads this one, the next would not be taken.
  while (balloon().startsWith('Entendendo')) await pass();
};
const spoken = () => said.splice(0);
/** The page of an answer comes with its own code, the first time. */
const drawn = () =>
  vi.waitFor(
    () => expect(document.querySelector('.th-scene[data-state="in"]')).not.toBeNull(),
    4000,
  );
const button = () => screen.queryByRole('button', { name: 'Calar o robô' });

it('answers only on the page until it is told to speak, and then in its own words', async () => {
  await say('quem está abaixo?');
  expect([spoken(), button()]).toEqual([[], null]);
  await say('fale em voz alta');
  expect([spoken(), balloon()]).toEqual([
    ['Agora eu falo com você.'],
    expect.stringContaining('diga “silêncio”'),
  ]);
  await say('quem está abaixo?');
  const [line, ...more] = spoken();
  expect(line).toMatch(/^(?:No sexto á, dez estão|Dez) abaixo da média(?: no sexto á)?\.$/u);
  expect(more).toEqual([]);
  expect(balloon()).toMatch(/^Abaixo de 60%/u);
});
it('asks before a grade with whose it is and both of them, and tells what it opens', async () => {
  await say('fale em voz alta');
  spoken();
  const students = SCHOOL.classes[0]!.students;
  const davi = students.find(({ number }) => number === 4)!;
  await say('abre o 8A');
  expect(spoken()).toEqual([expect.stringMatching(/^(?:Abri|Pronto,) o oitavo á\.$/u)]);
  await say('abre o 6A');
  spoken();
  await say(`o ${davi.number} tirou 6,5`);
  expect(spoken()).toEqual([
    expect.stringMatching(/^Quer que eu troque o [a-z ]+ do número quatro por seis e meio\?$/u),
  ]);
});
it('is quiet when it is told to, and when its button is touched', async () => {
  await say('fale em voz alta');
  await say('silêncio');
  expect([balloon(), button()]).toEqual([expect.stringContaining('Fico quieto'), null]);
  await say('responde falando');
  await act(async () => {
    fireEvent.click(button()!);
  });
  spoken();
  await say('quem está abaixo?');
  expect([spoken(), button()]).toEqual([[], null]);
});
it('says at once what is asked to be said', async () => {
  await say('me fala em voz alta quem está abaixo');
  expect(spoken()).toEqual([expect.stringContaining('ez ')]);
  expect(button()).not.toBeNull();
});
it('does as Claude understood, who knows when it speaks', async () => {
  const isTold = () => asked.at(-1)!.now.some((line) => line.startsWith('Voz alta: ligada'));
  claude = claudeSays({ do: 'aloud', on: true });
  await say('tô com a mão ocupada, vai me dizendo as respostas');
  expect([isTold(), spoken()]).toEqual([false, ['Agora eu falo com você.']]);
  claude = claudeSays({ do: 'aloud', on: false });
  await say('os meninos tão ouvindo, melhor deixar só escrito');
  expect([isTold(), button()]).toEqual([true, null]);
});
it('puts on the same page what Claude says of it, and does not say it again', async () => {
  await say('quem está abaixo em todas as turmas?');
  await drawn();
  const stage = () => document.querySelector('.th-scene[data-state="in"]');
  const title = stage()!.querySelector('h2')!.textContent;
  claude = claudeSays({
    do: 'say',
    line: 'Retome o conteúdo em duplas. Na prova foi pior.',
  });
  await say('o que eu posso fazer para ajudar esses alunos a melhorar?');
  expect(balloon()).toBe('');
  expect(stage()!.querySelector('h2')!.textContent).toBe(title);
  expect(stage()!.textContent).toContain('Retome o conteúdo em duplas.');
  expect(document.querySelector('[data-state="in"] [data-tile="parts"] h3')!.textContent).toMatch(
    /^Na prova foi pior\. /u,
  );
});
it('puts on the page what Claude answers after seeing the grades, each thing where it is of', async () => {
  await say('quem tem mais pontos em todas as turmas?');
  await drawn();
  const cards = () => [
    ...document.querySelectorAll('.la-blocks[data-state="in"] .la-card[data-who]'),
  ];
  const [one, two] = cards().map((card) => card.getAttribute('data-who')!.replace(' ', ':'));
  const line = `{${one}} caiu na prova. {${two}} tem 11 faltas.`;
  first.push(claudeSays({ do: 'study', classes: [], who: [one!, two!], when: '' }));
  claude = claudeSays({ do: 'say', line });
  await say('o que eu preciso saber sobre esses alunos pro conselho?');
  expect(balloon()).toBe('');
  const told = cards().map((card) => [card.getAttribute('data-told') === 'true', card.textContent]);
  expect(told.slice(0, 2)).toEqual([
    [true, expect.stringContaining('caiu na prova.')],
    [true, expect.stringContaining('tem 11 faltas.')],
  ]);
  expect(told.slice(2).some(([isTold]) => isTold)).toBe(false);
});
it('puts two students side by side, and goes on with them', async () => {
  const title = () => document.querySelector('.th-scene[data-state="in"] h2')!.textContent;
  const both = { ...student(''), who: ['6A:5', '6A:6'] };
  claude = claudeSays(both);
  await say('compara o 5 com o 6 do 6A');
  await drawn();
  expect(title()).toBe('Felipe e Elisa no 1º trimestre');
  claude = claudeSays({ ...both, when: 'year', open: true });
  await say('e no ano todo?');
  await vi.waitFor(() => expect(title()).toBe('Felipe e Elisa no ano'));
});
