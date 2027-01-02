// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { PdfPage } from '../../src/teachers/cloud/pdf-page';

/** As tall as a page is on a phone, and as the phone itself. */
const PAGE = 600;
const PHONE = 900;
/** What is on the phone, from the beginning of the document. */
let at = 0;
type Seen = { target: HTMLCanvasElement; isNear: boolean | null; near: number; tell: () => void };
const seen = new Set<Seen>();
const numberOf = (canvas: HTMLCanvasElement) => Number(canvas.ariaLabel!.replaceAll(/\D/gu, ''));
beforeEach(() => {
  at = 0;
  seen.clear();
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      private readonly mine: Seen[] = [];
      constructor(
        private readonly told: (entries: { isIntersecting: boolean }[]) => void,
        private readonly options: { root: Element | null; rootMargin: string },
      ) {}
      observe(target: HTMLCanvasElement) {
        const { root, rootMargin } = this.options;
        const one: Seen = {
          target,
          isNear: null,
          // What slides inside the page cuts what is around the window.
          near: root ? Number.parseInt(rootMargin, 10) : 0,
          tell: () => {
            const top = (numberOf(target) - 1) * PAGE;
            const isNear = top < at + PHONE + one.near && top + PAGE > at - one.near;
            if (isNear === one.isNear) return;
            one.isNear = isNear;
            this.told([{ isIntersecting: isNear }]);
          },
        };
        this.mine.push(one);
        seen.add(one);
      }
      disconnect() {
        for (const one of this.mine) seen.delete(one);
      }
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
const slideTo = (place: number) =>
  act(async () => {
    at = place;
    for (const one of seen) one.tell();
  });

it('has only the pages near what is seen, whatever the length of the document', async () => {
  const draw = vi.fn(async (canvas: HTMLCanvasElement) => {
    canvas.width = 1200;
    return 1 / Math.SQRT2;
  });
  const { container, unmount } = render(
    <div className="nv-content">
      {Array.from({ length: 80 }, (_, index) => (
        <PdfPage key={index} page={{ number: index + 1, ratio: 0.7, draw }} isLarge={false} />
      ))}
    </div>,
  );
  const all = [...container.querySelectorAll('canvas')];
  for (const canvas of all) canvas.width = 0;
  const drawn = () => all.filter(({ width }) => width > 0).map(numberOf);
  await slideTo(0);
  expect(drawn()).toEqual([1, 2, 3]);
  let most = 0;
  for (let place = 0; place <= 80 * PAGE - PHONE; place += PAGE / 2) {
    await slideTo(place);
    most = Math.max(most, drawn().length);
  }
  expect(most).toBeLessThan(7);
  expect(drawn()).toEqual([78, 79, 80]);
  // Back where it was, it is there again.
  await slideTo(0);
  expect(drawn()).toEqual([1, 2, 3]);
  unmount();
  expect(drawn()).toEqual([]);
});
it('stops drawing a page that went away before it was done', async () => {
  const asked: AbortSignal[] = [];
  const draw = (_: HTMLCanvasElement, gone: AbortSignal) => {
    asked.push(gone);
    return new Promise<number>(() => undefined);
  };
  render(
    <div className="nv-content">
      <PdfPage page={{ number: 1, ratio: 0.7, draw }} isLarge={false} />
    </div>,
  );
  for (const place of [0, 9000, 0]) await slideTo(place);
  expect(asked.map(({ aborted }) => aborted)).toEqual([true, false]);
});
