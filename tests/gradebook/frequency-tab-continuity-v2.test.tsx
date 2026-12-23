import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { NotesImportPanel } from '../../src/features/gradebook/import/import-panel';
import {
  GradebookYearContext,
  type GradebookYearContextValue,
} from '../../src/platform/gradebook-year-context';

const mocks = vi.hoisted(() => ({ upload: vi.fn(async () => {}), reports: vi.fn() }));
vi.mock('../../src/features/gradebook/import/use-import-batch', () => {
  const state = {
    authorizationRequired: false,
    cancelMovementReview: vi.fn(),
    confirmMovementReview: vi.fn(),
    diagnosticAuditFailures: 0,
    error: null,
    failures: [],
    handleFiles: mocks.upload,
    loading: false,
    pendingPersistenceCount: 0,
    progress: null,
    persistence: {},
    results: [],
    resumePendingPersistence: vi.fn(),
    sourceDiagnostics: {},
  };
  return { isMasterRelationResult: () => false, useImportBatch: () => state };
});
vi.mock('../../src/features/gradebook/import/student-report-import-v1', () => ({
  StudentReportImportV1: () => {
    const [draft, setDraft] = useState('');
    mocks.reports();
    return (
      <label>
        Rascunho do relatório
        <input value={draft} onChange={(event) => setDraft(event.target.value)} />
      </label>
    );
  },
}));
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  mocks.upload.mockClear();
});

it('keeps the report draft and workbook importer mounted without triggering uploads on tab changes', async () => {
  const client = {
    status: vi.fn(async () => ({
      contractVersion: 2 as const,
      state: 'ready' as const,
      academicYear: 2026 as const,
      serverTime: '2026-10-14T13:00:00Z',
      settings: { revision: 0, paused: false, schedule: null },
      lease: null,
      classes: [],
      devices: [],
      collections: [],
      conflicts: [],
      unresolved: [],
      failures: [],
    })),
    mutate: vi.fn(async () => {}),
  };
  render(<NotesImportPanel frequencyClient={client} />);
  const user = userEvent.setup();
  expect(client.status).not.toHaveBeenCalled();
  await user.upload(
    screen.getByLabelText('Selecionar Relatório'),
    new File(['invented workbook'], 'inventado.xlsx'),
  );
  await user.type(screen.getByLabelText('Rascunho do relatório'), 'seleção inventada não enviada');
  await user.click(screen.getByRole('tab', { name: 'Frequência' }));
  await screen.findByText('Nenhum computador registrado.');
  await user.click(screen.getByRole('tab', { name: 'Planilhas e Relatório' }));
  expect((screen.getByLabelText('Rascunho do relatório') as HTMLInputElement).value).toBe(
    'seleção inventada não enviada',
  );
  expect(mocks.upload).not.toHaveBeenCalled();
  await waitFor(() => expect(screen.queryByText('Nenhum computador registrado.')).toBeNull());
});

it('never shows the frequência of 2026 as if it were of the year at the top', async () => {
  const client = { status: vi.fn(), mutate: vi.fn() };
  render(
    <GradebookYearContext.Provider value={{ year: 2027 } as GradebookYearContextValue}>
      <NotesImportPanel frequencyClient={client} />
    </GradebookYearContext.Provider>,
  );
  await userEvent.setup().click(screen.getByRole('tab', { name: 'Frequência' }));
  expect(
    await screen.findByText('Sem leitura da frequência em 2027. Escolha 2026 no topo.'),
  ).toBeTruthy();
  expect(client.status).not.toHaveBeenCalled();
});
