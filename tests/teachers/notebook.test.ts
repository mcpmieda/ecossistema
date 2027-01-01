// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { agoOf, isLately, useNotebook, type Done } from '../../src/teachers/home/notebook';

const thing = (what: string, more: Partial<Done> = {}): Done => ({
  what,
  back: () => ({ line: `Desfiz: ${what}.` }),
  ...more,
});
const open = () => {
  const { result } = renderHook(useNotebook);
  const last = () => result.current.last()?.what;
  const add = (...them: Done[]) => act(() => them.forEach((one) => result.current.add(one)));
  const undo = () => act(async () => void (await result.current.undo(result.current.last()!)));
  return { result, last, add, undo };
};

describe('what was done in the page', () => {
  it('is gone back on from the last one, without those that were undone in another way', async () => {
    const { add, last, undo } = open();
    let isThere = true;
    add(thing('a nota'), thing('a reserva'), thing('o lugar', { isThere: () => isThere }));
    expect(last()).toBe('o lugar');
    isThere = false;
    expect(last()).toBe('a reserva');
    await undo();
    expect(last()).toBe('a nota');
    await undo();
    expect(last()).toBeUndefined();
  });
  it('stays there when the school did not take it', async () => {
    const { add, last, undo } = open();
    add(thing('a atividade', { back: async () => ({ line: 'Sem internet.', isKept: true }) }));
    await undo();
    expect(last()).toBe('a atividade');
  });
  it('is done again only right after it was undone', async () => {
    const { result, add, undo } = open();
    const again = vi.fn();
    const grade = thing('a nota', { back: () => ({ line: '', again }) });
    add(grade);
    await undo();
    expect([result.current.redo(), result.current.redo()]).toEqual([true, false]);
    expect(again).toHaveBeenCalledOnce();
    add(grade);
    await undo();
    add(thing('a reserva'));
    expect(result.current.redo()).toBe(false);
  });
  it('is one while it goes on, and no more than thirty', () => {
    const { result, add, last } = open();
    act(() => void result.current.add(thing('7,5'), result.current.add(thing('7'))));
    expect(last()).toBe('7,5');
    act(() => void result.current.undo(result.current.last()!));
    expect(last()).toBeUndefined();
    add(...Array.from({ length: 31 }, (_, at) => thing(`${at}`)));
    expect(result.current.last(({ what }) => what === '0')).toBeUndefined();
    expect(result.current.last(({ what }) => what === '1')).toBeDefined();
  });
  it.each([
    [2, false, 'há 2 minutos'],
    [20, false, 'há 20 minutos'],
    [61, false, 'há 1 hora'],
    [130, false, 'há 2 horas'],
  ])('was %s minutes ago', (minutes, lately, told) => {
    const entry = { ...thing('a nota'), at: performance.now() - minutes * 60_000 - 1 };
    expect([isLately(entry), agoOf(entry)]).toEqual([lately, told]);
    expect(isLately({ ...entry, at: performance.now() - 60_000 })).toBe(true);
  });
});
