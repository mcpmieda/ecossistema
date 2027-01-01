// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { press } from '../../src/teachers/home/press';

afterEach(() => {
  document.body.innerHTML = '';
});
const button = (name: string, onClick: () => void) => {
  const one = document.body.appendChild(document.createElement('button'));
  one.setAttribute('aria-label', name);
  one.addEventListener('click', onClick);
};

it('presses the button that is there', () => {
  const [open, clicked] = [vi.fn(), vi.fn()];
  button('Histórico da turma', clicked);
  press('historico', open);
  expect([open.mock.calls.length, clicked.mock.calls.length]).toEqual([0, 1]);
});
it('opens the page it is on, and presses it once it is there', async () => {
  const clicked = vi.fn();
  const open = vi.fn(() => void setTimeout(() => button('Histórico da turma', clicked), 60));
  press('historico', open);
  await vi.waitFor(() => expect(clicked).toHaveBeenCalledTimes(1));
  expect(open).toHaveBeenCalledWith('notas');
});
