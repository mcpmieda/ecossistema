import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { PhoneAppV1 } from '../../src/council-live/phone/phone-app-v1';
import type { CouncilLiveSeatV1 } from '../../shared/gradebook-contracts/council/council-live-v1';

const LOBBY: CouncilLiveSeatV1 = {
  phase: 'lobby',
  me: { name: 'PROFESSORA SINTETICA', votes: true },
  card: null,
  ballot: 'idle',
  mine: null,
  tally: null,
};
const OPEN: CouncilLiveSeatV1 = {
  ...LOBBY,
  phase: 'running',
  ballot: 'open',
  tally: { approve: 2, reject: 1, voted: 2, voters: 4 },
  card: {
    studentId: 7,
    classId: 3,
    year: 2026,
    classLabel: '6A',
    name: 'ALUNO SINTETICO UM',
    number: 4,
    situation: 'EM CONSELHO',
    photo: null,
    components: [
      { subject: 'MATEMATICA', mark: '4,5', below: true },
      { subject: 'HISTORIA', mark: '7,0', below: false },
    ],
    presence: '92,0%',
    absences: 16,
  },
};

type Answer = { status: number; body: unknown };
let answers: Record<string, (body: unknown) => Answer>;
const requests: { path: string; body: unknown }[] = [];

beforeEach(() => {
  requests.length = 0;
  // The live line never opens here: the tests drive the page through the requests.
  vi.stubGlobal(
    'WebSocket',
    class {
      send() {}
      close() {}
    },
  );
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init?: RequestInit) => {
      const path = url.replace('/api/council-live/', '');
      const body = init?.body ? JSON.parse(String(init.body)) : undefined;
      requests.push({ path, body });
      const answer = answers[path]?.(body) ?? { status: 500, body: null };
      return new Response(JSON.stringify(answer.body), { status: answer.status });
    }),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  location.hash = '';
});

it('joins with the code of the link once the vote choice is made', async () => {
  location.hash = '#ABC234';
  answers = {
    seat: () => ({ status: 401, body: { state: 'not-authorized' } }),
    join: () => ({ status: 200, body: { state: 'ready', seat: LOBBY } }),
  };
  const user = userEvent.setup();
  render(<PhoneAppV1 />);

  await user.type(await screen.findByLabelText('Seu nome'), 'Professora Sintetica');
  expect(screen.queryByLabelText('Código da reunião')).toBeNull();
  const enter = screen.getByRole('button', { name: 'Entrar' });
  expect(enter).toHaveProperty('disabled', true);
  await user.click(screen.getByRole('radio', { name: 'Vou votar' }));
  expect(enter).toHaveProperty('disabled', false);
  await user.click(enter);

  expect(await screen.findByText('Você está na sala')).toBeTruthy();
  expect(requests.find((request) => request.path === 'join')?.body).toEqual({
    code: 'ABC234',
    name: 'Professora Sintetica',
    votes: true,
  });
});

it('shows the student with the mark below and lets a voter change the vote', async () => {
  let seat = OPEN;
  answers = {
    seat: () => ({ status: 200, body: { state: 'ready', seat } }),
    vote: (body) => {
      seat = { ...seat, mine: (body as { choice: 'approve' | 'reject' }).choice };
      return { status: 200, body: { state: 'ready', seat } };
    },
  };
  const user = userEvent.setup();
  render(<PhoneAppV1 />);

  expect(await screen.findByText('ALUNO SINTETICO UM')).toBeTruthy();
  expect(screen.getByText('4,5').closest('li')?.className).toBe('is-below');
  expect(screen.getByText('7,0').closest('li')?.className).toBe('');
  expect(screen.getByText('(abaixo do mínimo)', { exact: false })).toBeTruthy();

  await user.click(screen.getByRole('radio', { name: 'Aprovar' }));
  await waitFor(() =>
    expect(
      screen.getByRole('radio', { name: /^Aprovar/u }).closest('label')?.textContent,
    ).toContain('Seu voto'),
  );
  await user.click(screen.getByRole('radio', { name: 'Reprovar' }));
  await waitFor(() =>
    expect(
      screen.getByRole('radio', { name: /^Reprovar/u }).closest('label')?.textContent,
    ).toContain('Seu voto'),
  );
  expect(requests.filter((request) => request.path === 'vote').map((r) => r.body)).toEqual([
    { studentId: 7, choice: 'approve' },
    { studentId: 7, choice: 'reject' },
  ]);
});

it('shows the counts as they go, and the result once closed', async () => {
  answers = {
    seat: () => ({
      status: 200,
      body: { state: 'ready', seat: { ...OPEN, me: { ...OPEN.me, votes: false } } },
    }),
  };
  render(<PhoneAppV1 />);
  expect(await screen.findByText('2 de 4 votaram')).toBeTruthy();
  cleanup();

  answers = {
    seat: () => ({
      status: 200,
      body: {
        state: 'ready',
        seat: { ...OPEN, ballot: 'closed', mine: 'reject', tally: { ...OPEN.tally!, voted: 4 } },
      },
    }),
  };
  render(<PhoneAppV1 />);
  expect((await screen.findByRole('status')).textContent).toBe('Aprovado2 × 1');
  expect(screen.getByText('Seu voto: Reprovar')).toBeTruthy();
});

it('shows the vote without buttons to who only follows', async () => {
  answers = {
    seat: () => ({
      status: 200,
      body: { state: 'ready', seat: { ...OPEN, me: { ...OPEN.me, votes: false } } },
    }),
  };
  render(<PhoneAppV1 />);

  expect(await screen.findByText('Votação aberta')).toBeTruthy();
  expect(screen.queryByRole('radio', { name: 'Aprovar' })).toBeNull();
});
