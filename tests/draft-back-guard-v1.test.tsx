import { act, cleanup, render, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  allowLeavingToV1,
  DISCARD_DRAFT_PROMPT_V1,
  useDraftNavigationGuardV1,
} from '../src/shared/forms/draft-navigation-v1';

const tick = (ms = 0) => act(() => new Promise((resolve) => setTimeout(resolve, ms)));

function Guarded({ blocked }: { readonly blocked: boolean }) {
  useDraftNavigationGuardV1(blocked);
  return null;
}

let heard: string[] = [];
const listen = () => heard.push(window.location.hash);

beforeEach(async () => {
  window.history.replaceState(null, '', '/#/painel-do-aluno?area=accounts');
  window.location.hash = '#/painel-do-aluno?area=settings';
  await tick(20);
  heard = [];
  window.addEventListener('hashchange', listen);
});
afterEach(() => {
  cleanup();
  window.removeEventListener('hashchange', listen);
  vi.restoreAllMocks();
});

it('asks before the phone back leaves an unsaved edit, and stays when refused (A1)', async () => {
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
  render(<Guarded blocked />);
  window.history.back();
  await tick(600);
  expect(confirm).toHaveBeenCalledWith(DISCARD_DRAFT_PROMPT_V1);
  expect(confirm).toHaveBeenCalledTimes(1);
  // The address returns to the screen shown, and no screen hears of the refused change.
  expect(window.location.hash).toBe('#/painel-do-aluno?area=settings');
  expect(heard).toEqual([]);
});

it('lets the back through when the edit is discarded (A1)', async () => {
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
  render(<Guarded blocked />);
  window.history.back();
  await tick(600);
  expect(confirm).toHaveBeenCalledTimes(1);
  expect(window.location.hash).toBe('#/painel-do-aluno?area=accounts');
  expect(heard).toEqual(['#/painel-do-aluno?area=accounts']);
});

it('returns a refused move to the entry it started from, in either direction and length', async () => {
  // Chrome and Edge tell where a move through the history started (Navigation API); jsdom does not.
  const navigation = Object.assign(new EventTarget(), { currentEntry: { index: 3 } });
  const moved = (from: number, navigationType = 'traverse') =>
    navigation.dispatchEvent(
      Object.assign(new Event('currententrychange'), { navigationType, from: { index: from } }),
    );
  Object.defineProperty(window, 'navigation', { configurable: true, value: navigation });
  try {
    vi.resetModules();
    const { returnToShownEntryV1 } = await import('../src/shared/ui/history-step-v1');
    const go = vi.spyOn(window.history, 'go').mockImplementation(() => undefined);
    const forward = vi.spyOn(window.history, 'forward').mockImplementation(() => undefined);
    // Forward from entry 2 to 3: one step back.
    moved(2);
    returnToShownEntryV1();
    expect(go).toHaveBeenLastCalledWith(-1);
    // A jump of three back, from entry 5 to 2: three forward.
    navigation.currentEntry = { index: 2 };
    moved(5);
    returnToShownEntryV1();
    expect(go).toHaveBeenLastCalledWith(3);
    // After an entry the page added itself, the start is unknown: one step back is undone.
    moved(1, 'push');
    returnToShownEntryV1();
    expect(go).toHaveBeenCalledTimes(2);
    expect(forward).toHaveBeenCalledTimes(1);
  } finally {
    Reflect.deleteProperty(window, 'navigation');
  }
});

it('asks nothing without an edit pending (A1)', async () => {
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
  render(<Guarded blocked={false} />);
  window.history.back();
  await tick(600);
  expect(confirm).not.toHaveBeenCalled();
  expect(window.location.hash).toBe('#/painel-do-aluno?area=accounts');
  expect(heard).toEqual(['#/painel-do-aluno?area=accounts']);
});

it('a search result with an open edit asks once; refusing leaves address and history alone', () => {
  window.location.hash = '#/painel-do-aluno';
  window.dispatchEvent(new HashChangeEvent('hashchange'));
  renderHook(() => useDraftNavigationGuardV1(true));
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
  const push = vi.spyOn(window.history, 'pushState');
  expect(allowLeavingToV1('#/banco-de-notas')).toBe(false);
  expect(confirm).toHaveBeenCalledTimes(1);
  expect(window.location.hash).toBe('#/painel-do-aluno');
  expect(push).not.toHaveBeenCalled();

  // Accepting asks no second time when the address arrives.
  confirm.mockClear();
  confirm.mockReturnValue(true);
  expect(allowLeavingToV1('#/banco-de-notas')).toBe(true);
  confirm.mockReturnValue(false);
  window.location.hash = '#/banco-de-notas';
  window.dispatchEvent(new HashChangeEvent('hashchange', { newURL: window.location.href }));
  expect(confirm).toHaveBeenCalledTimes(1);
  expect(window.location.hash).toBe('#/banco-de-notas');
});
