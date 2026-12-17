// @vitest-environment jsdom
// Cenário: o som do voto no celular. Vem com a página (baixado e decodificado antes de qualquer
// toque) e, no toque em Aprovar ou Reprovar, só toca o que já está na memória: nada é baixado na
// hora. Um celular sem áudio vota em silêncio.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type PhoneSound = typeof import('../../src/council-live/phone/phone-sound-v1');

const decodedSound = { duration: 1 } as AudioBuffer;
let fetches: string[];
let started: (AudioBuffer | null)[];
let resumes: number;
let gains: { value: number }[];

class FakeOutputV1 {
  state = 'suspended';
  sampleRate = 44_100;
  destination = {};
  resume() {
    resumes++;
    this.state = 'running';
    return Promise.resolve();
  }
  createBuffer() {
    return { duration: 0 } as AudioBuffer;
  }
  createGain() {
    const gain = { gain: { value: 1 }, connect: (to: unknown) => to };
    gains.push(gain.gain);
    return gain;
  }
  createBufferSource() {
    const source = {
      buffer: null as AudioBuffer | null,
      connect: (to: unknown) => to,
      start: () => started.push(source.buffer),
    };
    return source;
  }
}
class FakeOfflineV1 {
  decodeAudioData() {
    return Promise.resolve(decodedSound);
  }
}

async function loadV1(): Promise<PhoneSound> {
  vi.resetModules();
  return import('../../src/council-live/phone/phone-sound-v1');
}
/** The file read and decoded: a few turns of the clock. */
async function settleV1() {
  for (let turn = 0; turn < 5; turn++) await new Promise((resolve) => setTimeout(resolve, 0));
}

beforeEach(() => {
  fetches = [];
  started = [];
  resumes = 0;
  gains = [];
  vi.stubGlobal('AudioContext', FakeOutputV1);
  vi.stubGlobal('OfflineAudioContext', FakeOfflineV1);
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      fetches.push(url);
      return new Response(new Uint8Array([1, 2, 3]));
    }),
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  // Each test loads its own copy of the module: a first touch left waiting by one (it removes
  // itself, with no audio now to wake) must not answer the next test's touch.
  globalThis.dispatchEvent(new Event('pointerup'));
});

describe('O som do voto no celular', () => {
  it('is fetched with the page and plays at the press with nothing fetched then', async () => {
    const sound = await loadV1();
    sound.preloadVoteSoundV1();
    sound.preloadVoteSoundV1();
    await settleV1();
    expect(fetches).toHaveLength(1);
    expect(fetches[0]).toMatch(/vote-sound\.mp3$/u);

    sound.playVoteSoundV1();
    // Started inside the press itself, with the audio woken in the same gesture.
    expect(started).toEqual([decodedSound]);
    expect(resumes).toBe(1);
    // A third louder than the file.
    expect(gains).toEqual([{ value: 1.3 }]);
    expect(fetches).toHaveLength(1);
  });

  it('wakes the audio on the first touch, before any vote', async () => {
    const sound = await loadV1();
    sound.preloadVoteSoundV1();
    await settleV1();
    globalThis.dispatchEvent(new Event('pointerup'));
    expect(resumes).toBe(1);
    expect(started).toHaveLength(1);
    globalThis.dispatchEvent(new Event('pointerup'));
    expect(started).toHaveLength(1);
  });

  it('sounds also on an iPhone set to silent', async () => {
    const session = { type: 'auto' };
    Object.defineProperty(navigator, 'audioSession', { value: session, configurable: true });
    try {
      const sound = await loadV1();
      sound.preloadVoteSoundV1();
      expect(session.type).toBe('playback');
    } finally {
      Reflect.deleteProperty(navigator, 'audioSession');
    }
  });

  it('votes in silence when the sound has not arrived or the phone has no audio', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 404 })),
    );
    const missing = await loadV1();
    missing.preloadVoteSoundV1();
    await settleV1();
    expect(() => missing.playVoteSoundV1()).not.toThrow();
    expect(started).toEqual([]);

    vi.stubGlobal('AudioContext', undefined);
    const mute = await loadV1();
    mute.preloadVoteSoundV1();
    expect(() => mute.playVoteSoundV1()).not.toThrow();
    expect(started).toEqual([]);
  });
});
