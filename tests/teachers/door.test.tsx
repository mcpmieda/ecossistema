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

const enter = async (answer: Response) => {
  globalThis.fetch = async () => answer;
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
