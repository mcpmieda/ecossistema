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
      academicYear: 2026,
      serverTime: '2026-10-14T13:00:00Z',
      reading: 'agenda' as const,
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
  render(
    <GradebookYearContext.Provider value={{ year: 2026 } as GradebookYearContextValue}>
      <NotesImportPanel frequencyClient={client} />
    </GradebookYearContext.Provider>,
  );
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

it('reads and changes the frequência of the year at the top, never another', async () => {
  const client = {
    status: vi.fn(async (_signal: AbortSignal, academicYear: number) => ({
      contractVersion: 2 as const,
      state: 'ready' as const,
      academicYear,
      serverTime: '2026-12-23T13:00:00Z',
      reading: academicYear === 2026 ? ('button' as const) : ('closed' as const),
      settings: { revision: 0, paused: false, schedule: null },
      lease: null,
      classes: [],
      devices: [],
      collections: [],
      conflicts: [],
      unresolved: [],
      failures: [],
    })),
    mutate: vi.fn(async (_input: { academicYear: number }) => {}),
  };
  const page = (year: number | null) => (
    <GradebookYearContext.Provider value={{ year } as GradebookYearContextValue}>
      <NotesImportPanel frequencyClient={client} />
    </GradebookYearContext.Provider>
  );
  const view = render(page(null));
  const user = userEvent.setup();
  await user.click(screen.getByRole('tab', { name: 'Frequência' }));
  // While the years are on their way there is none to read.
  expect(client.status).not.toHaveBeenCalled();
  view.rerender(page(2026));
  expect(await screen.findByText('Ano encerrado: só pelo botão do Coletor')).toBeTruthy();
  view.rerender(page(2027));
  expect(screen.queryByText('Ano encerrado: só pelo botão do Coletor')).toBeNull();
  expect(await screen.findByText('Esperando o primeiro dia de aula de 2027')).toBeTruthy();
  expect(client.status.mock.calls.map(([, year]) => year)).toEqual([2026, 2027]);
  await user.click(screen.getByRole('button', { name: 'Pausar coleta escolar' }));
  await waitFor(() => expect(client.mutate).toHaveBeenCalledOnce());
  expect(client.mutate.mock.calls[0]![0]).toMatchObject({ academicYear: 2027 });
  // The Smecel's diary began to be read in 2026.
  view.rerender(page(2025));
  expect(screen.getByText('Sem leitura da frequência em 2025. Escolha 2026 no topo.')).toBeTruthy();
});
