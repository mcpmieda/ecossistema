import { afterEach, expect, it, vi } from 'vitest';
import { createKeptReadsV1 } from '../../../src/shared/live-data/kept-reads-v1';
import {
  forgetStudentRecordsV1,
  keptRosterV1,
  keptSheetsV1,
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
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_url: string, init?: RequestInit) => {
      if (refused) return new Response(null, { status: 403 });
      const asked = JSON.parse(String(init?.body)) as { operation?: string };
      return asked.operation === 'stamp'
        ? Response.json({ contractVersion: 1, state: 'stamp', stamp: '5', grades: '3' })
        : Response.json(sheets('5'));
    }),
  );
  // No gradebook stamp known yet: the roster the sheets carry is checked at the next look.
  expect((await readSheetsV1(2026, 10)).state).toBe('ready');
  expect(keptRosterV1(2026, 10)?.stamp).toBe('0');
  // With the gradebook's stamp known before the reading, the roster carries that one: the sheets'
  // counts the attendance, which a roster does not read.
  expect(await readStampsV1(2026)).toEqual({ stamp: '5', grades: '3' });
  expect(knownStampV1(2026, 'grades')).toBe('3');
  expect((await readSheetsV1(2026, 10, true)).state).toBe('ready');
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
