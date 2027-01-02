// @vitest-environment jsdom
import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useClearOfKeyboard } from '../../src/teachers/home/keyboard';

/** The part of an 800px page that is seen. */
const glass = Object.assign(new EventTarget(), { width: 400, height: 800, offsetTop: 0 });
const see = (height: number, offsetTop: number, event: 'resize' | 'scroll') => {
  Object.assign(glass, { height, offsetTop });
  glass.dispatchEvent(new Event(event));
  const { style } = document.documentElement;
  return [style.getPropertyValue('--keyboard'), style.getPropertyValue('--over-keyboard')];
};
beforeEach(() => {
  vi.stubGlobal('visualViewport', glass);
  for (const [name, value] of [
    ['clientWidth', 400],
    ['clientHeight', 800],
  ] as const)
    vi.spyOn(document.documentElement, name, 'get').mockReturnValue(value);
  renderHook(useClearOfKeyboard);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('tells where the keyboard ends, also when the browser moves what is seen by itself', () => {
  const page = document.documentElement;
  // Nothing moved: what is at the foot of the screen has to go up by all of it.
  expect(see(500, 0, 'resize')).toEqual(['300px', '300px']);
  expect(page.hasAttribute('data-keyboard')).toBe(true);
  // The browser moved it, all the way or only some of it.
  expect(see(500, 300, 'scroll')).toEqual(['300px', '0px']);
  expect(see(500, 120, 'scroll')).toEqual(['300px', '180px']);
  // Its own bar going away is no keyboard.
  expect(see(740, 0, 'resize')).toEqual(['0px', '0px']);
  expect(page.hasAttribute('data-keyboard')).toBe(false);
});
