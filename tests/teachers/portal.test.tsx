// @vitest-environment jsdom
import { invented, NOW } from './invented-school';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ComponentType } from 'react';
import type {
  TeachersPortalAnswerV1,
  TeachersPortalChangeV1,
} from '../../shared/teachers/portal-v1';

// Neither the robot nor the school is drawn here: there is no 3D in the page of a test.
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

/** What Claude answers; while nothing is said it is not there, as in the preview. */
const claude = vi.fn((): Promise<{ text: string; truncated: boolean }> =>
  Promise.reject(new Error()),
);

/** The browser's own listening, which the test speaks through. */
const ears = {
  onresult: (_event: object) => undefined,
  onend: () => undefined,
  start: () => undefined,
  stop: () => ears.onend(),
};
function Listener() {
  return ears;
}

/** What the school was asked to save, and what it answers. */
const sent: TeachersPortalChangeV1[] = [];
const answer = vi.fn((change: TeachersPortalChangeV1): TeachersPortalAnswerV1 =>
  change.operation === 'book' ? { state: 'saved', booking: 'nova' } : { state: 'saved' },
);
const absences = { 1: { 1005: 6 } };
globalThis.fetch = vi.fn(async (address: RequestInfo | URL, options?: RequestInit) => {
  const url = String(address);
  if (!url.includes('/teachers-portal')) return new Response(null, { status: 404 });
  if (options?.method !== 'POST')
    return Response.json(url.includes('faltas') ? absences : invented());
  const change = JSON.parse(String(options.body)) as TeachersPortalChangeV1;
  sent.push(change);
  return Response.json(answer(change));
});

let Portal: ComponentType<{ now: number; onLeave: () => void }>;
beforeAll(async () => {
  window.matchMedia = (query: string) =>
    ({
      matches: query.includes('reduce'),
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }) as unknown as MediaQueryList;
  window.scrollTo = () => undefined;
  Element.prototype.scrollIntoView = () => undefined;
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Object.assign(window, {
    claude: { use: (name: string) => Promise.resolve(name === 'sample' ? claude : null) },
  });
  Object.assign(window, { SpeechRecognition: Listener });
  Element.prototype.setPointerCapture = () => undefined;
  Portal = (await import('../../src/teachers/home/portal')).HomePortal;
});
const open = (page: string) => {
  location.hash = page;
  render(<Portal now={NOW} onLeave={() => undefined} />);
};
const go = async (page: string) => {
  await act(async () => {
    location.hash = page;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
};
beforeEach(() => {
  location.hash = '';
  sessionStorage.clear();
  sent.length = 0;
});
afterEach(cleanup);

const [CADERNO, PROVA, SIMULADO] = ['114', '111', '112'] as const;
const field = (name: string, column: string) =>
  [...document.querySelectorAll<HTMLElement>(`[data-mark-column="${column}"]`)]
    .find((cell) => within(cell).queryByLabelText(`Nota de ${name}`))!
    .querySelector('input')!;

describe('the robot’s field', () => {
  const ask = async (text: string) => {
    fireEvent.change(screen.getByLabelText('Peça ao portal'), { target: { value: text } });
    await act(async () => {
      fireEvent.click(screen.getByLabelText('Enviar'));
    });
  };
  it('is on every page, the school’s too', async () => {
    open('hoje');
    for (const page of ['sala', 'mapa', 'notas', 'semana', 'escola']) {
      await go(page);
      expect(screen.getByLabelText('Peça ao portal')).toBeTruthy();
    }
  });
  const hold = async () => {
    const microphone = await screen.findByLabelText('Segure para falar');
    await act(async () => {
      fireEvent.pointerDown(microphone, { button: 0 });
    });
  };
  const say = (transcript: string) =>
    act(async () =>
      ears.onresult({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript } }] }),
    );
  it('listens while the microphone is held, through a pause, and sends when it is let go', async () => {
    open('notas');
    await hold();
    await say('abrir');
    // The browser stops at a silence, but the finger is still there.
    await act(async () => ears.onend());
    await say('a semana');
    await act(async () => fireEvent.pointerUp(screen.getByLabelText('Solte para enviar')));
    await vi.waitFor(() => expect(location.hash).toBe('#semana'), 3000);
  });
  it('sends nothing when the microphone is dragged to the left', async () => {
    open('notas');
    await hold();
    await say('abrir a semana');
    const microphone = screen.getByLabelText('Solte para enviar');
    await act(async () =>
      fireEvent(microphone, new MouseEvent('pointermove', { bubbles: true, clientX: -200 })),
    );
    expect(screen.getByText(/Áudio cancelado/u)).toBeTruthy();
    expect(screen.getByLabelText<HTMLTextAreaElement>('Peça ao portal').value).toBe('');
    expect(location.hash).toBe('#notas');
  });
  const drag = (clientX: number, clientY: number) =>
    act(async () => {
      fireEvent(
        screen.getByLabelText('Solte para enviar'),
        new MouseEvent('pointermove', { bubbles: true, clientX, clientY }),
      );
    });
  it('goes on listening by itself when the microphone is dragged up, until it is sent', async () => {
    open('notas');
    await hold();
    await drag(0, -200);
    await say('abrir a semana');
    expect(location.hash).toBe('#notas');
    await act(async () => {
      fireEvent.click(screen.getByLabelText('Enviar o áudio'));
    });
    await vi.waitFor(() => expect(location.hash).toBe('#semana'), 3000);
  });
  it('sends by itself what was said when the thirty seconds are over', async () => {
    open('notas');
    const microphone = await screen.findByLabelText('Segure para falar');
    vi.useFakeTimers();
    try {
      await act(async () => {
        fireEvent.pointerDown(microphone, { button: 0 });
      });
      expect(document.querySelector('.ta-hearing strong')!.textContent).toBe('30');
      await say('abrir a semana');
      await act(() => vi.advanceTimersByTimeAsync(29_000));
      expect(document.querySelector('.ta-hearing strong')!.textContent).toBe('1');
      expect(location.hash).toBe('#notas');
      await act(() => vi.advanceTimersByTimeAsync(3000));
      expect(location.hash).toBe('#semana');
    } finally {
      vi.useRealTimers();
    }
  });
  it('keeps an answer until it is closed, and gives a notice its time', async () => {
    open('notas');
    fireEvent.click(screen.getByLabelText(/^Robô da turma/u));
    expect(document.querySelector('.ta .th-time')).toBeTruthy();

    claude.mockResolvedValueOnce({ text: '{"fala":"A média é 14,2."}', truncated: false });
    await ask('qual a média?');
    expect(await screen.findByText('A média é 14,2.')).toBeTruthy();
    expect(document.querySelector('.ta .th-time')).toBeNull();
    fireEvent.click(screen.getByLabelText('Fechar'));
    expect(screen.queryByText('A média é 14,2.')).toBeNull();
  });
});

describe('the grades', () => {
  /** The last three of the class have no Prova yet. */
  const LATE = 'Breno Figueira Lima';
  const type = (name: string, column: string, value: string) => {
    fireEvent.focus(field(name, column));
    fireEvent.change(field(name, column), { target: { value } });
  };
  const leave = (name: string, column: string) =>
    act(async () => void fireEvent.blur(field(name, column)));
  const levelOf = (name: string, column: string) =>
    field(name, column).closest<HTMLElement>('.tr-field')!.dataset.level;

  it('has the whole class in one look, numbered as in the call', () => {
    open('notas');
    const lines = [...document.querySelectorAll('.ts-half tbody tr')];
    expect(lines).toHaveLength(28);
    expect(document.querySelectorAll('.ts-half')).toHaveLength(2);
    expect(lines.map((line) => line.firstElementChild!.textContent)).toEqual(
      Array.from({ length: 28 }, (_, index) => String(index + 1)),
    );
  });
  it('shows a grade with its decimal, and only what is needed to type it', async () => {
    open('notas');
    expect(field('Alana Barreto Prado', CADERNO).value).toBe('4,0');
    fireEvent.focus(field('Alana Barreto Prado', CADERNO));
    expect(field('Alana Barreto Prado', CADERNO).value).toBe('4');
    await leave('Alana Barreto Prado', CADERNO);
    expect(field('Alana Barreto Prado', CADERNO).value).toBe('4,0');
    type(LATE, PROVA, '6');
    expect(field(LATE, PROVA).value).toBe('6');
    await leave(LATE, PROVA);
    expect(field(LATE, PROVA).value).toBe('6,0');
  });
  it('counts a grade as soon as it is typed, in the colour of what it says, and saves it by itself', async () => {
    open('notas');
    expect(levelOf(LATE, PROVA)).toBe('none');
    type(LATE, PROVA, '75');
    expect(field(LATE, PROVA).value).toBe('7,5');
    expect(levelOf(LATE, PROVA)).toBe('passing');
    type(LATE, PROVA, '2');
    expect(levelOf(LATE, PROVA)).toBe('below');
    await leave(LATE, PROVA);
    await vi.waitFor(() => expect(sent).toHaveLength(1), 3000);
    expect(sent[0]).toEqual({
      ...{ operation: 'marks', id: '1' },
      marks: [{ part: PROVA, student: '1026', from: null, to: 2 }],
    });
    fireEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
    expect(field(LATE, PROVA).value).toBe('');
  });
  it('does not take a grade over the most, and says how much it can be', () => {
    open('notas');
    type(LATE, PROVA, '9');
    expect(field(LATE, PROVA).getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByRole('alert').textContent).toBe('até 8,5');
    expect(levelOf(LATE, PROVA)).toBe('none');
  });
  it('tells who typed another grade meanwhile, and stays with it', async () => {
    answer.mockReturnValueOnce({
      state: 'saved',
      conflicts: [
        {
          ...{ part: PROVA, student: '1026', now: 6.5 },
          by: { name: 'Secretaria Inventada', as: 'office', at: '2027-03-10T11:40:00Z' },
        },
      ],
    });
    open('notas');
    type(LATE, PROVA, '7');
    await leave(LATE, PROVA);
    const told = await screen.findByRole('alert', {}, { timeout: 3000 });
    expect(told.textContent).toMatch(
      /A secretaria \(Secretaria Inventada\) lançou 6,5 em “Prova” para Breno Lima/u,
    );
    expect(field(LATE, PROVA).value).toBe('6,5');
  });
  it('keeps the numbers of the call when only some are shown', () => {
    open('notas');
    fireEvent.click(screen.getByRole('row', { name: /Abaixo de 60%/u }));
    const lines = [...document.querySelectorAll<HTMLElement>('.ts-half tbody tr')];
    // Who had 3 in the Prova, and who did not do the Caderno.
    expect(lines.map((line) => Number(line.firstElementChild!.textContent))).toEqual([
      1, 4, 5, 9, 11, 13, 17, 18, 21, 25,
    ]);
    for (const line of lines) expect(line.dataset.tone).toBe('below');
  });
  it('shows the absences of the month when they come', async () => {
    open('notas');
    expect(await screen.findAllByTitle('Faltas no mês')).toHaveLength(2);
    const line = field('Elisa Barreto Prado', PROVA).closest('tr')!;
    expect(line.lastElementChild!.textContent).toBe('6');
  });
  it('opens a student beside the sheet', () => {
    open('notas');
    const button = document.querySelector<HTMLElement>('.ts-half tbody th button')!;
    const name = button.lastElementChild!.textContent!;
    fireEvent.click(button);
    expect(screen.getByRole('heading', { name })).toBeTruthy();
  });
  it('leaves the Simulado blank without calling anybody behind for it', () => {
    open('notas');
    expect(levelOf(LATE, SIMULADO)).toBe('none');
    expect(screen.getByRole('row', { name: /Falta nota/u }).textContent).toContain('3');
  });
});

describe('the week', () => {
  const book = (name: RegExp) => screen.getByRole('switch', { name });
  const isBooked = (name: RegExp) => book(name).getAttribute('aria-checked');
  const settled = () => act(async () => void (await Promise.resolve()));

  it('books for the lesson chosen and gives it back', async () => {
    open('semana');
    expect(isBooked(/Projetor 2/u)).toBe('false');
    fireEvent.click(book(/Projetor 2/u));
    expect(isBooked(/Projetor 2/u)).toBe('true');
    await vi.waitFor(() => expect(sent.at(-1)).toMatchObject({ operation: 'book', id: '1' }));
    await settled();
    fireEvent.click(book(/Projetor 2/u));
    expect(isBooked(/Projetor 2/u)).toBe('false');
    await vi.waitFor(() => expect(sent.at(-1)).toEqual({ operation: 'unbook', booking: 'nova' }));
  });
  it('goes back when another teacher was faster', async () => {
    answer.mockReturnValueOnce({ state: 'refused', reason: 'taken' });
    open('semana');
    fireEvent.click(book(/Projetor 2/u));
    await screen.findByText(/Projetor 2 já está com outra turma/u);
    expect(isBooked(/Projetor 2/u)).toBe('false');
  });
  it('leaves what is another teacher’s', () => {
    open('semana');
    fireEvent.click(screen.getByRole('button', { name: /8A.*quarta, 10:15/u }));
    expect((book(/Projetor 1/u) as HTMLButtonElement).disabled).toBe(true);
    expect(book(/Projetor 1/u).textContent).toContain('Marcos');
  });
  it('is booked by asking, and shows where', async () => {
    vi.useFakeTimers();
    try {
      open('hoje');
      fireEvent.change(screen.getByLabelText('Peça ao portal'), {
        target: { value: 'reserve a sala de vídeo para o 9A' },
      });
      fireEvent.click(screen.getByLabelText('Enviar'));
      await act(async () => {
        await vi.advanceTimersByTimeAsync(2000);
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      });
      expect(screen.getByText(/Reservado: Sala de vídeo para o 9A, amanhã/iu)).toBeTruthy();
      expect(location.hash).toBe('#semana');
      expect(isBooked(/Sala de vídeo/u)).toBe('true');
      fireEvent.click(screen.getByRole('button', { name: 'Devolver' }));
      expect(isBooked(/Sala de vídeo/u)).toBe('false');
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('every page', () => {
  it.each(['hoje', 'sala', 'mapa', 'notas', 'semana'])('%s opens and closes', async (page) => {
    open('hoje');
    await go(page);
    expect(document.querySelector(`.tr[data-page="${page}"]`)).toBeTruthy();
    expect(screen.getByLabelText('Peça ao portal')).toBeTruthy();
  });
  it('seats the class as the teacher arranged it', async () => {
    open('mapa');
    const seats = () =>
      [...document.querySelectorAll('.tm-seats button')].map((seat) =>
        seat.getAttribute('aria-label'),
      );
    const [first, second] = document.querySelectorAll('.tm-seats button[data-taken="true"]');
    const [before, other] = [first, second].map((seat) => seat!.getAttribute('aria-label')!);
    fireEvent.click(first!);
    fireEvent.click(second!);
    const nameIn = (label: string | null | undefined) => label!.split(': ')[1];
    expect(seats().find((label) => nameIn(label) === nameIn(other))).toContain(
      before!.split(': ')[0],
    );
    await vi.waitFor(() => expect(sent.at(-1)).toMatchObject({ operation: 'seats' }), 3000);
    await go('sala');
    const placeOf = (name: string) =>
      document.querySelector<HTMLElement>(`.tr-students li:has(button[title="${name}"])`)!.style
        .left;
    expect(placeOf(nameIn(other)!)).not.toBe(placeOf(nameIn(before)!));
  });
});
