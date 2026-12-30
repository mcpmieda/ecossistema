// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { browserDictation } from '../../src/teachers/home/dictation';
import { MicButton, useVoice, type Unheard } from '../../src/teachers/home/voice';

/** The browser: what it lets this page do, and how long a person takes to answer it. */
let permission: PermissionState;
let answersAfter: number;
let answer: 'allow' | 'block' | 'close';
const heard: string[] = [];
const ears: Listener[] = [];
class Listener {
  onstart: (() => void) | null = null;
  onresult: ((event: object) => void) | null = null;
  onerror: ((event: { error: string }) => void) | null = null;
  onend: (() => void) | null = null;
  isOn = false;
  constructor() {
    ears.push(this);
  }
  start() {
    this.isOn = true;
    const begin = () => {
      if (!this.isOn) return;
      if (permission === 'prompt' && answer !== 'close')
        permission = answer === 'allow' ? 'granted' : 'denied';
      if (permission === 'granted') return this.onstart?.();
      this.onerror?.({ error: 'not-allowed' });
      this.stop();
    };
    if (permission === 'prompt') setTimeout(begin, answersAfter);
    else begin();
  }
  stop() {
    this.isOn = false;
    this.onend?.();
  }
  abort() {
    this.stop();
  }
  say(transcript: string) {
    if (this.isOn)
      this.onresult?.({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript } }] });
  }
}

const sent = vi.fn<(text: string) => void>();
const unheard = vi.fn<(why: Unheard) => void>();
function Box({ dictation }: Readonly<{ dictation: ReturnType<typeof browserDictation> }>) {
  const voice = useVoice(dictation, { write: (text) => heard.push(text), send: sent, unheard });
  const state = (voice.asking && 'pedindo') || (voice.listening && 'ouvindo');
  return (
    <>
      <output>{state || 'parado'}</output>
      {voice.offered ? <MicButton voice={voice} /> : null}
    </>
  );
}
const open = async () => {
  render(<Box dictation={browserDictation()} />);
  await act(async () => vi.advanceTimersByTimeAsync(0));
};
const state = () => screen.getByRole('status').textContent;
const wait = (ms: number) => act(async () => vi.advanceTimersByTimeAsync(ms));
const press = () =>
  act(async () => void fireEvent.pointerDown(screen.getByRole('button'), { button: 0 }));
const release = () => act(async () => void fireEvent.pointerUp(screen.getByRole('button')));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
  [permission, answer, answersAfter] = ['prompt', 'allow', 3000];
  ears.length = 0;
  heard.length = 0;
  sent.mockReset();
  unheard.mockReset();
  Object.assign(window, { SpeechRecognition: Listener });
  Object.assign(navigator, { permissions: { query: async () => ({ state: permission }) } });
  Element.prototype.setPointerCapture = () => undefined;
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it('only opens the microphone the first time, and is held again to speak', async () => {
  await open();
  await press();
  expect(state()).toBe('pedindo');
  // The browser's question takes the finger: the page is never told that it let go.
  await wait(3000);
  expect(unheard.mock.calls).toEqual([['let']]);
  expect(state()).toBe('parado');
  ears[0]!.say('conversa da sala');
  expect(sent).not.toHaveBeenCalled();
  expect(heard.join('')).toBe('');

  await press();
  expect(state()).toBe('ouvindo');
  await act(async () => ears.at(-1)!.say('Davi tirou 8'));
  await release();
  expect(sent.mock.calls).toEqual([['Davi tirou 8']]);
});

it('goes on asking when the finger is let go before the answer', async () => {
  await open();
  await press();
  await release();
  expect(state()).toBe('pedindo');
  await wait(3000);
  expect(unheard.mock.calls).toEqual([['let']]);
});

it('asks again after the question was closed, and says how to let it after a no', async () => {
  answer = 'close';
  await open();
  await press();
  await wait(3000);
  expect(unheard).toHaveBeenLastCalledWith('refused');
  answer = 'block';
  await press();
  expect(state()).toBe('pedindo');
  await wait(3000);
  expect(unheard).toHaveBeenLastCalledWith('blocked');
  // Let in the browser's own settings, it only has to be held.
  permission = 'granted';
  await press();
  expect(state()).toBe('ouvindo');
});

it('listens at once where it was let before, or where the browser had nothing to ask', async () => {
  permission = 'granted';
  await open();
  await press();
  expect(state()).toBe('ouvindo');
  cleanup();

  [permission, answersAfter] = ['prompt', 100];
  await open();
  await press();
  await wait(100);
  expect(state()).toBe('ouvindo');
  await act(async () => ears.at(-1)!.say('abrir a semana'));
  await release();
  expect(sent.mock.calls).toEqual([['abrir a semana']]);
});
