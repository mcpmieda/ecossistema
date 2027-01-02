// @vitest-environment jsdom
import { claudeSays, understood } from './invented-claude';
import { NOW } from './invented-school';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { ComponentProps, ComponentType } from 'react';
import type SchoolMap from '../../src/teachers/home/school-map';
import type { AssistantRequestV1 } from '../../shared/teachers/assistant-v1';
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
    isSchoolReady: () => true,
  };
});
/** Nothing of the school is there but Claude. */
globalThis.fetch = vi.fn(async (address: RequestInfo | URL, options?: RequestInit) => {
  if (!String(address).includes('pedido')) return new Response(null, { status: 404 });
  const { text } = JSON.parse(String(options!.body)) as AssistantRequestV1;
  return Response.json(claudeSays(understood(text)!));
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

it('lights in the school the rooms that are asked for, and stays with the class it was', async () => {
  history.replaceState(null, '', '#sala');
  render(<Portal now={NOW} onLeave={() => undefined} />);
  const was = document.querySelector('.tr-letters')!.textContent;
  const ask = async (text: string) => {
    fireEvent.change(screen.getByLabelText('Peça ao portal'), { target: { value: text } });
    await act(async () => void fireEvent.click(screen.getByLabelText('Enviar')));
  };
  const other = SCHOOL.classes.find(({ label, room }) => room !== undefined && label !== was)!;
  await ask(`qual é a sala do ${other.label}?`);
  await screen.findByText('A escola', {}, { timeout: 3000 });
  expect(await screen.findByText(`O ${other.label} fica na sala ${other.room}.`)).toBeTruthy();
  expect([school.asked, school.open.label]).toEqual([[other.label], was]);
  await act(async () => school.onLanded());
  await go('escola');
  expect(school.asked).toEqual([other.label]);
  // Of all of theirs, each room there is.
  await ask('quais são as minhas turmas?');
  await vi.waitFor(() => expect(school.asked).toHaveLength(SCHOOL.classes.length), 3000);
  // They are lit while it is told.
  await act(async () => void fireEvent.click(screen.getByLabelText('Fechar')));
  expect(school.asked).toEqual([]);
});

describe('from the room of a class to another', () => {
  const [near, other] = SCHOOL.classes.filter(({ room }) => room !== undefined);
  const letters = () => document.querySelector('.tr-letters')!.textContent;
  const pick = (label: string) =>
    act(async () => void fireEvent.click(screen.getByRole('radio', { name: new RegExp(label) })));
  const open = async () => {
    history.replaceState(null, '', '#sala');
    render(<Portal now={NOW} onLeave={() => undefined} />);
    await pick(near!.label);
    // Its files are read once, by the first flight.
    await act(async () => void (await import('../../src/teachers/home/school-map')));
  };

  it('goes over the school, and the page is of it once the camera leaves', async () => {
    const { subject } = other!;
    // One flight all the way, also to a class of another subject, whose school is another.
    Object.assign(other!, { subject: 'ciencias' });
    opened.mockClear();
    await open();
    expect(letters()).toBe(near!.label);
    await pick(other!.label);
    expect(school.flying).toMatchObject({
      way: 'across',
      from: { room: near!.room },
      to: { room: other!.room },
    });
    expect(letters()).toBe(near!.label);
    await act(async () => school.onTakeOff());
    expect(letters()).toBe(other!.label);
    await act(async () => school.onLanded());
    await vi.waitFor(() => expect(screen.queryByText('A escola')).toBeNull());
    expect(letters()).toBe(other!.label);
    expect(opened).toHaveBeenCalledTimes(1);
    Object.assign(other!, { subject });
  });
  it('has the class on the page whoever goes to another one, or to another page, on the way', async () => {
    await open();
    await pick(other!.label);
    await go('notas');
    expect(screen.getByRole('radio', { name: new RegExp(other!.label) }).ariaChecked).toBe('true');
    await go('sala');
    expect(letters()).toBe(other!.label);
    await pick(near!.label);
    await pick(other!.label);
    expect(screen.queryByText('A escola')).toBeNull();
    expect(letters()).toBe(other!.label);
  });
});
