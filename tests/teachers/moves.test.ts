// @vitest-environment jsdom
import { beforeEach, expect, it, vi } from 'vitest';
import { closeFront, go, moveIn } from '../../src/teachers/home/moves';

/** Says it: whether the page went anywhere. */
const moves = (said: string): boolean => {
  const move = moveIn(said);
  if (move) go(move);
  return move !== null;
};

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
  // Why, and what there is to see, change nothing.
  ['desce um pouco para mim ver o restante', 300],
  ['desce que eu quero ver o que falta aparecer', 700],
  ['da pra voce descer pra gente olhar as outras', 700],
  ['sobe la pra eu ver a foto', -700],
  ['desce pra eu ver o final', 'fim'],
  ['tem mais embaixo', 700],
  ['deixa eu ver o resto', 700],
  ['mostra o resto', 700],
  ['rola a tela pra cima', -700],
  ['volta um pouquinho', -300],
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
  'sobe meio ponto pra ele na prova',
  'desce o davi pra ultima carteira',
  'sobe essa foto',
  'sobe o arquivo',
  'quem desce de ano',
  'nao desce',
  'e o resto',
  'o de baixo',
  'final',
  'fim de',
  'volta pro',
  'tem turma embaixo',
  'abre o comeco do ano',
])('leaves the rest for whoever reads it: %s', (said) => {
  expect([moves(said), ...told]).toEqual([false]);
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
  moves('desce um pouco pra mim ver o resto');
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
it('leaves for whoever reads names what has one in it', () => {
  expect(moveIn('desce ate o davi', () => true)).toBeNull();
  expect(moveIn('desce ate o meio', () => false)).toEqual({
    do: 'move',
    to: 'down',
    little: false,
  });
});
