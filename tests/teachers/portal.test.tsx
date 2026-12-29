// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ComponentType } from 'react';

// Neither the robot nor the school is drawn here: there is no 3D in the page of a test.
vi.mock('../../src/teachers/home/robot/scene', () => ({
  mountRobot: () => ({
    feel: vi.fn(),
    touch: vi.fn(),
    tick: vi.fn(),
    look: vi.fn(),
    dispose: vi.fn(),
  }),
}));

/** What Claude answers; while nothing is said it is not there, as in the preview. */
const claude = vi.fn((): Promise<{ text: string; truncated: boolean }> =>
  Promise.reject(new Error()),
);

let Portal: ComponentType<{ now: number }>;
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
  Portal = (await import('../../src/teachers/home/portal')).HomePortal;
});
const open = (page: string) => {
  location.hash = page;
  render(<Portal now={8 * 60 + 52} />);
};
const go = async (page: string) => {
  await act(async () => {
    location.hash = page;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
};
beforeEach(() => {
  location.hash = '';
});
afterEach(cleanup);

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
  it('has the whole class in one look, numbered as in the call', () => {
    open('notas');
    const lines = [...document.querySelectorAll('.ts-half tbody tr')];
    const { length } = lines;
    expect(length).toBeGreaterThan(20);
    expect(document.querySelectorAll('.ts-half')).toHaveLength(2);
    expect(lines.map((line) => line.firstElementChild!.textContent)).toEqual(
      Array.from({ length }, (_, index) => String(index + 1)),
    );
  });
  it('counts a grade as soon as it is typed, in the colour of what it says', () => {
    open('notas');
    const empty = [
      ...document.querySelectorAll<HTMLElement>('[data-mark-column="avaliacao"]'),
    ].find((cell) => cell.dataset.level === 'none')!;
    const name = within(empty).getByRole('textbox').getAttribute('aria-label')!.slice(8);
    fireEvent.change(field(name, 'avaliacao'), { target: { value: '75' } });
    expect(field(name, 'avaliacao').value).toBe('7,5');
    expect(field(name, 'avaliacao').closest<HTMLElement>('.tr-field')!.dataset.level).toBe(
      'passing',
    );
    fireEvent.change(field(name, 'avaliacao'), { target: { value: '2' } });
    expect(field(name, 'avaliacao').closest<HTMLElement>('.tr-field')!.dataset.level).toBe('below');
    fireEvent.blur(field(name, 'avaliacao'));
    fireEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
    expect(field(name, 'avaliacao').value).toBe('');
  });
  it('does not take a grade over the most', () => {
    open('notas');
    const [first] = document.querySelectorAll<HTMLInputElement>(
      '[data-mark-column="avaliacao"] input',
    );
    const before = first!.value;
    fireEvent.change(first!, { target: { value: '9' } });
    expect(first!.getAttribute('aria-invalid')).toBe('true');
    fireEvent.change(first!, { target: { value: before } });
    expect(first!.value).toBe(before);
  });
  it('keeps the numbers of the call when only some are shown', () => {
    open('notas');
    fireEvent.click(screen.getByRole('row', { name: /Abaixo de 60%/u }));
    const numbers = [...document.querySelectorAll('.ts-half tbody tr')].map((line) =>
      Number(line.firstElementChild!.textContent),
    );
    expect(numbers.length).toBeGreaterThan(0);
    expect(numbers.length).toBeLessThan(29);
    for (const line of document.querySelectorAll<HTMLElement>('.ts-half tbody tr'))
      expect(line.dataset.tone).toBe('below');
  });
  it('opens a student beside the sheet', () => {
    open('notas');
    const button = document.querySelector<HTMLElement>('.ts-half th button')!;
    const name = button.lastElementChild!.textContent!;
    fireEvent.click(button);
    expect(screen.getByRole('heading', { name })).toBeTruthy();
  });
});

describe('the week', () => {
  const book = (name: RegExp) => screen.getByRole('switch', { name });

  it('books for the lesson chosen and gives it back', () => {
    open('semana');
    expect(book(/Projetor 3/u).getAttribute('aria-checked')).toBe('false');
    fireEvent.click(book(/Projetor 3/u));
    expect(book(/Projetor 3/u).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByText('21 aulas, 3 reservas')).toBeTruthy();
    fireEvent.click(book(/Projetor 3/u));
    expect(screen.getByText('21 aulas, 2 reservas')).toBeTruthy();
  });
  it('leaves what is another teacher’s and what is over', () => {
    open('semana');
    fireEvent.click(screen.getByRole('button', { name: /8A.*terça, 10:15/u }));
    expect((book(/Projetor 1/u) as HTMLButtonElement).disabled).toBe(true);
    expect(book(/Projetor 1/u).textContent).toContain('Prof. Lívia');
    fireEvent.click(screen.getByRole('button', { name: /9A.*terça, 07:00/u }));
    expect((book(/Projetor 1/u) as HTMLButtonElement).disabled).toBe(true);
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
      expect(screen.getByText(/Reservado: Sala de vídeo para o 9A, quarta/u)).toBeTruthy();
      expect(location.hash).toBe('#semana');
      expect(book(/Sala de vídeo/u).getAttribute('aria-checked')).toBe('true');
      fireEvent.click(screen.getByRole('button', { name: 'Devolver' }));
      expect(book(/Sala de vídeo/u).getAttribute('aria-checked')).toBe('false');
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
    const [before, other] = [seats()[0], seats()[1]];
    fireEvent.click(first!);
    fireEvent.click(second!);
    const nameIn = (label: string | null | undefined) => label!.split(': ')[1];
    expect(nameIn(seats()[0])).toBe(nameIn(other));
    expect(nameIn(seats()[1])).toBe(nameIn(before));
    await go('sala');
    const placeOf = (name: string) =>
      document.querySelector<HTMLElement>(`.tr-students li:has(button[title="${name}"])`)!.style
        .left;
    const left = Number.parseFloat(placeOf(nameIn(other)!));
    expect(left).toBeLessThan(Number.parseFloat(placeOf(nameIn(before)!)));
  });
});
