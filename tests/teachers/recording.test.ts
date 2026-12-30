import './invented-school';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Known } from '../../src/teachers/home/answers';
import { expectedWords } from '../../src/teachers/home/expected';
import { recordedDictation } from '../../src/teachers/home/recording';
import { SCHOOL } from '../../src/teachers/school';

/** A microphone and a recorder of the browser, which the test holds. */
const track = { stop: vi.fn() };
const stream = { getTracks: () => [track] };
const getUserMedia = vi.fn<() => Promise<unknown>>();
let permission: PermissionState;
class Recorder {
  static readonly isTypeSupported = (kind: string) => kind === 'audio/mp4';
  state = 'inactive';
  ondataavailable: ((event: { data: Blob }) => void) | null = null;
  onstart: (() => void) | null = null;
  onstop: (() => void) | null = null;
  constructor(
    _stream: unknown,
    readonly options: { mimeType: string },
  ) {
    recorders.push(this);
  }
  start() {
    this.state = 'recording';
    this.onstart?.();
  }
  stop() {
    this.state = 'inactive';
    this.ondataavailable?.({ data: new Blob(['fala']) });
    this.onstop?.();
  }
}
let recorders: Recorder[] = [];
class Context {
  readonly state = 'suspended';
  readonly createAnalyser = () => ({ fftSize: 8, getFloatTimeDomainData: () => undefined });
  readonly createMediaStreamSource = () => ({ connect: () => undefined });
  readonly close = async () => undefined;
}
const sent: { url: string; body: { audio: string; words: string } }[] = [];
const answer = vi.fn<() => Promise<Response>>();
let told: string[];

const begin = async () => {
  const dictation = recordedDictation()!;
  dictation.onState(({ state, reason }) => told.push(reason ? `${state} ${reason}` : state));
  dictation.onFinal(({ text, cost }) => told.push(`${text}${cost}`));
  const words = () => 'Turmas: 6A.';
  await dictation.start({ language: 'pt-BR', words });
  return dictation;
};
/** The last thing that was told. */
const last = (said: string) => vi.waitFor(() => expect(told.at(-1)).toBe(said));

beforeEach(() => {
  [permission, recorders, told] = ['granted', [], []];
  sent.length = 0;
  track.stop.mockClear();
  getUserMedia.mockReset().mockResolvedValue(stream);
  answer
    .mockReset()
    .mockImplementation(async () =>
      Response.json({ state: 'written', text: 'abre o 6A', cost: 12 }),
    );
  let now = 0;
  // Each look at the clock is a tenth of a second later.
  vi.spyOn(performance, 'now').mockImplementation(() => (now += 100));
  vi.stubGlobal('MediaRecorder', Recorder);
  vi.stubGlobal('AudioContext', Context);
  Object.assign(navigator, {
    mediaDevices: { getUserMedia },
    permissions: { query: async () => ({ state: permission }) },
  });
  vi.stubGlobal('fetch', (url: string, options: RequestInit) => {
    sent.push({ url, body: JSON.parse(String(options.body)) });
    return answer();
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('records what is said, lets go of the microphone and has it written down', async () => {
  const dictation = await begin();
  expect(told).toEqual(['opening', 'listening']);
  expect(recorders[0]!.options.mimeType).toBe('audio/mp4');
  vi.mocked(performance.now).mockReturnValue(9000);
  dictation.stop();
  expect(track.stop).toHaveBeenCalledTimes(1);
  await last('idle stopped');
  expect(told.at(-2)).toBe('abre o 6A 12');
  expect(sent).toEqual([
    {
      url: expect.stringContaining('/api/gradebook/teachers-voice'),
      body: { audio: btoa('fala'), words: 'Turmas: 6A.' },
    },
  ]);
});
it('sends nothing of what was given up on, nor of a touch', async () => {
  const dictation = await begin();
  dictation.abort();
  expect(track.stop).toHaveBeenCalledTimes(1);
  const other = await begin();
  other.stop();
  await last('idle stopped');
  expect(sent).toEqual([]);
});
it('only opens the microphone when the browser had to ask, and says why it did not', async () => {
  permission = 'prompt';
  getUserMedia.mockImplementation(async () => {
    vi.mocked(performance.now).mockReturnValue(5000);
    return stream;
  });
  await begin();
  expect(told.at(-1)).toBe('idle let');
  expect(track.stop).toHaveBeenCalledTimes(1);
  for (const [name, state, why] of [
    ['NotAllowedError', 'denied', 'blocked'],
    ['NotAllowedError', 'prompt', 'not_granted'],
    ['NotReadableError', 'granted', 'taken'],
  ] as const) {
    permission = state;
    getUserMedia.mockRejectedValue(new DOMException('', name));
    await begin();
    await last(`idle ${why}`);
  }
  expect(recorders).toEqual([]);
});
it('asks once more when it did not get there, and then says so', async () => {
  answer.mockRejectedValueOnce(new TypeError('sem rede'));
  const dictation = await begin();
  vi.mocked(performance.now).mockReturnValue(9000);
  dictation.stop();
  await last('idle stopped');
  expect(sent).toHaveLength(2);
  for (const [back, why] of [
    [() => Promise.reject(new TypeError('sem rede')), 'offline'],
    [async () => Response.json({ state: 'over' }), 'over'],
    [async () => new Response(null, { status: 503 }), 'away'],
  ] as const) {
    answer.mockReset().mockImplementation(back);
    vi.mocked(performance.now).mockReturnValue(1000);
    const again = await begin();
    vi.mocked(performance.now).mockReturnValue(9000);
    again.stop();
    await last(`idle ${why}`);
  }
});
it('is told whom it may hear of in the class in sight, and nothing that a noise could turn into a request', () => {
  const [group] = SCHOOL.classes;
  const grades = Object.fromEntries(SCHOOL.classes.map(({ id, students }) => [id, [...students]]));
  const known = { group, grades, inSight: true } as unknown as Known;
  const first = [...new Set(group!.students.map(({ name }) => name.split(' ')[0]))];
  expect(expectedWords(known)).toBe(`Alunos: ${first.join(', ')}.`);
  expect(expectedWords({ ...known, inSight: false })).toBe('');
});
it('is not there where the browser does not record', () => {
  vi.unstubAllGlobals();
  expect(recordedDictation()).toBeNull();
});
