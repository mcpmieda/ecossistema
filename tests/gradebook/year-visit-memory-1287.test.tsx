// @vitest-environment jsdom
import { act, cleanup, render, renderHook, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useDraftNavigationGuardV1 } from '../../src/shared/forms/draft-navigation-v1';
import {
  forgetGradebookYearV1,
  GradebookYearProvider,
} from '../../src/platform/gradebook-year-provider';
import {
  useGradebookYear,
  type GradebookYearContextValue,
} from '../../src/platform/gradebook-year-context';
import { forgetYearChoicesV1 } from '../../src/shared/ui/year-choice-v1';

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
  window.localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

/** A reload: the page's memory is gone, and the tab's is not. */
const reload = () => {
  cleanup();
  forgetGradebookYearV1();
  mount();
};
/** The browser was closed, as Android does by itself: what was of the tab is gone too. */
const comeBack = () => {
  window.sessionStorage.clear();
  reload();
};
it('keeps the chosen year until another is chosen, also once the browser was closed', async () => {
  mount();
  await expectYear(2026);
  act(() => scope.selectYear(2025));
  reload();
  await expectYear(2025);
  comeBack();
  await expectYear(2025);
  expect(fetcher.mock.calls.some(([path]) => String(path).includes('view-preferences'))).toBe(
    false,
  );
  act(() => scope.selectYear(2026));
  comeBack();
  await expectYear(2026);
});

it('leaves a tab in its year while another one chooses, and forgets it as the person signs out', async () => {
  mount();
  await expectYear(2026);
  // Another tab, of the same device.
  window.localStorage.setItem('ano-escolhido', '2025');
  reload();
  await expectYear(2026);
  comeBack();
  await expectYear(2025);
  forgetYearChoicesV1();
  reload();
  await expectYear(2026);
});

it('turns to the next year in course, also where somebody had gone back to the one before it', async () => {
  mount();
  await expectYear(2026);
  act(() => scope.selectYear(2025));
  act(() => scope.selectYear(2026));
  fetcher.mockImplementation(async () => Response.json(catalogue([2027, 2026, 2025])));
  comeBack();
  await expectYear(2027);
});

it('starts on the year in course while the next one, already open, waits for its classes', async () => {
  fetcher.mockImplementation(async () => Response.json(catalogue([2027, 2026, 2025], 2026)));
  mount();
  await expectYear(2026);
  act(() => scope.selectYear(2027));
  await expectYear(2027);
});

it('turns with the first school day in a tab where nobody chose a year, and only there', async () => {
  const reopen = async (currentYear: number) => {
    cleanup();
    forgetGradebookYearV1();
    fetcher.mockImplementation(async () =>
      Response.json(catalogue([2027, 2026, 2025], currentYear)),
    );
    mount();
  };
  await reopen(2026);
  await expectYear(2026);
  await reopen(2027);
  await expectYear(2027);
  act(() => scope.selectYear(2026));
  await reopen(2027);
  await expectYear(2026);
});

it('reads nothing for who has no area with a school year', () => {
  render(
    <GradebookYearProvider enabled={false}>
      <Probe />
    </GradebookYearProvider>,
  );
  expect(fetcher).not.toHaveBeenCalled();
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
