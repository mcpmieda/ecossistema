// @vitest-environment jsdom
import { claudeSays } from './invented-claude';
import { invented, NOW } from './invented-school';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import type { ComponentType } from 'react';
import type {
  ActionV1,
  AssistantAnswerV1,
  AssistantRequestV1,
  AssistantStepV1,
} from '../../shared/teachers/assistant-v1';
import { readShowV1 } from '../../shared/teachers/shown-v1';
import { openSchool } from '../../src/teachers/school';

/* A page that Claude draws for an answer, from what the teacher asks to what it is told of it. */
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
let script: (Read | (() => Response))[] = [];
let asked: AssistantRequestV1[] = [];
let went: AssistantStepV1[] = [];
globalThis.fetch = vi.fn(async (address: RequestInfo | URL, options?: RequestInit) => {
  const url = String(address);
  if (!url.includes('/teachers-portal')) return new Response(null, { status: 404 });
  if (options?.method !== 'POST') return Response.json(url.includes('faltas') ? {} : invented());
  if (!/pedido|passo/u.test(url)) return Response.json({ state: 'kept' });
  const body: unknown = JSON.parse(String(options.body));
  if (url.includes('pedido')) asked.push(body as AssistantRequestV1);
  else went.push(body as AssistantStepV1);
  const next = script.shift() ?? claudeSays({ do: 'say', line: 'Certo.' });
  return typeof next === 'function' ? next() : Response.json(next);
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
  [script, asked, went] = [[], [], []];
  localStorage.clear();
  openSchool(invented());
  history.replaceState(null, '', '#hoje');
  render(<Portal now={NOW} onLeave={() => undefined} />);
});
afterEach(cleanup);
const say = async (text: string, ...answers: typeof script) => {
  script = answers;
  const field = screen.getByLabelText('Peça ao portal');
  fireEvent.change(field, { target: { value: text } });
  await act(async () => fireEvent.submit(field.closest('form')!));
};
const show = (page: object): ActionV1<'show'> => ({ do: 'show', ...readShowV1(page) });
const PAGE = {
  title: 'O 8A em três nomes',
  data: { a: { of: 'sum', classes: ['8A'], when: '1', top: 3 } },
  page: [
    { draw: 'faces', of: 'a' },
    { text: 'E agora?', ways: ['Ver a turma toda', 'Escrever um elogio'] },
  ],
};
const page = (name: string) => screen.findByRole('region', { name }, { timeout: 6000 });

it('opens, asks, and hears what was touched as if it had been said', async () => {
  await say('mostra os melhores do 8A de um jeito bonito', claudeSays(show(PAGE)));
  await page('O 8A em três nomes');
  expect(location.hash).toMatch(/^#resposta-/u);
  script = [claudeSays({ do: 'say', line: 'Escrevo já.' })];
  await act(async () =>
    fireEvent.click(screen.getByRole('button', { name: 'Escrever um elogio' })),
  );
  await vi.waitFor(() => expect(asked).toHaveLength(2), 6000);
  expect(asked[1]!.text).toBe('Escrever um elogio');
  // It knows what page is there, and what it is made of, without all of it again.
  const now = asked[1]!.now.join('\n');
  expect(now).toContain('A página que você desenhou com show: O 8A em três nomes');
  expect(now).toContain('2) “E agora?” | pergunta: Ver a turma toda / Escrever um elogio');
  expect(JSON.stringify(asked[1]!.before[0]!.did).length).toBeLessThan(200);
});

it('changes the same page, and Claude is told what came of it', async () => {
  await say('mostra os melhores do 8A de um jeito bonito', claudeSays(show(PAGE)));
  await page('O 8A em três nomes');
  const { hash } = location;
  const change = { page: [{ n: 2, text: 'Agora sim. São 777.' }] };
  await say('tira a pergunta', claudeSays(show(change), { ends: false }));
  await vi.waitFor(() => expect(went).toHaveLength(1), 6000);
  expect(location.hash).toBe(hash);
  expect(screen.queryByRole('button', { name: 'Ver a turma toda' })).toBeNull();
  expect(screen.getByText('Agora sim.', { exact: false })).toBeTruthy();
  const [came] = went[0]!.came;
  expect(came).toMatchObject({ isDone: true });
  expect(came!.told).toContain('“São 777.”: 777 não é de nada que se contou');
});

it('goes on to another answer when nothing of it may be shown', async () => {
  const empty = { title: 'Nada', page: [{ draw: 'bars', of: 'z' }] };
  await say(
    'mostra isso bonito',
    claudeSays(show(empty)),
    claudeSays({ do: 'say', line: 'Não consegui desenhar isso.' }),
  );
  await vi.waitFor(() => expect(went).toHaveLength(1), 6000);
  expect(went[0]!.came[0]).toMatchObject({ isDone: false });
  expect(location.hash).toBe('#hoje');
  await screen.findByText('Não consegui desenhar isso.', {}, { timeout: 6000 });
});

it('is seen while it is still being written', async () => {
  const json = JSON.stringify(PAGE);
  let finish = () => undefined as void;
  const encoder = new TextEncoder();
  const lines = (...all: object[]) =>
    encoder.encode(all.map((line) => `${JSON.stringify(line)}\n`).join(''));
  const half = json.indexOf('E agora?');
  const slow = () =>
    new Response(
      new ReadableStream({
        start(control) {
          control.enqueue(lines({ grows: json.slice(0, 40) }, { grows: json.slice(40, half) }));
          finish = () => {
            control.enqueue(lines({ grows: json.slice(half) }, { answer: claudeSays(show(PAGE)) }));
            control.close();
          };
        },
      }),
      { headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8' } },
    );
  await say('mostra os melhores do 8A de um jeito bonito', slow);
  const shown = await page('O 8A em três nomes');
  expect(shown.ariaBusy).toBe('true');
  expect(screen.queryByText('E agora?')).toBeNull();
  const { hash } = location;
  await act(async () => finish());
  await vi.waitFor(() => expect(shown.ariaBusy).toBe('false'), 6000);
  expect(screen.getByText('E agora?')).toBeTruthy();
  expect(location.hash).toBe(hash);
});
