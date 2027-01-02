// @vitest-environment jsdom
import { claudeSays, understood } from './invented-claude';
import { invented, NOW } from './invented-school';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ComponentType } from 'react';
import type { AssistantEarsV1, AssistantRequestV1 } from '../../shared/teachers/assistant-v1';

/*
 * What is seen of what is said out loud, from the finger to the answer, by who writes it down: the browser, word by word, or
 * the school's own service, all at once and seconds later.
 */
vi.mock('../../src/teachers/home/robot/scene', () => ({
  mountRobot: () => ({
    feel: vi.fn(),
    touch: vi.fn(),
    tick: vi.fn(),
    look: vi.fn(),
    live: vi.fn(),
    dispose: vi.fn(),
  }),
}));
/** How loud the room is, and what was said since the recording was last asked for. */
let loud = 0.001;
class Recorder {
  static now: Recorder;
  static readonly isTypeSupported = (kind: string) => kind.includes('webm');
  state = 'inactive';
  sound = '';
  ondataavailable: ((event: { data: Blob }) => void) | null = null;
  onstart: (() => void) | null = null;
  onstop: (() => void) | null = null;
  readonly mimeType = 'audio/webm';
  constructor() {
    Recorder.now = this;
  }
  start() {
    this.state = 'recording';
    this.onstart?.();
  }
  requestData() {
    this.ondataavailable?.({ data: new Blob([this.sound]) });
    this.sound = '';
  }
  stop() {
    this.state = 'inactive';
    this.requestData();
    this.onstop?.();
  }
}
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
/** The browser of a phone: a result grows with each word, and it is over at the end. */
type Piece = { isFinal: boolean; 0: { transcript: string; confidence: number }; length: 1 };
class Listener {
  static now: Listener;
  onstart?: () => void;
  onaudiostart?: () => void;
  onend?: () => void;
  onresult?: (event: { resultIndex: number; results: Piece[] }) => void;
  private pieces: Piece[] = [];
  start() {
    Listener.now = this;
    this.onstart?.();
    this.onaudiostart?.();
  }
  hear(transcript: string, isFinal = false) {
    const piece: Piece = { isFinal, 0: { transcript, confidence: isFinal ? 0.9 : 0 }, length: 1 };
    const before = this.pieces.filter((one) => one.isFinal);
    this.pieces = [...before, piece];
    this.onresult?.({ resultIndex: before.length, results: this.pieces });
  }
  stop() {
    setTimeout(() => this.onend?.(), 300);
  }
  abort() {}
}
/** How long the school takes to write down what was said, and Claude to answer. */
const WRITES_MS = 2000;
const THINKS_MS = 2500;
let isAway = false;
/** The last words of Claude. */
let claude = '';
let isBroken = false;
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
globalThis.fetch = vi.fn(async (address: RequestInfo | URL, options?: RequestInit) => {
  const url = String(address);
  if (url.includes('teachers-voice')) {
    const { audio } = JSON.parse(String(options!.body)) as { audio: string };
    await wait(WRITES_MS);
    if (isAway) return new Response(null, { status: 503 });
    return Response.json({ state: 'written', text: atob(audio).trim(), cost: 5 });
  }
  if (!url.includes('/teachers-portal')) return new Response(null, { status: 404 });
  if (options?.method !== 'POST') return Response.json({});
  if (!url.includes('pedido')) return Response.json({ state: 'kept', id: '1' });
  await wait(THINKS_MS);
  if (isBroken) return Response.json({ state: 'read' });
  const its = understood((JSON.parse(String(options.body)) as AssistantRequestV1).text);
  return Response.json(claudeSays(its ?? { do: 'say', line: claude }));
});

let Portal: ComponentType<{ now: number; onLeave: () => void }>;
let openSchool: (school: unknown) => void;
const schoolOf = (ears: AssistantEarsV1) => {
  const school = invented();
  return { ...school, assistant: { ...school.assistant, voice: true, ears } };
};
const openWith = (ears: AssistantEarsV1) => {
  beforeAll(async () => {
    vi.resetModules();
    ({ openSchool } = (await import('../../src/teachers/school')) as never);
    openSchool(schoolOf(ears));
    Portal = (await import('../../src/teachers/home/portal')).HomePortal;
  }, 60_000);
  beforeEach(async () => {
    openSchool(schoolOf(ears));
    render(<Portal now={NOW} onLeave={() => undefined} />);
    await pass(50);
  });
};
beforeAll(() => {
  window.matchMedia = ((media: string) => ({
    matches: false,
    media,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  })) as never;
  window.scrollTo = (() => undefined) as never;
  Element.prototype.scrollIntoView = () => undefined;
  Element.prototype.setPointerCapture = () => undefined;
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as never;
  vi.stubGlobal('MediaRecorder', Recorder);
  vi.stubGlobal('AudioContext', Context);
  Object.assign(window, { SpeechRecognition: Listener });
  const getUserMedia = async () => ({ getTracks: () => [{ stop() {}, addEventListener() {} }] });
  Object.assign(navigator, {
    permissions: { query: async () => ({ state: 'granted' }) },
    mediaDevices: { getUserMedia },
  });
});
beforeEach(() => {
  vi.useFakeTimers({
    toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'performance'],
  });
  [loud, isAway, isBroken, claude] = [0.001, false, false, ''];
  localStorage.clear();
  history.replaceState(null, '', '#sala');
  seen.length = 0;
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

/** Looked at all the time: by its name, the whole page would be gone through. */
const field = () => document.querySelector<HTMLTextAreaElement>('#pedido')!;
const balloon = () => document.querySelector('.ta-answer')!.textContent ?? '';
/** What is read in the field, each with for how long it was there; red is the field that fills up. */
const seen: { is: string; ms: number }[] = [];
const isRed = () => field().parentElement!.dataset.look === 'writing';
const LOOKS_MS = 50;
/** Nothing is seen for less than a quarter of a second, which may begin and end between two looks. */
const SEEN_MS = 250 - LOOKS_MS;
/** Goes on, looking at it all the time. What began when nobody was looking is not known to be short. */
async function pass(ms: number): Promise<void> {
  for (let gone = 0; gone < ms; gone += LOOKS_MS) {
    await act(() => vi.advanceTimersByTimeAsync(LOOKS_MS));
    const is = `${isRed() ? '■ ' : ''}${field().value || field().placeholder}`;
    const last = seen.at(-1);
    if (last?.is === is) last.ms += LOOKS_MS;
    else seen.push({ is, ms: last ? LOOKS_MS : 1000 });
  }
}
const all = () => seen.map(({ is }) => is);
/** But for the last one, which is still there. */
const shortest = () => Math.min(...seen.slice(0, -1).map(({ ms }) => ms));

const hold = () =>
  act(async () => void fireEvent.pointerDown(screen.getByLabelText('Segure para falar')));
const letGo = () =>
  act(async () => void fireEvent.pointerUp(screen.getByLabelText('Solte para enviar')));
const goLive = async () => {
  fireEvent.change(field(), { target: { value: 'liga a voz ao vivo' } });
  await act(async () => fireEvent.submit(field().closest('form')!));
  await pass(700);
  seen.length = 0;
};

describe('written down by the school, all at once', () => {
  openWith('cloudflare');
  const speak = async (text: string, ms = 1000) => {
    loud = 0.2;
    await pass(ms);
    Recorder.now.sound += `${text} `;
    loud = 0.001;
  };

  it('shows the voice, then that it is being written, then all of it until it is answered', async () => {
    await hold();
    await speak('abre as notas do 8A');
    await letGo();
    expect(screen.getByLabelText('Segure para falar').getAttribute('aria-disabled')).toBe('true');
    await pass(1500);
    // Nothing of it is promised, and nothing else changes meanwhile.
    expect(all()).toEqual(['Peça algo aqui', 'Ouvindo…', '■ Escrevendo…']);
    await pass(5000);
    expect(all().slice(3)).toEqual(['abre as notas do 8A', 'Peça algo aqui']);
    expect(shortest()).toBeGreaterThanOrEqual(SEEN_MS);
    expect(seen[3]!.ms).toBeGreaterThan(1500);
    expect(balloon()).not.toMatch(/Escrevendo|Solte/u);
  });
  it('keeps what was said in sight for as long as Claude thinks', async () => {
    claude = 'Vale retomar o texto.';
    await hold();
    await speak('me explica por que tanta gente foi mal');
    await letGo();
    await pass(WRITES_MS + THINKS_MS);
    expect(balloon()).toMatch(/Entendendo/u);
    expect(field().value).toMatch(/^me explica/u);
    await pass(600);
    expect(balloon()).toMatch(/Vale retomar o texto/u);
    expect(field().value).toMatch(/^me explica/u);
    await pass(3500);
    expect(field().value).toBe('');
    expect(all()).toHaveLength(5);
  });
  it('loses no word, and is not left writing, when the answer breaks', async () => {
    const told = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    isBroken = true;
    await hold();
    await speak('me explica por que tanta gente foi mal');
    await letGo();
    await pass(WRITES_MS + THINKS_MS + 800);
    expect([field().value, field().readOnly]).toEqual([
      'me explica por que tanta gente foi mal',
      expect.any(Boolean),
    ]);
    expect(balloon()).not.toMatch(/Só um instante/u);
    expect(told).toHaveBeenCalled();
    told.mockRestore();
  });
  it('is the teacher’s to put right once it was answered', async () => {
    await hold();
    await speak('abre as notas do 8A');
    await letGo();
    await pass(5200);
    act(() => field().focus());
    await pass(4000);
    expect([field().value, field().readOnly]).toEqual(['abre as notas do 8A', false]);
    expect(screen.getByLabelText('Enviar')).toBeTruthy();
  });
  it('says that it could not be written down, and is ready to be held again', async () => {
    isAway = true;
    await hold();
    await speak('abre as notas do 8A');
    await letGo();
    await pass(4000);
    expect(all()).toEqual(['Peça algo aqui', 'Ouvindo…', '■ Escrevendo…', 'Peça algo aqui']);
    expect(shortest()).toBeGreaterThanOrEqual(SEEN_MS);
    expect(balloon()).toMatch(/Não consegui escrever/u);
    expect(screen.getByLabelText('Segure para falar').getAttribute('aria-disabled')).toBe('false');
  });
  it('shows nothing of a mere touch but how it is done', async () => {
    await pass(50);
    await hold();
    await pass(90);
    await letGo();
    await pass(1000);
    expect(all()).toEqual(['Peça algo aqui']);
    expect(balloon()).toMatch(/Segure o microfone enquanto fala/u);
  });
  it('live, never says that one may speak while it is still writing', async () => {
    await goLive();
    await speak('quem mais faltou');
    await pass(WRITES_MS + 300);
    expect(all()).toEqual(['Pode falar', 'Ouvindo…', '■ Escrevendo…']);
    await pass(4000);
    expect(all().slice(3)).toEqual(['quem mais faltou', 'Pode falar']);
    expect(shortest()).toBeGreaterThanOrEqual(SEEN_MS);
  });
  it('live, shows both who speaks again and what was said, and loses none of them', async () => {
    await goLive();
    await speak('abre o 8A');
    await pass(1500);
    // It is still being written down.
    await speak('e as notas', 1500);
    await pass(8000);
    // Nothing is red while somebody speaks.
    const is = all();
    expect(is.slice(0, 4)).toEqual(['Pode falar', 'Ouvindo…', '■ Escrevendo…', 'Ouvindo…']);
    expect(is.filter((one) => one.includes('notas'))).toHaveLength(1);
    expect(is.at(-1)).toBe('Pode falar');
    expect(shortest()).toBeGreaterThanOrEqual(SEEN_MS);
  });
  it('live, goes back to who may speak when the noise had no word in it', async () => {
    await goLive();
    await speak('');
    await pass(4000);
    expect(all()).toEqual(['Pode falar', 'Ouvindo…', '■ Escrevendo…', 'Pode falar']);
  });
});

describe('written down by the browser, as it is said', () => {
  openWith('browser');
  /** Word by word, with one that is put right a moment later. */
  const speak = async (text: string) => {
    const words = text.split(' ');
    for (const at of words.keys()) {
      const now = words.slice(0, at + 1).join(' ');
      act(() => Listener.now.hear(at === 2 ? `${words.slice(0, 2).join(' ')} nota` : now));
      await pass(120);
      act(() => Listener.now.hear(now));
      await pass(280);
    }
  };

  it('fills up only once nobody speaks, and keeps the words until they are answered', async () => {
    await goLive();
    await speak('abre as notas do 8A');
    expect(
      all()
        .slice(0, -1)
        .filter((one) => one.startsWith('■')),
    ).toEqual([]);
    await pass(7000);
    const is = all();
    expect(is.slice(-3)).toEqual(['■ abre as notas do 8A', 'abre as notas do 8A', 'Pode falar']);
    expect(shortest()).toBeGreaterThanOrEqual(SEEN_MS);
  });
  it('held, never takes away what was said to write it again', async () => {
    await hold();
    await speak('abre as notas do 8A');
    await letGo();
    act(() => Listener.now.hear('abre as notas do 8A', true));
    await pass(5000);
    const is = all().map((one) => one.replace('■ ', ''));
    expect(is.slice(0, 2)).toEqual(['Peça algo aqui', 'abre']);
    const empty = is.slice(1, -1).filter((one) => !one.startsWith('abre'));
    expect([empty, is.at(-1)]).toEqual([[], 'Peça algo aqui']);
    expect(shortest()).toBeGreaterThanOrEqual(SEEN_MS);
  });
  it('held, keeps in the field what was said before the internet broke', async () => {
    await hold();
    await speak('abre as notas do 8A');
    await act(async () => {
      (Listener.now as unknown as { onerror: (event: object) => void }).onerror({
        error: 'network',
      });
      Listener.now.onend!();
    });
    await pass(2000);
    expect(field().value).toBe('abre as notas do 8A');
    expect(balloon()).toMatch(/A gravação parou no meio/u);
  });
});
