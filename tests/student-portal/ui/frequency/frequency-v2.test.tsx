import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import {
  createStudentFrequencyClientV2,
  FrequencyClientErrorV2,
} from '../../../../src/features/student-portal/frequency/client-v2';
import { useFrequencyReadV2 } from '../../../../src/features/student-portal/frequency/use-frequency-read-v2';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it('reads a school year from a private endpoint and rejects unknown payloads', async () => {
  const fetcher = vi.fn<typeof fetch>(
    async () =>
      new Response(JSON.stringify({ contractVersion: 2, state: 'something-new' }), {
        headers: { 'content-type': 'application/json' },
      }),
  );
  const client = createStudentFrequencyClientV2(fetcher);
  // The year the server opens by itself is asked for without naming it.
  for (const year of [undefined, 2027])
    await expect(client.readYear(new AbortController().signal, year)).rejects.toMatchObject({
      state: 'unavailable',
    });
  expect(fetcher.mock.calls.map(([path]) => path)).toEqual([
    '/api/student/frequency',
    '/api/student/frequency?year=2027',
  ]);
  for (const [, init] of fetcher.mock.calls)
    expect(init).toMatchObject({
      cache: 'no-store',
      credentials: 'same-origin',
      redirect: 'error',
    });
});

it('reads any school year of the Portal, never with a month or a mark of another', async () => {
  const month = (key: string, date = `${key}-05`) => ({
    contractVersion: 2,
    state: 'ready',
    month: key,
    marks: [{ date, slot: 1, shift: 'MATUTINO', mark: 'X' }],
    conflicts: 0,
  });
  const answer = (academicYear: number, months: unknown[]) => ({
    contractVersion: 2,
    state: 'ready',
    academicYear,
    today: '2027-02-20',
    lastReadAt: null,
    months,
  });
  const read = (body: unknown) =>
    createStudentFrequencyClientV2(
      async () =>
        new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } }),
    ).readYear(new AbortController().signal);
  await expect(read(answer(2027, [month('2027-01'), month('2027-02')]))).resolves.toMatchObject({
    academicYear: 2027,
    months: [{ month: '2027-01' }, { month: '2027-02' }],
  });
  for (const body of [
    answer(2027, [month('2026-01')]),
    answer(2027, [month('2027-01', '2026-01-05')]),
    answer(2027, [month('2027-02')]),
    answer(2025, []),
  ])
    await expect(read(body)).rejects.toMatchObject({ state: 'unavailable' });
});

it('reads the year with or without the totals the page never shows, so the server can drop them', async () => {
  const mark = { date: '2026-01-05', slot: 1, shift: 'MATUTINO', mark: 'X' };
  const month = {
    contractVersion: 2,
    state: 'ready',
    month: '2026-01',
    marks: [mark],
    conflicts: 0,
    days: [{ date: '2026-01-05', shift: 'MATUTINO', slots: [1], complete: true }],
  };
  const lean = {
    contractVersion: 2,
    state: 'ready',
    academicYear: 2026,
    today: '2026-01-06',
    lastReadAt: null,
    months: [month],
  };
  const full = {
    ...lean,
    year: { lessons: 1, absences: 1 },
    months: [
      {
        ...month,
        ...{ absences: 1, justified: 0, denominator: 1, percentage: 0, coverage: 'reliable' },
        ...{ observedAt: null, receivedAt: null },
        marks: [{ ...mark, classLabels: ['SYNTHETIC CLASS'] }],
      },
    ],
  };
  for (const body of [full, lean]) {
    const client = createStudentFrequencyClientV2(
      async () =>
        new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } }),
    );
    await expect(client.readYear(new AbortController().signal)).resolves.toMatchObject({
      months: [{ month: '2026-01', marks: [{ slot: 1, mark: 'X' }], conflicts: 0 }],
    });
  }
});

it('pauses hidden reads, avoids overlap, backs off errors and fences late visibility responses', async () => {
  vi.useFakeTimers();
  let finish!: (value: string) => void;
  const read = vi.fn(
    () =>
      new Promise<string>((resolve) => {
        finish = resolve;
      }),
  );
  const view = renderHook(() => useFrequencyReadV2(read, true));
  await act(async () => {
    await vi.advanceTimersByTimeAsync(90_000);
  });
  expect(read).toHaveBeenCalledOnce();
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
  await act(async () => {
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await act(async () => finish('PRIVATE INVENTED DATA'));
  expect(view.result.current.data).toBeNull();
  await act(async () => {
    await vi.advanceTimersByTimeAsync(120_000);
  });
  expect(read).toHaveBeenCalledOnce();
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
  await act(async () => {
    document.dispatchEvent(new Event('visibilitychange'));
  });
  expect(read).toHaveBeenCalledTimes(2);
  view.unmount();
  const failing = vi.fn(async () => {
    throw new FrequencyClientErrorV2('unavailable');
  });
  renderHook(() => useFrequencyReadV2(failing, true));
  await act(async () => {
    await vi.advanceTimersByTimeAsync(30_000);
  });
  expect(failing).toHaveBeenCalledOnce();
  await act(async () => {
    await vi.advanceTimersByTimeAsync(30_000);
  });
  expect(failing).toHaveBeenCalledTimes(2);
});
