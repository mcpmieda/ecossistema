// @vitest-environment jsdom
import { invented, NOW } from './invented-school';
import { act, fireEvent, render } from '@testing-library/react';
import { beforeAll, expect, it, vi } from 'vitest';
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

it.each([
  { where: 'na tabela', phone: false, page: '#notas' },
  { where: 'no cartão, com a Sala atrás', phone: true, page: '#sala' },
])('uma tecla $where só redesenha o que mudou', async ({ phone, page }) => {
  isPhone = phone;
  location.hash = page;
  let many = 0;
  const container = document.body.appendChild(document.createElement('div'));
  const count = () => {
    many += drawnIn(rootOf(container));
  };
  const { unmount } = render(
    <Profiler id="portal" onRender={count}>
      <Portal now={NOW} onLeave={() => undefined} />
    </Profiler>,
    { container },
  );
  await settled();
  if (phone) fireEvent.click(container.querySelector('.tr-students li button')!);
  await settled();
  const field = document.querySelector<HTMLInputElement>(
    phone ? '.sc-card[data-at="now"] .tp-field' : '.ts-grades .tp-field',
  )!;
  // The first key is also of the button that goes back on it, and of the keyboard in the place of the mouse.
  type(field, '2');
  await settled();
  many = 0;
  type(field, '3');
  await settled();
  expect(field.value).toBe('3');
  expect(many).toBeGreaterThan(0);
  expect(many).toBeLessThan(70);
  unmount();
});
