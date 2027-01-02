// @vitest-environment jsdom
import { claudeSays } from './invented-claude';
import { invented, NOW } from './invented-school';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, expect, it, onTestFinished, vi } from 'vitest';
import type { ComponentType } from 'react';
import type {
  AskedV1,
  AssistantActionV1,
  AssistantRequestV1,
} from '../../shared/teachers/assistant-v1';
import type { PortalClassV1 } from '../../shared/teachers/portal-v1';
import { lendHand } from '../../src/teachers/cloud/robot/hand';
import { openSchool, understoodBy } from '../../src/teachers/school';

// The robot is not drawn here: there is no 3D in the page of a test.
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

/** The browser's recognition on a phone: what is said comes word by word and, more than a second after the last one, all
 * of it again, which is then over. */
type Piece = { isFinal: boolean; 0: { transcript: string; confidence: number }; length: 1 };
class Listener {
  static now: Listener | null = null;
  onaudiostart?: () => void;
  onend?: () => void;
  onresult?: (event: { resultIndex: number; results: Piece[] }) => void;
  pieces: Piece[] = [];
  start() {
    Listener.now = this;
    this.onaudiostart?.();
  }
  stop() {}
  abort() {}
  hear(transcript: string, isOver: boolean) {
    if (!this.pieces.length || this.pieces.at(-1)!.isFinal)
      this.pieces = [
        ...this.pieces,
        { isFinal: false, 0: { transcript, confidence: 0 }, length: 1 },
      ];
    const piece = { isFinal: isOver, 0: { transcript, confidence: isOver ? 0.9 : 0 }, length: 1 };
    this.pieces = [...this.pieces.slice(0, -1), piece as Piece];
    this.onresult?.({ resultIndex: this.pieces.length - 1, results: this.pieces });
  }
}
vi.stubGlobal('SpeechRecognition', Listener);
vi.stubGlobal('AudioContext', class {});
const asked: AssistantRequestV1[] = [];
/** What the school keeps of each request, by the number of its place. */
const told: AskedV1[] = [];
/** What Claude understands. */
let claude: AssistantActionV1 | null = null;
globalThis.fetch = vi.fn(async (address: RequestInfo | URL, options?: RequestInit) => {
  const url = String(address);
  if (!url.includes('/teachers-portal')) return new Response(null, { status: 404 });
  if (options?.method !== 'POST') return Response.json(url.includes('faltas') ? {} : school());
  if (url.includes('registro')) {
    told.push(JSON.parse(String(options.body)) as AskedV1);
    return Response.json({ state: 'kept', id: String(told.length) });
  }
  if (!url.includes('pedido')) return Response.json({ state: 'kept' });
  asked.push(JSON.parse(String(options.body)) as AssistantRequestV1);
  return Response.json(claude ? claudeSays(claude) : { state: 'off' });
});
/** Portuguese in three classes, and Arts in two others: as whoever has no Arts in the class in sight. */
const school = () => {
  const [six, eight, nine] = invented().classes as [PortalClassV1, PortalClassV1, PortalClassV1];
  let many = 0;
  const oneDavi = (one: PortalClassV1): PortalClassV1 => ({
    ...one,
    students: one.students.map((student) =>
      student.name.startsWith('DAVI') && many++ ? { ...student, name: 'OTTO REIS LIMA' } : student,
    ),
  });
  return invented({
    classes: [six, { ...eight, subject: 'ARTE' }, { ...nine, subject: 'ARTE' }].map(oneDavi),
  });
};

let Portal: ComponentType<{ now: number; onLeave: () => void }>;
const scrolled = vi.fn();
const toTop = vi.fn();
beforeAll(async () => {
  window.matchMedia = (query: string) =>
    ({
      matches: query.includes('reduce'),
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }) as unknown as MediaQueryList;
  window.scrollTo = toTop as typeof window.scrollTo;
  window.scrollBy = scrolled as typeof window.scrollBy;
  Element.prototype.scrollIntoView = () => undefined;
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Object.assign(navigator, { permissions: { query: async () => ({ state: 'granted' }) } });
  openSchool(school());
  Portal = (await import('../../src/teachers/home/portal')).HomePortal;
});
const pass = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
beforeEach(async () => {
  openSchool(school());
  asked.length = 0;
  told.length = 0;
  claude = null;
  localStorage.clear();
  scrolled.mockClear();
  vi.useFakeTimers({ shouldAdvanceTime: true, advanceTimeDelta: 1 });
  history.replaceState(null, '', '#sala');
  render(<Portal now={NOW} onLeave={() => undefined} />);
  const field = screen.getByLabelText('Peça ao portal');
  fireEvent.change(field, { target: { value: 'liga o modo ao vivo' } });
  await act(async () => fireEvent.submit(field.closest('form')!));
  await pass(300);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const WORD_MS = 130;
/** Says it, and gives in how long, from the last word on, the page did it: none when it did not. */
async function say(text: string, isDone: () => boolean = () => false): Promise<number> {
  const words = text.split(' ');
  for (const at of words.keys()) {
    act(() => Listener.now!.hear(words.slice(0, at + 1).join(' '), false));
    if (at < words.length - 1) await pass(WORD_MS);
  }
  let took = Infinity;
  for (let ms = 50; ms <= 3000; ms += 50) {
    await pass(50);
    if (ms === 1200) act(() => Listener.now!.hear(text, true));
    if (took === Infinity && isDone()) took = ms;
  }
  return took;
}
const balloon = () => document.querySelector('.ta-answer')!.textContent ?? '';
const title = () => document.querySelector('.la')?.getAttribute('aria-label') ?? '';
const classNow = () => document.querySelector('.tr-letters')?.textContent ?? '';
/** What is chosen over the page: the class, with its subject. */
const chosen = () =>
  [
    ...document.querySelectorAll(
      '.tp-choices [aria-checked="true"], .tp-choices [data-selected="true"]',
    ),
  ]
    .map(({ textContent }) => textContent)
    .join();
/** What the page takes, after the last word, to do what it understands: two words alone wait 650 ms, and are done at the
 * next step of the clock. */
const SOON_MS = 800;

it('does what was asked in the first video, one thing after another, at once and at the first time', async () => {
  expect(await say('abre o sexto ano A para mim', () => classNow() === '6A')).toBeLessThan(SOON_MS);
  expect(await say('deixa eu ver Davi', () => balloon().includes('Davi'))).toBeLessThan(SOON_MS);
  // His grades, one by one, and not the same words again.
  expect(await say('deixa eu ver as notas dele', () => title().startsWith('Davi'))).toBeLessThan(
    SOON_MS,
  );
  expect(scrolled).toHaveBeenCalled();
  scrolled.mockClear();
  await say('deixa eu ver na tela');
  expect(title()).toMatch(/^Davi/u);
  scrolled.mockClear();
  expect(await say('desce um pouco a página', () => scrolled.mock.calls.length > 0)).toBeLessThan(
    SOON_MS,
  );
  expect(scrolled).toHaveBeenCalledTimes(1);
  scrolled.mockClear();
  const long =
    'não eu pedi para ver todas as notas na tela toda aqui para você descer a página e colocar na tela isso';
  for (const again of ['deixa eu ver todas as notas na tela', long]) {
    const hash = location.hash;
    expect(await say(again, () => scrolled.mock.calls.length > 0)).toBeLessThan(SOON_MS);
    expect([location.hash, title().startsWith('Davi')]).toEqual([hash, true]);
    scrolled.mockClear();
  }
  await say('abre as notas do 6A');
  expect(location.hash).toBe('#notas');
  // In the sheet he opens beside it.
  const isBeside = () => document.querySelector('.tr-side[data-student]') !== null;
  expect(isBeside()).toBe(false);
  expect(await say('não era a tela do Davi no caso', isBeside)).toBeLessThan(SOON_MS);
  expect(await say('abre arte', () => chosen().includes('Arte'))).toBeLessThan(SOON_MS);
  expect(asked).toEqual([]);
});
it('with only Claude to understand, sends each request once, when it is all said', async () => {
  understoodBy('claude');
  claude = { do: 'say', line: 'Entendido.' };
  for (const text of ['abre o 8A', 'abre o 8A e mostra quem está abaixo']) await say(text);
  expect(asked.map((one) => one.text)).toEqual([
    'abre o 8A',
    'abre o 8A e mostra quem está abaixo',
  ]);
  expect(classNow()).toBe('6A');
  // What is said to the live voice itself stays here.
  await say('desligar');
  expect(asked).toHaveLength(2);
});
it('goes on from what was told, one after the other', async () => {
  await say('quem está abaixo da média no 6A');
  await say('abre a primeira');
  const first = title();
  expect(first).not.toBe('');
  await say('o próximo');
  expect([title() === first, title() === '']).toEqual([false, false]);
  await say('fecha isso');
  expect(asked).toEqual([]);
});
it('opens what it hears among words of no use, and what was said last', async () => {
  // With words that are of nothing the page knows, Claude says what it is.
  claude = { do: 'open', page: '', class: '8A', term: 0, lens: '', day: '' };
  await say('ô meu rei abre aí o oitavo ano pra eu dar uma olhada', () => classNow() === '8A');
  expect(classNow()).toBe('8A');
  await say('abre o sexto a não o nono a');
  expect(classNow()).toBe('9A');
  expect(asked).toHaveLength(1);
});
it('asks Claude, and not the teacher, what it does not understand in a conversation', async () => {
  await say('abre o 6A');
  await say('me dá uma ideia pra essa turma');
  expect(asked.map(({ text }) => text)).toEqual(['me dá uma ideia pra essa turma']);
});
it('moves the page for a reason, and as Claude understood it', async () => {
  const wasMoved = () => scrolled.mock.calls.length > 0;
  expect(await say('desce um pouco para mim ver o restante', wasMoved)).toBeLessThan(SOON_MS);
  expect(asked).toEqual([]);
  scrolled.mockClear();
  claude = { do: 'move', to: 'up', little: true };
  await say('passou demais eu queria aquela parte logo antes');
  expect([asked.length, scrolled.mock.calls.length]).toEqual([1, 1]);
  claude = { do: 'open', page: 'semana', class: '', term: 0, lens: '', day: '2027-03-12' };
  await say('me organiza aí o que eu faço na minha sexta');
  expect(location.hash).toMatch(/^#semana/u);
});
it('is kept once when it goes on after it was done: whole, with the page as it was when it began', async () => {
  const hear = (text: string, isOver = false) => act(() => Listener.now!.hear(text, isOver));
  hear('abre as notas do 6A');
  await pass(900);
  expect(location.hash).toBe('#notas');
  const whole = 'abre as notas do 6A no segundo trimestre';
  hear(whole);
  await pass(1200);
  hear(whole, true);
  await pass(2000);
  expect(told.map(({ text, instead }) => [text, instead])).toEqual([
    ['abre as notas do 6A', null],
    [whole, '1'],
  ]);
  expect(told.map(({ moment }) => moment!.at.page)).toEqual(['sala', 'sala']);
  expect(told[1]!.moment!.voice!.quiet).toBeGreaterThan(0);
  // The next one is another.
  await say('abre o 9A');
  expect(told.at(-1)).toMatchObject({ text: 'abre o 9A', instead: null });
});
it('opens no other class for what is only a question', async () => {
  await say('abre o 6A');
  claude = { do: 'open', page: '', class: '9A', term: 3, lens: '', day: '' };
  await say('aquele negócio é daquele jeito mesmo');
  expect([asked.length, classNow()]).toEqual([1, '6A']);
});
it.each([
  ['a class', 'abre o 8A'],
  ['the page that is there', 'abre a sala'],
  ['a trimester', 'abre o segundo trimestre'],
  ['who needs help', 'mostra quem precisa de ajuda na sala'],
  ['a student', 'deixa eu ver Davi'],
  ['another page', 'abre as notas'],
])('shows %s from the top, wherever the page was left', async (_, said) => {
  toTop.mockClear();
  await say(said);
  expect(toTop).toHaveBeenCalledWith(0, 0);
});
it('leaves the page where it is for the grades that are said', async () => {
  await say('abre as notas do 6A');
  toTop.mockClear();
  await say('na prova o 5 tirou 7');
  await pass(2000);
  expect(document.querySelector('.ta-answer strong')?.textContent).toMatch(/7,0/u);
  expect(toTop).not.toHaveBeenCalled();
});
it('asks by itself which class of a year is meant, and only of theirs', async () => {
  await say('abre a escola');
  await say('oito');
  expect(balloon()).toContain('8º A?');
  await say('sim');
  expect(classNow()).toBe('8A');
  await say('abre a escola');
  await say('sétimo');
  expect(balloon()).toContain('Você não dá aula no 7º ano.');
  expect(asked).toEqual([]);
});
it('is written to where it is touched, with what was heard until then', async () => {
  const field = screen.getByLabelText<HTMLTextAreaElement>('Peça ao portal');
  act(() => Listener.now!.hear('abre o', false));
  await pass(300);
  expect([field.readOnly, field.value]).toEqual([true, 'abre o']);
  fireEvent.click(field);
  expect([field.readOnly, field.value, document.activeElement]).toEqual([false, 'abre o', field]);
  expect(screen.queryByLabelText('Desligar o ao vivo')).toBeNull();
  fireEvent.change(field, { target: { value: 'abre o 8A' } });
  await act(async () => fireEvent.submit(field.closest('form')!));
  await pass(700);
  expect(classNow()).toBe('8A');
});
it('hears who speaks over its voice, and is never deaf after it', async () => {
  const spoken: string[] = [];
  const cancel = vi.fn();
  // A phone that never says that the voice ended.
  vi.stubGlobal('speechSynthesis', {
    speak: ({ text }: { text: string }) => void spoken.push(text),
    cancel,
    getVoices: () => [],
  });
  vi.stubGlobal(
    'SpeechSynthesisUtterance',
    class {
      constructor(readonly text: string) {}
    },
  );
  await say('fale em voz alta');
  expect(spoken).toEqual(['Agora eu falo com você.']);
  const field = () => screen.getByLabelText<HTMLTextAreaElement>('Peça ao portal');
  // Over the first phrase, which is not over yet.
  act(() => Listener.now!.hear('abre as notas do 8A', false));
  await pass(700);
  const its = spoken.at(-1)!;
  expect([its, field().placeholder]).toEqual([
    expect.stringMatching(/^(?:Abri|Pronto,) as notas do oitavo á\.$/u),
    'Falando…',
  ]);
  cancel.mockClear();
  // The microphone writes what it answers again, and its own voice after it: nothing stops it.
  act(() => Listener.now!.hear(`abre as notas do 8 A ${its}`, false));
  await pass(600);
  expect(cancel).not.toHaveBeenCalled();
  act(() => Listener.now!.hear(`abre as notas do 8 A ${its} abre a sala do 9A`, false));
  await pass(1200);
  expect([cancel.mock.calls.length > 0, classNow()]).toEqual([true, '9A']);
  act(() => Listener.now!.hear(`abre as notas do 8 A ${its} abre a sala do 9A`, true));
  // All of the phrase, and nobody says that it is over.
  await pass(4000);
  expect(field().placeholder).toBe('Pode falar');
  const deaf = Listener.now!;
  await say('abre o 6A');
  expect(classNow()).toBe('6A');
  // The phone gives the sound to the voice and takes the microphone away, and says nothing of it.
  await pass(6000);
  expect(Listener.now).not.toBe(deaf);
  await say('abre o 8A');
  expect(classNow()).toBe('8A');
  expect(asked).toEqual([]);
  vi.stubGlobal('speechSynthesis', undefined);
});

it('does what is asked of the files one thing after the other, and tells both', async () => {
  let answers = () => undefined as void;
  const thinks = new Promise<void>((done) => {
    answers = done;
  });
  const asks = vi.fn(async (text: string) => {
    const isSlow = text.includes('quantas');
    if (isSlow) await thinks;
    const line = isSlow ? 'São 13 questões.' : 'Tirei a questão 4.';
    return { line, by: 'page' as const, cost: 0 };
  });
  lendHand({
    ask: asks,
    isOfFiles: () => true,
    mayBeOfFiles: () => true,
    isAtOnce: () => false,
    hasOpen: () => true,
    folder: () => null,
    notice: () => null,
    review: () => null,
    drop: vi.fn(),
  });
  onTestFinished(() => lendHand(null));
  await say('quantas questões tem essa prova');
  await pass(2000);
  expect(asks).toHaveBeenCalledTimes(1);
  // Said while the first one is still being read.
  await say('tira a questão quatro');
  await pass(2500);
  expect(asks).toHaveBeenCalledTimes(1);
  answers();
  await pass(500);
  expect(asks).toHaveBeenCalledTimes(2);
  expect(screen.getByText('São 13 questões. Tirei a questão 4.')).toBeTruthy();
});
