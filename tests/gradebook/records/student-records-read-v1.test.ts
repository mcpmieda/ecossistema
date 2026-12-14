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
} from '../../../src/features/gradebook/records/student-records-read-v1';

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
    vi.fn(async () => (refused ? new Response(null, { status: 403 }) : Response.json(sheets('5')))),
  );
  expect((await readSheetsV1(2026, 10)).state).toBe('ready');
  expect(keptSheetsV1(2026, 10)?.stamp).toBe('5');
  expect(keptRosterV1(2026, 10)).toMatchObject({
    state: 'roster',
    stamp: '5',
    students: [{ id: 1, name: 'ALUNO SINTETICO UM', situation: 'EM CURSO' }],
  });
  refused = true;
  expect((await readRosterV1(2026, 10, true)).state).toBe('not-authorized');
  expect(keptSheetsV1(2026, 10)).toBeUndefined();
  expect(keptRosterV1(2026, 10)).toBeUndefined();
});
