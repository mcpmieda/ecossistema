// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { memoryCouncilRoomsV1 } from '../../server/gradebook/council-live/memory-rooms-v1';
import {
  chairV1,
  createRoomV1,
  endV1,
  joinRoomV1,
  startV1,
  type RoomV1,
} from '../../server/gradebook/council-live/room-state-v1';
import { COUNCIL_LIVE_CHAIRS_V1 } from '../../shared/gradebook-contracts/council/council-live-v1';
import { RoomSceneV1 } from '../../src/council-live/phone/phone-room-v1';

// Another chair of the waiting room, pressed on the phone: who may take which, and the walk to it
// on every screen.

const changed = (room: RoomV1 | string): RoomV1 => {
  if (typeof room === 'string') throw new Error(room);
  return room;
};
const roomOf = (count: number) => {
  let room = createRoomV1('ABC234', 'school', 0, 2026);
  for (let n = 0; n < count; n++)
    room = changed(
      joinRoomV1(
        room,
        { name: `Pessoa ${n}`, role: 'teacher' },
        { id: `s${n}`, secret: 'x' },
        new Set(),
      ),
    );
  return room;
};
const chairOf = (room: RoomV1, id: string) => room.seats.find((seat) => seat.id === id)?.chair;

describe('the chairs in the room', () => {
  it('gives a free chair, and the one left is free for someone else', () => {
    const room = roomOf(2);
    const left = chairOf(room, 's0')!;
    const moved = changed(chairV1(room, 's0', 21));
    expect(chairOf(moved, 's0')).toBe(21);
    expect(chairOf(changed(chairV1(moved, 's1', left)), 's1')).toBe(left);
  });
  it('keeps everyone where they are when the chair is taken', () => {
    const room = roomOf(2);
    expect(chairV1(room, 's0', chairOf(room, 's1')!)).toBe('invalid-request');
  });
  it('takes the own chair again as no change', () => {
    const room = roomOf(1);
    expect(chairOf(changed(chairV1(room, 's0', chairOf(room, 's0')!)), 's0')).toBe(
      chairOf(room, 's0'),
    );
  });
  it('seats who was standing once a chair is free', () => {
    const full = roomOf(COUNCIL_LIVE_CHAIRS_V1.length + 1);
    const standing = `s${COUNCIL_LIVE_CHAIRS_V1.length}`;
    expect(chairOf(full, standing)).toBeNull();
    expect(chairV1(full, standing, 0)).toBe('invalid-request');
    const free = chairOf(full, 's0')!;
    const room = { ...full, seats: full.seats.filter((seat) => seat.id !== 's0') };
    expect(chairOf(changed(chairV1(room, standing, free)), standing)).toBe(free);
  });
  it('stops with the first student, after the end and for who is not there', () => {
    const room = changed(startV1(roomOf(1)));
    expect(chairOf(changed(chairV1(room, 's0', 21)), 's0')).toBe(21);
    expect(chairV1({ ...room, card: {} as never }, 's0', 21)).toBe('invalid-request');
    expect(chairV1(endV1(room), 's0', 21)).toBe('ended');
    expect(chairV1(room, 'other', 21)).toBe('not-found');
  });
  it('gives one chair to one of two phones pressing it at once, and refuses what is no chair', async () => {
    const room = memoryCouncilRoomsV1().get('room');
    const post = (path: string, body: unknown, token = '') =>
      room.fetch(`https://room${path}`, {
        method: 'POST',
        headers: { 'x-council-seat': token },
        body: JSON.stringify(body),
      });
    await post('/create', { code: 'ABC234', owner: 'school', year: 2026 });
    const join = async (name: string) =>
      ((await (await post('/join', { name, role: 'teacher' })).json()) as { token: string }).token;
    const [ana, bia] = [await join('Ana'), await join('Bia')];
    const answers = await Promise.all([
      post('/chair', { chair: 21 }, ana),
      post('/chair', { chair: 21 }, bia),
    ]);
    expect(answers.map((answer) => answer.status).sort()).toEqual([200, 409]);
    expect((await post('/chair', { chair: 22 }, ana)).status).toBe(409);
    expect((await post('/chair', { chair: 20 }, 'x.y')).status).toBe(401);
  });
});

type PersonV1 = Parameters<typeof RoomSceneV1>[0]['people'][number];
const person = (name: string, look: number, chair: number | null, me = false): PersonV1 => ({
  name,
  role: 'teacher',
  look,
  chair,
  me,
});
let still = false;
const walkers = () =>
  [...document.querySelectorAll('.ph-room__walker')].map((node) => node.textContent);
/** Names on the chairs (who walks is not on one). */
const seated = () =>
  [...document.querySelectorAll('.ph-room__tag')]
    .filter((node) => !node.closest('.ph-room__walker'))
    .map((node) => node.textContent);
const free = () => screen.queryAllByRole('button', { name: /^Sentar na fileira/u });
const pass = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));

describe('the walk to another chair', () => {
  beforeEach(() => {
    still = false;
    vi.useFakeTimers();
    vi.stubGlobal('matchMedia', () => ({ matches: still }));
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });
  const scene = (people: readonly PersonV1[], props: Record<string, unknown> = {}) => (
    <RoomSceneV1 people={people} year={2026} {...props} />
  );

  it('walks on every screen and sits on the new chair', async () => {
    const view = render(scene([person('Ana', 0, 3), person('Bia', 1, 10)]));
    expect(seated()).toEqual(['Ana', 'Bia']);
    view.rerender(scene([person('Ana', 0, 21), person('Bia', 1, 10)]));
    expect(walkers()).toEqual(['Ana']);
    expect(seated()).toEqual(['Bia']);
    await pass(2500);
    expect(walkers()).toEqual([]);
    expect(seated()).toEqual(['Bia', 'Ana']);
  });
  it('goes on to the last chair chosen while walking, and back to the first one', async () => {
    const view = render(scene([person('Ana', 0, 0)]));
    for (const chair of [21, 7, 0]) view.rerender(scene([person('Ana', 0, chair)]));
    expect(walkers()).toEqual(['Ana']);
    await pass(2400);
    expect(walkers()).toEqual(['Ana']);
    await pass(2400);
    expect(walkers()).toEqual([]);
    expect(seated()).toEqual(['Ana']);
  });
  it('lets one take the chair another is leaving, both walking', async () => {
    const view = render(scene([person('Ana', 0, 3), person('Bia', 1, 10)]));
    view.rerender(scene([person('Ana', 0, 21), person('Bia', 1, 3)]));
    expect(walkers().sort()).toEqual(['Ana', 'Bia']);
    await pass(2500);
    expect(seated().sort()).toEqual(['Ana', 'Bia']);
  });
  it('forgets who leaves on the way, and walks in again who comes back at once', async () => {
    const view = render(scene([person('Ana', 0, 3)]));
    view.rerender(scene([person('Ana', 0, 21)]));
    view.rerender(scene([]));
    expect(walkers()).toEqual([]);
    view.rerender(scene([person('Ana', 0, 3)]));
    await pass(2500);
    // The walk before ended meanwhile: the one from the door goes on.
    expect(walkers()).toEqual(['Ana']);
    expect(seated()).toEqual([]);
    await pass(500);
    expect(walkers()).toEqual([]);
    expect(seated()).toEqual(['Ana']);
  });
  it('sits on the chair chosen while still waiting at the door', async () => {
    const view = render(scene([]));
    view.rerender(scene([person('Ana', 0, 3), person('Bia', 1, 10)]));
    expect(walkers()).toEqual(['Ana']);
    view.rerender(scene([person('Ana', 0, 3), person('Bia', 1, 21)]));
    expect(seated()).toEqual([]);
    await pass(500);
    expect(walkers().sort()).toEqual(['Ana', 'Bia']);
    await pass(3000);
    expect(walkers()).toEqual([]);
    expect(seated()).toEqual(['Ana', 'Bia']);
  });
  it('walks in who had no chair when they take one', () => {
    const view = render(scene([person('Ana', 0, null)]));
    expect(seated()).toEqual(['+1']);
    view.rerender(scene([person('Ana', 0, 3)]));
    expect(walkers()).toEqual(['Ana']);
    expect(seated()).toEqual([]);
  });
  it('is at once for whoever asks for less motion', () => {
    still = true;
    const view = render(scene([person('Ana', 0, 3)]));
    view.rerender(scene([person('Ana', 0, 21)]));
    expect(walkers()).toEqual([]);
    expect(seated()).toEqual(['Ana']);
  });

  it('presses only a free chair, and only once seated', async () => {
    const onChair = vi.fn();
    const people = (mine: number) => [person('Ana', 0, mine, true), person('Bia', 1, 10)];
    const view = render(scene(people(3), { onChair, entering: true }));
    // Walking in from the door.
    expect(walkers()).toEqual(['Você']);
    expect(free()).toEqual([]);
    await pass(3000);
    expect(seated().sort()).toEqual(['Bia', 'Você']);
    expect(free()).toHaveLength(COUNCIL_LIVE_CHAIRS_V1.length - 2);
    fireEvent.click(free()[0]!);
    fireEvent.keyDown(free().at(-1)!, { key: 'Enter' });
    fireEvent.keyDown(free()[0]!, { key: 'a' });
    expect(onChair.mock.calls).toEqual([[0], [21]]);
    // Each called by its row and place.
    expect(free()[0]!.getAttribute('aria-label')).toBe('Sentar na fileira 1, cadeira 1');
    expect(free().at(-1)!.getAttribute('aria-label')).toBe('Sentar na fileira 3, cadeira 7');
    view.rerender(scene(people(21), { onChair }));
    expect(walkers()).toEqual(['Você']);
    expect(free()).toEqual([]);
    await pass(2500);
    expect(free()).toHaveLength(COUNCIL_LIVE_CHAIRS_V1.length - 2);
  });
  it('has no chair to press on the Centro, nor a walk on a page opened again', () => {
    render(scene([person('Ana', 0, 3, true)]));
    expect(walkers()).toEqual([]);
    expect(free()).toEqual([]);
    expect(screen.getByRole('img', { name: '1 pessoa na sala' })).toBeTruthy();
  });
});
