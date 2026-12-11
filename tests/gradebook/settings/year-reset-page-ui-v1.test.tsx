// @vitest-environment jsdom
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GradebookSettingsPageV1 } from '../../../src/features/gradebook/settings/gradebook-settings-page-v1';
import {
  GradebookYearContext,
  type GradebookYearContextValue,
} from '../../../src/platform/gradebook-year-context';

const COUNTS = {
  academicYear: 1,
  students: 2,
  classes: 1,
  teachers: 1,
  subjects: 1,
  bindings: 2,
  offers: 1,
  assessments: 3,
  grades: 6,
  closures: 0,
  imports: 1,
  diagnostics: 0,
  council: 0,
  histories: 0,
  reconciliation: 0,
  attendance: 0,
  totalRows: 19,
};

/** The shell remounts the page under a new key when the year changes (the epoch). */
function Shell() {
  const [state, setState] = useState({ year: 2026 as number | null, epoch: 1 });
  const scope: GradebookYearContextValue = {
    year: state.year,
    years: [],
    loading: false,
    epoch: state.epoch,
    failure: null,
    clearAuthorization: vi.fn(),
    retryAuthorization: vi.fn(),
    selectYear: vi.fn(),
    refreshYears: async () => setState({ year: 2025, epoch: state.epoch + 1 }),
  };
  return (
    <GradebookYearContext.Provider value={scope}>
      <GradebookSettingsPageV1 key={state.epoch} />
    </GradebookYearContext.Provider>
  );
}

function stubFetch(reset: (request: { operation: string; year: number }) => Promise<Response>) {
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>(async (input, options) => {
      const request = JSON.parse(String(options?.body));
      if (String(input).endsWith('/api/gradebook/year-reset')) return reset(request);
      return Response.json({
        contractVersion: 1,
        state: 'ready',
        year: request.year,
        version: 0,
        names: {},
      });
    }),
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('year reset screen', () => {
  it('resets the year only after the exact phrase and the irreversibility check', async () => {
    const previewRevision = 'a'.repeat(64);
    const requests: { operation: string; year: number }[] = [];
    stubFetch(async (request) => {
      requests.push(request);
      return Response.json(
        request.operation === 'preview'
          ? {
              contractVersion: 1,
              state: 'ready',
              operation: 'preview',
              year: 2026,
              counts: COUNTS,
              previewRevision,
              confirmationPhrase: 'RESETAR 2026',
            }
          : {
              contractVersion: 1,
              state: 'ready',
              operation: 'execute',
              year: 2026,
              deletedRows: 19,
            },
      );
    });
    render(<Shell />);
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: /Conferir dados de 2026/u }));
    const reset = await screen.findByRole('button', { name: /Resetar 2026/u });
    expect(reset.hasAttribute('disabled')).toBe(true);
    await user.type(screen.getByRole('textbox', { name: /para confirmar/u }), 'RESETAR 2026');
    expect(reset.hasAttribute('disabled')).toBe(true);
    await user.click(screen.getByRole('checkbox'));
    await waitFor(() => expect(reset.hasAttribute('disabled')).toBe(false));
    await user.click(reset);
    await waitFor(() => expect(requests).toHaveLength(2));
    expect(requests[1]).toEqual({
      contractVersion: 1,
      operation: 'execute',
      year: 2026,
      previewRevision,
      confirmationPhrase: 'RESETAR 2026',
      understandsIrreversible: true,
    });
  });

  it('keeps the success visible after the year leaves the selector and the page remounts', async () => {
    stubFetch(async (request) =>
      Response.json(
        request.operation === 'preview'
          ? {
              contractVersion: 1,
              state: 'ready',
              operation: 'preview',
              year: 2026,
              counts: COUNTS,
              previewRevision: 'a'.repeat(64),
              confirmationPhrase: 'RESETAR 2026',
            }
          : {
              contractVersion: 1,
              state: 'ready',
              operation: 'execute',
              year: 2026,
              deletedRows: 19,
            },
      ),
    );
    render(<Shell />);
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: /Conferir dados de 2026/u }));
    await user.type(
      await screen.findByRole('textbox', { name: /para confirmar/u }),
      'RESETAR 2026',
    );
    await user.click(screen.getByRole('checkbox'));
    await user.click(screen.getByRole('button', { name: /Resetar 2026/u }));

    await screen.findByRole('button', { name: /Conferir dados de 2025/u });
    expect(screen.getByText('Ano 2026 limpo')).toBeTruthy();
    expect(screen.getByText(/19 registros foram removidos/u)).toBeTruthy();

    // A new check of another year clears the old success.
    stubFetch(async () => Response.json({ contractVersion: 1, state: 'not-found' }));
    await user.click(screen.getByRole('button', { name: /Conferir dados de 2025/u }));
    await waitFor(() => expect(screen.queryByText('Ano 2026 limpo')).toBeNull());
  });

  it('leaves the busy state and reports a network failure instead of spinning', async () => {
    stubFetch(async () => {
      throw new TypeError('offline');
    });
    render(<Shell />);
    const user = userEvent.setup();
    const check = await screen.findByRole('button', { name: /Conferir dados de 2026/u });
    await user.click(check);
    await screen.findByText('Reset não concluído');
    expect(check.hasAttribute('disabled') || check.getAttribute('aria-disabled') === 'true').toBe(
      false,
    );
  });
});
