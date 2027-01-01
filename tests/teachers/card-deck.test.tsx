// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCardDeck } from '../../src/teachers/home/card-deck';

const WIDTH = 300;
const ORDER = ['ana', 'bia', 'caio'];
const chosen = vi.fn();
let isCalm = true;
function Pile({ start = 'bia', isWrong = false }: { start?: string; isWrong?: boolean }) {
  const [id, setId] = useState(start);
  const { deck, cards, roleOf, step, hands } = useCardDeck(ORDER, id, setId);
  return (
    <>
      <div ref={deck} data-testid="deck" tabIndex={-1} {...hands}>
        {cards.map((one) => (
          <div key={one} data-card={one} data-at={roleOf(one)}>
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
const slide = (to: readonly (readonly [x: number, y: number])[], ms: number, on?: Element) => {
  const target = on ?? screen.getByText(now()!);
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
  tell('pointerdown', [150, 300], 0);
  to.forEach((place, index) => tell('pointermove', place, ((index + 1) * ms) / to.length));
  tell('pointerup', to.at(-1)!, ms + 10);
};
/** So many px to the side, in ten moves. */
const across = (x: number, ms: number) =>
  slide(
    Array.from({ length: 10 }, (_, index) => [150 + (x * (index + 1)) / 10, 302] as const),
    ms,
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
    expect(roles()).toEqual({ ana: 'now', bia: 'next' });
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
  it('has the one who goes still in sight until it is out', async () => {
    isCalm = false;
    const moves: { onfinish?: () => void; cancel: () => void; of: Element }[] = [];
    Element.prototype.animate = function animate() {
      const move = { cancel: () => undefined, of: this as Element };
      moves.push(move);
      return move as never;
    };
    vi.spyOn(Element.prototype, 'getAnimations').mockReturnValue([
      { playState: 'running', cancel: () => undefined } as Animation,
    ]);
    render(<Pile />);
    await act(async () => {
      fireEvent.click(screen.getByText('Próximo'));
      await new Promise((done) => setTimeout(done, 60));
    });
    expect(roles()).toEqual({ bia: 'gone', caio: 'now' });
    act(() => moves.find(({ of }) => (of as HTMLElement).dataset.card === 'bia')!.onfinish!());
    expect(roles()).toEqual({ bia: 'before', caio: 'now' });
    Reflect.deleteProperty(Element.prototype, 'animate');
  });
});
