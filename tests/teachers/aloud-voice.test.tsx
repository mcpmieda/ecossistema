// @vitest-environment jsdom
import './invented-school';
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AloudAnswerV1, AloudV1 } from '../../shared/teachers/aloud-v1';
import { withoutEcho } from '../../src/teachers/home/aloud/echo';
import { mouthOf } from '../../src/teachers/home/aloud/mouth';
import type { OnPage } from '../../src/teachers/home/aloud/say';
import { useAloud } from '../../src/teachers/home/aloud/use-aloud';
import { SCHOOL } from '../../src/teachers/school';

let answer: AloudAnswerV1;
const sayAloud = vi.hoisted(() => vi.fn());
vi.mock('../../src/teachers/server', () => ({ sayAloud }));

/** What the browser said with its own voice, and how it is told that it ended. */
const said: { text: string; rate?: number; onend?: () => void }[] = [];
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
      decodeAudioData = async () => ({ duration: 2 });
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
      mouth.say({ say: 'on' });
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
    for (const say of ['on', 'change', 'lacks'] as const) {
      mouth.say({ say });
      await wait();
      said.at(-1)!.onend!();
      await wait(300);
    }
    expect(said.map(({ text }) => text)).toEqual([
      'Agora eu falo com você.',
      'Quer que eu troque essa nota?',
      'Falta completar o cartão.',
    ]);
    expect(sayAloud).toHaveBeenCalledOnce();
  });
  it('speaks as fast as the school chose, or as the teacher told it to, as far as it goes', async () => {
    const mouth = mouthOf();
    mouth.wake();
    expect(mouth.again()).toBe(false);
    mouth.say({ say: 'on' });
    await wait();
    expect([mouth.hurry(-1), mouth.hurry(-1)]).toEqual([true, false]);
    expect(mouth.again()).toBe(true);
    await wait();
    expect([mouth.hurry(1), mouth.hurry(1), mouth.hurry(1)]).toEqual([true, true, false]);
    mouth.again();
    await wait();
    mouth.hurry(0);
    mouth.again();
    await wait();
    expect(said.map(({ text, rate }) => [text, rate])).toEqual(
      [1, 0.85, 1.2, 1].map((rate) => ['Agora eu falo com você.', rate]),
    );
  });
  it('asks the school for the pace only of who told it how fast', async () => {
    answer = { state: 'said', audio: btoa('som') };
    const mouth = mouthOf();
    mouth.wake();
    for (const step of [0, -1] as const) {
      if (step) mouth.hurry(step);
      mouth.say({ say: 'on' });
      await wait();
    }
    expect(sayAloud.mock.calls.flat()).toEqual([{ say: 'on' }, { say: 'on', pace: 85 }]);
  });
  it('may hear itself for a while after it ends, and not for ever', async () => {
    const mouth = mouthOf();
    expect(mouth.echo()).toBeNull();
    mouth.say({ say: 'on' });
    await wait();
    said[0]!.onend!();
    await wait(300);
    expect(mouth.echo()).toEqual([['agora'], ['eu'], ['falo'], ['com'], ['voce']]);
    await wait(2500);
    expect(mouth.echo()).toBeNull();
  });
  it('stops at once, and a browser that never says it ended does not keep it speaking', async () => {
    const mouth = mouthOf();
    mouth.say({ say: 'on' });
    await wait();
    mouth.hush();
    expect([mouth.isSpeaking(), cancel.mock.calls.length]).toEqual([false, 1]);
    mouth.say({ say: 'on' });
    await wait();
    await wait(5000);
    expect(mouth.isSpeaking()).toBe(false);
  });
  it('does not speak for ever when the phone takes the sound of the school away', async () => {
    answer = { state: 'said', audio: btoa('som') };
    const mouth = mouthOf();
    const quiet = vi.fn();
    mouth.onQuiet(quiet);
    mouth.wake();
    mouth.say({ say: 'on' });
    await wait();
    // It lasts two seconds, and the phone never says that it is over.
    await wait(2000);
    expect(mouth.isSpeaking()).toBe(true);
    await wait(1500);
    expect([mouth.isSpeaking(), played[0]!.stop]).toEqual([false, expect.any(Function)]);
    expect(played[0]!.stop).toHaveBeenCalledOnce();
    expect(quiet).toHaveBeenCalledOnce();
  });
  it('does not say what was asked for before it was told to be quiet', async () => {
    const mouth = mouthOf();
    mouth.wake();
    mouth.say({ say: 'on' });
    mouth.hush();
    await wait(10);
    expect([said, mouth.isSpeaking()]).toEqual([[], false]);
  });
  it('does not say the same twice in a row, and says it again as it was', async () => {
    const mouth = mouthOf();
    for (let times = 0; times < 12; times += 1) {
      mouth.say({ say: 'shown' });
      await wait();
    }
    const texts = said.splice(0).map(({ text }) => text);
    expect(texts.some((text, at) => text === texts[at - 1])).toBe(false);
    expect(new Set(texts).size).toBeGreaterThan(2);
    mouth.again();
    await wait();
    expect(said.map(({ text }) => text)).toEqual(texts.slice(-1));
  });
  it('asks for the sound while the page is drawn, and says the very same', async () => {
    answer = { state: 'said', audio: btoa('som') };
    const mouth = mouthOf();
    mouth.wake();
    mouth.bring({ say: 'shown' });
    expect(sayAloud).not.toHaveBeenCalled();
    mouth.isOn = true;
    mouth.bring({ say: 'shown' });
    expect(sayAloud).toHaveBeenCalledOnce();
    mouth.say({ say: 'shown' });
    await wait();
    expect([sayAloud.mock.calls.length, played.length]).toEqual([1, 1]);
  });
  const [davi] = SCHOOL.classes[0]!.students.filter(({ number }) => number === 4);
  const GRADE: AloudV1 = { say: 'mark', who: [davi!.id], from: 7, to: 7.5 };
  const voices = (...some: { name: string; localService: boolean }[]) =>
    Object.assign(speechSynthesis, {
      getVoices: () => some.map((one) => ({ ...one, lang: 'pt-BR' })),
    });
  it('gives a name to no voice but Google’s and the one of the device', async () => {
    const mouth = mouthOf();
    const say = async () => {
      mouth.say(GRADE);
      await wait();
      return said.at(-1)!.text;
    };
    voices({ name: 'Microsoft Francisca Online (Natural)', localService: false });
    expect(await say()).toBe('Quer que eu troque essa nota?');
    voices({ name: 'Google português do Brasil', localService: false });
    expect(await say()).toMatch(/^Quer que eu troque o sete do número quatro por sete e meio\?$/u);
    voices({ name: 'Luciana', localService: true });
    expect(await say()).toMatch(/por sete e meio\?$/u);
    // As the microphone may write it.
    expect(withoutEcho('quer que eu troque o 7 do número 4 por 7,5', mouth.echo()!, true)).toBe('');
  });
  it('knows its voice by the words that the server put the name in', async () => {
    answer = { state: 'said', audio: btoa('som'), text: 'O Davi tirou oito. Quer que eu lance?' };
    const mouth = mouthOf();
    mouth.wake();
    mouth.say(GRADE);
    await wait();
    expect(withoutEcho('o Davi tirou 8 quer que eu lança', mouth.echo()!, false)).toBe('');
  });
  it('asks for what Claude wrote by its seal alone', async () => {
    answer = { state: 'said', audio: btoa('som') };
    const mouth = mouthOf();
    mouth.wake();
    mouth.say({ say: 'own', text: 'O Davi vai bem.', seal: 'selo' });
    await wait();
    expect(sayAloud.mock.calls.flat()).toEqual([{ say: 'own', seal: 'selo' }]);
    expect(withoutEcho('o davi vai bem', mouth.echo()!, false)).toBe('');
  });
  it('keeps of the phrases with a name only the last one', async () => {
    answer = { state: 'said', audio: btoa('som') };
    const mouth = mouthOf();
    mouth.wake();
    for (const to of [8, 9, 9, 8]) {
      mouth.say({ ...GRADE, to } as AloudV1);
      await wait();
    }
    expect(sayAloud).toHaveBeenCalledTimes(3);
  });
});

describe('answering out loud', () => {
  const REST: OnPage = {
    answer: { kind: 'rest', line: '' },
    found: 0,
    marks: 0,
    draft: null,
  };
  const SAID: OnPage = { ...REST, answer: { kind: 'said', line: 'Davi: 4,5.' } };
  const note = vi.fn();
  const begin = () =>
    renderHook(
      ({ page = REST, isLive = false, isHeard = false }) =>
        useAloud(mouth, page, { isLive, isHeard, isAnswer: () => false, note }),
      { initialProps: {} as { page?: OnPage; isLive?: boolean; isHeard?: boolean } },
    );
  let mouth: ReturnType<typeof mouthOf>;
  const say = vi.fn();
  const again = vi.fn(() => true);
  beforeEach(() => {
    vi.clearAllMocks();
    mouth = { ...mouthOf(), say, again };
  });
  const phrases = () => say.mock.calls.map(([phrase]) => (phrase as { say: string }).say);

  it('has the voice of an iPhone free from the first touch, before anybody asks for it', async () => {
    vi.stubGlobal('navigator', { ...navigator, userAgent: 'iPhone' });
    /** An iPhone says nothing until it is asked to within a touch that it takes for one. */
    let isTouch = false;
    let isFree = false;
    const spoken: string[] = [];
    vi.stubGlobal('speechSynthesis', {
      speak(one: { text: string; onend: () => void }) {
        isFree ||= isTouch;
        if (!isFree) return;
        spoken.push(one.text);
        if (!one.text) one.onend();
      },
      cancel,
      getVoices: () => [],
    });
    mouth = mouthOf();
    const { result } = begin();
    const touch = (isGood: boolean) => {
      isTouch = isGood;
      dispatchEvent(new Event('touchend'));
      isTouch = false;
    };
    // The one that only moved the page is not enough, and after a good one there is nothing else to do.
    for (const isGood of [false, true, true]) touch(isGood);
    expect(spoken).toEqual(['']);
    act(() => void result.current.left('fale em voz alta', true));
    await wait();
    expect(spoken).toEqual(['', 'Agora eu falo com você.']);
  });
  it('says nothing at a touch where the voice was always free', () => {
    mouth = mouthOf();
    begin();
    dispatchEvent(new Event('touchend'));
    expect(said).toEqual([]);
  });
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
  it('speaks slower when it is told to, and says it once more, with what comes after it', () => {
    const { result } = begin();
    const left = (text: string) =>
      act(() => void expect(result.current.left(text, true)).toBeNull());
    left('fala mais devagar');
    // In silence there is nothing to be said again.
    expect(again).not.toHaveBeenCalled();
    left('fale em voz alta');
    left('mais devagar');
    left('repete');
    expect(again).toHaveBeenCalledTimes(2);
    left('muda a sua voz');
    expect(note.mock.calls.map(([line]) => line as string)).toEqual([
      'Falo mais devagar.',
      expect.stringContaining('voz alta'),
      'Mais devagar do que isto eu não falo.',
      'Quem escolhe a minha voz é a direção, no Painel dos Professores.',
    ]);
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
