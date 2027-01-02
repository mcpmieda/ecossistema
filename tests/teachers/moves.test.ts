// @vitest-environment jsdom
import { beforeEach, expect, it, vi } from 'vitest';
import { closeFront, go } from '../../src/teachers/home/moves';

const back = () => go({ do: 'move', to: 'back', little: false });
const told: (string | number)[] = [];
beforeEach(() => {
  told.length = 0;
  location.hash = 'notas';
  vi.stubGlobal('innerHeight', 1000);
  vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(5000);
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  vi.stubGlobal('scrollBy', ({ top }: ScrollToOptions) => told.push(Math.round(top!)));
  vi.stubGlobal('scrollTo', ({ top }: ScrollToOptions) => told.push(top ? 'fim' : 'topo'));
});

it.each([
  ['down', false, 700],
  ['down', true, 300],
  ['up', false, -700],
  ['up', true, -300],
  ['start', false, 'topo'],
  ['end', false, 'fim'],
] as const)('moves the page: %s, a little: %s', (to, little, where) => {
  go({ do: 'move', to, little });
  expect(told).toEqual([where]);
});
it('goes back, and never out of the portal', () => {
  const first = { entries: () => [{ sameDocument: true }], currentEntry: { index: 0 } };
  vi.stubGlobal('navigation', first);
  back();
  expect(location.hash).toBe('#hoje');
  const went = vi.spyOn(history, 'back').mockImplementation(() => undefined);
  vi.stubGlobal('navigation', {
    entries: () => [{ sameDocument: true }, { sameDocument: true }],
    currentEntry: { index: 1 },
  });
  back();
  expect(went).toHaveBeenCalledTimes(1);
});
it('counts the pages by itself where the browser does not tell', async () => {
  vi.stubGlobal('navigation', undefined);
  const comes = (hash: string) =>
    new Promise((done) => {
      addEventListener('hashchange', done, { once: true });
      location.hash = hash;
    });
  await comes('sala');
  await comes('mapa');
  const went = vi.spyOn(history, 'back').mockImplementation(() => undefined);
  went.mockClear();
  back();
  expect(went).toHaveBeenCalledTimes(1);
});
it('moves what is open over the page, which waits still behind it', () => {
  const card = document.createElement('div');
  card.setAttribute('role', 'dialog');
  const list = card.appendChild(document.createElement('div'));
  list.style.overflowY = 'auto';
  Object.defineProperties(list, { scrollHeight: { value: 900 }, clientHeight: { value: 400 } });
  const inCard = vi.fn();
  list.scrollBy = inCard;
  document.body.appendChild(card);
  go({ do: 'move', to: 'down', little: true });
  expect([inCard.mock.calls[0]?.[0].top, told]).toEqual([120, []]);
  card.remove();
});
it('closes what is open over the page by its own button', () => {
  expect(closeFront()).toBe(false);
  const card = document.body.appendChild(document.createElement('div'));
  card.setAttribute('role', 'dialog');
  const button = card.appendChild(document.createElement('button'));
  button.setAttribute('aria-label', 'Fechar');
  const closed = vi.fn();
  button.addEventListener('click', closed);
  expect([closeFront(), closed.mock.calls.length]).toEqual([true, 1]);
  card.remove();
});
