// @vitest-environment jsdom
import { NOW } from './invented-school';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import type { ComponentProps, ComponentType } from 'react';
import type SchoolMap from '../../src/teachers/home/school-map';
import { SCHOOL } from '../../src/teachers/school';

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
/** The school as it was last drawn, and how many times it was opened. */
let school!: ComponentProps<typeof SchoolMap>;
const opened = vi.fn();
vi.mock('../../src/teachers/home/school-map', async () => {
  const { useEffect } = await import('react');
  return {
    default: (props: ComponentProps<typeof SchoolMap>) => {
      school = props;
      useEffect(() => opened(), []);
      return <p>A escola</p>;
    },
    prepareSchool: async () => undefined,
  };
});
let Portal: ComponentType<{ now: number; onLeave: () => void }>;
beforeAll(async () => {
  window.matchMedia = (query: string) =>
    ({
      matches: query.includes('reduce'),
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }) as never;
  window.scrollTo = () => undefined;
  Element.prototype.scrollIntoView = () => undefined;
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Portal = (await import('../../src/teachers/home/portal')).HomePortal;
});
afterEach(cleanup);
const go = (page: string) =>
  act(async () => {
    history.replaceState(null, '', `#${page}`);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });

it('opens the school anew for whoever left it halfway to a room, and only then', async () => {
  history.replaceState(null, '', '#sala');
  render(<Portal now={NOW} onLeave={() => undefined} />);
  fireEvent.click(screen.getByRole('button', { name: 'Ver as turmas na escola' }));
  await screen.findByText('A escola');
  expect(school.flying).toMatchObject({ way: 'out' });
  await act(async () => school.onLanded());
  await go('escola');
  expect(school.flying).toBeNull();
  expect(opened).toHaveBeenCalledTimes(1);
  // Into a room and, before it lands, back.
  const group = SCHOOL.classes.find(({ room }) => room !== undefined)!;
  await act(async () => void expect(school.onFly(group)).toBe(true));
  await go('sala');
  expect(school.flying).toMatchObject({ way: 'in' });
  await go('escola');
  expect(school.flying).toBeNull();
  expect(opened).toHaveBeenCalledTimes(2);
  // Or as it lands: the school is still there, inside the room.
  await act(async () => void school.onFly(group));
  await go('sala');
  await act(async () => school.onLanded());
  await go('escola');
  expect(opened).toHaveBeenCalledTimes(3);
  // Landed, it is gone with its page.
  await act(async () => void school.onFly(group));
  await go('sala');
  await act(async () => school.onLanded());
  await vi.waitFor(() => expect(screen.queryByText('A escola')).toBeNull());
  expect(opened).toHaveBeenCalledTimes(3);
});

it('flies into the class the robot is told to open, as with a touch on it', async () => {
  history.replaceState(null, '', '#escola');
  render(<Portal now={NOW} onLeave={() => undefined} />);
  await screen.findByText('A escola');
  const group = SCHOOL.classes.filter(({ room }) => room !== undefined).at(-1)!;
  fireEvent.change(screen.getByLabelText('Peça ao portal'), {
    target: { value: `abre o ${group.label}` },
  });
  await act(async () => void fireEvent.click(screen.getByLabelText('Enviar')));
  await vi.waitFor(() => expect(location.hash).toBe('#sala'), 3000);
  expect(school.flying).toMatchObject({ way: 'in' });
  expect(school.open.id).toBe(group.id);
});
