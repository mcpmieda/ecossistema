import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { NotesImportPanel } from '../../../src/features/gradebook/import/import-panel';

/** Issue #1450, 109: after a manual import, one line per workbook saying whether grades went in. */
const { writes, result, flow } = vi.hoisted(() => ({
  flow: { progress: null as unknown, authorizationRequired: false, pending: 0 },
  writes: (academicRecordVersions: number) => ({
    academicRecordVersions,
    total: academicRecordVersions + 1,
  }),
  result: (id: string) => ({
    id,
    manifest: { fileName: `${id}.xlsb`, sha256: 'a'.repeat(64) },
    summary: {
      fileName: `${id}.xlsb`,
      teacherName: 'DOCENTE SINTÉTICO',
      gradeSheets: ['7B', '7A', '7A'].map((className, index) => ({
        name: `${className} ${index}`,
        className,
        discipline: 'Arte',
        stage: 'trimester-1',
      })),
    },
  }),
}));

vi.mock('../../../src/features/gradebook/import/use-import-batch', () => {
  // One object for every render, like the real hook's stable state.
  const state = {
    get authorizationRequired() {
      return flow.authorizationRequired;
    },
    cancelMovementReview: vi.fn(),
    confirmMovementReview: vi.fn(),
    diagnosticAuditFailures: {},
    error: null,
    failures: [
      {
        id: 'f',
        fileName: 'quebrada.xlsx',
        message: 'Arquivo ilegível.',
        stage: 'recognition',
        diagnostic: { code: 'x' },
      },
    ],
    handleFiles: vi.fn(),
    loading: false,
    get pendingPersistenceCount() {
      return flow.pending;
    },
    get progress() {
      return flow.progress;
    },
    persistence: {
      novas: {
        state: 'completed',
        response: {
          transportVersion: 9,
          state: 'applied',
          summary: { committedWrites: writes(12) },
        },
      },
      iguais: {
        state: 'completed',
        response: {
          transportVersion: 9,
          state: 'no-changes',
          summary: { committedWrites: writes(0) },
        },
      },
      fora: {
        state: 'completed',
        response: {
          transportVersion: 9,
          state: 'applied',
          summary: { committedWrites: writes(3) },
          warnings: [{ code: 'student-not-in-relation', classCode: 'SYN-A', number: 7 }],
        },
      },
    },
    results: [result('novas'), result('iguais'), result('fora')],
    resumePendingPersistence: vi.fn(),
    sourceDiagnostics: {
      iguais: [
        { severity: 'blocking-error', code: 'activity-without-maximum', key: 'k1' },
        { severity: 'warning', code: 'source-unavailable', key: 'k2' },
      ],
    },
  };
  return { isMasterRelationResult: () => false, useImportBatch: () => state };
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  Object.assign(flow, { progress: null, authorizationRequired: false, pending: 0 });
});

it('shows one line per workbook and only a link to the Auditoria for its problems', () => {
  render(<NotesImportPanel frequencyClient={{ status: vi.fn(), mutate: vi.fn() } as never} />);
  const [, ...rows] = within(
    screen.getByRole('grid', { name: 'Planilhas importadas' }),
  ).getAllByRole('row');
  expect(rows).toHaveLength(4);
  expect(rows[0]?.textContent).toContain('novas.xlsb');
  expect(rows[0]?.textContent).toContain('Notas novas (12)');
  expect(rows[0]?.textContent).not.toContain('Auditoria');
  // Of whom and of which classes the workbook is, each class once.
  expect(within(rows[0]!).getByRole('gridcell', { name: '7A · 7B' })).toBeTruthy();
  expect(within(rows[0]!).getByText('DOCENTE SINTÉTICO')).toBeTruthy();
  expect(rows[1]?.textContent).toContain('Sem mudança');
  // Only what the Auditoria keeps is counted: the technical warning is not.
  expect(rows[1]?.textContent).toContain('1 problema · ver na Auditoria');
  expect(rows[1]?.querySelector('a')?.getAttribute('href')).toBe('#/banco-de-notas?area=audit');
  expect(rows[2]?.textContent).toContain('Notas novas (3)');
  expect(rows[2]?.textContent).toContain('1 problema · ver na Auditoria');
  expect(rows[2]?.textContent).not.toContain('Aluno nº 7');
  expect(screen.queryByText(/precisam ser corrigidos|para corrigir/u)).toBeNull();
  expect(rows[3]?.textContent).toContain('quebrada.xlsx');
  expect(rows[3]?.textContent).toContain('Erro');
  expect(screen.queryByText(/SHA-256 /u)).toBeNull();
  expect(screen.queryByText(/lote atômico/u)).toBeNull();
});

it.each([
  ['preparing', 1, 2, 'Preparando', '25%'],
  ['preparing', 2, 2, 'Preparando', '50%'],
  ['saving', 1, 2, 'Salvando no Banco', '75%'],
])('the bar spends half its length saving (%s %i/%i)', (stage, current, total, label, value) => {
  flow.progress = { stage, current, total, fileName: 'sintetica.xlsb' };
  render(<NotesImportPanel frequencyClient={{ status: vi.fn(), mutate: vi.fn() } as never} />);
  expect(screen.getByText(label)).toBeTruthy();
  expect(screen.getByText(value)).toBeTruthy();
  const bar = screen.getByRole('progressbar', { name: 'Progresso da importação' });
  expect(bar.querySelector<HTMLElement>('[data-slot="progress-bar-fill"]')?.style.width).toBe(
    value,
  );
});

it('once done, the bar tells how each file ended', () => {
  flow.progress = { stage: 'completed', current: 4, total: 4, fileName: 'sintetica.xlsb' };
  render(<NotesImportPanel frequencyClient={{ status: vi.fn(), mutate: vi.fn() } as never} />);
  expect(screen.getByText('Concluído')).toBeTruthy();
  expect(screen.getByText('100%')).toBeTruthy();
  expect(screen.queryByRole('progressbar')).toBeNull();
  const panel = within(screen.getByRole('complementary', { name: /Importação manual/ }));
  const ended = ['Lançadas', 'Com aviso', 'Falharam', 'Na fila'].map(
    (label) => panel.getByText(label).closest('li')?.textContent,
  );
  expect(ended).toEqual(['Lançadas1', 'Com aviso2', 'Falharam1', 'Na fila0']);
});

it('opens the login in a new tab without opener when the session expires mid-batch', () => {
  Object.assign(flow, { authorizationRequired: true, pending: 2 });
  const open = vi.spyOn(globalThis, 'open').mockReturnValue(null);
  render(<NotesImportPanel frequencyClient={{ status: vi.fn(), mutate: vi.fn() } as never} />);
  fireEvent.click(screen.getByRole('button', { name: 'Renovar sessão' }));
  expect(open).toHaveBeenCalledWith('/auth/login', '_blank', 'noopener,noreferrer');
});
