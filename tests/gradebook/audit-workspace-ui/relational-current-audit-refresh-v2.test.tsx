// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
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
  expect(screen.getByText('230 não lançado(s)')).toBeTruthy();
  expect(screen.getByRole('button', { name: /Mostrar mais \(130\)/ })).toBeTruthy();
});

it('a background read keeps the list and refreshes it in place', async () => {
  serve([finding]);
  render(<RelationalCurrentAuditPageV2 />);
  await advance(50);
  expect(screen.getAllByRole('tab')).toHaveLength(1);
  serve([]);
  await act(async () => {
    window.dispatchEvent(new Event('focus'));
  });
  await advance(300);
  expect(screen.queryAllByRole('tab')).toHaveLength(0);
  expect(screen.getByText('Nenhum problema')).toBeTruthy();
});

it('lists a finding whose code this tab does not know, while the write keeps to the catalogue', async () => {
  const later = { ...finding, code: 'synthetic-later-code', fieldKind: 'synthetic-kind' };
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
