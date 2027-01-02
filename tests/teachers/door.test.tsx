// @vitest-environment jsdom
import { invented } from './invented-school';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const open = vi.fn(async () => undefined);
const forget = vi.fn(async () => undefined);
vi.mock('../../src/features/student-photos/photo-store-v1', () => ({
  openPhotoStoreV1: open,
  forgetPhotoStoreV1: forget,
}));
/** What the browser says of the pages when it does not open them. */
let unread: Error | null = null;
vi.mock('../../src/teachers/home/portal', () => ({
  get HomePortal() {
    if (unread) throw unread;
    return () => <p>Dentro</p>;
  },
}));
vi.mock('../../src/teachers/home/robot/scene', () => ({ mountRobot: () => ({}) }));
vi.mock('../../src/teachers/home/robot/robot', () => ({ Robot: () => null }));

const enter = async (answer: Response | typeof fetch) => {
  globalThis.fetch = typeof answer === 'function' ? answer : async () => answer;
  // The page asks who this is once: each test is another page.
  vi.resetModules();
  const { TeachersApp } = await import('../../src/teachers/app');
  render(
    <TeachersApp
      {...{ now: 530, date: new Date('2027-03-10T08:50:00') }}
      onSignIn={() => undefined}
      onLeave={() => undefined}
    />,
  );
};
beforeEach(() => {
  history.replaceState(null, '', '/professores');
  localStorage.clear();
  sessionStorage.clear();
  vi.clearAllMocks();
  unread = null;
  window.matchMedia = () => ({ matches: true, addEventListener: vi.fn() }) as never;
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('opens with the photos this browser keeps for the teacher', async () => {
  await enter(Response.json(invented()));
  await screen.findByText('Dentro');
  expect(open).toHaveBeenCalledWith(invented().teacher.oid);
});
it('knocks again while the school does not answer, and tells only after that', async () => {
  vi.useFakeTimers();
  const school = vi.fn(async () => new Response(null, { status: 503 }));
  school.mockRejectedValueOnce(new TypeError('Failed to fetch'));
  await enter(school as unknown as typeof fetch);
  await act(() => vi.advanceTimersByTimeAsync(3000));
  expect(school).toHaveBeenCalledTimes(2);
  expect(screen.queryByText(/Não deu para abrir/u)).toBeNull();
  school.mockResolvedValueOnce(Response.json(invented()));
  await act(() => vi.advanceTimersByTimeAsync(400));
  expect(screen.getByText('Dentro')).toBeTruthy();
  cleanup();
  await enter(school as unknown as typeof fetch);
  await act(() => vi.advanceTimersByTimeAsync(3400));
  expect(screen.getByText(/Não deu para abrir/u)).toBeTruthy();
});
it('blames the phone, and not the internet, when it is too old to read the pages', async () => {
  unread = new SyntaxError('Invalid regular expression: invalid group specifier name');
  await enter(Response.json(invented()));
  await screen.findByText(/Ajustes › Geral › Atualização de Software/u);
  expect(screen.queryByText(/internet/u)).toBeNull();
  cleanup();
  // As Safari says that the pages did not come.
  unread = new TypeError('Importing a module script failed.');
  await enter(Response.json(invented()));
  await screen.findByText(/Confira a internet/u);
});
it('keeps no photo for a teacher whose place the administration takes', async () => {
  history.replaceState(null, '', '/professores?professor=outra-pessoa');
  await enter(Response.json(invented()));
  await screen.findByText('Dentro');
  expect(open).not.toHaveBeenCalled();
});
it.each([401, 403])(
  'erases them once the person may not see them any more (%i)',
  async (status) => {
    await enter(new Response(null, { status }));
    await screen.findByRole('button', { name: /Entrar com a conta/u });
    await vi.waitFor(() => expect(forget).toHaveBeenCalled());
    expect(open).not.toHaveBeenCalled();
  },
);

it('goes to the test year that is open to who the school does not let in, and back once it closes', async () => {
  const closed = (testWeeks: number | null) =>
    Response.json({ state: 'closed', testWeeks }, { status: 403 });
  await enter(closed(15));
  await vi.waitFor(() => expect(location.search).toBe('?teste=15'));
  expect(forget).not.toHaveBeenCalled();
  cleanup();
  await enter(closed(null));
  await vi.waitFor(() => expect(location.search).toBe(''));
  cleanup();
  await enter(closed(null));
  await screen.findByText(/ainda não foi liberado/u);
});

it('closes first the account that somebody left without internet, and opens to nobody before it', async () => {
  const { signOut } = await import('../../src/teachers/session');
  globalThis.fetch = async () => {
    throw new TypeError('offline');
  };
  expect(await signOut()).toBe(false);
  // Still without an answer: the account is open in this browser, and the portal is not.
  const asked: string[] = [];
  const school = (isClosed: boolean) =>
    (async (address, options) => {
      asked.push(`${options?.method ?? 'GET'} ${String(address).split('?')[0]}`);
      if (options?.method !== 'POST') return Response.json(invented());
      return new Response(null, { status: isClosed ? 200 : 503 });
    }) as typeof fetch;
  await enter(school(false));
  await screen.findByText(/Não deu para abrir agora/u);
  expect(asked).toEqual(['POST /auth/logout']);
  cleanup();
  await enter(school(true));
  await screen.findByText('Dentro');
  expect(asked.slice(1)).toEqual(['POST /auth/logout', 'GET /api/gradebook/teachers-portal']);
  // Once closed, the next one who comes in stays in.
  cleanup();
  await enter(school(true));
  await screen.findByText('Dentro');
  expect(asked.slice(3)).toEqual(['GET /api/gradebook/teachers-portal']);
});
it('changes the year without the door, and leaves the one it opens on out of the address', async () => {
  const { openYear } = await import('../../src/teachers/session');
  const { openSchool } = await import('../../src/teachers/school');
  openSchool(invented({ years: [2027, 2026] }));
  const assign = vi.fn();
  const page = { pathname: '/professores', search: '?professor=a', hash: '#notas', assign };
  vi.stubGlobal('location', page);
  openYear(2026);
  expect(assign).toHaveBeenLastCalledWith('/professores?professor=a&ano=2026#notas');
  Object.assign(page, { search: '?ano=2026' });
  openYear(2027);
  expect(assign).toHaveBeenLastCalledWith('/professores#notas');
  vi.unstubAllGlobals();
  // The page that opens with it waits with its number.
  let answer: (portal: Response) => void = () => undefined;
  await enter((() => new Promise((done) => (answer = done))) as typeof fetch);
  expect(screen.getByText('2027')).toBeTruthy();
  expect(screen.queryByRole('button', { name: /Entrar com a conta/u })).toBeNull();
  answer(Response.json(invented()));
  await screen.findByText('Dentro');
  // Only that one: opened again, the portal has its door.
  cleanup();
  await enter(new Response(null, { status: 401 }));
  await screen.findByRole('button', { name: /Entrar com a conta/u });
  expect(screen.queryByText('2027')).toBeNull();
});
it('gives place to the door by itself once the account is closed, and not for a school out of reach', async () => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
  history.replaceState(null, '', '/professores?ano=2026');
  // Grades that were typed, or that the robot has waiting: they stay for when the person comes in again.
  localStorage.setItem('portal-do-professor-robo pessoa', 'notas');
  let status = 0;
  const asked: string[] = [];
  await enter((async (address) => {
    if (!String(address).includes('presente')) return Response.json(invented());
    asked.push(String(address));
    if (!status) throw new TypeError('offline');
    return Response.json({ state: 'in', way: 'claude' }, { status });
  }) as typeof fetch);
  await screen.findByText('Dentro');
  const { SCHOOL } = await import('../../src/teachers/school');
  const ways: string[] = [];
  for (status of [0, 200, 503]) {
    await act(() => vi.advanceTimersByTimeAsync(30_000));
    ways.push(SCHOOL.assistant.way);
  }
  // Who understands the robot changes with the page open.
  expect(ways).toEqual(['both', 'claude', 'claude']);
  expect(asked).toEqual(new Array(3).fill('/api/gradebook/teachers-portal?presente=1&ano=2026'));
  expect(screen.getByText('Dentro')).toBeTruthy();
  expect(forget).not.toHaveBeenCalled();
  status = 401;
  // Back on the page it does not wait for the next time.
  document.dispatchEvent(new Event('visibilitychange'));
  await screen.findByRole('button', { name: /Entrar com a conta/u });
  expect(screen.queryByText('Dentro')).toBeNull();
  expect(forget).toHaveBeenCalledOnce();
  expect(localStorage.getItem('portal-do-professor-robo pessoa')).toBe('notas');
  // Whoever is at the door is asked nothing.
  await act(() => vi.advanceTimersByTimeAsync(60_000));
  expect(asked).toHaveLength(4);
});
it('comes back from the sign-in to the place of the same teacher', async () => {
  const { backInPlace } = await import('../../src/teachers/session');
  sessionStorage.setItem('portal-do-professor no lugar de', 'outra-pessoa');
  history.replaceState(null, '', '/professores?authError=1#notas');
  backInPlace();
  expect(location.search).toBe('?authError=1&professor=outra-pessoa');
  expect(location.hash).toBe('#notas');
  history.replaceState(null, '', '/professores');
  backInPlace();
  expect(location.search).toBe('');
});
it('goes, after the sign-in, to the page that was asked for before it', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  const { backInPlace, signIn } = await import('../../src/teachers/session');
  const assign = vi.fn();
  const askedFor = async (hash: string) => {
    vi.stubGlobal('location', { search: '', hash, assign });
    await signIn();
    vi.unstubAllGlobals();
    expect(assign).toHaveBeenLastCalledWith('/auth/login?para=professores');
    // The tab is another one by then: an Android closed it to make room for the sign-in.
    sessionStorage.clear();
  };
  const back = (address: string) => {
    history.replaceState(null, '', address);
    backInPlace();
    return location.pathname + location.search + location.hash;
  };
  await askedFor('#notas');
  expect(back('/professores')).toBe('/professores#notas');
  // Once: opened again, it is the portal's first page.
  expect(back('/professores')).toBe('/professores');
  await askedFor('#robo');
  expect(back('/professores?authError=1')).toBe('/professores?authError=1#robo');
  // Another was asked for meanwhile, or the sign-in was left halfway some time ago.
  await askedFor('#notas');
  expect(back('/professores#semana')).toBe('/professores#semana');
  await askedFor('#notas');
  vi.advanceTimersByTime(11 * 60_000);
  expect(back('/professores')).toBe('/professores');
});
