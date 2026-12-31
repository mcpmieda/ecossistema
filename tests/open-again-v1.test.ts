// @vitest-environment node
import { runInNewContext } from 'node:vm';
import { expect, it, vi } from 'vitest';
import { openAgainV1 } from '../build/open-again-v1';

const ORIGIN = 'https://admin.escolaieda.com';
type Target = { readonly src?: string; readonly href?: string; readonly rel?: string };

/** The script as the build writes it, in a page of its own. */
function page() {
  const files: { fileName: string; source: string }[] = [];
  const plugin = openAgainV1();
  (plugin.generateBundle as unknown as (this: object) => void).call({
    emitFile: (file: (typeof files)[number]) => files.push(file),
  });
  const listeners = new Map<string, (event: { target: Target }) => void>();
  const reload = vi.fn();
  const waits: number[] = [];
  runInNewContext(files[0]!.source, {
    location: { origin: ORIGIN, reload },
    addEventListener: (type: string, listener: (event: { target: Target }) => void) =>
      listeners.set(type, listener),
    removeEventListener: (type: string) => listeners.delete(type),
    setTimeout: (run: () => void, ms: number) => {
      waits.push(ms);
      run();
    },
  });
  return {
    fileName: files[0]!.fileName,
    tags: (plugin.transformIndexHtml as () => unknown)(),
    fails: (target: Target) => listeners.get('error')?.({ target }),
    starts: () => listeners.get('DOMContentLoaded')?.({ target: {} }),
    reload,
    waits,
  };
}

it('a page without one of its own files opens again by itself, a moment later', () => {
  for (const missing of [
    { src: `${ORIGIN}/assets/index-abc.js`, rel: undefined },
    { rel: 'stylesheet', href: `${ORIGIN}/assets/index-abc.css` },
  ]) {
    const { fails, reload, waits } = page();
    fails(missing);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(waits).toEqual([3000]);
  }
});

it('nothing else reloads the page, which would never stop', () => {
  const { fails, starts, reload } = page();
  // What an antivirus puts in the page and the security rules refuse.
  fails({ src: 'https://antivirus.example.invalid/main.js' });
  // Only a hint: the file itself is asked for again right after.
  fails({ rel: 'modulepreload', href: `${ORIGIN}/assets/react-abc.js` });
  // An error of the program, which has the window as its target.
  fails({});
  // Once started, what a screen fails to load is with the screen: there may be something typed in it.
  starts();
  fails({ src: `${ORIGIN}/assets/grades-abc.js` });
  expect(reload).not.toHaveBeenCalled();
});

it('comes before every other file of the page, by the name of its own content', () => {
  const { fileName, tags } = page();
  expect(fileName).toMatch(/^assets\/open-again-[0-9a-f]{8}\.js$/u);
  expect(tags).toEqual([
    { tag: 'script', attrs: { src: `/${fileName}` }, injectTo: 'head-prepend' },
  ]);
});
