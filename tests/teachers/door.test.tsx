// @vitest-environment jsdom
import { invented } from './invented-school';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const open = vi.fn(async () => undefined);
const forget = vi.fn(async () => undefined);
vi.mock('../../src/features/student-photos/photo-store-v1', () => ({
  openPhotoStoreV1: open,
  forgetPhotoStoreV1: forget,
}));
vi.mock('../../src/teachers/home/portal', () => ({ HomePortal: () => <p>Dentro</p> }));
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
  window.matchMedia = () => ({ matches: true, addEventListener: vi.fn() }) as never;
});
afterEach(cleanup);

it('opens with the photos this browser keeps for the teacher', async () => {
  await enter(Response.json(invented()));
  await screen.findByText('Dentro');
  expect(open).toHaveBeenCalledWith(invented().teacher.oid);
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
