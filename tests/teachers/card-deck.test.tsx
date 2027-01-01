// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCardDeck } from '../../src/teachers/home/card-deck';

const WIDTH = 300;
const ORDER = ['ana', 'bia', 'caio', 'davi', 'eva', 'fabio'];
const chosen = vi.fn();
let isCalm = true;
function Pile({ start = 'bia', isWrong = false }: { start?: string; isWrong?: boolean }) {
  const [id, setId] = useState(start);
  const { deck, cards, step, hands } = useCardDeck(ORDER, id, setId);
  return (
    <>
      <div ref={deck} data-testid="deck" tabIndex={-1} {...hands}>
        {cards.map(({ id: one, deep }) => (
          <div key={one} data-card={one} data-at={deep || 'now'}>
            <button type="button" onClick={chosen}>
              {one}
            </button>
            {one === id ? <input aria-label="nota" aria-invalid={isWrong} /> : null}
          </div>
        ))}
      </div>
      <button type="button" onClick={() => step(1)}>
        Próximo
      </button>
      <section role="dialog">
        <button type="button">outra janela</button>
      </section>
    </>
  );
}
const roles = () =>
  Object.fromEntries(
    [...document.querySelectorAll<HTMLElement>('[data-card]')].map(({ dataset }) => [
      dataset.card,
      dataset.at,
    ]),
  );
const now = () => document.querySelector<HTMLElement>('[data-at="now"]')!.dataset.card;
/** A finger that goes through these places, in so many ms. */
const slide = (to: readonly (readonly [x: number, y: number])[], ms: number, from = 150) => {
  const target = screen.getByText(now()!);
  const tell = (type: string, [clientX, clientY]: readonly [number, number], at: number) => {
    const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX, clientY });
    Object.defineProperties(event, {
      pointerId: { value: 1 },
      isPrimary: { value: true },
      pointerType: { value: 'touch' },
      timeStamp: { value: 1000 + at },
    });
    act(() => void target.dispatchEvent(event));
  };
  tell('pointerdown', [from, 300], 0);
  to.forEach((place, index) => tell('pointermove', place, ((index + 1) * ms) / to.length));
  tell('pointerup', to.at(-1)!, ms + 10);
};
/** So many px to the side, in ten moves. */
const across = (x: number, ms: number, from = 150) =>
  slide(
    Array.from({ length: 10 }, (_, index) => [from + (x * (index + 1)) / 10, 302] as const),
    ms,
    from,
  );

beforeEach(() => {
  isCalm = true;
  chosen.mockClear();
  vi.stubGlobal('matchMedia', () => ({ matches: isCalm }));
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(WIDTH);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
    width: WIDTH,
  } as DOMRect);
  Element.prototype.setPointerCapture = () => undefined;
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('the pile of cards', () => {
  it.each([
    ['past the middle, to the left', -200, 900, 'caio'],
    ['past the middle, to the right', 200, 900, 'ana'],
    ['a quick push', -70, 80, 'caio'],
    ['short and slow', -70, 900, 'bia'],
  ])('%s', (_, x, ms, found) => {
    render(<Pile />);
    across(x, ms);
    expect(now()).toBe(found);
  });
  it('leaves what goes down to the page, also when it turns to the side after', () => {
    render(<Pile />);
    slide(
      [
        [148, 330],
        [20, 340],
        [-100, 340],
      ],
      90,
    );
    expect(now()).toBe('bia');
  });
  it('stays at the ends of the class', () => {
    render(<Pile start="ana" />);
    across(250, 90);
    expect(now()).toBe('ana');
    cleanup();
    render(<Pile start="fabio" />);
    across(-250, 90);
    expect(now()).toBe('fabio');
  });
  it('leaves what begins at the edge of the glass to the phone, to go back', () => {
    render(<Pile />);
    across(250, 90, 8);
    expect(now()).toBe('bia');
  });
  it('has two behind the one in front, and fewer at the end', () => {
    render(<Pile />);
    expect(roles()).toEqual({ ana: '-1', bia: 'now', caio: '1', davi: '2', eva: '3' });
    cleanup();
    render(<Pile start="eva" />);
    expect(roles()).toEqual({ caio: '-2', davi: '-1', eva: 'now', fabio: '1' });
  });
  it('chooses nothing that was under the finger', () => {
    render(<Pile />);
    across(-70, 900);
    fireEvent.click(screen.getByText('bia'));
    expect(chosen).not.toHaveBeenCalled();
  });
  it('keeps the card while a grade in it cannot be saved as it is', () => {
    render(<Pile isWrong />);
    across(-200, 90);
    fireEvent.click(screen.getByText('Próximo'));
    expect(now()).toBe('bia');
    expect(document.activeElement).toBe(screen.getByLabelText('nota'));
  });
  it('goes with the arrows, but not from where they are of something else', () => {
    render(<Pile />);
    fireEvent.keyDown(screen.getByLabelText('nota'), { key: 'ArrowRight' });
    fireEvent.keyDown(screen.getByText('outra janela'), { key: 'ArrowRight' });
    fireEvent.keyDown(document.body, { key: 'ArrowRight', altKey: true });
    expect(now()).toBe('bia');
    fireEvent.keyDown(document.body, { key: 'ArrowRight' });
    expect(now()).toBe('caio');
    fireEvent.keyDown(document.body, { key: 'ArrowLeft' });
    expect(now()).toBe('bia');
  });
  it('is not measured again at each move of the finger', () => {
    isCalm = false;
    Element.prototype.animate = vi.fn(() => ({ cancel: () => undefined }) as unknown as Animation);
    Element.prototype.getAnimations = () => [];
    render(<Pile />);
    const width = vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(WIDTH);
    const measuredIn = (moves: number) => {
      width.mockClear();
      slide(
        Array.from({ length: moves }, (_, index) => [150 - 8 - index, 300] as const),
        moves * 20,
      );
      return width.mock.calls.length;
    };
    // From the first move to the last, and what comes after it is let go, it is the same for a short way and a long one.
    expect(measuredIn(60)).toBe(measuredIn(10));
    Reflect.deleteProperty(Element.prototype, 'animate');
  });
  it('goes at once, and has the page behind it', async () => {
    isCalm = false;
    const moved: string[] = [];
    Element.prototype.animate = function animate(frames) {
      const [, ...to] = frames as Keyframe[];
      moved.push(`${(this as HTMLElement).dataset.card} ${to.at(-1)!.opacity}`);
      return { cancel: () => undefined } as never;
    };
    render(<Pile />);
    fireEvent.click(screen.getByText('Próximo'));
    // Ana is further out, bia goes, caio comes to the front, and eva is seen for the first time.
    expect(moved).toEqual(['ana 0', 'bia 0', 'caio 1', 'davi 1', 'eva 1']);
    expect(now()).toBe('bia');
    await act(() => new Promise((done) => setTimeout(done, 60)));
    expect(now()).toBe('caio');
    expect(moved).toHaveLength(5);
    Reflect.deleteProperty(Element.prototype, 'animate');
  });
});
