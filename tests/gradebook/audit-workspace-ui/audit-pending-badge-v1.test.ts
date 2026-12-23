// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { list } = vi.hoisted(() => ({ list: vi.fn() }));
vi.mock('../../../src/features/gradebook/import/import-diagnostics-client-v1', () => ({
  listGradebookImportDiagnosticsAuditV1: list,
}));

import {
  auditPendingLabelV1,
  publishAuditPendingV1,
  useAuditPendingCountV1,
  useAuditPendingReaderV1,
} from '../../../src/platform/audit-pending-v1';
import { publishBancoYearV1 } from '../../../src/platform/banco-year-v1';

const flush = () =>
  act(async () => {
    for (let index = 0; index < 10; index++) await Promise.resolve();
  });

beforeEach(() => {
  list.mockReset();
  list.mockResolvedValue({ state: 'ready', total: 3 });
  // Module state: every case starts before the Banco's year is known.
  publishBancoYearV1(null);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('Auditoria tab count', () => {
  it('shows the count of the Banco year and hides zero', () => {
    expect(auditPendingLabelV1(null)).toBeNull();
    expect(auditPendingLabelV1(0)).toBeNull();
    expect(auditPendingLabelV1(17)).toBe('17');
    expect(auditPendingLabelV1(1200)).toBe('999+');
  });

  it('follows the resolved problems and never shows the count of another year', () => {
    const { result } = renderHook(() => useAuditPendingCountV1());
    act(() => {
      publishBancoYearV1(2090);
      publishAuditPendingV1(2090, 5);
    });
    expect(result.current).toBe(5);
    act(() => publishAuditPendingV1(2091, 9));
    expect(result.current).toBe(5);
    act(() => publishAuditPendingV1(2090, 2));
    expect(result.current).toBe(2);
    act(() => publishBancoYearV1(2091));
    expect(result.current).toBeNull();
    act(() => publishAuditPendingV1(2091, 0));
    expect(auditPendingLabelV1(result.current)).toBeNull();
  });
});

describe('Auditoria count reader of the side column', () => {
  it("reads the Banco's year once, as soon as it is known: its first count does not read it again (DES-042)", async () => {
    const count = renderHook(() => useAuditPendingCountV1());
    renderHook(() => useAuditPendingReaderV1(true, 'painel-do-aluno:accounts'));
    await flush();
    expect(list).not.toHaveBeenCalled();
    act(() => publishBancoYearV1(2027));
    await flush();
    expect(count.result.current).toBe(3);
    expect(list).toHaveBeenCalledTimes(1);
    expect(list.mock.calls[0]?.[0]).toEqual({ academicYear: 2027, limit: 1 });
  });

  it('a move between areas reads again only after 30 s', async () => {
    vi.useFakeTimers();
    publishBancoYearV1(2026);
    const reader = renderHook(({ visit }) => useAuditPendingReaderV1(true, visit), {
      initialProps: { visit: 'banco-de-notas:performance' },
    });
    await flush();
    expect(list).toHaveBeenCalledTimes(1);
    reader.rerender({ visit: 'painel-do-aluno:accounts' });
    await flush();
    expect(list).toHaveBeenCalledTimes(1);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(30_000);
    });
    reader.rerender({ visit: 'operacao:health' });
    await flush();
    expect(list).toHaveBeenCalledTimes(2);
  });

  it('a read cut short by a move does not count as done', async () => {
    publishBancoYearV1(2026);
    let answer!: (value: unknown) => void;
    list.mockImplementationOnce(
      (_query: unknown, signal: AbortSignal) =>
        new Promise((resolve, reject) => {
          answer = resolve;
          signal.addEventListener('abort', () => reject(new DOMException('cut', 'AbortError')));
        }),
    );
    const reader = renderHook(({ visit }) => useAuditPendingReaderV1(true, visit), {
      initialProps: { visit: 'banco-de-notas:performance' },
    });
    await flush();
    expect(list).toHaveBeenCalledTimes(1);
    reader.rerender({ visit: 'painel-do-aluno:accounts' });
    await flush();
    expect(list).toHaveBeenCalledTimes(2);
    answer({ state: 'ready', total: 9 });
  });
});
