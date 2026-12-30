// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { LockSignInResultV1 } from '../shared/platform-lock-v1';
import { forgetPasswordV1 } from '../src/platform/password-kept-v1';
import { PASSWORD_CHANNEL_V1, usePasswordV1 } from '../src/platform/password-window-v1';
import { passwordWindowV1, tellPasswordV1 } from './support/lock-window-v1';

/** #1744: the password typed at Microsoft, in a small window over the Centro. */
const MICROSOFT = 'https://microsoft.example/';
let asked: (string | null)[];
let answers: (string | null)[];
let authorizeUrl: string | null;

function Screen({ act = null }: Readonly<{ act?: string | null }>) {
  const { ask, dialog } = usePasswordV1();
  return (
    <>
      <button onClick={() => void ask(act).then((answer) => answers.push(answer))}>Mudar</button>
      {dialog}
    </>
  );
}

beforeEach(() => {
  asked = [];
  answers = [];
  authorizeUrl = MICROSOFT;
  window.sessionStorage.clear();
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      asked.push((JSON.parse(String(init?.body)) as { act: string | null }).act);
      return Response.json({ contractVersion: 1, state: 'ok', operation: 'sign-in', authorizeUrl });
    }),
  );
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const press = async (times = 1) => {
  const before = answers.length;
  await userEvent.click(screen.getByRole('button', { name: 'Mudar' }));
  await waitFor(() => expect(answers).toHaveLength(before + times));
};

it('opens Microsoft once for ten minutes of ordinary changes, and again when it no longer serves', async () => {
  const password = passwordWindowV1();
  render(<Screen />);
  await press();
  await press();
  expect(answers).toEqual([null, null]);
  expect(password.open).toHaveBeenCalledTimes(1);
  expect(password.went).toEqual([MICROSOFT]);
  expect(password.close).toHaveBeenCalled();
  // The server refused it: the next change asks.
  forgetPasswordV1();
  await press();
  expect(password.open).toHaveBeenCalledTimes(2);
  vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + 600_000 });
  await press();
  vi.useRealTimers();
  expect(password.open).toHaveBeenCalledTimes(3);
});

it('a change of its own always asks, and says which', async () => {
  const password = passwordWindowV1();
  render(<Screen act="delete:x" />);
  await press();
  await press();
  expect(asked).toEqual(['delete:x', 'delete:x']);
  expect(password.open).toHaveBeenCalledTimes(2);
});

it('says why it was not confirmed, and that nothing changed', async () => {
  const told: Record<string, string> = {
    cancelado: 'Senha não confirmada: nada mudou.',
    recusado: 'A Microsoft não confirmou que é você: nada mudou.',
    falhou: 'Não foi possível confirmar sua senha. Tente de novo.',
  };
  render(<Screen />);
  for (const [result, text] of Object.entries(told)) {
    passwordWindowV1(result as LockSignInResultV1);
    await press();
    expect(answers.at(-1)).toBe(text);
  }
  // Giving up on the page does the same, and closes the small window.
  const password = passwordWindowV1(null);
  await userEvent.click(screen.getByRole('button', { name: 'Mudar' }));
  await userEvent.click(await screen.findByRole('button', { name: 'Cancelar' }));
  await waitFor(() => expect(answers.at(-1)).toBe(told.cancelado));
  expect(password.close).toHaveBeenCalled();
});

it('a browser that held the window back leaves a button to open it', async () => {
  const open = vi.spyOn(window, 'open').mockReturnValue(null);
  render(<Screen />);
  await userEvent.click(screen.getByRole('button', { name: 'Mudar' }));
  await userEvent.click(await screen.findByRole('button', { name: 'Abrir a janela' }));
  expect(open.mock.calls.at(-1)![0]).toBe(MICROSOFT);
  tellPasswordV1('confirmado');
  await waitFor(() => expect(answers).toEqual([null]));
});

it('no window stays open when the password of another tab still serves', async () => {
  authorizeUrl = null;
  const password = passwordWindowV1();
  render(<Screen />);
  await press();
  expect(answers).toEqual([null]);
  expect(password.went).toEqual([]);
  expect(password.close).toHaveBeenCalled();
});

it('the page the small window ends on is there, and speaks on the same channel', () => {
  const page = readFileSync('public/senha-confirmada.html', 'utf8');
  expect(page).toContain('<script src="/senha-confirmada.js">');
  const script = readFileSync('public/senha-confirmada.js', 'utf8');
  expect(script).toContain(`new BroadcastChannel('${PASSWORD_CHANNEL_V1}')`);
  const server = readFileSync('server/platform/lock/lock-sign-in-v1.ts', 'utf8');
  expect(server).toContain("returnTo: '/senha-confirmada#'");
});
