// @vitest-environment jsdom
import { existsSync, readFileSync } from 'node:fs';
import { invented, NOW } from './invented-school';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import type { ComponentType } from 'react';
import { openSchool } from '../../src/teachers/school';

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

type Icon = { src: string; sizes: string; purpose?: string };
const manifest = JSON.parse(
  readFileSync('public/portal-do-professor/manifest.webmanifest', 'utf8'),
) as {
  start_url: string;
  scope: string;
  icons: Icon[];
  shortcuts: { name: string; url: string; icons: Icon[] }[];
};
let Portal: ComponentType<{ now: number; onLeave: () => void }>;
beforeAll(async () => {
  window.matchMedia = (media: string) =>
    ({
      matches: media.includes('reduce'),
      media,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }) as unknown as MediaQueryList;
  window.scrollTo = () => undefined;
  Element.prototype.scrollIntoView = () => undefined;
  Element.prototype.getAnimations = () => [];
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  openSchool(invented());
  Portal = (await import('../../src/teachers/home/portal')).HomePortal;
});
afterEach(cleanup);

const settled = () => act(() => new Promise((done) => setTimeout(done, 50)));
const pageOf = (container: HTMLElement) =>
  container.querySelector('.tp-app')!.getAttribute('data-page');
const opened = async (hash: string) => {
  location.hash = hash;
  const { container } = render(<Portal now={NOW} onLeave={() => undefined} />);
  await settled();
  return container;
};

it('has each picture of the icon as large as it says', () => {
  const all = [...manifest.icons, ...manifest.shortcuts.flatMap(({ icons }) => icons)];
  for (const { src, sizes } of all) {
    expect(existsSync(`public${src}`), src).toBe(true);
    const picture = readFileSync(`public${src}`);
    expect(`${picture.readUInt32BE(16)}x${picture.readUInt32BE(20)}`, src).toBe(sizes);
  }
  // What a browser asks to install a page.
  for (const size of ['192x192', '512x512'])
    for (const purpose of ['any', 'maskable'])
      expect(manifest.icons).toContainEqual(expect.objectContaining({ sizes: size, purpose }));
});
it('opens each shortcut of the icon on its page of the portal', async () => {
  const { scope, start_url: start, shortcuts } = manifest;
  expect(start.startsWith(scope)).toBe(true);
  const pages = [];
  for (const { name, url } of shortcuts) {
    expect(url.startsWith(`${scope}#`)).toBe(true);
    pages.push([name, pageOf(await opened(url.slice(scope.length)))]);
    cleanup();
  }
  expect(pages).toEqual([
    ['Falar com o robô', 'hoje'],
    ['Lançar nota', 'notas'],
    ['Minha semana', 'semana'],
    ['Nuvem', 'nuvem'],
  ]);
});
it('says how to ask, each time the robot is called from the icon', async () => {
  await opened('#robo');
  expect(screen.getByText(/^Oi! Segure o microfone/u)).toBeTruthy();
  // With the portal open on another page, the same window goes there.
  for (const page of ['#notas', '#hoje']) {
    location.hash = page;
    await settled();
    document.querySelector<HTMLElement>('.th-brand')!.click();
    await settled();
    expect(screen.queryByText(/^Oi! Segure o microfone/u)).toBeNull();
    location.hash = '#robo';
    await settled();
    expect(screen.getByText(/^Oi! Segure o microfone/u)).toBeTruthy();
    expect(location.hash).toBe('#hoje');
  }
});
