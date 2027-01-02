import { act, cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { FootBar } from '../../src/teachers/home/foot-bar';
import type { Tab } from '../../src/teachers/home/pages';
import { openSchool } from '../../src/teachers/school';
import { invented } from './invented-school';

/** As wide as the phone is, in the pixels of the page. */
let wide = 0;
const turned = new Set<() => void>();
const turnTo = (width: number) =>
  act(() => {
    wide = width;
    turned.forEach((hear) => hear());
  });
beforeEach(() => {
  window.matchMedia = (media: string) =>
    ({
      get matches() {
        return wide >= Number(/min-width: (\d+)px/u.exec(media)?.[1] ?? Infinity);
      },
      addEventListener: (_: string, hear: () => void) => turned.add(hear),
      removeEventListener: (_: string, hear: () => void) => turned.delete(hear),
    }) as unknown as MediaQueryList;
  openSchool(invented());
  location.hash = '#hoje';
});
afterEach(cleanup);

const shown = () =>
  within(screen.getByRole('navigation'))
    .getAllByRole('button')
    .map((button) => button.textContent);
const opened = (tab: Tab, width: number) => {
  wide = width;
  return render(<FootBar tab={tab} />);
};
const press = (name: string) =>
  act(async () => {
    screen.getByRole('button', { name }).click();
    await new Promise((done) => setTimeout(done, 50));
  });

it('has every page where they fit, and four and "Mais" where they do not', () => {
  opened('hoje', 384);
  expect(shown()).toEqual(['Hoje', 'Sala', 'Mapa', 'Notas', 'Semana', 'Nuvem']);
  turnTo(383);
  expect(shown()).toEqual(['Hoje', 'Sala', 'Notas', 'Semana', 'Mais']);
  turnTo(700);
  expect(shown()).not.toContain('Mais');
});
it('goes to a page under "Mais", which closes', async () => {
  opened('hoje', 355);
  await press('Mais páginas');
  const others = within(screen.getByRole('dialog')).getAllByRole('button');
  expect(others.map((button) => button.textContent)).toEqual(['Mapa de Sala', 'Nuvem']);
  await press('Nuvem');
  expect(location.hash).toBe('#nuvem');
  expect(screen.queryByRole('dialog')).toBeNull();
});
it('says in "Mais" which page of it is open', () => {
  opened('mapa', 355);
  expect(shown()).toEqual(['Hoje', 'Sala', 'Notas', 'Semana', 'Mapa']);
  const more = screen.getByRole('button', { name: 'Mapa de Sala. Mais páginas' });
  expect(more.getAttribute('aria-current')).toBe('page');
});
it('has the week open on the calendar of the year', () => {
  opened('calendario', 355);
  expect(screen.getByRole('button', { name: 'Semana' }).getAttribute('aria-current')).toBe('page');
});
