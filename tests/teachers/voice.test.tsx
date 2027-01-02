// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { browserDictation } from '../../src/teachers/home/dictation';
import { MicButton, useVoice, type Unheard } from '../../src/teachers/home/voice';

/** The browser: what it lets this page do, and how long a person takes to answer it. */
let permission: PermissionState;
let answersAfter: number;
let answer: 'allow' | 'block' | 'close';
/** From the start to the microphone open, and never when it does not say so. */
let opensAfter: number | null;
/** It does not say that it was let, nor that it had nothing to ask. */
let isVague: boolean;
const heard: string[] = [];
const ears: Listener[] = [];
class Listener {
  onstart: (() => void) | null = null;
  onaudiostart: (() => void) | null = null;
  onsoundstart: (() => void) | null = null;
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
      if (permission === 'granted') {
        this.onstart?.();
        if (opensAfter === 0) this.onaudiostart?.();
        else if (opensAfter) setTimeout(() => this.isOn && this.onaudiostart?.(), opensAfter);
        return;
      }
      this.onerror?.({ error: 'not-allowed' });
      this.stop();
    };
    if (permission === 'prompt') setTimeout(begin, answersAfter);
    else begin();
  }
  stop() {
    this.abort();
  }
  abort() {
    this.isOn = false;
    this.onend?.();
  }
  /** What it understood, the likeliest first. */
  say(...guesses: string[]) {
    const result = guesses.map((transcript) => ({ transcript }));
    if (this.isOn)
      this.onresult?.({ resultIndex: 0, results: [Object.assign(result, { isFinal: true })] });
  }
}

const sent = vi.fn<(...texts: string[]) => void>();
const unheard = vi.fn<(why: Unheard) => void>();
function Box({ dictation }: Readonly<{ dictation: ReturnType<typeof browserDictation> }>) {
  const voice = useVoice(dictation, {
    write: (text) => heard.push(text),
    send: async (text, { others }) => {
      sent(text, ...others);
      return true;
    },
    words: () => '',
    unheard,
  });
  const { asking, listening, open, ending, silent } = voice;
  const state =
    (asking && 'pedindo') ||
    (ending && 'enviando') ||
    (silent && 'sem som') ||
    (open && 'ouvindo') ||
    (listening && 'abrindo');
  return (
    <>
      <output>{state || 'parado'}</output>
      {voice.offered ? <MicButton voice={voice} /> : null}
      {voice.locked ? <button onClick={() => voice.finish('drop')}>Cancelar</button> : null}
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
/** The last syllable is waited for. */
const release = async () => {
  await act(async () => void fireEvent.pointerUp(screen.getByRole('button')));
  await wait(300);
};
/** jsdom has no coordinates in its pointer events. */
const at = (type: string, clientX: number, clientY: number, pointerId = 1) =>
  Object.assign(new Event(type, { bubbles: true }), { button: 0, pointerId, clientX, clientY });
const move = (...what: Parameters<typeof at>) =>
  act(async () => void screen.getByRole('button').dispatchEvent(at(...what)));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
  [permission, answer, answersAfter, opensAfter, isVague] = ['prompt', 'allow', 3000, 0, false];
  ears.length = 0;
  heard.length = 0;
  sent.mockReset();
  unheard.mockReset();
  Object.assign(window, { SpeechRecognition: Listener });
  Object.assign(navigator, {
    permissions: { query: async () => ({ state: isVague ? 'prompt' : permission }) },
  });
  Element.prototype.setPointerCapture = () => undefined;
});
const { stop } = Listener.prototype;
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  Listener.prototype.stop = stop;
});

it('only opens the microphone the first time, and is held again to speak', async () => {
  await open();
  await press();
  await wait(400);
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
  await wait(400);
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
  await wait(400);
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

it('goes on by itself when it is dragged up, even let go in the same instant', async () => {
  permission = 'granted';
  await open();
  const mic = screen.getByRole('button');
  await act(async () => void mic.dispatchEvent(at('pointerdown', 300, 700)));
  await act(async () => {
    mic.dispatchEvent(at('pointermove', 292, 630));
    mic.dispatchEvent(at('pointerup', 292, 630));
  });
  expect(state()).toBe('ouvindo');
  expect(sent).not.toHaveBeenCalled();
  await act(async () => ears.at(-1)!.say('Davi tirou 8'));
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Enviar' })));
  await wait(300);
  expect(sent.mock.calls).toEqual([['Davi tirou 8']]);
  // The finger that locked it is gone: the next one holds it again.
  await press();
  expect(state()).toBe('ouvindo');
});

it('sends nothing of what was locked and given up', async () => {
  permission = 'granted';
  await open();
  await act(async () => void screen.getByRole('button').dispatchEvent(at('pointerdown', 300, 700)));
  await act(async () => void screen.getByRole('button').dispatchEvent(at('pointermove', 300, 600)));
  await act(async () => ears.at(-1)!.say('Davi tirou 8'));
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Cancelar' })));
  expect(unheard).toHaveBeenLastCalledWith('dropped');
  expect(sent).not.toHaveBeenCalled();
});

it('is also locked by a short way up, and only by a way up', async () => {
  permission = 'granted';
  await open();
  const drag = async (x: number, y: number) => {
    const mic = screen.getByRole('button');
    await act(async () => void mic.dispatchEvent(at('pointerdown', 300, 700)));
    await act(async () => void mic.dispatchEvent(at('pointermove', x, y)));
    await act(async () => void mic.dispatchEvent(at('pointerup', x, y)));
    await wait(300);
  };
  await drag(300, 695);
  expect(state()).toBe('parado');
  await drag(180, 690);
  expect(unheard).toHaveBeenLastCalledWith('dropped');
  await drag(300, 670);
  expect(state()).toBe('ouvindo');
});

it('goes on by itself when the phone takes the finger away, and sends nothing for it', async () => {
  permission = 'granted';
  await open();
  await press();
  await act(async () => ears.at(-1)!.say('Davi tirou 8'));
  await act(async () => void fireEvent.pointerCancel(screen.getByRole('button')));
  expect(state()).toBe('ouvindo');
  expect(sent).not.toHaveBeenCalled();
  expect(screen.getByRole('button', { name: 'Enviar' })).toBeTruthy();
});

it('keeps what was said, and the microphone, when the internet breaks halfway', async () => {
  permission = 'granted';
  await open();
  await press();
  await act(async () => ears.at(-1)!.say('na prova o Davi tirou 8'));
  await act(async () => {
    ears.at(-1)!.onerror?.({ error: 'network' });
    ears.at(-1)!.stop();
  });
  expect(unheard).toHaveBeenLastCalledWith('cut');
  expect(heard.at(-1)).toBe('na prova o Davi tirou 8');
  expect(sent).not.toHaveBeenCalled();
  // And with nothing said yet, it says why.
  await press();
  await act(async () => {
    ears.at(-1)!.onerror?.({ error: 'audio-capture' });
    ears.at(-1)!.stop();
  });
  expect(unheard).toHaveBeenLastCalledWith('taken');
  expect(screen.getByRole('button')).toBeTruthy();
});

it('sends what it has when the browser never says that it is over, and only once', async () => {
  permission = 'granted';
  await open();
  await press();
  const ear = ears.at(-1)!;
  await act(async () => ear.say('Davi tirou 8'));
  const late = ear.stop.bind(ear);
  ear.stop = () => undefined;
  await release();
  expect(state()).toBe('enviando');
  await wait(4000);
  expect(sent.mock.calls).toEqual([['Davi tirou 8']]);
  await act(async () => late());
  expect(sent).toHaveBeenCalledTimes(1);
  expect(state()).toBe('parado');
});

it('does not send what was said when the page went out of sight', async () => {
  permission = 'granted';
  await open();
  await press();
  await act(async () => ears.at(-1)!.say('Davi tirou 8'));
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
  await act(async () => void document.dispatchEvent(new Event('visibilitychange')));
  await wait(300);
  hidden.mockRestore();
  expect(unheard).toHaveBeenLastCalledWith('cut');
  expect(sent).not.toHaveBeenCalled();
});

it('is only open when it hears, and says so each time', async () => {
  [permission, opensAfter] = ['granted', 400];
  await open();
  await press();
  expect(state()).toBe('abrindo');
  expect(screen.getByRole('button').dataset.open).toBe('false');
  await wait(400);
  expect(state()).toBe('ouvindo');
  expect(screen.getByRole('button').dataset.open).toBe('true');
  // On Android it stops by itself at a pause, and opens again.
  await act(async () => ears.at(-1)!.say('na prova o Davi'));
  await act(async () => ears.at(-1)!.stop());
  // In less than a moment nobody would know that it was closed.
  expect(state()).toBe('ouvindo');
  await wait(400);
  await act(async () => ears.at(-1)!.say('tirou 8'));
  await release();
  expect(sent.mock.calls).toEqual([['na prova o Davi tirou 8']]);
});

it('is taken as open by then where the browser never says so', async () => {
  [permission, opensAfter] = ['granted', null];
  await open();
  await press();
  await wait(1499);
  expect(state()).toBe('abrindo');
  await wait(1);
  expect(state()).toBe('ouvindo');
});

it('still hears the last syllable after it is let go, and nothing when it is let go before it opened', async () => {
  [permission, opensAfter] = ['granted', 100];
  await open();
  await press();
  await wait(1000);
  await act(async () => void fireEvent.pointerUp(screen.getByRole('button')));
  expect(state()).toBe('enviando');
  await wait(250);
  await act(async () => ears.at(-1)!.say('sete e meio'));
  await wait(50);
  expect(sent.mock.calls).toEqual([['sete e meio']]);

  await press();
  await wait(50);
  await act(async () => void fireEvent.pointerUp(screen.getByRole('button')));
  expect(state()).toBe('parado');
  expect(unheard).toHaveBeenLastCalledWith('touch');
});

it.each([
  [500, 'touch'],
  [900, 'silence'],
] as const)(
  'takes %i ms with nothing said as %s, however long the browser takes to end',
  async (held, why) => {
    permission = 'granted';
    await open();
    // Android waits for words that do not come.
    Listener.prototype.stop = function (this: Listener) {
      setTimeout(() => this.abort(), 800);
    };
    await press();
    await wait(held);
    await release();
    await wait(800);
    expect(unheard).toHaveBeenLastCalledWith(why);
  },
);

it('gives up at once, and sends nothing when it is let go on the way there', async () => {
  permission = 'granted';
  await open();
  await move('pointerdown', 300, 700);
  await act(async () => ears.at(-1)!.say('Davi tirou 8'));
  await move('pointermove', 205, 700);
  expect(state()).toBe('parado');
  expect(unheard).toHaveBeenLastCalledWith('dropped');

  await move('pointerdown', 300, 700);
  await act(async () => ears.at(-1)!.say('Davi tirou 9'));
  await move('pointermove', 240, 700);
  await move('pointerup', 240, 700);
  await wait(300);
  expect(unheard).toHaveBeenLastCalledWith('cut');
  expect(heard.at(-1)).toBe('Davi tirou 9');
  expect(sent).not.toHaveBeenCalled();
});

it('is of the finger that began it, and of no other', async () => {
  permission = 'granted';
  await open();
  await move('pointerdown', 300, 700);
  await move('pointerdown', 310, 705, 2);
  await move('pointermove', 100, 705, 2);
  await move('pointerup', 100, 705, 2);
  expect(state()).toBe('ouvindo');
  expect(ears).toHaveLength(1);
});

it('goes on by itself where the browser took long to begin and did not ask', async () => {
  [permission, answersAfter, isVague] = ['prompt', 1200, true];
  await open();
  await press();
  await wait(1200);
  expect(state()).toBe('ouvindo');
  await act(async () => ears.at(-1)!.say('abrir a semana'));
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Enviar' })));
  await wait(300);
  expect(sent.mock.calls).toEqual([['abrir a semana']]);
});

it('says that it hears nothing, until it does', async () => {
  permission = 'granted';
  await open();
  await press();
  await wait(4000);
  expect(state()).toBe('sem som');
  await act(async () => ears.at(-1)!.onsoundstart?.());
  expect(state()).toBe('ouvindo');
});

it('sends what else it may have heard, one piece at a time', async () => {
  permission = 'granted';
  await open();
  await press();
  await act(async () => ears.at(-1)!.say('abre pra mim', 'abre para mim'));
  await act(async () => ears.at(-1)!.say('eu não sei', 'o nono C'));
  await release();
  await wait(300);
  expect(sent.mock.calls).toEqual([
    ['abre pra mim eu não sei', 'abre para mim eu não sei', 'abre pra mim o nono C'],
  ]);
});
