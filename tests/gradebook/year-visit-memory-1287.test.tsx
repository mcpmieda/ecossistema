// @vitest-environment jsdom
import { act, cleanup, render, renderHook, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useDraftNavigationGuardV1 } from '../../src/shared/forms/draft-navigation-v1';
import { publishBancoYearV1, useBancoYearV1 } from '../../src/platform/banco-year-v1';
import {
  forgetGradebookYearV1,
  GradebookYearProvider,
  useOpeningYearReaderV1,
} from '../../src/platform/gradebook-year-provider';
import {
  useGradebookYear,
  type GradebookYearContextValue,
} from '../../src/platform/gradebook-year-context';

const year = (value: number) => ({
  year: value,
  minimumApprovalMilli: 60000,
  maxCouncilComponents: 2,
});
const catalogue = (values = [2026, 2025], currentYear = values[0] ?? null) => ({
  contractVersion: 2,
  state: 'ready',
  operation: 'bootstrap',
  years: values.map(year),
  currentYear,
});
let scope: GradebookYearContextValue;
let fetcher: ReturnType<typeof vi.fn<typeof fetch>>;
function Probe() {
  const current = useGradebookYear();
  if (!current) throw new Error('Missing year provider');
  scope = current;
  return <output aria-label="Effective year">{current.year ?? 'none'}</output>;
}
const mount = () =>
  render(
    <GradebookYearProvider>
      <Probe />
    </GradebookYearProvider>,
  );
const expectYear = async (value: number | 'none') => {
  await waitFor(() =>
    expect(screen.getByLabelText('Effective year').textContent).toBe(String(value)),
  );
};
beforeEach(() => {
  fetcher = vi.fn<typeof fetch>(async () => Response.json(catalogue()));
  vi.stubGlobal('fetch', fetcher);
});
afterEach(() => {
  cleanup();
  forgetGradebookYearV1();
  window.sessionStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('keeps a manual choice in the tab across a reload, and not in the account', async () => {
  const first = mount();
  await expectYear(2026);
  act(() => scope.selectYear(2025));
  first.unmount();
  mount();
  await expectYear(2025);
  // A reload: the page's memory is gone, the tab's is not.
  cleanup();
  forgetGradebookYearV1();
  mount();
  await expectYear(2025);
  expect(fetcher.mock.calls.some(([path]) => String(path).includes('view-preferences'))).toBe(
    false,
  );
  // A new tab (nothing kept) starts on the year in course.
  cleanup();
  forgetGradebookYearV1();
  window.sessionStorage.clear();
  mount();
  await expectYear(2026);
});

it('starts on the year in course while the next one, already open, waits for its classes', async () => {
  fetcher.mockImplementation(async () => Response.json(catalogue([2027, 2026, 2025], 2026)));
  mount();
  await expectYear(2026);
  act(() => scope.selectYear(2027));
  await expectYear(2027);
});

it('with another area opened first, asks once which year the Banco would open in', async () => {
  const sideColumn = async () => {
    publishBancoYearV1(null);
    fetcher.mockClear();
    const { result } = renderHook(() => {
      useOpeningYearReaderV1(true);
      return useBancoYearV1();
    });
    expect(result.current).toBeNull();
    await act(() => vi.advanceTimersByTimeAsync(10 * 60_000));
    expect(fetcher).toHaveBeenCalledTimes(1);
    return result.current;
  };
  fetcher.mockImplementation(async () => Response.json(catalogue([2027, 2026, 2025], 2026)));
  mount();
  await expectYear(2026);
  vi.useFakeTimers();
  try {
    expect(await sideColumn()).toBe(2026);
    // The year chosen in this tab.
    act(() => scope.selectYear(2025));
    expect(await sideColumn()).toBe(2025);
  } finally {
    vi.useRealTimers();
  }
});

it('remembers the effective year selected by the real import follow-up method on remount', async () => {
  const first = mount();
  await expectYear(2026);
  act(() => scope.selectYear(2025));
  await act(async () => {
    await scope.refreshYears(2026);
  });
  await expectYear(2026);
  first.unmount();
  mount();
  await expectYear(2026);
});

it('stays in the year of an edit still open when an import asks for another', async () => {
  mount();
  await expectYear(2026);
  const edit = renderHook(({ open }) => useDraftNavigationGuardV1(open), {
    initialProps: { open: true },
  });
  await act(() => scope.refreshYears(2025));
  await expectYear(2026);
  edit.rerender({ open: false });
  await act(() => scope.refreshYears(2025));
  await expectYear(2025);
});

it('remembers the catalogue fallback instead of resurrecting a removed year when it returns', async () => {
  const first = mount();
  await expectYear(2026);
  act(() => scope.selectYear(2025));
  fetcher.mockResolvedValueOnce(Response.json(catalogue([2026])));
  await act(async () => {
    await scope.refreshYears();
  });
  await expectYear(2026);
  first.unmount();
  mount();
  await expectYear(2026);
});

it('clears visit memory for an authoritative empty catalogue', async () => {
  const first = mount();
  await expectYear(2026);
  act(() => scope.selectYear(2025));
  fetcher.mockResolvedValueOnce(Response.json(catalogue([])));
  await act(async () => {
    await scope.refreshYears();
  });
  await expectYear('none');
  first.unmount();
  mount();
  await expectYear(2026);
});

it('does not change the remembered year on an unavailable read', async () => {
  const first = mount();
  await expectYear(2026);
  act(() => scope.selectYear(2025));
  fetcher.mockResolvedValueOnce(
    Response.json({ contractVersion: 2, state: 'unavailable' }, { status: 503 }),
  );
  await act(async () => {
    await scope.refreshYears(2026);
  });
  await expectYear(2025);
  first.unmount();
  mount();
  await expectYear(2025);
});

it.each([401, 403])('forgets the old choice after an authoritative %i denial', async (status) => {
  const first = mount();
  await expectYear(2026);
  act(() => scope.selectYear(2025));
  fetcher.mockResolvedValueOnce(Response.json({}, { status }));
  await act(async () => {
    await scope.refreshYears();
  });
  await expectYear('none');
  first.unmount();
  mount();
  await expectYear(2026);
});

it('does not let a delayed previous read overwrite state or visit memory', async () => {
  const first = mount();
  await expectYear(2026);
  let resolve!: (response: Response) => void;
  fetcher.mockReturnValueOnce(
    new Promise<Response>((done) => {
      resolve = done;
    }),
  );
  let pending!: Promise<void>;
  act(() => {
    pending = scope.refreshYears(2025);
  });
  await act(async () => {
    await scope.refreshYears(2026);
  });
  await act(async () => {
    resolve(Response.json(catalogue([2025])));
    await pending;
  });
  await expectYear(2026);
  first.unmount();
  mount();
  await expectYear(2026);
});

it.each(['ready', 'network-error'] as const)(
  'keeps a consumer authorization loss over a delayed %s catalogue without dropping the year',
  async (outcome) => {
    const first = mount();
    await expectYear(2026);
    act(() => scope.selectYear(2025));
    const staleSelection = scope.selectYear;
    let resolve!: (response: Response) => void;
    let reject!: (error: Error) => void;
    fetcher.mockReturnValueOnce(
      new Promise<Response>((accept, fail) => {
        resolve = accept;
        reject = fail;
      }),
    );
    let pending!: Promise<void>;
    act(() => {
      pending = scope.refreshYears(2025);
    });
    expect(scope.loading).toBe(true);
    act(() => {
      scope.clearAuthorization();
      // An event already queued by the old selector must not restore its cached catalogue.
      staleSelection(2025);
    });
    // The year stays on screen (as before this PR); only the failure is new.
    await expectYear(2025);
    expect(scope.loading).toBe(false);
    expect(scope.failure).toContain('não possui autorização');
    await act(async () => {
      if (outcome === 'ready') resolve(Response.json(catalogue()));
      else reject(new Error('synthetic-late-network-error'));
      await pending;
    });
    await expectYear(2025);
    expect(scope.loading).toBe(false);
    expect(scope.failure).toContain('não possui autorização');
    // Only a fresh, successful request clears the failure; the chosen year is kept.
    await act(async () => {
      await scope.refreshYears();
    });
    await expectYear(2025);
    expect(scope.failure).toBeNull();
    first.unmount();
    mount();
    await expectYear(2025);
  },
);
