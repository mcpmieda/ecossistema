// @vitest-environment jsdom
import './invented-school';
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AloudAnswerV1 } from '../../shared/teachers/aloud-v1';
import { mouthOf } from '../../src/teachers/home/aloud/mouth';
import type { OnPage } from '../../src/teachers/home/aloud/say';
import { useAloud } from '../../src/teachers/home/aloud/use-aloud';

let answer: AloudAnswerV1;
const sayAloud = vi.hoisted(() => vi.fn());
vi.mock('../../src/teachers/server', () => ({ sayAloud }));

/** What the browser said with its own voice, and how it is told that it ended. */
const said: { text: string; onend?: () => void }[] = [];
const cancel = vi.fn();
/** The sounds of the school that were played. */
const played: { onended?: () => void; start: () => void; stop: () => void }[] = [];
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
  answer = { state: 'away' };
  sayAloud.mockReset().mockImplementation(async () => answer);
  cancel.mockReset();
  said.length = 0;
  played.length = 0;
  vi.stubGlobal('speechSynthesis', {
    speak: (one: (typeof said)[number]) => void said.push(one),
    cancel,
    getVoices: () => [],
  });
  vi.stubGlobal(
    'SpeechSynthesisUtterance',
    class {
      constructor(readonly text: string) {}
    },
  );
  vi.stubGlobal(
    'AudioContext',
    class {
      state = 'running';
      destination = {};
      decodeAudioData = async () => ({});
      createBufferSource() {
        const own = { connect: vi.fn(), start: vi.fn(), stop: vi.fn() };
        played.push(own);
        return own;
      }
    },
  );
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
const wait = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));

describe('the mouth', () => {
  it('has the school’s voice, asked for once for each phrase', async () => {
    answer = { state: 'said', audio: btoa('som') };
    const mouth = mouthOf();
    const quiet = vi.fn();
    mouth.onQuiet(quiet);
    mouth.wake();
    for (const times of [1, 2]) {
      mouth.say({ say: 'done' });
      await wait();
      expect(mouth.isSpeaking()).toBe(true);
      expect(played).toHaveLength(times);
      played.at(-1)!.onended!();
      await wait(300);
      expect(mouth.isSpeaking()).toBe(false);
    }
    expect([sayAloud.mock.calls.length, played.length, said.length]).toEqual([1, 2, 0]);
    expect(quiet).toHaveBeenCalledTimes(2);
  });
  it('has the browser’s while the school’s is not there, and does not ask for it all the time', async () => {
    const mouth = mouthOf();
    mouth.wake();
    await wait(1);
    for (const say of ['done', 'shown', 'none'] as const) {
      mouth.say({ say });
      await wait();
      said.at(-1)!.onend!();
      await wait(300);
    }
    expect(said.map(({ text }) => text)).toEqual(['Pronto.', 'Está na tela.', 'Ninguém.']);
    expect(sayAloud).toHaveBeenCalledOnce();
  });
  it('may hear itself for a while after it ends, and not for ever', async () => {
    const mouth = mouthOf();
    expect(mouth.echo()).toBeNull();
    mouth.say({ say: 'done' });
    await wait();
    said[0]!.onend!();
    await wait(300);
    expect([...mouth.echo()!]).toEqual(['pronto']);
    await wait(2500);
    expect(mouth.echo()).toBeNull();
  });
  it('stops at once, and a browser that never says it ended does not keep it speaking', async () => {
    const mouth = mouthOf();
    mouth.say({ say: 'done' });
    await wait();
    mouth.hush();
    expect([mouth.isSpeaking(), cancel.mock.calls.length]).toEqual([false, 1]);
    mouth.say({ say: 'done' });
    await wait();
    await wait(5000);
    expect(mouth.isSpeaking()).toBe(false);
  });
  it('does not say what was asked for before it was told to be quiet', async () => {
    const mouth = mouthOf();
    mouth.wake();
    mouth.say({ say: 'done' });
    mouth.hush();
    await wait(10);
    expect([said, mouth.isSpeaking()]).toEqual([[], false]);
  });
});

describe('answering out loud', () => {
  const REST: OnPage = {
    answer: { kind: 'rest', line: '' },
    found: 0,
    marks: 0,
    changed: 0,
    draft: null,
  };
  const SAID: OnPage = { ...REST, answer: { kind: 'said', line: 'Davi: 4,5.' } };
  const note = vi.fn();
  const begin = () =>
    renderHook(
      ({ page = REST, isLive = false, isHeard = false }) =>
        useAloud(mouth, page, { isLive, isHeard, note }),
      { initialProps: {} as { page?: OnPage; isLive?: boolean; isHeard?: boolean } },
    );
  let mouth: ReturnType<typeof mouthOf>;
  const say = vi.fn();
  beforeEach(() => {
    say.mockReset();
    mouth = { ...mouthOf(), say };
  });
  const phrases = () => say.mock.calls.map(([phrase]) => (phrase as { say: string }).say);

  it('begins when it is told to, and never before', () => {
    const { result, rerender } = begin();
    rerender({ page: SAID });
    expect(phrases()).toEqual([]);
    act(() => void expect(result.current.left('quem faltou', true)).toBe('quem faltou'));
    act(() => void expect(result.current.left('fale em voz alta', true)).toBeNull());
    expect([result.current.voice, phrases()]).toEqual(['on', ['on']]);
    rerender({ page: { ...SAID, answer: { ...SAID.answer } } });
    expect(phrases()).toEqual(['on', 'shown']);
  });
  it('is quiet when it is told to, and goes on so', () => {
    const { result, rerender } = begin();
    act(() => void result.current.left('fale em voz alta', true));
    act(() => void expect(result.current.left('silêncio', false)).toBeNull());
    expect(result.current.voice).toBe('off');
    rerender({ page: SAID });
    expect(phrases()).toEqual(['on']);
  });
  it('does as Claude understood', () => {
    const { result, rerender } = begin();
    const told = (aloud: boolean): OnPage => ({ ...SAID, answer: { ...SAID.answer, aloud } });
    rerender({ page: told(true) });
    expect([result.current.voice, mouth.isOn, phrases()]).toEqual(['on', true, ['on']]);
    rerender({ page: told(false) });
    expect([result.current.voice, mouth.isOn]).toEqual(['off', false]);
  });
  it('answers out loud what is asked so', () => {
    const { result, rerender } = begin();
    act(
      () =>
        void expect(result.current.left('me fala em voz alta quem faltou', true)).toBe(
          'me fala quem faltou',
        ),
    );
    rerender({ page: SAID });
    expect(phrases()).toEqual(['shown']);
    const activity = 'cria uma leitura em voz alta pra sexta';
    expect(result.current.left(activity, true)).toBe(activity);
  });
  it('ends with the live voice', () => {
    const { result, rerender } = begin();
    rerender({ isLive: true });
    act(() => void result.current.left('fale em voz alta', true));
    rerender({ isLive: false });
    expect(result.current.voice).toBe('off');
  });
  it('does not speak over who speaks to it', () => {
    const { result, rerender } = begin();
    act(() => void result.current.left('fale em voz alta', true));
    rerender({ isHeard: true, page: SAID });
    expect(phrases()).toEqual(['on']);
  });
});
