// @vitest-environment jsdom
// Cenário: a vida de um celular na sala. Entra com um nome de 13 letras (14 é recusado), vota pela
// linha sem resposta (vai por requisição e conta uma vez), cai e volta, vê o resultado sem botões,
// a votação limpa devolve os botões, o empate espera o diretor, e o fim mostra o relatório por
// turma, com fotos, sem "Entrar em outra reunião". A sala é a de verdade (o mesmo host do Durable
// Object), com as linhas dos celulares ligadas a ela.
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { RuntimeEnv } from '../../server/env';
import { CouncilRoomHostV1 } from '../../server/gradebook/council-live/room-host-v1';
import type { RoomV1 } from '../../server/gradebook/council-live/room-state-v1';
import { handleCouncilLiveRequestV1 } from '../../server/gradebook/http/council-live-routes-v1';
import { PhoneAppV1 } from '../../src/council-live/phone/phone-app-v1';
import type {
  CouncilLiveCardV1,
  CouncilLiveRoomV1,
  CouncilLiveSeatV1,
} from '../../shared/gradebook-contracts/council/council-live-v1';
import { adminSessionCookieV1, testEnv } from '../fixtures';

const ORIGIN = testEnv.OFFICIAL_ORIGIN;
const LIVE_ROUTE = '/api/gradebook/council-live';
const NONE = { approve: 0, reject: 0 };
const photoOf = (letter: string) => `data:image/jpeg;base64,${letter.repeat(4)}`;
const cardOf = (
  classId: number,
  classLabel: string,
  studentId: number,
  name: string,
): CouncilLiveCardV1 => ({
  studentId,
  classId,
  year: 2026,
  classLabel,
  name,
  number: studentId,
  situation: 'Em recuperação',
  photo: photoOf(String.fromCodePoint(64 + studentId)),
  components: [{ subject: 'MATEMATICA', mark: '4,5', below: true }],
  presence: '92,0%',
});

/** A socket as the room holds it, tied to the phone's end of the line. */
type ServerSocketV1 = {
  deserializeAttachment(): unknown;
  serializeAttachment(value: unknown): void;
  send(data: string): void;
  close(code?: number, reason?: string): void;
};
let hosts: Map<string, CouncilRoomHostV1>;
let open: ServerSocketV1[];
/** The rooms in memory, as `memoryCouncilRoomsV1`, but with the phones' sockets. */
function roomsWithSocketsV1() {
  const hostOf = (name: string) => {
    let host = hosts.get(name);
    if (!host) {
      let kept: RoomV1 | null = null;
      let pointer: string | null = null;
      let next: string | null = null;
      host = new CouncilRoomHostV1({
        load: async () => kept,
        store: async (room) => {
          kept = room;
        },
        clear: async () => {
          kept = null;
        },
        spent: async () => false,
        loadPointer: async () => pointer,
        storePointer: async (code) => {
          pointer = code;
        },
        loadNext: async () => next,
        storeNext: async (code) => {
          next = code;
        },
        wakeAt: async () => undefined,
        sockets: () => open as unknown as WebSocket[],
        accept: () => null,
      });
      hosts.set(name, host);
    }
    return host;
  };
  return {
    idFromName: (name: string) => name,
    get: (name: unknown) => ({
      fetch: (input: string, init?: RequestInit) =>
        hostOf(String(name)).fetch(new Request(input, init)),
    }),
  };
}

let env: RuntimeEnv;
let admin: string;
let code: string;
async function call(path: string, body?: unknown, cookie = admin) {
  return (await handleCouncilLiveRequestV1(
    new Request(`${ORIGIN}${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { Origin: ORIGIN, 'Content-Type': 'application/json', Cookie: cookie },
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
    env,
  )) as Response;
}
const command = async (body: Record<string, unknown>) => {
  const answer = await call(LIVE_ROUTE, { code, ...body });
  expect(answer.status).toBe(200);
  return ((await answer.json()) as { room: CouncilLiveRoomV1 }).room;
};
const roomNow = () => command({ operation: 'state' });
/** Another person in the room, by request only (no socket). */
async function other(name: string, role: 'teacher' | 'director') {
  const joined = await call('/api/council-live/join', { code, name, role }, '');
  expect(joined.status).toBe(200);
  const cookie = joined.headers.get('Set-Cookie')!.split(';')[0]!;
  return {
    vote: async (studentId: number, choice: 'approve' | 'reject', tiebreak?: true, classId = 10) =>
      (
        await call(
          '/api/council-live/vote',
          { classId, studentId, choice, ...(tiebreak ? { tiebreak } : {}) },
          cookie,
        )
      ).status,
    seat: async () =>
      (
        (await (await call('/api/council-live/seat', undefined, cookie)).json()) as {
          seat: CouncilLiveSeatV1;
        }
      ).seat,
  };
}

/** The phone on screen: its cookie, its requests, its line's sockets and the votes sent on them. */
let jar: string;
let posts: { path: string; body: unknown }[];
let lines: PhoneSocketV1[];
let line: { mute: boolean; votes: unknown[]; muted: number };
/** The phone's network: off, nothing it sends or asks reaches the room. */
let offline: boolean;
/** The room's views stop reaching the phone's line (they are on their way). */
let deaf: boolean;
class PhoneSocketV1 {
  static readonly OPEN = 1;
  readyState = 0;
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onclose: ((event: { reason: string }) => void) | null = null;
  readonly server: ServerSocketV1;
  constructor() {
    // The room knows the socket by the seat of the cookie it was opened with.
    const [, seat] = decodeURIComponent(jar.split('=')[1] ?? '').split('.');
    let attachment: unknown = { role: 'seat', seat };
    this.server = {
      deserializeAttachment: () => attachment,
      serializeAttachment: (value) => {
        attachment = value;
      },
      send: (data) => {
        if (deaf && (JSON.parse(data) as { type: string }).type === 'seat') return;
        if ((JSON.parse(data) as { type: string }).type === 'voted' && line.mute) {
          line.muted++;
          return;
        }
        setTimeout(() => this.onmessage?.({ data }));
      },
      close: (_code, reason = '') => this.drop(reason),
    };
    lines.push(this);
    if (offline) {
      this.readyState = 3;
      setTimeout(() => this.onclose?.({ reason: '' }));
      return;
    }
    setTimeout(() => {
      open.push(this.server);
      this.readyState = 1;
      this.onopen?.();
      // As the room does on each socket it accepts: the seat at once.
      const host = hosts.get(`council-room:${code}`) as unknown as {
        room: RoomV1;
        send(socket: unknown, room: RoomV1): void;
      };
      host.send(this.server, host.room);
    });
  }
  send(text: string) {
    // The room answers it without waking (its auto-response).
    if (text === 'ping') {
      setTimeout(() => this.onmessage?.({ data: 'pong' }));
      return;
    }
    line.votes.push(JSON.parse(text));
    void hosts.get(`council-room:${code}`)!.message(this.server as unknown as WebSocket, text);
  }
  close() {
    open = open.filter((item) => item !== this.server);
    this.readyState = 3;
  }
  /** The line falls (a phone between networks): the room loses the socket. */
  drop(reason = '') {
    this.close();
    setTimeout(() => this.onclose?.({ reason }));
  }
}

beforeEach(async () => {
  hosts = new Map();
  open = [];
  lines = [];
  posts = [];
  jar = '';
  line = { mute: false, votes: [], muted: 0 };
  offline = false;
  deaf = false;
  env = { ...testEnv, COUNCIL_ROOM: roomsWithSocketsV1() } as RuntimeEnv;
  admin = await adminSessionCookieV1({
    oid: '00000000-0000-4000-8000-000000000001',
    name: 'Coordenação sintética',
    username: 'coordenacao@example.test',
    roles: ['ADMINISTRADOR'],
  });
  const opened = (await (await call(LIVE_ROUTE, { operation: 'open', year: 2026 })).json()) as {
    room: CouncilLiveRoomV1;
  };
  code = opened.room.code;
  location.hash = `#${code}`;
  Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
  Object.defineProperty(navigator, 'onLine', { get: () => !offline, configurable: true });
  vi.stubGlobal('scrollTo', () => undefined);
  vi.stubGlobal('WebSocket', PhoneSocketV1);
  // jsdom loads no image: every photo counts as loaded, so the avatars draw it.
  vi.stubGlobal(
    'Image',
    class {
      src = '';
      complete = true;
      naturalWidth = 1;
      addEventListener() {}
      removeEventListener() {}
    },
  );
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string | URL, init?: RequestInit) => {
      if (offline) throw new TypeError('Failed to fetch');
      const target = new URL(String(url), location.origin);
      if (init?.method === 'POST')
        posts.push({ path: target.pathname, body: JSON.parse(String(init.body)) });
      const answer = await handleCouncilLiveRequestV1(
        new Request(`${ORIGIN}${target.pathname}${target.search}`, {
          method: init?.method ?? 'GET',
          headers: { Origin: ORIGIN, 'Content-Type': 'application/json', Cookie: jar },
          body: init?.body ?? undefined,
        }),
        env,
      );
      const cookie = answer!.headers.get('Set-Cookie')?.split(';')[0];
      if (cookie !== undefined) jar = cookie.endsWith('=') ? '' : cookie;
      return answer!;
    }),
  );
});
afterEach(() => {
  cleanup();
  Reflect.deleteProperty(document, 'visibilityState');
  Reflect.deleteProperty(navigator, 'onLine');
  vi.unstubAllGlobals();
  location.hash = '';
  localStorage.clear();
});

const votesPosted = () => posts.filter((item) => item.path === '/api/council-live/vote');
const outcome = () =>
  document
    .querySelector('.ph-stage > .ph-deck:not([data-leaving]) > .ph-deck__card')
    ?.getAttribute('data-outcome') ?? null;
const ballotButtons = () => screen.queryAllByRole('button', { name: /^(Aprovar|Reprovar)/u });

it('lives a whole meeting on a phone: join, vote, reconnect, result, clear, tie-break, end', async () => {
  // A name of 14 is refused by the room; the phone takes 13 at most.
  const fourteen = await call(
    '/api/council-live/join',
    {
      code,
      name: 'Wwwwwwwwwwwwww',
      role: 'teacher',
    },
    '',
  );
  expect(fourteen.status).toBe(400);
  const user = userEvent.setup();
  render(<PhoneAppV1 />);
  const name = await screen.findByLabelText('Seu nome');
  await user.type(name, 'Mariana Souzaa');
  expect((name as HTMLInputElement).value).toBe('Mariana Souza');
  await user.click(screen.getByRole('radio', { name: /^Sou professor/u }));
  await user.click(screen.getByRole('button', { name: 'Entrar' }));
  expect(await screen.findByText('Aguardando o início da reunião')).toBeTruthy();
  expect(screen.getByText('Mariana Souza')).toBeTruthy();
  await waitFor(() => expect(lines.at(-1)?.readyState).toBe(1));
  expect((await roomNow()).participants.map((item) => item.name)).toEqual(['Mariana Souza']);

  const bia = await other('Bia Rocha', 'teacher');
  const carla = await other('Carla Dias', 'teacher');
  const davi = await other('Davi Diretor', 'director');
  // The coordinator turns the director's vote on before starting.
  const { participants } = await roomNow();
  const director = participants.find((item) => item.name === 'Davi Diretor')!;
  expect(director.votes).toBe(false);
  await command({ operation: 'voter', participantId: director.id, votes: true });
  await command({ operation: 'start' });
  const um = cardOf(10, '6A', 1, 'ALUNO SINTETICO UM');
  await command({ operation: 'show', card: um, votable: true, counted: NONE });
  expect(await screen.findByText('ALUNO SINTETICO UM')).toBeTruthy();

  // The line takes the vote but its answer never comes: the same vote goes by request, counted once.
  line.mute = true;
  await user.click(screen.getByRole('button', { name: 'Aprovar' }));
  await waitFor(() => expect(votesPosted()).toHaveLength(1), { timeout: 5_000 });
  line.mute = false;
  expect(line.votes).toHaveLength(1);
  expect(line.muted).toBe(1);
  expect(votesPosted()[0]?.body).toEqual({ classId: 10, studentId: 1, choice: 'approve' });
  expect((await roomNow()).tally).toMatchObject({ approve: 1, reject: 0, voted: 1, voters: 4 });
  await waitFor(() =>
    expect(screen.getByRole('button', { name: /^Aprovar/u }).getAttribute('aria-pressed')).toBe(
      'true',
    ),
  );

  // The line falls; the others vote meanwhile; the line comes back with the room as it is.
  lines.at(-1)!.drop();
  expect(await screen.findByText('Reconectando')).toBeTruthy();
  expect(await bia.vote(1, 'approve')).toBe(200);
  expect(await carla.vote(1, 'reject')).toBe(200);
  expect(await davi.vote(1, 'approve')).toBe(200);
  await waitFor(() => expect(lines).toHaveLength(2), { timeout: 4_000 });
  expect(await screen.findByText('4 de 4 votaram')).toBeTruthy();
  await waitFor(() => expect(screen.queryByText('Reconectando')).toBeNull());

  // Result shown: green, the buttons gone, only the balloon.
  await command({ operation: 'reveal' });
  expect(await screen.findByText('Decisão do Conselho · 4 votos')).toBeTruthy();
  expect(screen.getByText('Aprovado')).toBeTruthy();
  expect(ballotButtons()).toEqual([]);
  expect(outcome()).toBe('approved');

  // Cleared: white again, the buttons back; a vote now goes on the line, answered there.
  await command({ operation: 'clear', classId: 10, studentId: 1 });
  expect(await screen.findByRole('button', { name: 'Aprovar' })).toBeTruthy();
  expect(outcome()).toBeNull();
  expect(screen.queryByText('Decisão do Conselho', { exact: false })).toBeNull();
  await user.click(screen.getByRole('button', { name: 'Aprovar' }));
  await waitFor(() =>
    expect(screen.getByRole('button', { name: /^Aprovar/u }).getAttribute('aria-pressed')).toBe(
      'true',
    ),
  );
  expect(votesPosted()).toHaveLength(1);
  for (const [person, choice] of [
    [bia, 'approve'],
    [carla, 'approve'],
    [davi, 'reject'],
  ] as const)
    expect(await person.vote(1, choice)).toBe(200);
  await command({ operation: 'reveal' });
  await waitFor(() => expect(outcome()).toBe('approved'));

  // Student 2: even votes. The teacher waits for the director's tie-break, without buttons.
  const dois = {
    ...cardOf(10, '6A', 2, 'ALUNA SINTETICA DOIS'),
    pile: { before: ['approved' as const], after: [] },
  };
  await command({ operation: 'show', card: dois, votable: true, counted: NONE });
  expect(await screen.findByText('ALUNA SINTETICA DOIS')).toBeTruthy();
  // The one decided before stands behind at the left in its colour, as the Centro's pile sends it.
  expect(
    document
      .querySelector(
        '.ph-stage > .ph-deck:not([data-leaving]) > .ph-deck__behind[data-side="before"]',
      )
      ?.getAttribute('data-outcome'),
  ).toBe('approved');
  await user.click(await screen.findByRole('button', { name: 'Aprovar' }));
  await waitFor(async () => expect((await roomNow()).tally.voted).toBe(1));
  expect(await bia.vote(2, 'reject')).toBe(200);
  expect(await carla.vote(2, 'reject')).toBe(200);
  expect(await davi.vote(2, 'approve')).toBe(200);
  await command({ operation: 'reveal' });
  expect(await screen.findAllByText('Empate: aguardando o desempate do diretor')).not.toHaveLength(
    0,
  );
  expect(screen.getByText('Empate')).toBeTruthy();
  expect(ballotButtons()).toEqual([]);
  expect(outcome()).toBeNull();
  expect((await davi.seat()).tiebreak).toBe('ask');
  expect(await davi.vote(2, 'reject', true)).toBe(200);
  expect(await screen.findByText('Reprovado')).toBeTruthy();
  expect(ballotButtons()).toEqual([]);
  expect(outcome()).toBe('rejected');

  // Another class, nobody votes, then the end: the report has the two decided, the approved and the
  // failed apart, each a small photo with its mark.
  await command({
    operation: 'show',
    card: cardOf(11, '7B', 3, 'ALUNO SINTETICO TRES'),
    votable: true,
    counted: NONE,
  });
  expect(await screen.findByText('ALUNO SINTETICO TRES')).toBeTruthy();
  await command({ operation: 'end' });
  expect(await screen.findByText('Reunião encerrada')).toBeTruthy();
  const group = (outcome: string) => [
    ...document.querySelectorAll(`.ph-ended__group[data-outcome="${outcome}"] li`),
  ];
  expect(group('approved').map((item) => item.textContent)).toEqual([
    expect.stringMatching(/ALUNO SINTETICO UM/u),
  ]);
  expect(group('rejected').map((item) => item.textContent)).toEqual([
    expect.stringMatching(/ALUNA SINTETICA DOIS/u),
  ]);
  // The student's own photo.
  expect(
    [...group('rejected'), ...group('approved')].map((item) =>
      item.querySelector('img')?.getAttribute('src'),
    ),
  ).toEqual([photoOf('B'), photoOf('A')]);
  expect(screen.queryByText('ALUNO SINTETICO TRES')).toBeNull();
  expect(screen.queryByRole('button', { name: /outra reunião/u })).toBeNull();
  expect(screen.queryByText(/outra reunião/u)).toBeNull();
}, 30_000);

it('tells the teacher a vote sent without network reached the room too late', async () => {
  const user = userEvent.setup();
  render(<PhoneAppV1 />);
  await user.type(await screen.findByLabelText('Seu nome'), 'Mariana Souza');
  await user.click(screen.getByRole('radio', { name: /^Sou professor/u }));
  await user.click(screen.getByRole('button', { name: 'Entrar' }));
  await screen.findByText('Aguardando o início da reunião');
  await waitFor(() => expect(lines.at(-1)?.readyState).toBe(1));
  const bia = await other('Bia Rocha', 'teacher');
  await command({ operation: 'start' });
  await command({
    operation: 'show',
    card: cardOf(10, '6A', 1, 'ALUNO SINTETICO UM'),
    votable: true,
    counted: NONE,
  });
  await screen.findByText('ALUNO SINTETICO UM');
  const late = 'Seu voto em Aluno não chegou a tempo';
  const cut = () => {
    offline = true;
    lines.at(-1)!.drop();
  };
  const back = () => {
    offline = false;
    window.dispatchEvent(new Event('online'));
  };

  // The result is shown before the network comes back: the vote stays out, and the phone says so.
  cut();
  await screen.findByText('Reconectando');
  await user.click(screen.getByRole('button', { name: 'Reprovar' }));
  expect(await bia.vote(1, 'approve')).toBe(200);
  await command({ operation: 'reveal' });
  back();
  expect(await screen.findByText(late, undefined, { timeout: 5_000 })).toBeTruthy();
  expect(screen.getByText('Aprovado')).toBeTruthy();
  expect((await roomNow()).tally).toMatchObject({ approve: 1, reject: 0, voted: 1 });

  // Another student before the network comes back: the vote stays out of the one before, as said.
  await waitFor(() => expect(screen.queryByText(late)).toBeNull(), { timeout: 8_000 });
  await command({
    operation: 'show',
    card: cardOf(10, '6A', 2, 'ALUNA SINTETICA DOIS'),
    votable: true,
    counted: NONE,
  });
  await screen.findByText('ALUNA SINTETICA DOIS');
  cut();
  await screen.findByText('Reconectando');
  await user.click(screen.getByRole('button', { name: 'Aprovar' }));
  await command({
    operation: 'show',
    card: cardOf(10, '6A', 3, 'ALUNO SINTETICO TRES'),
    votable: true,
    counted: NONE,
  });
  back();
  await screen.findByText('ALUNO SINTETICO TRES', undefined, { timeout: 5_000 });
  expect(
    await screen.findByText('Seu voto em Aluna não chegou a tempo', undefined, { timeout: 5_000 }),
  ).toBeTruthy();
  expect((await roomNow()).tally.voted).toBe(0);

  // Voting on time says nothing.
  await waitFor(() => expect(screen.queryByText(/não chegou a tempo/u)).toBeNull(), {
    timeout: 8_000,
  });
  await user.click(screen.getByRole('button', { name: 'Aprovar' }));
  await waitFor(async () => expect((await roomNow()).tally.voted).toBe(1));
  expect(screen.queryByText(/não chegou a tempo/u)).toBeNull();
}, 40_000);

it('says nothing of a vote the room took from the line, whatever its answer', async () => {
  const user = userEvent.setup();
  render(<PhoneAppV1 />);
  await user.type(await screen.findByLabelText('Seu nome'), 'Mariana Souza');
  await user.click(screen.getByRole('radio', { name: /^Sou professor/u }));
  await user.click(screen.getByRole('button', { name: 'Entrar' }));
  await screen.findByText('Aguardando o início da reunião');
  await waitFor(() => expect(lines.at(-1)?.readyState).toBe(1));
  const bia = await other('Bia Rocha', 'teacher');
  await command({ operation: 'start' });
  await command({
    operation: 'show',
    card: cardOf(10, '6A', 1, 'ALUNO SINTETICO UM'),
    votable: true,
    counted: NONE,
  });
  await screen.findByText('ALUNO SINTETICO UM');

  // A slow line: the room counts the vote, its answer is late, and the result is shown at once (it
  // was the last vote). The phone sends it again by request, refused, but the vote is in.
  expect(await bia.vote(1, 'approve')).toBe(200);
  line.mute = true;
  await user.click(screen.getByRole('button', { name: 'Reprovar' }));
  await waitFor(async () => expect((await roomNow()).tally.voted).toBe(2));
  await command({ operation: 'reveal' });
  await waitFor(() => expect(votesPosted()).toHaveLength(1), { timeout: 5_000 });
  expect(await screen.findByText('Empate')).toBeTruthy();
  await new Promise((resolve) => setTimeout(resolve, 1_500));
  expect(screen.queryByText(/não chegou a tempo/u)).toBeNull();

  // The same, but the Conselho goes on to the next student instead of showing the result.
  await command({
    operation: 'show',
    card: cardOf(10, '6A', 2, 'ALUNA SINTETICA DOIS'),
    votable: true,
    counted: NONE,
  });
  await screen.findByText('ALUNA SINTETICA DOIS');
  await user.click(screen.getByRole('button', { name: 'Aprovar' }));
  await waitFor(async () => expect((await roomNow()).tally.voted).toBe(1));
  await command({
    operation: 'show',
    card: cardOf(10, '6A', 3, 'ALUNO SINTETICO TRES'),
    votable: true,
    counted: NONE,
  });
  await waitFor(() => expect(votesPosted()).toHaveLength(2), { timeout: 5_000 });
  await screen.findByText('ALUNO SINTETICO TRES');
  await new Promise((resolve) => setTimeout(resolve, 1_500));
  expect(screen.queryByText(/não chegou a tempo/u)).toBeNull();
  line.mute = false;
}, 30_000);

it('never sends the next student’s choice for the one before, nor hides a change that came too late', async () => {
  const user = userEvent.setup();
  render(<PhoneAppV1 />);
  await user.type(await screen.findByLabelText('Seu nome'), 'Mariana Souza');
  await user.click(screen.getByRole('radio', { name: /^Sou professor/u }));
  await user.click(screen.getByRole('button', { name: 'Entrar' }));
  await screen.findByText('Aguardando o início da reunião');
  await waitFor(() => expect(lines.at(-1)?.readyState).toBe(1));
  await command({ operation: 'start' });
  const show = (studentId: number, name: string) =>
    command({
      operation: 'show',
      card: cardOf(10, '6A', studentId, name),
      votable: true,
      counted: NONE,
    });
  await show(1, 'ALUNO SINTETICO UM');
  await screen.findByText('ALUNO SINTETICO UM');

  // A vote without network on student 1 waits to be sent again; meanwhile the phone moves on to
  // student 2 and votes there, and the Conselho goes back to student 1 before the phone hears it.
  offline = true;
  lines.at(-1)!.drop();
  await screen.findByText('Reconectando');
  await user.click(screen.getByRole('button', { name: 'Aprovar' }));
  await show(2, 'ALUNA SINTETICA DOIS');
  offline = false;
  window.dispatchEvent(new Event('online'));
  await screen.findByText('ALUNA SINTETICA DOIS');
  await waitFor(() => expect(lines.at(-1)?.readyState).toBe(1));
  await user.click(screen.getByRole('button', { name: 'Reprovar' }));
  await waitFor(async () => expect((await roomNow()).tally.voted).toBe(1));
  deaf = true;
  await show(1, 'ALUNO SINTETICO UM');
  await new Promise((resolve) => setTimeout(resolve, 1_500));
  expect((await roomNow()).tally).toMatchObject({ approve: 0, reject: 0, voted: 0 });

  // The phone votes on student 3, changes its mind as the result is shown: the change is refused,
  // and the phone says so.
  deaf = false;
  await show(3, 'ALUNO SINTETICO TRES');
  await screen.findByText('ALUNO SINTETICO TRES');
  await user.click(screen.getByRole('button', { name: 'Aprovar' }));
  await waitFor(async () => expect((await roomNow()).tally.approve).toBe(1));
  deaf = true;
  await command({ operation: 'reveal' });
  await user.click(screen.getByRole('button', { name: /^Reprovar/u }));
  expect(
    await screen.findByText('Seu voto em Aluno não chegou a tempo', undefined, { timeout: 5_000 }),
  ).toBeTruthy();
  expect((await roomNow()).tally).toMatchObject({ approve: 1, reject: 0, revealed: true });
  deaf = false;
}, 30_000);
