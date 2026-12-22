import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  ownBrowserLinkV1,
  PhoneAppV1,
  ReloadOnCrashV1,
} from '../../src/council-live/phone/phone-app-v1';
import { PersonFaceV1 } from '../../src/council-live/phone/phone-room-v1';
import type {
  CouncilLiveDecidedV1,
  CouncilLiveSeatV1,
} from '../../shared/gradebook-contracts/council/council-live-v1';

const LOBBY: CouncilLiveSeatV1 = {
  code: 'ABC234',
  revision: 1,
  phase: 'lobby',
  me: { name: 'Mariana Souza', role: 'teacher', look: 5, votes: true },
  card: null,
  ballot: 'idle',
  mine: null,
  voted: 0,
  voters: 0,
  year: 2026,
  people: [{ name: 'Mariana', role: 'teacher', look: 5, chair: 3, me: true }],
  result: null,
  tiebreak: null,
  tiebreakMine: false,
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
  },
};

type Answer = { status: number; body: unknown };
let answers: Record<string, (body: unknown) => Answer>;
const requests: { path: string; body: unknown }[] = [];

beforeEach(() => {
  requests.length = 0;
  // A phone in front of its owner: coming back to the page asks the room again.
  Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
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
    vi.fn(async (url: string | URL, init?: RequestInit) => {
      const path = String(url).replace(location.origin, '').replace('/api/council-live/', '');
      const body = init?.body ? JSON.parse(String(init.body)) : undefined;
      requests.push({ path, body });
      const answer = answers[path.split('?')[0]!]?.(body) ?? { status: 500, body: null };
      return new Response(JSON.stringify(answer.body), { status: answer.status });
    }),
  );
});
/** Brings the phone back to the page, which asks the room again (answered with the seat `set`
 * gives), and waits for the question; said again on each try, as the page may not be listening
 * yet right after it drew the seat. */
function wakerOf(set: (seat: CouncilLiveSeatV1) => void) {
  return async (next: CouncilLiveSeatV1) => {
    set(next);
    const asked = requests.length;
    await waitFor(
      () => {
        document.dispatchEvent(new Event('visibilitychange'));
        expect(requests.length).toBeGreaterThan(asked);
      },
      { timeout: 3_000 },
    );
  };
}

afterEach(() => {
  cleanup();
  Reflect.deleteProperty(document, 'visibilityState');
  Reflect.deleteProperty(document, 'startViewTransition');
  vi.unstubAllGlobals();
  location.hash = '';
  localStorage.clear();
});

/** The card behind the one on top at the left: the student before it. */
const BEFORE = '.ph-stage > .ph-deck:not([data-leaving]) > .ph-deck__behind[data-side="before"]';

it('joins with the code of the link once the role is chosen, and remembers the role', async () => {
  location.hash = '#ABC234';
  answers = {
    seat: () => ({ status: 401, body: { state: 'not-authorized' } }),
    // The room takes the name and role as typed.
    join: (body) => {
      const { name, role } = body as { name: string; role: 'teacher' | 'director' | 'observer' };
      return {
        status: 200,
        body: {
          state: 'ready',
          seat: { ...LOBBY, me: { name, role, look: 0, votes: role === 'teacher' } },
        },
      };
    },
  };
  const user = userEvent.setup();
  render(<PhoneAppV1 />);

  await user.type(await screen.findByLabelText('Seu nome'), 'Mariana Souza');
  expect(screen.queryByLabelText('Código da reunião')).toBeNull();
  const enter = screen.getByRole('button', { name: 'Entrar' });
  expect(enter).toHaveProperty('disabled', true);
  await user.click(screen.getByRole('radio', { name: /^Sou diretor/u }));
  expect(enter).toHaveProperty('disabled', false);
  await user.click(enter);

  expect(await screen.findByText('Aguardando o início da reunião')).toBeTruthy();
  expect(requests.find((request) => request.path === 'join')?.body).toEqual({
    code: 'ABC234',
    name: 'Mariana Souza',
    role: 'director',
    key: expect.stringMatching(/^[\w-]{22}$/u),
  });
  // The next meeting has the role ready.
  cleanup();
  render(<PhoneAppV1 />);
  expect(await screen.findByLabelText('Seu nome')).toBeTruthy();
  expect(screen.getByRole('radio', { name: /^Sou diretor/u })).toHaveProperty('checked', true);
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
  await user.type(await screen.findByLabelText('Seu nome'), 'Mariana Souza');
  // A link alone takes nobody out.
  expect(requests.some((request) => request.path === 'leave')).toBe(false);
  await user.click(screen.getByRole('radio', { name: /^Sou professor/u }));
  await user.click(screen.getByRole('button', { name: 'Entrar' }));
  expect(await screen.findByText('Aguardando o início da reunião')).toBeTruthy();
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
            { name: 'Ana', role: 'teacher', look: 0, chair: 3, me: false },
            { name: 'Mariana', role: 'teacher', look: 5, chair: 18, me: true },
            { name: 'Wwwwwwwwwwwww', role: 'observer', look: 1, chair: 10, me: false },
          ],
        },
      },
    }),
  };
  render(<PhoneAppV1 />);
  expect(await screen.findByText('Aguardando o início da reunião')).toBeTruthy();
  expect(screen.getByRole('group', { name: '3 pessoas na sala' })).toBeTruthy();
  // A name longer than the tag's room is cut, never reaching the next chair's.
  for (const name of ['Ana', 'Wwww…', 'Você']) expect(screen.getByText(name)).toBeTruthy();
  expect(screen.getByText('Conselho de Classe 2026')).toBeTruthy();
  expect(screen.getByText('Você vota')).toBeTruthy();
  // The picture on top is this person's figure in the room, drawn from the look the room gave.
  const face = (look: number) => render(<PersonFaceV1 look={look} />).container.innerHTML;
  const avatar = document.querySelector('.ph-me')?.innerHTML;
  expect(avatar).toBe(face(5));
  expect(avatar).not.toBe(face(6));
  expect(screen.getByText('Mariana Souza')).toBeTruthy();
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

it('votes or follows as the coordinator chose, over the profile', async () => {
  const seatOf = (seat: CouncilLiveSeatV1) => ({
    seat: () => ({ status: 200, body: { state: 'ready', seat } }),
  });
  // A teacher made to follow sees the vote without the buttons.
  answers = seatOf({ ...OPEN, me: { ...OPEN.me, votes: false } });
  render(<PhoneAppV1 />);
  expect(await screen.findByText('Você acompanha esta votação')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Aprovar' })).toBeNull();
  cleanup();
  // Someone who chose to follow, made a voter, gets them.
  answers = seatOf({ ...OPEN, me: { ...OPEN.me, role: 'observer', votes: true } });
  render(<PhoneAppV1 />);
  expect(await screen.findByRole('button', { name: 'Aprovar' })).toBeTruthy();
  cleanup();
  // In the waiting room the phone says what it does.
  answers = seatOf({ ...LOBBY, me: { ...LOBBY.me, votes: false } });
  render(<PhoneAppV1 />);
  expect(await screen.findByText('Você só assiste')).toBeTruthy();
  cleanup();
  for (const [votes, says] of [
    [false, 'Você só desempata'],
    [true, 'Você vota e desempata'],
  ] as const) {
    answers = seatOf({ ...LOBBY, me: { ...LOBBY.me, role: 'director', votes } });
    render(<PhoneAppV1 />);
    expect(await screen.findByText(says)).toBeTruthy();
    cleanup();
  }
  // The director without a vote follows it, told where the tie-break comes.
  answers = seatOf({ ...OPEN, me: { ...OPEN.me, role: 'director', votes: false } });
  render(<PhoneAppV1 />);
  expect(await screen.findByText('Se der empate, o desempate aparece aqui.')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Aprovar' })).toBeNull();
});

it('shows how many voted, and the result only once everyone sees it', async () => {
  answers = {
    seat: () => ({
      status: 200,
      body: {
        state: 'ready',
        seat: { ...OPEN, me: { ...OPEN.me, role: 'observer', votes: false } },
      },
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
  expect(screen.getByText('Aprovar 3')).toBeTruthy();
  expect(screen.getByText('Reprovar 1')).toBeTruthy();
  // The card takes the decision's colour, as on the Centro.
  expect(document.querySelector('.ph-deck__card')?.getAttribute('data-outcome')).toBe('approved');
});

it('closes the vote once the result is shown, and opens it again when it is cleared', async () => {
  let seat: CouncilLiveSeatV1 = { ...OPEN, mine: 'reject', voted: 4 };
  answers = { seat: () => ({ status: 200, body: { state: 'ready', seat } }) };
  render(<PhoneAppV1 />);
  // Everyone voted: still white, the vote still open, until the coordinator shows the result.
  expect(await screen.findByRole('button', { name: /^Reprovar/u })).toBeTruthy();
  expect(document.querySelector('.ph-deck__card')?.hasAttribute('data-outcome')).toBe(false);
  const wake = wakerOf((next) => (seat = next));
  await wake({ ...seat, revision: 2, result: { approve: 3, reject: 1 } });
  expect(await screen.findByText('Decisão do Conselho · 4 votos')).toBeTruthy();
  expect(screen.queryByRole('button', { name: /^Aprovar/u })).toBeNull();
  expect(screen.queryByRole('button', { name: /^Reprovar/u })).toBeNull();
  expect(document.querySelector('.ph-deck__card')?.getAttribute('data-outcome')).toBe('approved');
  // The coordinator cleared the votes: the buttons are back, the card white again.
  await wake({ ...OPEN, revision: 3, voted: 0 });
  expect(await screen.findByRole('button', { name: 'Aprovar' })).toBeTruthy();
  expect(screen.queryByText('Decisão do Conselho', { exact: false })).toBeNull();
  expect(document.querySelector('.ph-deck__card')?.hasAttribute('data-outcome')).toBe(false);
});

it('asks the director for the tie-break, though without a vote', async () => {
  answers = {
    seat: () => ({
      status: 200,
      body: {
        state: 'ready',
        seat: {
          ...OPEN,
          me: { ...OPEN.me, role: 'director', votes: false },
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
  // Shown, and said to a screen reader.
  expect(await screen.findAllByText('Empate: escolha o desempate')).toHaveLength(2);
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
  expect(screen.getByText('Terça, 3 de março', { exact: false })).toBeTruthy();
});

it('shows how many disciplinary records the student has, and opens each account', async () => {
  const user = userEvent.setup();
  const card = OPEN.card!;
  const seatWith = (incidents: typeof card.incidents) => ({
    status: 200,
    body: { state: 'ready', seat: { ...OPEN, card: { ...card, incidents } } },
  });
  let seat = seatWith([
    { kind: 'Suspensão', date: '2026-08-12', days: 3, text: 'Relato sintético da suspensão.' },
    {
      kind: 'Advertência',
      date: '2026-03-10',
      days: null,
      text: 'Relato sintético da advertência.',
    },
  ]);
  answers = { seat: () => seat };
  const { unmount } = render(<PhoneAppV1 />);
  await user.click(await screen.findByRole('button', { name: /^2\s?Ocorrências/u }));
  expect(await screen.findByText('Ocorrências · 2')).toBeTruthy();
  expect(screen.getByText('Suspensão: 1 · Advertência: 1')).toBeTruthy();
  expect(screen.getByText('12/08/2026')).toBeTruthy();
  expect(screen.getByText('3 dias')).toBeTruthy();
  const first = screen.getByRole('button', { name: /Relato sintético da suspensão/u });
  expect(first.getAttribute('aria-expanded')).toBe('false');
  await user.click(first);
  expect(first.getAttribute('aria-expanded')).toBe('true');
  unmount();
  // None: a zero, with nothing to open. Not read: a dash, never a zero.
  for (const [incidents, shown] of [
    [[], '0'],
    [null, '—'],
  ] as const) {
    seat = seatWith(incidents as typeof card.incidents);
    const page = render(<PhoneAppV1 />);
    const label = await screen.findByText('Ocorrências');
    expect(label.parentElement?.textContent).toBe(`${shown}Ocorrências`);
    expect(screen.queryByRole('button', { name: /Ocorrências/u })).toBeNull();
    page.unmount();
  }
});

it('keeps the director’s tie-break final once given', async () => {
  const broken: CouncilLiveSeatV1 = {
    ...OPEN,
    me: { ...OPEN.me, role: 'director' },
    mine: 'approve',
    voted: 4,
    result: { approve: 2, reject: 3 },
    tiebreak: 'reject',
    tiebreakMine: true,
  };
  answers = { seat: () => ({ status: 200, body: { state: 'ready', seat: broken } }) };
  render(<PhoneAppV1 />);
  expect(await screen.findByText('Reprovado')).toBeTruthy();
  expect(screen.getByText('Desempate do diretor: Reprovar')).toBeTruthy();
  expect(screen.queryByRole('button', { name: /^Aprovar/u })).toBeNull();
  expect(screen.queryByRole('button', { name: /^Reprovar/u })).toBeNull();
});

it('says a tie with nobody to break it to a screen reader', async () => {
  answers = {
    seat: () => ({
      status: 200,
      body: { state: 'ready', seat: { ...OPEN, voted: 4, result: { approve: 2, reject: 2 } } },
    }),
  };
  render(<PhoneAppV1 />);
  expect(await screen.findByText('Decisão do Conselho: Empate, 2 a 2')).toBeTruthy();
});

it('keeps the trimesters an older seat brings, after a later answer without them', async () => {
  const terms = [0, 1, 2].map(() => ({
    mark: '20,0',
    max: '30,0',
    rec: null,
    low: false,
    items: [],
  }));
  const full = {
    ...OPEN,
    revision: 6,
    card: {
      ...OPEN.card!,
      components: OPEN.card!.components.map((component) => ({ ...component, terms })),
    },
  };
  let seat: CouncilLiveSeatV1 = { ...OPEN, revision: 5 };
  answers = {
    seat: () => ({ status: 200, body: { state: 'ready', seat } }),
    // The vote's answer goes without the extras, and overtakes the seat that had them.
    vote: () => ({
      status: 200,
      body: { state: 'ready', seat: { ...OPEN, revision: 7, mine: 'approve', voted: 3 } },
    }),
  };
  const user = userEvent.setup();
  render(<PhoneAppV1 />);
  await user.click(await screen.findByRole('button', { name: 'Aprovar' }));
  await waitFor(() => expect(screen.getByText(/3 de 4 votaram/u)).toBeTruthy());
  seat = full;
  document.dispatchEvent(new Event('visibilitychange'));
  await waitFor(() =>
    expect(requests.filter((request) => request.path.startsWith('seat'))).toHaveLength(2),
  );
  // The newer state stays: this phone's vote.
  expect(screen.getByRole('button', { name: /^Aprovar/u }).getAttribute('aria-pressed')).toBe(
    'true',
  );
  await user.click(screen.getByRole('button', { name: /MATEMATICA/u }));
  expect(await screen.findByText('1º trimestre')).toBeTruthy();
});

const DECIDED = {
  year: 2026,
  classId: 3,
  classLabel: '6A',
  photo: null,
} satisfies Partial<CouncilLiveDecidedV1>;
const ENDED = {
  status: 410,
  body: {
    state: 'ended',
    code: 'ABC234',
    me: OPEN.me,
    decided: [
      { ...DECIDED, studentId: 8, name: 'ALUNO SINTETICO DOIS', outcome: 'rejected' },
      { ...DECIDED, studentId: 9, name: 'ALUNA SINTETICA TRES', outcome: 'approved' },
    ],
  },
};
/** The students of a group of the end, as a screen reader hears them. */
const endedGroup = (outcome: string) =>
  [...document.querySelectorAll(`.ph-ended__group[data-outcome="${outcome}"] .sr-only`)].map(
    (item) => item.textContent,
  );

it('ends with whom the meeting decided, the ones this phone never saw included', async () => {
  let over = false;
  answers = {
    seat: () => (over ? ENDED : { status: 200, body: { state: 'ready', seat: OPEN } }),
  };
  render(<PhoneAppV1 />);
  expect(await screen.findByText('ALUNO SINTETICO UM')).toBeTruthy();
  over = true;
  await wakerOf(() => undefined)(OPEN);
  expect(await screen.findByText('Reunião encerrada')).toBeTruthy();
  expect(endedGroup('rejected')).toEqual(['ALUNO SINTETICO DOIS, 6A']);
  expect(endedGroup('approved')).toEqual(['ALUNA SINTETICA TRES, 6A']);
  // Loaded again after the end, the same; its address still is the meeting's.
  cleanup();
  render(<PhoneAppV1 />);
  expect(await screen.findByText('Reunião encerrada')).toBeTruthy();
  expect(endedGroup('rejected')).toHaveLength(1);
  // The QR of the next meeting leads to its entry.
  cleanup();
  location.hash = '#XYZ789';
  render(<PhoneAppV1 />);
  expect(await screen.findByLabelText('Seu nome')).toBeTruthy();
});

it('asks whether the person of that name already in the room is this one', async () => {
  location.hash = '#ABC234';
  answers = {
    seat: () => ({ status: 401, body: { state: 'not-authorized' } }),
    join: (body) =>
      (body as { mine?: true }).mine
        ? { status: 200, body: { state: 'ready', seat: LOBBY } }
        : { status: 409, body: { state: 'name-taken' } },
  };
  const user = userEvent.setup();
  render(<PhoneAppV1 />);
  await user.type(await screen.findByLabelText('Seu nome'), 'Mariana Souza');
  await user.click(screen.getByRole('radio', { name: /^Sou professor/u }));
  await user.click(screen.getByRole('button', { name: 'Entrar' }));
  const asked = () =>
    screen.findByRole('dialog', { name: 'Mariana Souza já está na reunião. É você?' });
  await user.click(within(await asked()).getByRole('button', { name: 'Não' }));
  expect(await screen.findByText('Escreva também o sobrenome.')).toBeTruthy();
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  await user.click(screen.getByRole('button', { name: 'Entrar' }));
  await user.click(within(await asked()).getByRole('button', { name: 'Sim, sou eu' }));
  expect(await screen.findByText('Aguardando o início da reunião')).toBeTruthy();
});

it('keeps the back button inside the meeting: it closes what is open, and never leaves', async () => {
  history.replaceState(null, '', '/conselho');
  answers = { seat: () => ({ status: 200, body: { state: 'ready', seat: OPEN } }) };
  const user = userEvent.setup();
  render(<PhoneAppV1 />);
  await user.click(await screen.findByRole('button', { name: /MATEMATICA/u }));
  expect(await screen.findByRole('dialog')).toBeTruthy();
  // The address leads back to the room from the history, or from another browser.
  expect(location.hash).toBe('#ABC234');
  const back = async () => {
    const forward = vi.spyOn(history, 'forward');
    history.back();
    await waitFor(() => expect(forward).toHaveBeenCalledOnce());
    forward.mockRestore();
    await waitFor(() => expect(history.state).toMatchObject({ councilLiveInside: true }));
  };
  await back();
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  // Nothing open: the page stays as it is, however many times.
  await back();
  await back();
  expect(screen.getByText('ALUNO SINTETICO UM')).toBeTruthy();
  expect(location.hash).toBe('#ABC234');
  // Closing the page is asked first.
  const closing = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(closing);
  expect(closing.defaultPrevented).toBe(true);
});

it('asks to keep the screen on again at a tap when the page loaded again was refused', async () => {
  const lock = { released: false, release: async () => undefined };
  const request = vi
    .fn(async () => lock)
    .mockRejectedValueOnce(new DOMException('', 'NotAllowedError'));
  Object.defineProperty(navigator, 'wakeLock', { value: { request }, configurable: true });
  try {
    answers = { seat: () => ({ status: 200, body: { state: 'ready', seat: OPEN } }) };
    render(<PhoneAppV1 />);
    const photo = await screen.findByText('ALUNO SINTETICO UM');
    await waitFor(() => expect(request).toHaveBeenCalledTimes(1));
    await userEvent.click(photo);
    expect(request).toHaveBeenCalledTimes(2);
    // On now: the next taps ask nothing, until the phone lets it go.
    await userEvent.click(photo);
    expect(request).toHaveBeenCalledTimes(2);
    lock.released = true;
    await userEvent.click(photo);
    expect(request).toHaveBeenCalledTimes(3);
  } finally {
    Reflect.deleteProperty(navigator, 'wakeLock');
  }
});

it('offers the phone’s own browser only inside another app’s', () => {
  const link = (agent: string) =>
    ownBrowserLinkV1(agent, {
      host: 'example.test',
      pathname: '/conselho',
      hash: '#ABC234',
    } as Location);
  expect(
    link('Mozilla/5.0 (Linux; Android 14; X Build/U; wv) Chrome/140.0 Mobile Safari/537.36'),
  ).toBe('intent://example.test/conselho#ABC234#Intent;scheme=https;end');
  expect(link('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148')).toBe(
    'x-safari-https://example.test/conselho#ABC234',
  );
  expect(link('Mozilla/5.0 (Linux; Android 14; X) Chrome/140.0 Mobile Safari/537.36')).toBeNull();
  expect(
    link('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Version/18.0 Mobile Safari/604.1'),
  ).toBeNull();
});

it('goes up and down the queue as the Centro does, the cards behind as the Centro sends them', async () => {
  const student = (studentId: number) => ({ ...OPEN.card!, studentId, name: `ALUNO ${studentId}` });
  let seat: CouncilLiveSeatV1 = {
    ...OPEN,
    card: student(1),
    voted: 4,
    result: { approve: 3, reject: 1 },
  };
  answers = { seat: () => ({ status: 200, body: { state: 'ready', seat } }) };
  render(<PhoneAppV1 />);
  expect(await screen.findByText('ALUNO 1')).toBeTruthy();
  // The browser's view transition, run at once: which way the pile moves.
  const steps: (string | undefined)[] = [];
  Object.defineProperty(document, 'startViewTransition', {
    configurable: true,
    value: (update: () => void) => {
      steps.push(document.documentElement.dataset.phStep);
      update();
      return { finished: Promise.resolve(), ready: Promise.resolve() };
    },
  });
  const wake = wakerOf((next) => (seat = next));
  await wake({ ...seat, revision: 2, card: student(2), result: { approve: 1, reject: 3 } });
  // Back to the first one, which keeps its decision: the pile moves the other way.
  await wake({ ...seat, revision: 3, card: student(1), result: { approve: 3, reject: 1 } });
  expect(await screen.findByText('ALUNO 1')).toBeTruthy();
  expect(document.querySelector(BEFORE)).toBeNull();
  await wake({
    ...OPEN,
    revision: 4,
    card: { ...student(5), pile: { before: ['rejected', 'approved'], after: [null] } },
  });
  expect(await screen.findByText('ALUNO 5')).toBeTruthy();
  expect(steps).toEqual(['next', 'previous', 'next']);
  // Behind 5, nearest first: at the left a red one and a green one further; at the right, one
  // undecided.
  const fan = [
    ...document.querySelectorAll<HTMLElement>(
      '.ph-stage > .ph-deck:not([data-leaving]) > .ph-deck__behind',
    ),
  ].map((card) => `${card.dataset.side}${card.dataset.depth}:${card.dataset.outcome ?? '-'}`);
  expect(fan).toEqual(['before1:rejected', 'after1:-', 'before2:approved']);
  Reflect.deleteProperty(document, 'startViewTransition');
});

it('drops from the pile the decisions the coordinator cleared', async () => {
  const student = (studentId: number) => ({ ...OPEN.card!, studentId, name: `ALUNO ${studentId}` });
  let seat: CouncilLiveSeatV1 = {
    ...OPEN,
    card: student(1),
    voted: 4,
    result: { approve: 3, reject: 1 },
  };
  answers = { seat: () => ({ status: 200, body: { state: 'ready', seat } }) };
  render(<PhoneAppV1 />);
  expect(await screen.findByText('ALUNO 1')).toBeTruthy();
  const wake = wakerOf((next) => (seat = next));
  await wake({ ...seat, revision: 2, card: student(2), result: { approve: 1, reject: 3 } });
  await wake({
    ...OPEN,
    revision: 3,
    card: { ...student(5), pile: { before: ['rejected'], after: [] } },
  });
  await waitFor(() =>
    expect(document.querySelector(BEFORE)?.getAttribute('data-outcome')).toBe('rejected'),
  );
  // Zerar turma with another student on screen: the Centro sends its pile again, undecided.
  await wake({
    ...OPEN,
    revision: 4,
    card: { ...student(5), pile: { before: [null], after: [] } },
  });
  await waitFor(() =>
    expect(document.querySelector(BEFORE)?.hasAttribute('data-outcome')).toBe(false),
  );
});

it('opens the student’s photo big, and closes it', async () => {
  const photo = 'data:image/jpeg;base64,AAAA';
  answers = {
    seat: () => ({
      status: 200,
      body: { state: 'ready', seat: { ...OPEN, card: { ...OPEN.card!, photo } } },
    }),
  };
  const user = userEvent.setup();
  render(<PhoneAppV1 />);
  await user.click(await screen.findByRole('button', { name: 'Ampliar foto' }));
  const dialog = await screen.findByRole('dialog', { name: 'ALUNO SINTETICO UM' });
  expect(dialog.querySelector('img')?.getAttribute('src')).toBe(photo);
  await user.click(screen.getByRole('button', { name: 'Fechar' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
});

it('takes the seat the room made when the answer to joining was lost, without a second one', async () => {
  location.hash = '#ABC234';
  let joined = false;
  answers = {
    seat: () =>
      joined
        ? { status: 200, body: { state: 'ready', seat: LOBBY } }
        : { status: 401, body: { state: 'not-authorized' } },
    // The room seats the phone, but its answer never arrives whole.
    join: () => {
      joined = true;
      return { status: 502, body: null };
    },
  };
  const user = userEvent.setup();
  render(<PhoneAppV1 />);
  await user.type(await screen.findByLabelText('Seu nome'), 'Mariana Souza');
  await user.click(screen.getByRole('radio', { name: /^Sou professor/u }));
  await user.click(screen.getByRole('button', { name: 'Entrar' }));
  expect(await screen.findByText('Aguardando o início da reunião')).toBeTruthy();
  expect(requests.filter((request) => request.path === 'join')).toHaveLength(1);
});

it('tries an entry whose answer was lost again as the same entry, never as a second seat', async () => {
  location.hash = '#ABC234';
  let tries = 0;
  answers = {
    seat: () => ({ status: 401, body: { state: 'not-authorized' } }),
    // The room seats the phone, but neither its answer nor its cookie arrives.
    join: () =>
      ++tries === 1
        ? { status: 502, body: null }
        : { status: 200, body: { state: 'ready', seat: LOBBY } },
  };
  const user = userEvent.setup();
  render(<PhoneAppV1 />);
  await user.type(await screen.findByLabelText('Seu nome'), 'Mariana Souza');
  await user.click(screen.getByRole('radio', { name: /^Sou professor/u }));
  await user.click(screen.getByRole('button', { name: 'Entrar' }));
  await user.click(await screen.findByRole('button', { name: 'Entrar' }));
  expect(await screen.findByText('Aguardando o início da reunião')).toBeTruthy();
  const keys = requests
    .filter((request) => request.path === 'join')
    .map((request) => (request.body as { key: string }).key);
  expect(keys).toHaveLength(2);
  expect(keys[1]).toBe(keys[0]);
});

it('loads the page again by itself when something thrown leaves it blank', async () => {
  const quiet = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const reload = vi.fn();
  const Broken = (): never => {
    throw new Error('synthetic');
  };
  render(
    <ReloadOnCrashV1 reload={reload}>
      <Broken />
    </ReloadOnCrashV1>,
  );
  // The crest meanwhile, as when the page opens.
  expect(screen.getByText('Conselho de Classe')).toBeTruthy();
  expect(reload).not.toHaveBeenCalled();
  await waitFor(() => expect(reload).toHaveBeenCalledTimes(1), { timeout: 5_000 });
  quiet.mockRestore();
});

it('asks before leaving the room, and stays in it when the person says so', async () => {
  answers = {
    seat: () => ({ status: 200, body: { state: 'ready', seat: LOBBY } }),
    leave: () => ({ status: 200, body: {} }),
  };
  const user = userEvent.setup();
  render(<PhoneAppV1 />);
  await screen.findByText('Aguardando o início da reunião');
  const left = () => requests.some((request) => request.path === 'leave');
  // A tap by mistake: the person stays, nothing is asked of the room.
  await user.click(screen.getByRole('button', { name: 'Sair da sala' }));
  let asked = await screen.findByRole('dialog', { name: 'Sair da sala?' });
  await user.click(within(asked).getByRole('button', { name: 'Ficar' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(left()).toBe(false);
  expect(screen.getByText('Aguardando o início da reunião')).toBeTruthy();
  // Meant: out of the room, back at the entry.
  await user.click(screen.getByRole('button', { name: 'Sair da sala' }));
  asked = await screen.findByRole('dialog', { name: 'Sair da sala?' });
  await user.click(within(asked).getByRole('button', { name: 'Sair' }));
  expect(await screen.findByLabelText('Seu nome')).toBeTruthy();
  expect(left()).toBe(true);
});
