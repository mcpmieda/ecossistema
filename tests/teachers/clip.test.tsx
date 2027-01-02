// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import './invented-school';
import type { Aloud } from '../../src/teachers/home/aloud/use-aloud';
import { Clip } from '../../src/teachers/home/papers/clip';

/** What the portal says of the menus that have no place yet: here there is no other style. */
const rules = readFileSync('src/teachers/teachers.css', 'utf8').match(
  /\.dropdown__popover[^{}]*\{[^{}]*\}/gu,
);
const onLive = vi.fn();
const onWrite = vi.fn();
const aloud = { voice: 'off', speak: vi.fn(), quiet: vi.fn() } as unknown as Aloud;
beforeEach(() => {
  onLive.mockClear();
  location.hash = '#notas';
  const style = document.createElement('style');
  style.textContent = rules?.join('\n') ?? '';
  document.head.appendChild(style);
  render(
    <Clip isDisabled={false} aloud={aloud} onLive={onLive} onWrite={onWrite} onFile={vi.fn()} />,
  );
});
afterEach(() => {
  cleanup();
  document.head.replaceChildren();
});
const mouse = { pointerType: 'mouse', button: 0, pointerId: 1 };
const begin = async () => {
  const button = screen.getByRole('button', { name: 'Voz, foto ou documento' });
  fireEvent.pointerDown(button, mouse);
  fireEvent.mouseDown(button, { button: 0, detail: 1 });
  return screen.findByRole('menuitem', { name: 'Voz ao vivo' });
};
/** The mouse is let go over something: what is there takes it, or what is behind, when it takes no pointer. */
const end = (over: Element) => {
  const takes = (one: Element | null): boolean =>
    !one || (getComputedStyle(one).pointerEvents !== 'none' && takes(one.parentElement));
  const target = takes(over) ? over : document.body;
  fireEvent.pointerUp(target, mouse);
  fireEvent.mouseUp(target, { button: 0, detail: 1 });
  fireEvent.click(target, { detail: 1 });
};

describe('the menu of the clip', () => {
  it('has the voice first, and what is done with each', async () => {
    await begin();
    expect(screen.getAllByRole('menuitem').map((one) => one.textContent)).toEqual([
      'Voz ao vivo',
      'Responder em voz alta',
      'Criar prova ou atividade',
      'Escolher foto',
      'Documento',
    ]);
  });
  it('does not take the end of the click that opened it for a choice', async () => {
    const first = await begin();
    // As it is drawn for a moment, under the pointer, before it has its place.
    first.closest('.dropdown__popover')!.removeAttribute('data-placement');
    end(first);
    expect(onLive).not.toHaveBeenCalled();
    expect(screen.getByRole('menuitem', { name: 'Voz ao vivo' })).toBeTruthy();
  });
  it('takes a choice once it has its place', async () => {
    const first = await begin();
    first.closest('.dropdown__popover')!.setAttribute('data-placement', 'top');
    end(first);
    expect(onLive).toHaveBeenCalledOnce();
  });
  it('begins a new sheet', async () => {
    await begin();
    const item = screen.getByRole('menuitem', { name: 'Criar prova ou atividade' });
    item.closest('.dropdown__popover')!.setAttribute('data-placement', 'top');
    end(item);
    expect(onWrite).toHaveBeenCalledOnce();
  });
});
