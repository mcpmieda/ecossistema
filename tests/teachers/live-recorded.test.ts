// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Heard } from '../../src/teachers/home/live/ears';
import { recordedEars } from '../../src/teachers/home/live/recorded-ears';

/** A microphone, how loud the room is, and the recorders on it. */
let loud = 0.001;
let records: string;
const recorders: Recorder[] = [];
class Recorder {
  static readonly isTypeSupported = (kind: string) => kind === records;
  state = 'inactive';
  ondataavailable: ((event: { data: Blob }) => void) | null = null;
  readonly mimeType: string;
  /** What was recorded since it was last asked for it. */
  sound = '';
  constructor(_stream: unknown, options: { mimeType: string }) {
    this.mimeType = options.mimeType;
    recorders.push(this);
  }
  start() {
    this.state = 'recording';
  }
  requestData() {
    this.ondataavailable?.({ data: new Blob([this.sound]) });
    this.sound = '';
  }
  stop() {
    this.state = 'inactive';
    this.requestData();
  }
}
const running = () => recorders.filter(({ state }) => state === 'recording');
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
const ended: (() => void)[] = [];
const track = {
  stop: vi.fn(),
  onended: null,
  addEventListener: (_type: string, tell: () => void) => void ended.push(tell),
};
const sent: string[] = [];
const heard: Heard[] = [];
const lost: string[] = [];
/** The service writes down what it is given. */
let write: (said: string) => Promise<object>;

const begin = async () => {
  const ears = recordedEars()!;
  ears.on({
    open: () => undefined,
    voice: () => undefined,
    heard: (one) => heard.push(one),
    lost: (why) => lost.push(why),
  });
  await ears.start(() => '');
  return ears;
};
const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);
const say = async (words: string, ms = 600) => {
  loud = 0.2;
  await wait(ms);
  running().at(-1)!.sound += words;
  loud = 0.001;
};

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'performance'],
  });
  recorders.length = sent.length = heard.length = lost.length = ended.length = 0;
  [loud, records] = [0.001, 'audio/webm;codecs=opus'];
  write = async (said) => ({ state: 'written', text: said, cost: 5 });
  vi.stubGlobal('MediaRecorder', Recorder);
  vi.stubGlobal('AudioContext', Context);
  vi.stubGlobal('fetch', async (_url: string, options: RequestInit) => {
    const said = atob((JSON.parse(String(options.body)) as { audio: string }).audio);
    sent.push(said);
    return Response.json(await write(said));
  });
  Object.assign(navigator, {
    mediaDevices: { getUserMedia: async () => ({ getTracks: () => [track] }) },
    permissions: { query: async () => ({ state: 'granted' }) },
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('sends nothing while nobody speaks, and begins again for what comes', async () => {
  const ears = await begin();
  await wait(30_000);
  expect(sent).toEqual([]);
  expect(recorders.length).toBeGreaterThan(4);
  expect(running().length).toBeLessThanOrEqual(2);
  ears.stop();
  expect(running()).toEqual([]);
});
it('writes down all of the request at each pause, and then the next one alone', async () => {
  const ears = await begin();
  await wait(200);
  await say('quem falta mais ');
  await wait(700);
  expect(heard.at(-1)).toMatchObject({ text: 'quem falta mais', isWhole: true, cost: 5 });
  await say('no 7B');
  await wait(700);
  expect(heard.at(-1)).toMatchObject({ text: 'quem falta mais no 7B', isWhole: true, cost: 10 });
  ears.next();
  await wait(100);
  await say('abre o 8A');
  await wait(700);
  expect(heard.at(-1)).toMatchObject({ text: 'abre o 8A', cost: 5 });
  ears.stop();
});
it('is not all of it while somebody speaks, nor while it is being written down', async () => {
  let answer = (_: object) => undefined as void;
  write = () => new Promise<object>((done) => (answer = done));
  const ears = await begin();
  await wait(200);
  await say('o 1 tirou 8 ');
  await wait(700);
  expect(heard).toEqual([]);
  loud = 0.2;
  await wait(400);
  answer({ state: 'written', text: 'o 1 tirou 8', cost: 5 });
  await wait(10);
  expect(heard.at(-1)).toMatchObject({ text: 'o 1 tirou 8', isWhole: false });
  ears.stop();
});
it('joins the pieces where half of a recording is not one', async () => {
  records = 'audio/mp4';
  const ears = await begin();
  await wait(200);
  await say('o 1 tirou 8');
  await wait(700);
  await say('o 2 tirou 7');
  await wait(700);
  expect(sent).toEqual(['o 1 tirou 8', 'o 2 tirou 7']);
  expect(heard.at(-1)!.text).toBe('o 1 tirou 8 o 2 tirou 7');
  ears.stop();
});
it('takes no knock on the table for a voice', async () => {
  const ears = await begin();
  await wait(200);
  await say('toc', 150);
  await wait(1000);
  expect(sent).toEqual([]);
  ears.stop();
});
it('writes it down anyway in a room where nobody is ever quiet', async () => {
  const ears = await begin();
  await wait(200);
  loud = 0.2;
  await wait(5500);
  expect(sent.length).toBeGreaterThan(0);
  ears.stop();
});
it('says so when a call takes the microphone, but not once it was stopped', async () => {
  const ears = await begin();
  ended[0]!();
  expect(lost).toEqual(['taken']);
  ears.stop();
  ended[0]!();
  expect(lost).toEqual(['taken']);
});
it.each(['over', 'away'] as const)('says why nothing was written down: %s', async (why) => {
  write = async () => ({ state: why });
  const ears = await begin();
  await wait(200);
  await say('abre o 7A');
  await wait(700);
  expect(lost).toEqual([why]);
  track.stop.mockClear();
  ears.stop();
  await wait(10);
  expect(track.stop).toHaveBeenCalledTimes(1);
});
