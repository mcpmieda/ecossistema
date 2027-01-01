import './invented-school';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Known } from '../../src/teachers/home/answers';
import { expectedWords } from '../../src/teachers/home/expected';
import { KEPT, recordedDictation } from '../../src/teachers/home/recording';
import { SCHOOL } from '../../src/teachers/school';

/** A microphone and a recorder of the browser, which the test holds. */
const track = { stop: vi.fn(), onended: null };
const stream = { getTracks: () => [track] };
const getUserMedia = vi.fn<() => Promise<unknown>>();
let permission: PermissionState;
class Recorder {
  static readonly isTypeSupported = (kind: string) => kind === records;
  state = 'inactive';
  ondataavailable: ((event: { data: Blob }) => void) | null = null;
  onstart: (() => void) | null = null;
  onstop: (() => void) | null = null;
  constructor(
    _stream: unknown,
    readonly options: { mimeType: string },
    readonly mimeType = options.mimeType,
  ) {
    recorders.push(this);
  }
  start() {
    this.state = 'recording';
    this.onstart?.();
  }
  requestData() {
    this.ondataavailable?.({ data: new Blob(['meia ']) });
  }
  stop() {
    this.state = 'inactive';
    this.ondataavailable?.({ data: new Blob(['fala']) });
    this.onstop?.();
  }
}
let recorders: Recorder[] = [];
/** What this browser records in, and how loud the room is. */
let records: string;
let loud: number;
class Context {
  readonly state = 'running';
  readonly resume = async () => undefined;
  readonly createAnalyser = () => ({
    fftSize: 8,
    getFloatTimeDomainData: (wave: Float32Array) => wave.fill(loud),
  });
  readonly createMediaStreamSource = () => ({ connect: () => undefined });
  readonly close = async () => undefined;
}
const sent: { url: string; body: { audio: string; words: string } }[] = [];
const answer = vi.fn<() => Promise<Response>>();
let told: string[];
let opened: boolean[];
/** The page has one microphone: none of a test stays for the next one. */
const offs: (() => void)[] = [];

const begin = async (dictation = recordedDictation()!) => {
  dictation.onState(({ state, reason }) => told.push(reason ? `${state} ${reason}` : state));
  offs.push(dictation.onReady(({ isReady }) => opened.push(isReady)));
  dictation.onPartial(({ text }) => told.push(`${text}…`));
  dictation.onFinal(({ text, cost }) => told.push(`${text}${cost}`));
  const words = () => 'Turmas: 6A.';
  await dictation.start({ language: 'pt-BR', words });
  return dictation;
};
/** The last thing that was told. */
const last = (said: string) => vi.waitFor(() => expect(told.at(-1)).toBe(said));

beforeEach(() => {
  [permission, recorders, told, opened] = ['granted', [], [], []];
  [records, loud] = ['audio/webm;codecs=opus', 0];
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
  for (const off of offs.splice(0)) off();
  KEPT.leave();
  KEPT.rest();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('records what is said and has it written down', async () => {
  const dictation = await begin();
  expect(told).toEqual(['opening', 'listening']);
  expect(recorders[0]!.options.mimeType).toBe('audio/webm;codecs=opus');
  vi.mocked(performance.now).mockReturnValue(9000);
  dictation.stop();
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
  const other = await begin();
  other.stop();
  await last('idle stopped');
  expect(sent).toEqual([]);
});
describe('the microphone', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('stays open for a minute, for the next request to lose none of its beginning', async () => {
    const dictation = await begin();
    dictation.abort();
    await vi.advanceTimersByTimeAsync(50_000);
    await dictation.start({ language: 'pt-BR', words: () => '' });
    expect(getUserMedia).toHaveBeenCalledTimes(1);
    // Longer than it is kept, while somebody speaks.
    await vi.advanceTimersByTimeAsync(70_000);
    expect(track.stop).not.toHaveBeenCalled();
    dictation.abort();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(track.stop).toHaveBeenCalledTimes(1);
    expect(opened).toEqual([true, false]);
  });
  it('is not opened by what was given up on while the browser was asked about it', async () => {
    const dictation = recordedDictation()!;
    dictation.warm();
    dictation.rest();
    await vi.advanceTimersByTimeAsync(10);
    void dictation.start({ language: 'pt-BR', words: () => '' });
    dictation.abort();
    await vi.advanceTimersByTimeAsync(10);
    expect(getUserMedia).not.toHaveBeenCalled();
  });
  it('opens before it is touched only where nobody is asked, and closes for who writes', async () => {
    const dictation = recordedDictation()!;
    offs.push(dictation.onReady(({ isReady }) => opened.push(isReady)));
    permission = 'prompt';
    dictation.warm();
    await vi.advanceTimersByTimeAsync(10);
    expect(getUserMedia).not.toHaveBeenCalled();
    permission = 'granted';
    dictation.warm();
    await vi.advanceTimersByTimeAsync(10);
    dictation.rest();
    await vi.advanceTimersByTimeAsync(10);
    expect(opened).toEqual([true, false]);
    expect(track.stop).toHaveBeenCalledTimes(1);
  });
});
/** Somebody speaks for a while and rests. */
const sayAndRest = async () => {
  loud = 0.001;
  await vi.advanceTimersByTimeAsync(100);
  loud = 0.2;
  await vi.advanceTimersByTimeAsync(300);
  loud = 0.001;
  await vi.advanceTimersByTimeAsync(600);
};
describe('at a pause', () => {
  beforeEach(() => void vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] }));
  afterEach(() => void vi.useRealTimers());

  it('has what was said written down already, and who says no more finds it done', async () => {
    const dictation = await begin();
    vi.mocked(performance.now).mockReturnValue(3000);
    await sayAndRest();
    await last('abre o 6A…');
    dictation.stop();
    await last('idle stopped');
    expect(told.at(-2)).toBe('abre o 6A 12');
    expect(sent.map(({ body }) => atob(body.audio))).toEqual(['meia ']);
  });
  it('writes all of it down again for who goes on, and counts both', async () => {
    const dictation = await begin();
    vi.mocked(performance.now).mockReturnValue(3000);
    await sayAndRest();
    loud = 0.2;
    await vi.advanceTimersByTimeAsync(200);
    dictation.stop();
    await last('idle stopped');
    expect(told.at(-2)).toBe('abre o 6A 24');
    expect(sent.map(({ body }) => atob(body.audio))).toEqual(['meia ', 'meia fala']);
  });
  it('does not say half of it after all of it was sent', async () => {
    let late = (_: Response) => undefined as void;
    answer.mockImplementationOnce(() => new Promise<Response>((done) => (late = done)));
    const dictation = await begin();
    vi.mocked(performance.now).mockReturnValue(3000);
    await sayAndRest();
    loud = 0.2;
    await vi.advanceTimersByTimeAsync(200);
    dictation.stop();
    await last('idle stopped');
    late(Response.json({ state: 'written', text: 'abre o', cost: 12 }));
    await new Promise((done) => setTimeout(done, 20));
    expect(told.at(-1)).toBe('idle stopped');
  });
  it('waits for the end where half of a recording is not one', async () => {
    records = 'audio/mp4';
    const dictation = await begin();
    vi.mocked(performance.now).mockReturnValue(3000);
    await sayAndRest();
    expect(sent).toEqual([]);
    dictation.stop();
    await last('idle stopped');
    expect(sent).toHaveLength(1);
  });
});
it('only opens the microphone when the browser had to ask, and says why it did not', async () => {
  permission = 'prompt';
  getUserMedia.mockImplementation(async () => {
    vi.mocked(performance.now).mockReturnValue(5000);
    return stream;
  });
  await begin();
  expect(told.at(-1)).toBe('idle let');
  // Opened by the yes, it stays for the next one.
  KEPT.rest();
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
