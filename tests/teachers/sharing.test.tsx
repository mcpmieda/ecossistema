// @vitest-environment jsdom
import { invented } from './invented-school';
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { TeachersPortalAnswerV1 } from '../../shared/teachers/portal-v1';
import { freeDesks, seatOf, useSeating } from '../../src/teachers/home/seating';
import { openSchool, SCHOOL } from '../../src/teachers/school';
import { PortalAwayError } from '../../src/teachers/server';

const sent: { id: string; seats: readonly (string | null)[] }[] = [];
/** Null while the school cannot be reached. */
let answer: TeachersPortalAnswerV1 | null;
let status: number;
vi.mock('../../src/teachers/server', async (original) => ({
  ...(await original<object>()),
  saveChange: async (change: (typeof sent)[number]) => {
    sent.push(change);
    if (!answer) throw new PortalAwayError(status);
    return answer;
  },
}));
const open = () => {
  const { result, rerender } = renderHook(() =>
    useSeating(SCHOOL.classes[0]!, SCHOOL.classes[0]!.students),
  );
  return { now: () => result.current, rerender };
};
const wait = (ms = 1000) => act(() => vi.advanceTimersByTimeAsync(ms));
/** The first student goes to the seat of the second. */
const share = async ({ now }: ReturnType<typeof open>) => {
  const [one, two] = SCHOOL.classes[0]!.students;
  act(() => now().onMove(one!.id, seatOf(now().arrangement, two!.id)));
  await wait();
  return one!.id;
};
const settle = ({ now }: ReturnType<typeof open>, id: string) => {
  const { arrangement, desks } = now();
  act(() =>
    now().onMove(
      id,
      freeDesks(arrangement.seats).find((seat) => seat !== desks.sheriff)!,
    ),
  );
};

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  openSchool(invented());
  sent.length = 0;
  answer = { state: 'saved' };
  status = 503;
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it('goes to the school only when each one has a seat, all at once', async () => {
  const page = open();
  const before = page.now().seating;
  const id = await share(page);
  expect(sent).toEqual([]);
  // The other pages, and the other teachers, have the map as it was.
  expect(page.now().seating).toEqual(before);
  settle(page, id);
  await wait();
  expect(sent).toHaveLength(1);
  expect(sent[0]!.seats).toEqual(page.now().arrangement.seats);
  expect(localStorage).toHaveLength(0);
});
it('is undone, and put in order, with a seat still shared', async () => {
  const page = open();
  const before = page.now().arrangement;
  await share(page);
  act(() => page.now().onUndo!());
  expect(page.now().arrangement).toEqual(before);
  await share(page);
  settle(page, SCHOOL.classes[0]!.students[3]!.id);
  expect(page.now().arrangement.sharing).toHaveLength(1);
  act(() => page.now().onAlphabetical!());
  await wait();
  expect(page.now().arrangement.sharing).toEqual([]);
  expect(sent).toHaveLength(1);
});
it('stays on the device through a page that closes', async () => {
  const id = await share(open());
  cleanup();
  const page = open();
  expect(page.now().arrangement.sharing).toMatchObject([{ id }]);
  settle(page, id);
  await wait();
  expect(sent).toHaveLength(1);
});
it('says that it could not go without internet, keeps it and sends it when it is back', async () => {
  answer = null;
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  const page = open();
  settle(page, SCHOOL.classes[0]!.students[0]!.id);
  await wait();
  expect(page.now().trouble).toMatch(/^Sem internet: o mapa está guardado neste aparelho/u);
  cleanup();
  answer = { state: 'saved' };
  const again = open();
  await wait(0);
  expect(sent).toHaveLength(2);
  expect(sent[1]!.seats).toEqual(sent[0]!.seats);
  expect(again.now().trouble).toBeNull();
  expect(localStorage).toHaveLength(0);
});
it.each([
  [429, /^Muita coisa ao mesmo tempo: .*vai sozinho/u],
  [503, /^A escola não respondeu: .*vai sozinho/u],
])('goes again by itself when the school could not take it (%s)', async (why, told) => {
  answer = null;
  status = why;
  const page = open();
  settle(page, SCHOOL.classes[0]!.students[0]!.id);
  await wait();
  expect(page.now().trouble).toMatch(told);
  answer = { state: 'saved' };
  await wait(20_000);
  expect(sent).toHaveLength(2);
  expect(page.now().trouble).toBeNull();
  expect(localStorage).toHaveLength(0);
  await wait(60_000);
  expect(sent).toHaveLength(2);
});
it('does not go again from a page that closed', async () => {
  answer = null;
  settle(open(), SCHOOL.classes[0]!.students[0]!.id);
  await wait();
  cleanup();
  await wait(60_000);
  expect(sent).toHaveLength(1);
  expect(localStorage).toHaveLength(1);
});
it('never goes over what somebody else arranged meanwhile, and says so', async () => {
  const page = open();
  await share(page);
  const [group] = SCHOOL.classes;
  const theirs = [group!.students[5]!.id];
  for (const one of SCHOOL.classes) if (one.classId === group!.classId) one.seats = theirs;
  page.rerender();
  expect(page.now().arrangement.sharing).toEqual([]);
  expect(page.now().seating[0]).toBe(theirs[0]);
  expect(page.now().trouble).toMatch(/mudou em outro lugar/u);
  expect(localStorage).toHaveLength(0);
});
