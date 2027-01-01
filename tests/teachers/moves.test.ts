// @vitest-environment jsdom
import { beforeEach, expect, it, vi } from 'vitest';
import { moves } from '../../src/teachers/home/moves';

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
  ['desce', 700],
  ['pode descer a pagina', 700],
  ['desce mais', 700],
  ['rola pra baixo', 700],
  ['mais para baixo', 700],
  ['desce mais um pouco', 300],
  ['desce um pouquinho', 300],
  ['sobe', -700],
  ['sobe a tela', -700],
  ['sobe um pouco', -300],
  ['vai pro fim', 'fim'],
  ['desce ate o final da pagina', 'fim'],
  ['volta pro comeco', 'topo'],
  ['sobe tudo', 'topo'],
])('moves the page: %s', (said, where) => {
  expect([moves(said), ...told]).toEqual([true, where]);
});
it('goes back, and never out of the portal', () => {
  const first = { entries: () => [{ sameDocument: true }], currentEntry: { index: 0 } };
  vi.stubGlobal('navigation', first);
  expect(moves('volta')).toBe(true);
  expect(location.hash).toBe('#hoje');
  const back = vi.spyOn(history, 'back').mockImplementation(() => undefined);
  vi.stubGlobal('navigation', {
    entries: () => [{ sameDocument: true }, { sameDocument: true }],
    currentEntry: { index: 1 },
  });
  expect(moves('volta pra tela anterior')).toBe(true);
  expect(back).toHaveBeenCalledTimes(1);
});
it('counts the pages by itself where the browser does not tell, and goes on with “mais”', async () => {
  vi.stubGlobal('navigation', undefined);
  const comes = (hash: string) =>
    new Promise((done) => {
      addEventListener('hashchange', done, { once: true });
      location.hash = hash;
    });
  await comes('sala');
  await comes('mapa');
  const back = vi.spyOn(history, 'back').mockImplementation(() => undefined);
  back.mockClear();
  expect([moves('volta'), back.mock.calls.length]).toEqual([true, 1]);
  expect([moves('desce'), moves('mais'), ...told]).toEqual([true, true, 700, 700]);
});
it.each([
  'desce as notas do 7a',
  'quem desceu de nota',
  'volta atras',
  'volta pro 7a',
  'o fim do trimestre',
  'sobe a nota do davi',
  'abre o comeco do ano',
])('leaves the rest for whoever reads it: %s', (said) => {
  expect([moves(said), ...told]).toEqual([false]);
});
