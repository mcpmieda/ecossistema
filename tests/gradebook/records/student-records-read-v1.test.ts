import { afterEach, expect, it, vi } from 'vitest';
import { createKeptReadsV1 } from '../../../src/shared/live-data/kept-reads-v1';
import {
  askSealsV1,
  forgetStudentRecordsV1,
  keptRosterV1,
  keptSheetsV1,
  knownSealsV1,
  knownStampV1,
  readRosterV1,
  readSheetsV1,
  readStampV1,
  readStampsV1,
} from '../../../src/features/gradebook/records/student-records-read-v1';
import { notifyLiveChangeV1 } from '../../../src/shared/live-data/live-refresh-v1';

// Cenário: o que a Ficha lê fica só na memória da página. Uma leitura pedida de novo espera a que
// já está a caminho, uma leitura mais nova vence a mais antiga, e nada fica guardado depois que o
// servidor recusa o acesso.

const sheets = (stamp: string, name = 'ALUNO SINTETICO UM') => ({
  contractVersion: 1,
  state: 'ready',
  year: 2026,
  stamp,
  grades: '3',
  classGroup: { id: 10, label: '6A', name: '6º ANO A' },
  regime: [1, 2, 3].map(() => ({ maximumMilli: 30000, minimumMilli: 18000 })),
  schoolDays: null,
  students: [
    {
      id: 1,
      name,
      number: 1,
      situation: 'EM CURSO',
      enrollment: null,
      components: [],
      profile: null,
      frequency: null,
    },
  ],
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  forgetStudentRecordsV1();
});

it('shares the reading on its way and keeps the latest one asked for', async () => {
  const store = createKeptReadsV1<string, string>((read) => read);
  const answers: ((value: string) => void)[] = [];
  const load = vi.fn(() => new Promise<string>((resolve) => answers.push(resolve)));
  const first = store.read('a', load);
  expect(store.read('a', load)).toBe(first);
  expect(load).toHaveBeenCalledTimes(1);
  // A reading of its own, from now: the one before it no longer says what is kept.
  const again = store.read('a', load, true);
  answers[1]!('new');
  await again;
  answers[0]!('old');
  await first;
  expect(store.get('a')).toBe('new');
});

it('keeps the reading asked for before when the one asked for after it brings nothing', async () => {
  const store = createKeptReadsV1<string | null, string>((read) => read);
  const answers: ((value: string | null) => void)[] = [];
  const load = () => new Promise<string | null>((resolve) => answers.push(resolve));
  const first = store.read('a', load);
  const again = store.read('a', load, true);
  answers[1]!(null);
  await again;
  answers[0]!('old');
  await first;
  expect(store.get('a')).toBe('old');
});

it('keeps nothing of a reading that arrives after the memory was forgotten', async () => {
  const store = createKeptReadsV1<string, string>((read) => read);
  let answer = (_value: string) => {};
  const reading = store.read('a', () => new Promise<string>((resolve) => (answer = resolve)));
  store.forget();
  answer('late');
  await reading;
  expect(store.get('a')).toBeUndefined();
});

it('gives up a stamp that never answers, so that what waits for it goes on', async () => {
  vi.useFakeTimers();
  try {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise<Response>(() => {})),
    );
    const stamp = readStampV1(2026);
    await vi.advanceTimersByTimeAsync(3_100);
    await expect(stamp).resolves.toBeNull();
    // Told nothing: a reading asked for now is not kept with it.
    expect(knownStampV1(2026)).toBe('0');
  } finally {
    vi.useRealTimers();
  }
});

it('keeps the roster the sheets carry, and forgets everything once the server refuses', async () => {
  let refused = false;
  const bodies: unknown[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_url: string, init?: RequestInit) => {
      if (refused) return new Response(null, { status: 403 });
      const asked = JSON.parse(String(init?.body)) as { operation?: string };
      bodies.push(asked);
      return asked.operation === 'stamp'
        ? Response.json({ contractVersion: 1, state: 'stamp', stamp: '5', grades: '3' })
        : Response.json(sheets('5'));
    }),
  );
  // The roster the sheets carry has the gradebook's stamp they came with, asked for with them: the
  // sheets' counts the attendance, which a roster does not read.
  expect((await readSheetsV1(2026, 10)).state).toBe('ready');
  expect(bodies).toEqual([
    { contractVersion: 1, year: 2026, classId: 10, grades: true, councilTotals: true },
  ]);
  expect(keptSheetsV1(2026, 10)?.stamp).toBe('5');
  expect(keptRosterV1(2026, 10)).toMatchObject({
    state: 'roster',
    stamp: '3',
    students: [{ id: 1, name: 'ALUNO SINTETICO UM', situation: 'EM CURSO' }],
  });
  refused = true;
  expect((await readRosterV1(2026, 10, true)).state).toBe('not-authorized');
  expect(keptSheetsV1(2026, 10)).toBeUndefined();
  expect(keptRosterV1(2026, 10)).toBeUndefined();
});

it('keeps the list the sheets brought over an older list that arrives after them', async () => {
  const roster = (situation: string) => ({
    contractVersion: 1,
    state: 'roster',
    year: 2026,
    stamp: '3',
    classGroup: { id: 10, label: '6A', name: '6º ANO A' },
    students: [{ id: 1, name: 'ALUNO SINTETICO UM', situation }],
  });
  const decided = {
    ...sheets('5'),
    students: [{ ...sheets('5').students[0]!, situation: 'APROVADO PELO CONSELHO' }],
  };
  let late: (response: Response) => void = () => undefined;
  vi.stubGlobal(
    'fetch',
    vi.fn((_url: string, init?: RequestInit) => {
      const asked = JSON.parse(String(init?.body)) as { operation?: string };
      if (asked.operation === 'stamp')
        return Promise.resolve(
          Response.json({ contractVersion: 1, state: 'stamp', stamp: '5', grades: '3' }),
        );
      // The list read ahead answers late, with the data of before the decision.
      if (asked.operation === 'roster') return new Promise<Response>((resolve) => (late = resolve));
      return Promise.resolve(Response.json(decided));
    }),
  );
  await readStampsV1(2026);
  const ahead = readRosterV1(2026, 10);
  // A decision of the Conselho in this browser, then the class chosen: its sheets have it.
  notifyLiveChangeV1('gradebook', { broadcast: false });
  await readSheetsV1(2026, 10);
  expect(keptRosterV1(2026, 10)?.students[0]?.situation).toBe('APROVADO PELO CONSELHO');
  late(Response.json(roster('EM RECUPERAÇÃO')));
  await ahead;
  expect(keptRosterV1(2026, 10)?.students[0]?.situation).toBe('APROVADO PELO CONSELHO');
});

/** The Portal's answer to one request for seals: 7 for each student it names. */
const sealsAnswer = (init: RequestInit) => {
  const { studentIds } = JSON.parse(String(init.body)) as { studentIds: number[] };
  const seals = studentIds.map((studentId) => ({ studentId, seals: 7 }));
  return Response.json({ contractVersion: 1, state: 'ready', seals });
};

it('asks again for the seals a refused reading did not bring, and keeps the ones it knew', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  let refused = true;
  const request = vi.fn(async (_path: string, init: RequestInit) =>
    refused
      ? Response.json({ contractVersion: 1, state: 'unavailable' }, { status: 503 })
      : sealsAnswer(init),
  );
  vi.stubGlobal('fetch', request);
  await askSealsV1([1, 2]);
  expect(knownSealsV1().size).toBe(0);
  refused = false;
  await askSealsV1([1, 2]);
  expect(Object.fromEntries(knownSealsV1())).toEqual({ 1: 7, 2: 7 });
  // Known this last minute: not asked for again. Older than that and refused: what was known stays.
  await askSealsV1([1, 2]);
  expect(request).toHaveBeenCalledTimes(2);
  vi.setSystemTime(Date.now() + 61_000);
  refused = true;
  await askSealsV1([1, 2]);
  expect(request).toHaveBeenCalledTimes(3);
  expect(Object.fromEntries(knownSealsV1())).toEqual({ 1: 7, 2: 7 });
});

it('keeps the seals of the first 200 when the request for the others is lost', async () => {
  const sizes: number[] = [];
  vi.stubGlobal('fetch', async (_path: string, init: RequestInit) => {
    const { studentIds } = JSON.parse(String(init.body)) as { studentIds: number[] };
    sizes.push(studentIds.length);
    if (sizes.length === 2) throw new TypeError('network');
    return sealsAnswer(init);
  });
  const school = Array.from({ length: 384 }, (_, index) => index + 1);
  await askSealsV1(school);
  expect(knownSealsV1().size).toBe(200);
  await askSealsV1(school);
  expect(knownSealsV1().size).toBe(384);
  expect(sizes).toEqual([200, 184, 184]);
});

it('gives up a request for seals that never answers, so that a print waiting for it goes on', async () => {
  vi.useFakeTimers();
  vi.stubGlobal('fetch', () => new Promise<Response>(() => undefined));
  const done = vi.fn();
  void askSealsV1([1]).then(done);
  await vi.advanceTimersByTimeAsync(29_000);
  expect(done).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(1_500);
  expect(done).toHaveBeenCalledTimes(1);
});
