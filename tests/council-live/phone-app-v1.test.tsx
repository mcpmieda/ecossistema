import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { PhoneAppV1 } from '../../src/council-live/phone/phone-app-v1';
import type { CouncilLiveSeatV1 } from '../../shared/gradebook-contracts/council/council-live-v1';

const LOBBY: CouncilLiveSeatV1 = {
  code: 'ABC234',
  revision: 1,
  phase: 'lobby',
  me: { name: 'PROFESSORA SINTETICA', role: 'teacher' },
  card: null,
  ballot: 'idle',
  mine: null,
  voted: 0,
  voters: 0,
  result: null,
  tiebreak: null,
};
const OPEN: CouncilLiveSeatV1 = {
  ...LOBBY,
  phase: 'running',
  ballot: 'open',
  voted: 2,
  voters: 4,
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
  vi.stubGlobal('scrollTo', () => undefined);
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
  localStorage.clear();
});

it('joins with the code of the link once the role is chosen, and remembers them', async () => {
  location.hash = '#ABC234';
  answers = {
    seat: () => ({ status: 401, body: { state: 'not-authorized' } }),
    // The room takes the name and role as typed.
    join: (body) => {
      const { name, role } = body as { name: string; role: 'teacher' | 'director' | 'observer' };
      return { status: 200, body: { state: 'ready', seat: { ...LOBBY, me: { name, role } } } };
    },
  };
  const user = userEvent.setup();
  render(<PhoneAppV1 />);

  await user.type(await screen.findByLabelText('Seu nome'), 'Professora Sintetica');
  expect(screen.queryByLabelText('Código da reunião')).toBeNull();
  const enter = screen.getByRole('button', { name: 'Entrar' });
  expect(enter).toHaveProperty('disabled', true);
  await user.click(screen.getByRole('radio', { name: 'Sou diretor' }));
  expect(enter).toHaveProperty('disabled', false);
  await user.click(enter);

  expect(await screen.findByText('Você está na sala')).toBeTruthy();
  expect(requests.find((request) => request.path === 'join')?.body).toEqual({
    code: 'ABC234',
    name: 'Professora Sintetica',
    role: 'director',
  });
  // The next meeting asks only for the tap.
  cleanup();
  render(<PhoneAppV1 />);
  expect(await screen.findByDisplayValue('Professora Sintetica')).toBeTruthy();
  expect(screen.getByRole('radio', { name: 'Sou diretor' })).toHaveProperty('checked', true);
});

it('leaves the seat of another room only when entering the one of the link', async () => {
  location.hash = '#XYZ789';
  answers = {
    seat: () => ({ status: 200, body: { state: 'ready', seat: OPEN } }),
    leave: () => ({ status: 200, body: {} }),
    join: () => ({ status: 200, body: { state: 'ready', seat: { ...LOBBY, code: 'XYZ789' } } }),
  };
  const user = userEvent.setup();
  render(<PhoneAppV1 />);
  await user.type(await screen.findByLabelText('Seu nome'), 'Professora Sintetica');
  // A link alone takes nobody out.
  expect(requests.some((request) => request.path === 'leave')).toBe(false);
  await user.click(screen.getByRole('radio', { name: 'Sou professor' }));
  await user.click(screen.getByRole('button', { name: 'Entrar' }));
  expect(await screen.findByText('Você está na sala')).toBeTruthy();
  expect(requests.map((request) => request.path).filter((path) => path !== 'seat')).toEqual([
    'leave',
    'join',
  ]);
});

it('asks again when the network is not there yet, instead of the entry', async () => {
  let calls = 0;
  answers = {
    seat: () =>
      ++calls < 2
        ? { status: 503, body: null }
        : { status: 200, body: { state: 'ready', seat: OPEN } },
  };
  render(<PhoneAppV1 />);
  expect(await screen.findByText('ALUNO SINTETICO UM', {}, { timeout: 4_000 })).toBeTruthy();
  expect(screen.queryByLabelText('Seu nome')).toBeNull();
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

  await user.click(screen.getByRole('button', { name: 'Aprovar' }));
  await waitFor(() =>
    expect(screen.getByRole('button', { name: /^Aprovar/u }).textContent).toContain('Seu voto'),
  );
  await user.click(screen.getByRole('button', { name: /^Reprovar/u }));
  await waitFor(() =>
    expect(screen.getByRole('button', { name: /^Reprovar/u }).textContent).toContain('Seu voto'),
  );
  expect(requests.filter((request) => request.path === 'vote').map((r) => r.body)).toEqual([
    { classId: 3, studentId: 7, choice: 'approve' },
    { classId: 3, studentId: 7, choice: 'reject' },
  ]);
});

it('shows how many voted, and the result only once everyone sees it', async () => {
  answers = {
    seat: () => ({
      status: 200,
      body: { state: 'ready', seat: { ...OPEN, me: { ...OPEN.me, role: 'observer' } } },
    }),
  };
  render(<PhoneAppV1 />);
  expect(await screen.findByText('2 de 4 votaram')).toBeTruthy();
  expect(screen.queryByRole('status')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Aprovar' })).toBeNull();
  cleanup();

  answers = {
    seat: () => ({
      status: 200,
      body: {
        state: 'ready',
        seat: { ...OPEN, mine: 'reject', voted: 4, result: { approve: 3, reject: 1 } },
      },
    }),
  };
  render(<PhoneAppV1 />);
  expect((await screen.findByRole('status')).textContent).toBe('Aprovado3 × 1');
});

it('asks the director for the tie-break', async () => {
  answers = {
    seat: () => ({
      status: 200,
      body: {
        state: 'ready',
        seat: {
          ...OPEN,
          me: { ...OPEN.me, role: 'director' },
          mine: 'approve',
          voted: 4,
          result: { approve: 2, reject: 2 },
          tiebreak: 'ask',
        },
      },
    }),
    vote: () => ({ status: 200, body: { state: 'ready', seat: OPEN } }),
  };
  const user = userEvent.setup();
  render(<PhoneAppV1 />);
  expect((await screen.findByRole('status')).textContent).toBe('Empate2 × 2');
  await user.click(screen.getByRole('button', { name: 'Reprovar' }));
  await waitFor(() =>
    expect(requests.find((request) => request.path === 'vote')?.body).toEqual({
      classId: 3,
      studentId: 7,
      choice: 'reject',
      tiebreak: true,
    }),
  );
});
