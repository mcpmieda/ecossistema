// @vitest-environment jsdom
// Cenário: os sons do celular. O do voto, no toque em Aprovar ou Reprovar, e o do resultado, quando
// o cartão fica verde ou vermelho porque a coordenação mostrou o resultado. Vêm com a página
// (baixados e decodificados antes de qualquer toque) e só tocam o que já está na memória: nada é
// baixado na hora. Um celular sem áudio segue em silêncio.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type PhoneSound = typeof import('../../src/council-live/phone/phone-sound-v1');

/** Each file decoded into a buffer that says which it was. */
const decodedOf = new Map<string, AudioBuffer>();
let fetches: string[];
let started: (AudioBuffer | null)[];
let resumes: number;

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
  decodeAudioData(bytes: ArrayBuffer) {
    const name = new TextDecoder().decode(bytes);
    const buffer = decodedOf.get(name) ?? ({ duration: 2, name } as unknown as AudioBuffer);
    decodedOf.set(name, buffer);
    return Promise.resolve(buffer);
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
  vi.stubGlobal('AudioContext', FakeOutputV1);
  vi.stubGlobal('OfflineAudioContext', FakeOfflineV1);
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      fetches.push(url);
      return new Response(url.split('/').pop());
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
    sound.preloadSoundsV1();
    sound.preloadSoundsV1();
    await settleV1();
    expect(fetches.map((url) => url.split('/').pop()).sort()).toEqual([
      'result-approve.mp3',
      'result-reject.mp3',
      'vote-sound.mp3',
    ]);

    sound.playVoteSoundV1();
    // Started inside the press itself, with the audio woken in the same gesture.
    expect(started).toEqual([decodedOf.get('vote-sound.mp3')]);
    expect(resumes).toBe(1);
    expect(fetches).toHaveLength(3);
  });

  it('plays the result once, as the card on screen turns green or red', async () => {
    const sound = await loadV1();
    sound.preloadSoundsV1();
    await settleV1();
    const alice = (outcome: 'approved' | 'rejected' | null) => ({ key: '7:1', outcome });
    const bruno = (outcome: 'approved' | 'rejected' | null) => ({ key: '7:2', outcome });

    expect(sound.resultArrivedV1(alice(null), alice('approved'))).toBe('approved');
    expect(sound.resultArrivedV1(bruno(null), bruno('rejected'))).toBe('rejected');
    // Never touched, the audio is asleep: the result is not kept to sound at the next touch.
    sound.playResultSoundV1('approved');
    expect(started).toEqual([]);
    globalThis.dispatchEvent(new Event('pointerup'));
    started = [];
    sound.playResultSoundV1('approved');
    sound.playResultSoundV1('rejected');
    expect(started).toEqual([
      decodedOf.get('result-approve.mp3'),
      decodedOf.get('result-reject.mp3'),
    ]);

    // Opening on a decided card, the same result drawn again, a decided student coming back or
    // no result yet: nothing arrived.
    expect(sound.resultArrivedV1(null, alice('approved'))).toBeNull();
    expect(sound.resultArrivedV1(alice('approved'), alice('approved'))).toBeNull();
    expect(sound.resultArrivedV1(alice('approved'), bruno('rejected'))).toBeNull();
    expect(sound.resultArrivedV1(alice(null), alice(null))).toBeNull();
  });

  it('wakes the audio on the first touch, before any vote', async () => {
    const sound = await loadV1();
    sound.preloadSoundsV1();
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
      sound.preloadSoundsV1();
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
    missing.preloadSoundsV1();
    await settleV1();
    expect(() => missing.playVoteSoundV1()).not.toThrow();
    expect(() => missing.playResultSoundV1('approved')).not.toThrow();
    expect(started).toEqual([]);

    vi.stubGlobal('AudioContext', undefined);
    const mute = await loadV1();
    mute.preloadSoundsV1();
    expect(() => mute.playVoteSoundV1()).not.toThrow();
    expect(started).toEqual([]);
  });
});
