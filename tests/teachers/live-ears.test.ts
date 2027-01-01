// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { browserEars, joined } from '../../src/teachers/home/live/browser-ears';
import type { Heard } from '../../src/teachers/home/live/ears';

type Result = { isFinal: boolean } & { transcript: string; confidence?: number }[];
const listeners: Listener[] = [];
class Listener {
  continuous = false;
  onaudiostart: (() => void) | null = null;
  onresult: ((event: object) => void) | null = null;
  onerror: ((event: { error: string }) => void) | null = null;
  onend: (() => void) | null = null;
  readonly start = vi.fn(() => this.begin());
  readonly abort = vi.fn(() => this.onend?.());
  constructor() {
    listeners.push(this);
  }
  /** The microphone is open. */
  begin() {
    this.onaudiostart?.();
  }
  /** Every result of this session until now, as the browser gives them. */
  say(...said: string[]) {
    const results = said.map((transcript): Result =>
      Object.assign([{ transcript }], { isFinal: true }),
    );
    this.onresult?.({ resultIndex: 0, results });
  }
}
const heard: string[] = [];
const told: string[] = [];
const begin = async () => {
  const ears = browserEars()!;
  ears.on({
    open: () => told.push('open'),
    closed: () => told.push('closed'),
    voice: () => undefined,
    heard: ({ text }: Heard) => heard.push(text),
    lost: (why) => told.push(why),
  });
  await ears.start(() => '');
  return ears;
};
beforeEach(() => {
  vi.useFakeTimers();
  listeners.length = heard.length = told.length = 0;
  vi.stubGlobal('SpeechRecognition', Listener);
  Object.assign(navigator, { permissions: { query: async () => ({ state: 'granted' }) } });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('is once all of it where each result brings the ones before it again', () => {
  const as = (...said: string[]) => joined(said.map((text) => ({ text, others: [] })));
  expect(as('quem', 'quem está', 'quem está abaixo').map(({ text }) => text)).toEqual([
    'quem está abaixo',
  ]);
  expect(as('o 1 tirou 8', 'o 2 tirou 7').map(({ text }) => text)).toEqual([
    'o 1 tirou 8',
    'o 2 tirou 7',
  ]);
});
describe('one request after another, by the browser', () => {
  it('goes on in the same session, and the next one begins where the last ended', async () => {
    const ears = await begin();
    expect(told).toEqual(['open']);
    listeners[0]!.say('quem está abaixo');
    ears.next();
    listeners[0]!.say('quem está abaixo', 'abre o 7A');
    expect(heard).toEqual(['quem está abaixo', 'abre o 7A']);
    expect(listeners).toHaveLength(1);
  });
  it('hears nobody in the sentence that comes again when it is over, as Android gives it', async () => {
    const overs: boolean[] = [];
    const ears = browserEars()!;
    const voice = vi.fn();
    ears.on({ open: vi.fn(), voice, heard: ({ isOver }) => overs.push(isOver), lost: vi.fn() });
    await ears.start(() => '');
    const give = (transcript: string, confidence: number) =>
      listeners.at(-1)!.onresult!({
        resultIndex: 0,
        results: [Object.assign([{ transcript, confidence }], { isFinal: true })],
      });
    give('abre o', 0);
    give('abre o 7A', 0);
    give('Abre o 7A', 0.9);
    expect(voice).toHaveBeenCalledTimes(2);
    expect(overs).toEqual([false, false, true]);
  });
  it('takes only what is new of a piece that went on after the request was taken', async () => {
    const ears = await begin();
    listeners[0]!.say('quem está abaixo');
    ears.next();
    listeners[0]!.say('quem está abaixo e no 7B');
    expect(heard.at(-1)).toBe('e no 7B');
    // Said again, as it was, there is nothing new.
    ears.next();
    listeners[0]!.say('quem está abaixo e no 7B');
    expect(heard).toHaveLength(2);
  });
  it('hears who goes on also when the browser writes what was taken in another way', async () => {
    const ears = await begin();
    listeners[0]!.say('abre o 7D');
    ears.next();
    listeners[0]!.say('Abre o sétimo D');
    listeners[0]!.say('Abre o sétimo D na sala');
    expect(heard).toEqual(['abre o 7D', 'na sala']);
  });
  it('keeps what was being said when the browser stops by itself', async () => {
    await begin();
    listeners[0]!.say('o 1 tirou 8');
    listeners[0]!.onend!();
    await vi.advanceTimersByTimeAsync(0);
    listeners[1]!.say('o 2 tirou 7');
    expect(heard.at(-1)).toBe('o 1 tirou 8 o 2 tirou 7');
  });
  it('begins again less and less often in the silence, for each time is heard', async () => {
    await begin();
    for (const wait of [300, 600, 1000, 1000]) {
      const before = listeners.length;
      listeners.at(-1)!.onend!();
      await vi.advanceTimersByTimeAsync(wait - 1);
      expect(listeners).toHaveLength(before);
      await vi.advanceTimersByTimeAsync(1);
      expect(listeners).toHaveLength(before + 1);
    }
  });
  it('listens at once when somebody is about to speak, and not twice', async () => {
    const ears = await begin();
    ears.awake!();
    expect(listeners).toHaveLength(1);
    for (let times = 0; times < 3; times++) {
      listeners.at(-1)!.onend!();
      await vi.advanceTimersByTimeAsync(1000);
    }
    const before = listeners.length;
    listeners.at(-1)!.onend!();
    ears.awake!();
    await vi.advanceTimersByTimeAsync(5000);
    expect(listeners).toHaveLength(before + 1);
  });
  it('tells when it is closed, and tries again when it does not open', async () => {
    await begin();
    const { begin: opens } = Listener.prototype;
    Listener.prototype.begin = () => undefined;
    listeners[0]!.onend!();
    await vi.advanceTimersByTimeAsync(300);
    expect([told, listeners.length]).toEqual([['open', 'closed'], 2]);
    Listener.prototype.begin = opens;
    await vi.advanceTimersByTimeAsync(4000);
    expect([told, listeners.length]).toEqual([['open', 'closed', 'open'], 3]);
    expect(listeners[1]!.abort).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(listeners).toHaveLength(3);
  });
  it('opens the microphone again when it went deaf and does not say so, with what was said before', async () => {
    await begin();
    listeners[0]!.say('o 1 tirou 8');
    await vi.advanceTimersByTimeAsync(11_000);
    expect(listeners).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1000);
    expect([listeners[0]!.abort.mock.calls.length, listeners.length]).toEqual([1, 2]);
    expect(told).toEqual(['open', 'closed', 'open']);
    listeners[1]!.say('o 2 tirou 7');
    expect(heard.at(-1)).toBe('o 1 tirou 8 o 2 tirou 7');
  });
  it('does so at once after something loud was not heard, unless it hears by then', async () => {
    const ears = await begin();
    ears.awake!(true);
    await vi.advanceTimersByTimeAsync(1000);
    listeners[0]!.say('quem está abaixo');
    await vi.advanceTimersByTimeAsync(3000);
    expect(listeners).toHaveLength(1);
    ears.awake!(true);
    await vi.advanceTimersByTimeAsync(1500);
    expect(listeners).toHaveLength(2);
    ears.stop();
    await vi.advanceTimersByTimeAsync(20_000);
    expect(listeners).toHaveLength(2);
  });
  it('waits for as long as it takes to be let listen', async () => {
    const { begin: opens } = Listener.prototype;
    Listener.prototype.begin = () => undefined;
    await begin();
    await vi.advanceTimersByTimeAsync(60_000);
    Listener.prototype.begin = opens;
    expect(listeners).toHaveLength(1);
  });
  it('stops when told to, and says why it cannot go on', async () => {
    const ears = await begin();
    ears.stop();
    await vi.advanceTimersByTimeAsync(5000);
    expect(listeners).toHaveLength(1);
    await ears.start(() => '');
    const refuse = (error: string) => {
      listeners.at(-1)!.onerror!({ error });
      listeners.at(-1)!.onend!();
      return vi.advanceTimersByTimeAsync(1500);
    };
    for (let times = 0; times < 4; times++) await refuse('network');
    expect(told.at(-1)).toBe('offline');
    await ears.start(() => '');
    await refuse('service-not-allowed');
    expect(told.at(-1)).toBe('unavailable');
  });
  it.each(['audio-capture', 'not-allowed', 'network'])(
    'waits for Android to close what listened before, which it says as %s',
    async (error) => {
      const ears = browserEars()!;
      ears.on({
        open: () => told.push('open'),
        voice: () => undefined,
        heard: ({ text }: Heard) => heard.push(text),
        lost: (why) => told.push(why),
      });
      vi.spyOn(Listener.prototype, 'begin').mockImplementationOnce(() => undefined);
      await ears.start(() => '');
      listeners[0]!.onerror!({ error });
      listeners[0]!.onend!();
      await vi.advanceTimersByTimeAsync(300);
      expect(told).toEqual(['open']);
      listeners[1]!.say('abre o 7A');
      expect(heard).toEqual(['abre o 7A']);
    },
  );
  it('does not come back after it was told to stop while it waited', async () => {
    const ears = await begin();
    listeners[0]!.onerror!({ error: 'audio-capture' });
    listeners[0]!.onend!();
    await vi.advanceTimersByTimeAsync(0);
    ears.stop();
    await vi.advanceTimersByTimeAsync(5000);
    expect(listeners).toHaveLength(1);
  });
});
