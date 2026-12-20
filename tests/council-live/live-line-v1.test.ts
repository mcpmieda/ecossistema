// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { connectLiveV1 } from '../../src/council-live/live-line-v1';

/** A socket that opens at once; `answers` says whether the room still answers its 'ping'. */
class FakeSocketV1 {
  static readonly OPEN = 1;
  static made: FakeSocketV1[] = [];
  static answers = true;
  static slow = false;
  /** Whether a new socket opens. */
  static opens = true;
  readyState = 0;
  sent: string[] = [];
  closed = false;
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onclose: ((event: { reason: string }) => void) | null = null;
  constructor() {
    FakeSocketV1.made.push(this);
    if (!FakeSocketV1.opens) return;
    setTimeout(() => {
      this.readyState = 1;
      this.onopen?.();
    });
  }
  send(text: string) {
    this.sent.push(text);
    if (text === 'ping' && FakeSocketV1.answers)
      setTimeout(() => this.onmessage?.({ data: 'pong' }), FakeSocketV1.slow ? 8_000 : 100);
  }
  close() {
    this.closed = true;
    this.readyState = 3;
  }
}

beforeEach(() => {
  vi.useFakeTimers();
  FakeSocketV1.made = [];
  FakeSocketV1.answers = true;
  FakeSocketV1.slow = false;
  FakeSocketV1.opens = true;
  vi.stubGlobal('WebSocket', FakeSocketV1);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('asks by request when the browser refuses the socket outright, and goes on trying it', async () => {
  let refused = 0;
  vi.stubGlobal(
    'WebSocket',
    class {
      constructor() {
        refused += 1;
        throw new DOMException('refused', 'SecurityError');
      }
    },
  );
  const connected: boolean[] = [];
  const poll = vi.fn(async () => true);
  const line = connectLiveV1('/socket', {
    message: () => undefined,
    connected: (value) => connected.push(value),
    poll,
  });
  await vi.advanceTimersByTimeAsync(20_000);
  expect(refused).toBeGreaterThan(1);
  expect(poll).toHaveBeenCalled();
  expect(connected.at(-1)).toBe(true);
  line.close();
});

it('keeps a line the room answers slowly', async () => {
  FakeSocketV1.slow = true;
  const connected: boolean[] = [];
  const line = connectLiveV1('/socket', {
    message: () => undefined,
    connected: (value) => connected.push(value),
    poll: async () => false,
  });
  await vi.advanceTimersByTimeAsync(120_000);
  expect(FakeSocketV1.made).toHaveLength(1);
  expect(connected).toEqual([true]);
  line.close();
});

it('keeps a line the room answers, and takes one it no longer answers for down within 20 s', async () => {
  const connected: boolean[] = [];
  const line = connectLiveV1('/socket', {
    message: () => undefined,
    connected: (value) => connected.push(value),
    poll: async () => false,
  });
  await vi.advanceTimersByTimeAsync(60_000);
  expect(FakeSocketV1.made).toHaveLength(1);
  expect(FakeSocketV1.made[0]!.sent.filter((text) => text === 'ping')).toHaveLength(6);
  expect(connected).toEqual([true]);

  // A Wi-Fi without internet: the socket stays open, nothing comes back.
  FakeSocketV1.answers = false;
  await vi.advanceTimersByTimeAsync(19_000);
  expect(connected).toEqual([true]);
  await vi.advanceTimersByTimeAsync(1_000);
  expect(connected).toEqual([true, false]);
  expect(FakeSocketV1.made[0]!.closed).toBe(true);
  // The internet back: the line opens again on its own.
  FakeSocketV1.answers = true;
  await vi.advanceTimersByTimeAsync(1_100);
  expect(FakeSocketV1.made).toHaveLength(2);
  expect(connected.at(-1)).toBe(true);
  line.close();
});

it('takes no late answer of a request for the line once the socket opened again', async () => {
  FakeSocketV1.opens = false;
  const connected: boolean[] = [];
  let answer: (value: boolean) => void = () => undefined;
  const line = connectLiveV1('/socket', {
    message: () => undefined,
    connected: (value) => connected.push(value),
    // A request that hangs on a Wi-Fi without internet.
    poll: () => new Promise<boolean>((resolve) => (answer = resolve)),
  });
  await vi.advanceTimersByTimeAsync(10_000);
  // The internet back: the socket opens; the request that hung fails afterwards.
  FakeSocketV1.opens = true;
  line.reopen();
  await vi.advanceTimersByTimeAsync(100);
  expect(connected.at(-1)).toBe(true);
  answer(false);
  await vi.advanceTimersByTimeAsync(100);
  expect(connected.at(-1)).toBe(true);
  line.close();
});
