// @vitest-environment jsdom
import { claudeSays } from './invented-claude';
import { invented, NOW } from './invented-school';
import { InventedServer, placeOf } from './invented-server';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ComponentType } from 'react';
import type {
  AssistantActionV1,
  AssistantAnswerV1,
  AssistantRequestV1,
} from '../../shared/teachers/assistant-v1';
import type { TeachersPortalChangeV1 } from '../../shared/teachers/portal-v1';
import { openSchool } from '../../src/teachers/school';

/* Nothing that a teacher writes is understood by the page: all of it goes to Claude (BN-DEC-232). */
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
const SEEN: AssistantActionV1 = { do: 'say', line: 'Entendido.' };
let script: AssistantAnswerV1[] = [];
let asked: string[] = [];
let sent: TeachersPortalChangeV1[] = [];
let server = new InventedServer();
globalThis.fetch = vi.fn(async (address: RequestInfo | URL, options?: RequestInit) => {
  const url = String(address);
  if (!url.includes('/teachers-portal')) return new Response(null, { status: 404 });
  if (options?.method !== 'POST') return Response.json(url.includes('faltas') ? {} : invented());
  if (url.includes('registro')) return Response.json({ state: 'kept' });
  const body: unknown = JSON.parse(String(options.body));
  if (url.includes('pedido')) asked.push((body as AssistantRequestV1).text);
  if (/pedido|passo/u.test(url)) return Response.json(script.shift() ?? claudeSays(SEEN));
  const change = body as TeachersPortalChangeV1;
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
  [script, asked, sent] = [[], [], []];
  server = new InventedServer();
  localStorage.clear();
});
afterEach(cleanup);
const open = (hash: string) => {
  openSchool(invented());
  history.replaceState(null, '', `#${hash}`);
  render(<Portal now={NOW} onLeave={() => undefined} />);
};
const say = async (text: string, ...answers: AssistantAnswerV1[]) => {
  script = answers;
  const field = screen.getByLabelText('Peça ao portal');
  fireEvent.change(field, { target: { value: text } });
  await act(async () => fireEvent.submit(field.closest('form')!));
};
const told = (line: RegExp) =>
  vi.waitFor(() => expect(document.querySelector('.ta-answer')?.textContent).toMatch(line), 6000);
const AWAY = { state: 'away' } as AssistantAnswerV1;
const GRADE = claudeSays({
  do: 'grade',
  class: '',
  part: 'prova',
  when: '',
  marks: [{ who: '6A:4', value: 6 }],
  rest: null,
  all: false,
  except: [],
  doubt: '',
});

describe.each([
  ['notas', 'abre o 8A'],
  ['notas', 'quem está abaixo da média?'],
  ['notas', 'o 4 tirou 6 na prova'],
  ['notas', 'cria uma atividade chamada Seminário valendo 2'],
  ['notas', 'cria uma prova de interpretação de texto'],
  ['notas', 'volta'],
  ['notas', 'desce um pouco'],
  ['notas', 'histórico'],
  ['notas', 'espera'],
  ['notas', 'oi'],
  ['notas', 'sim'],
  ['hoje', 'abre a minha nuvem'],
  ['mapa', 'quem senta do lado do 4?'],
])('in %s, “%s”', (page, text) => {
  it('goes to Claude, and the page does nothing by itself', async () => {
    open(page);
    await say(text);
    await told(/^Entendido\./u);
    expect(asked).toEqual([text]);
    expect(location.hash).toBe(`#${page}`);
  });
});

it('takes the yes, the no and “desfaz” said alone, and nothing more than them', async () => {
  // As the class in sight has it.
  server.write(placeOf('1', '111', '1004'), 7, 'self');
  open('notas');
  await say('o 4 ficou com 6', GRADE);
  await told(/Gravar/u);
  await say('sim');
  await told(/1 nota lançada/u);
  await vi.waitFor(() => expect(sent).toHaveLength(1), 4000);
  await say('desfaz');
  await told(/^Desfiz: a nota de /u);
  await say('o 4 ficou com 6', GRADE);
  await told(/Gravar/u);
  await say('não');
  expect(asked).toEqual(['o 4 ficou com 6', 'o 4 ficou com 6']);
  await say('o 4 ficou com 6', GRADE);
  await told(/Gravar/u);
  await say('sim, mas o 9 também');
  expect(asked.slice(2)).toEqual(['o 4 ficou com 6', 'sim, mas o 9 também']);
  await told(/^Entendido\./u);
});

it('takes no “certo” for the title it asked for', async () => {
  open('notas');
  fireEvent.click(screen.getByRole('button', { name: 'Voz, foto ou documento' }));
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Criar prova ou atividade' }));
  await told(/Qual é o título\?/u);
  await say('certo');
  expect(asked).toEqual(['certo']);
});

it('says why, and does nothing, when Claude does not answer', async () => {
  open('notas');
  await say('abre o 8A', AWAY);
  await told(/^Não consegui ler o pedido agora\. Tente de novo\./u);
  const left = { many: 0, until: 'month', ending: true } as const;
  await say('o 4 tirou 6 na prova', { state: 'over', left });
  await told(/^Acabaram as perguntas à IA\..*Até lá, as notas você digita direto em Notas\./u);
  expect([asked.length, location.hash, sent]).toEqual([2, '#notas', []]);
});
