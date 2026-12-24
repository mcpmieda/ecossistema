// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { RelationalCurrentAuditPageV2 } from '../../../src/features/gradebook/audit-workspace/relational-current-audit-page-v2';
import { listGradebookImportDiagnosticsAuditV1 } from '../../../src/features/gradebook/import/import-diagnostics-client-v1';
import { mockSecureJitterV1 } from '../../live-data/secure-jitter-fixture';
import { isGradebookImportDiagnosticsAuditRequestV1 } from '../../../shared/gradebook-contracts/imports/import-diagnostics-v1';

vi.mock('../../../src/platform/gradebook-year-context', () => ({
  useGradebookYear: () => ({ year: 2026 }),
}));
vi.mock('../../../src/features/gradebook/import/import-diagnostics-client-v1');

const finding = {
  id: 1,
  academicYear: 2026,
  fileName: 'SINTETICO.xlsb',
  studentName: null,
  key: 'synthetic-key',
  severity: 'blocking-error',
  code: 'invalid-text',
  message: 'Texto sintético em campo de nota.',
  recommendedAction: 'Corrija a célula sintética.',
  fieldKind: 'assessment',
} as const;
const advance = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
beforeEach(() => {
  vi.useFakeTimers();
  mockSecureJitterV1(0);
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
  Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function serve(findings: readonly object[]) {
  vi.mocked(listGradebookImportDiagnosticsAuditV1).mockImplementation(async (input) => {
    const offset = input?.offset ?? 0,
      limit = input?.limit ?? 50;
    return {
      version: 1,
      state: 'ready',
      items: findings.slice(offset, offset + limit),
      nextOffset: offset + limit < findings.length ? offset + limit : null,
    } as never;
  });
}

/** The window comes back: the list is read again in the background. */
async function readAgain() {
  await act(async () => {
    window.dispatchEvent(new Event('focus'));
  });
  await advance(300);
}

it('reads every page and shows one tab per problem with its count', async () => {
  serve([
    ...Array.from({ length: 230 }, (_, index) => ({ ...finding, id: index + 1, key: `k${index}` })),
    { ...finding, id: 999, key: 'w', severity: 'warning', code: 'grade-without-student' },
  ]);
  render(<RelationalCurrentAuditPageV2 />);
  await advance(50);
  expect(vi.mocked(listGradebookImportDiagnosticsAuditV1)).toHaveBeenCalledTimes(2);
  const tabs = screen.getAllByRole('tab').map((tab) => tab.textContent);
  expect(tabs).toEqual(['Texto no lugar de nota230', 'Nota sem aluno1']);
  const sums = screen.getByRole('list', { name: 'Problemas por gravidade' });
  expect(
    within(sums)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['Não lançado230', 'Aviso1']);
  expect(screen.getByRole('button', { name: /Mostrar mais \(130\)/ })).toBeTruthy();
});

it('a background read keeps the list and refreshes it in place', async () => {
  serve([finding]);
  render(<RelationalCurrentAuditPageV2 />);
  await advance(50);
  expect(screen.getAllByRole('tab')).toHaveLength(1);
  serve([]);
  await readAgain();
  expect(screen.queryAllByRole('tab')).toHaveLength(0);
  expect(screen.getByText('Nenhum problema nas planilhas')).toBeTruthy();
});

it('lists the findings of each spreadsheet with where to look, and no column they do not fill', async () => {
  const place = { classCode: '6A', subject: 'MATEMÁTICA', period: '1º trimestre' };
  const student = { studentNumber: 4, studentName: 'ESTUDANTE SINTÉTICO' };
  serve([
    {
      ...finding,
      ...place,
      ...student,
      id: 1,
      fileName: 'SINTETICO B.xlsb',
      fieldLabel: 'Avaliação quantitativa 1',
      foundValue: '5.8',
      cause: 'Teto sintético: 5.',
      sheetName: '6A1º',
      cellAddress: 'R8',
    },
    { ...finding, ...place, ...student, id: 2, fileName: 'SINTETICO A.xlsb', foundValue: 'F' },
    {
      ...finding,
      id: 3,
      code: 'wrong-year',
      foundValue: '2025',
      sheetName: 'CONFIGURAÇÃO',
      cellAddress: 'C2',
    },
  ]);
  render(<RelationalCurrentAuditPageV2 />);
  await advance(50);
  /** The columns, then the lines as they read. */
  const lines = () =>
    within(screen.getByRole('table'))
      .getAllByRole('row')
      .map((row) => Array.from(row.children, (cell) => cell.textContent));
  expect(lines()).toEqual([
    ['Turma', 'Componente', 'Trimestre', 'Aluno', 'Onde', 'Valor', 'Célula'],
    ['SINTETICO A1'],
    ['6A', 'MATEMÁTICA', '1º trimestre', '4. ESTUDANTE SINTÉTICO', '', 'F', ''],
    ['SINTETICO B1'],
    [
      '6A',
      'MATEMÁTICA',
      '1º trimestre',
      '4. ESTUDANTE SINTÉTICO',
      'Avaliação quantitativa 1Teto sintético: 5.',
      '5,8',
      '6A1º!R8',
    ],
  ]);
  fireEvent.click(screen.getByRole('tab', { name: /Ano errado/u }));
  expect(lines()).toEqual([
    ['Onde', 'Valor', 'Célula'],
    ['SINTETICO1'],
    ['Planilha inteira', '2025', 'CONFIGURAÇÃO!C2'],
  ]);
});

it('a finding an import pushed onto the next page while the pages were read counts once', async () => {
  const page = (first: number, last: number, nextOffset: number | null) =>
    ({
      version: 1,
      state: 'ready',
      items: Array.from({ length: last - first + 1 }, (_, index) => ({
        ...finding,
        id: first + index,
        key: `k${first + index}`,
      })),
      nextOffset,
    }) as never;
  vi.mocked(listGradebookImportDiagnosticsAuditV1)
    .mockResolvedValueOnce(page(1, 200, 200))
    .mockResolvedValueOnce(page(199, 210, null));
  render(<RelationalCurrentAuditPageV2 />);
  await advance(50);
  expect(screen.getByRole('tab').textContent).toBe('Texto no lugar de nota210');
});

it('a failed read can be asked again, and tells of a last list only when one is on screen', async () => {
  const unavailable = { version: 1, state: 'unavailable' } as const;
  const lastList = /Exibindo a última consulta/u;
  vi.mocked(listGradebookImportDiagnosticsAuditV1).mockResolvedValue(unavailable);
  render(<RelationalCurrentAuditPageV2 />);
  await advance(50);
  vi.mocked(listGradebookImportDiagnosticsAuditV1).mockClear();
  await readAgain();
  expect(vi.mocked(listGradebookImportDiagnosticsAuditV1)).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('alert').textContent).toContain('Auditoria indisponível');
  expect(screen.queryByText(lastList)).toBeNull();
  serve([finding]);
  fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
  await advance(50);
  expect(screen.getAllByRole('tab')).toHaveLength(1);
  expect(screen.queryByText(lastList)).toBeNull();
  vi.mocked(listGradebookImportDiagnosticsAuditV1).mockResolvedValue(unavailable);
  await advance(60_000);
  expect(screen.getAllByRole('tab')).toHaveLength(1);
  expect(screen.getByText(lastList)).toBeTruthy();
});

it('lists a finding whose code this tab does not know, while the write keeps to the catalogue', async () => {
  const later = { ...finding, id: 2, code: 'synthetic-later-code', fieldKind: 'synthetic-kind' };
  const actual = await vi.importActual<
    typeof import('../../../src/features/gradebook/import/import-diagnostics-client-v1')
  >('../../../src/features/gradebook/import/import-diagnostics-client-v1');
  vi.mocked(listGradebookImportDiagnosticsAuditV1).mockImplementation(
    actual.listGradebookImportDiagnosticsAuditV1,
  );
  vi.stubGlobal('fetch', async () =>
    Response.json({ version: 1, state: 'ready', items: [finding, later], nextOffset: null }),
  );
  render(<RelationalCurrentAuditPageV2 />);
  await advance(50);
  expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
    'Texto no lugar de nota1',
    'synthetic-later-code1',
  ]);
  const { id: _id, academicYear: _year, fileName: _file, studentName: _name, ...item } = later;
  const write = {
    version: 1,
    academicYear: 2026,
    fileName: 'SINTETICO.xlsb',
    sha256: 'a'.repeat(64),
  };
  expect(isGradebookImportDiagnosticsAuditRequestV1({ ...write, diagnostics: [item] })).toBe(false);
  expect(
    isGradebookImportDiagnosticsAuditRequestV1({
      ...write,
      diagnostics: [{ ...item, code: finding.code, fieldKind: finding.fieldKind }],
    }),
  ).toBe(true);
});
