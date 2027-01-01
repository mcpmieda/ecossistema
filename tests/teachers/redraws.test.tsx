// @vitest-environment jsdom
import { invented, NOW } from './invented-school';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { Profiler, type ComponentType } from 'react';
import { openSchool } from '../../src/teachers/school';

/*
 * A page that is drawn whole at each key is seen by nobody until it is slow on an old phone. Here every component that is
 * drawn again is counted, as the React tools of the browser do it, for what was kept still to stay so.
 */
type Fiber = {
  tag: number;
  flags: number;
  alternate: Fiber | null;
  child: Fiber | null;
  sibling: Fiber | null;
  stateNode: { current: Fiber };
};
/** Functions, those with a ref and those with a memory: what is written here, and not the elements of the page. */
const COMPONENTS = new Set([0, 11, 14, 15]);
/** How many of these were drawn again the last time; what is new does not count. */
const drawnIn = (fiber: Fiber): number => {
  const before = fiber.alternate;
  if (!before) return 0;
  let many = COMPONENTS.has(fiber.tag) && fiber.flags & 1 ? 1 : 0;
  if (fiber.child === before.child) return many;
  for (let child = fiber.child; child; child = child.sibling) many += drawnIn(child);
  return many;
};
const rootOf = (container: HTMLElement) => {
  const key = Object.keys(container).find((name) => name.startsWith('__reactContainer$'))!;
  return (container as unknown as Record<string, Fiber>)[key]!.stateNode.current;
};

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

let isPhone = false;
let Portal: ComponentType<{ now: number; onLeave: () => void }>;
beforeAll(async () => {
  window.matchMedia = (query: string) =>
    ({
      get matches() {
        return query.includes('reduce') || (isPhone && query.includes('759px'));
      },
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }) as unknown as MediaQueryList;
  window.scrollTo = () => undefined;
  Element.prototype.scrollIntoView = () => undefined;
  Element.prototype.getAnimations = () => [];
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  openSchool(invented());
  Portal = (await import('../../src/teachers/home/portal')).HomePortal;
});

const settled = () => act(() => new Promise((done) => setTimeout(done, 50)));
const type = (field: HTMLInputElement, value: string) =>
  fireEvent.input(field, { target: { value } });

let many = 0;
/** The portal on a page, each thing drawn in it counted. */
async function opened(phone: boolean, page: string) {
  isPhone = phone;
  location.hash = page;
  const container = document.body.appendChild(document.createElement('div'));
  const count = () => {
    many += drawnIn(rootOf(container));
  };
  render(
    <Profiler id="portal" onRender={count}>
      <Portal now={NOW} onLeave={() => undefined} />
    </Profiler>,
    { container },
  );
  await settled();
  return container;
}
/** How many are drawn again with what is done. */
const drawnBy = async (act: () => void) => {
  many = 0;
  act();
  await settled();
  expect(many).toBeGreaterThan(0);
  return many;
};
afterEach(cleanup);

it.each([
  { where: 'na tabela', phone: false, page: '#notas' },
  { where: 'no cartão, com a Sala atrás', phone: true, page: '#sala' },
])('uma tecla $where só redesenha o que mudou', async ({ phone, page }) => {
  const container = await opened(phone, page);
  if (phone) fireEvent.click(container.querySelector('.tr-students li button')!);
  await settled();
  const field = document.querySelector<HTMLInputElement>(
    phone ? '.sc-card[data-at="now"] .tp-field' : '.ts-grades .tp-field',
  )!;
  // The first key is also of the button that goes back on it, and of the keyboard in the place of the mouse.
  await drawnBy(() => type(field, '2'));
  expect(await drawnBy(() => type(field, '3'))).toBeLessThan(60);
  expect(field.value).toBe('3');
});

it('em outro trimestre a Sala é a mesma, sem ser montada de novo', async () => {
  const container = await opened(true, '#sala');
  const room = container.querySelector('.tr-stage')!;
  for (const name of ['Ano', /^1º/u]) {
    fireEvent.click(within(container).getByRole('radio', { name }));
    await settled();
    expect(within(container).getByRole('radio', { name }).getAttribute('aria-checked')).toBe(
      'true',
    );
  }
  expect(container.querySelector('.tr-stage')).toBe(room);
});

it('passar de aluno não redesenha a gaveta em volta dele', async () => {
  const container = await opened(true, '#sala');
  fireEvent.click(container.querySelector('.tr-students li button')!);
  await settled();
  const next = screen.getByRole('button', { name: /^Próximo aluno/u });
  expect(await drawnBy(() => fireEvent.click(next))).toBeLessThan(110);
});

it('a Sala sob o cartão não é desenhada, e volta assim que ele se fecha', async () => {
  const container = await opened(true, '#sala');
  const isCovered = () => container.querySelector('.tp-app')!.getAttribute('data-covered');
  expect(isCovered()).toBe('false');
  fireEvent.click(container.querySelector('.tr-students li button')!);
  await settled();
  expect(isCovered()).toBe('true');
  fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
  expect(isCovered()).toBe('false');
});
