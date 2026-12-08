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
  year: 2026,
  people: [{ name: 'PROFESSORA', role: 'teacher', me: true }],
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

it('joins with the code of the link once the role is chosen, and remembers the role', async () => {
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

  expect(await screen.findByText('Aguardando o primeiro aluno')).toBeTruthy();
  expect(requests.find((request) => request.path === 'join')?.body).toEqual({
    code: 'ABC234',
    name: 'Professora Sintetica',
    role: 'director',
  });
  // The next meeting has the role ready.
  cleanup();
  render(<PhoneAppV1 />);
  expect(await screen.findByLabelText('Seu nome')).toBeTruthy();
  expect(screen.getByRole('radio', { name: 'Sou diretor' }).getAttribute('aria-checked')).toBe(
    'true',
  );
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
  expect(await screen.findByText('Aguardando o primeiro aluno')).toBeTruthy();
  expect(requests.map((request) => request.path).filter((path) => path !== 'seat')).toEqual([
    'leave',
    'join',
  ]);
});

it('draws who is in the room, by first name, with this phone as Você', async () => {
  answers = {
    seat: () => ({
      status: 200,
      body: {
        state: 'ready',
        seat: {
          ...LOBBY,
          people: [
            { name: 'Ana', role: 'teacher', me: false },
            { name: 'PROFESSORA', role: 'teacher', me: true },
            { name: 'Bruno', role: 'observer', me: false },
          ],
        },
      },
    }),
  };
  render(<PhoneAppV1 />);
  expect(await screen.findByText('Aguardando o primeiro aluno')).toBeTruthy();
  expect(screen.getByRole('img', { name: '3 pessoas na sala' })).toBeTruthy();
  for (const name of ['Ana', 'Bruno', 'Você']) expect(screen.getByText(name)).toBeTruthy();
  expect(screen.getByText('Conselho de Classe 2026')).toBeTruthy();
  expect(screen.getByText('Você vota')).toBeTruthy();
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
  // Below the minimum first, in their own group; every component opens its trimesters.
  expect(screen.getByText('4,5').closest('button')?.dataset.low).toBe('true');
  expect(screen.getByText('7,0').closest('button')?.dataset.low).toBeUndefined();
  expect(screen.getByRole('heading', { name: /Abaixo do mínimo/u })).toBeTruthy();

  await user.click(screen.getByRole('button', { name: 'Aprovar' }));
  await waitFor(() =>
    expect(screen.getByRole('button', { name: /^Aprovar/u }).textContent).toContain('seu voto'),
  );
  await user.click(screen.getByRole('button', { name: /^Reprovar/u }));
  await waitFor(() =>
    expect(screen.getByRole('button', { name: /^Reprovar/u }).textContent).toContain('seu voto'),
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
  expect(screen.getByText('Você acompanha esta votação')).toBeTruthy();
  expect(screen.queryByText('Decisão do Conselho', { exact: false })).toBeNull();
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
  expect(await screen.findByText('Decisão do Conselho · 4 votos')).toBeTruthy();
  expect(screen.getByText('Aprovado')).toBeTruthy();
  expect(screen.getByText('3 aprovar')).toBeTruthy();
  expect(screen.getByText('1 reprovar')).toBeTruthy();
  // The card takes the decision's colour, as on the Centro.
  expect(document.querySelector('.ph-deck__card')?.getAttribute('data-outcome')).toBe('approved');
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
  expect(await screen.findByText('Empate: escolha o desempate')).toBeTruthy();
  expect(screen.getByText('Empate')).toBeTruthy();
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

it('opens a component’s trimesters, one trimester’s assessments and the year day by day', async () => {
  const term = (mark: string) => ({
    mark,
    max: '30,0',
    rec: null,
    low: false,
    items: [{ label: 'Avaliação 1', max: '10,0', value: 'Não fez' }],
  });
  answers = {
    seat: () => ({
      status: 200,
      body: {
        state: 'ready',
        seat: {
          ...OPEN,
          card: {
            ...OPEN.card!,
            components: OPEN.card!.components.map((component) => ({
              ...component,
              terms: [term('20,0'), term('21,0'), term('22,0')],
            })),
            attendance: { first: '2026-03-02', days: 'osaj-' },
          },
        },
      },
    }),
  };
  const user = userEvent.setup();
  render(<PhoneAppV1 />);
  await user.click(await screen.findByRole('button', { name: /MATEMATICA/u }));
  expect(await screen.findByText('1º trimestre')).toBeTruthy();
  await user.click(screen.getByText('1º trimestre'));
  expect(await screen.findByText('1º trimestre · MATEMATICA')).toBeTruthy();
  expect(screen.getByText('Não fez', { exact: false })).toBeTruthy();
  await user.click(screen.getByRole('button', { name: 'Trimestres' }));
  expect(await screen.findByText('2º trimestre')).toBeTruthy();
  await user.click(screen.getByRole('button', { name: 'Fechar' }));
  await user.click(screen.getByRole('button', { name: /Frequência/u }));
  expect(await screen.findByText('Frequência do ano')).toBeTruthy();
  await user.click(screen.getByRole('button', { name: '3 de março: Faltou algumas aulas' }));
  expect(screen.getByText('terça, 3 de março', { exact: false })).toBeTruthy();
});

it('ends with what this phone saw decided', async () => {
  let seat: typeof OPEN = { ...OPEN, voted: 4, result: { approve: 3, reject: 1 } };
  answers = { seat: () => ({ status: 200, body: { state: 'ready', seat } }) };
  render(<PhoneAppV1 />);
  expect(await screen.findByText('Decisão do Conselho · 4 votos')).toBeTruthy();
  cleanup();
  seat = { ...seat, phase: 'ended' };
  render(<PhoneAppV1 />);
  expect(await screen.findByText('Reunião encerrada')).toBeTruthy();
});

it('lets a vice-director in as a voter', async () => {
  location.hash = '#ABC234';
  answers = {
    seat: () => ({ status: 401, body: { state: 'not-authorized' } }),
    join: (body) => {
      const { name, role } = body as { name: string; role: 'vice' };
      return { status: 200, body: { state: 'ready', seat: { ...LOBBY, me: { name, role } } } };
    },
  };
  const user = userEvent.setup();
  render(<PhoneAppV1 />);
  await user.type(await screen.findByLabelText('Seu nome'), 'Ana');
  await user.click(screen.getByRole('radio', { name: 'Sou vice-diretor' }));
  await user.click(screen.getByRole('button', { name: 'Entrar' }));
  expect(await screen.findByText('Aguardando o primeiro aluno')).toBeTruthy();
  expect(requests.find((request) => request.path === 'join')?.body).toEqual({
    code: 'ABC234',
    name: 'Ana',
    role: 'vice',
  });
  expect(screen.getByText('Você vota')).toBeTruthy();
});
