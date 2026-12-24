import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AreaErrorBoundaryV1 } from '../src/shared/ui/area-error-boundary-v1';
import { PageContent } from '../src/platform/pages';
import { StudentPortalAdminPage } from '../src/features/student-portal-admin/student-portal-admin-page';
import {
  CLASS_CATALOG_PATH_V1,
  classCatalogV1,
  opJsonV1,
  operationsMockV1,
} from './student-portal/ui/overview/fixtures-v1';
import { openPanelAreaV1 } from './student-portal/ui/open-area-v1';
import { SchoolYearV1 } from './student-portal/ui/school-year-v1';

vi.mock('../src/platform/system-health-page-v1', () => ({
  SystemHealthPageV1: () => {
    throw new Error('Saúde sintética falhou');
  },
}));
vi.mock('../src/features/student-portal-admin/sessions/student-sessions-v1', () => ({
  StudentSessionsV1: () => {
    throw new Error('Sessões sintéticas falharam');
  },
}));
vi.mock('../src/platform/gradebook-workspace-shell', () => ({
  GradebookWorkspaceShell: () => {
    throw new Error('Banco sintético falhou');
  },
}));

beforeEach(() => {
  // The error React reports for the failed area is expected here.
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('a failure in Saúde stays in its area, with a way to reload (A14)', async () => {
  render(
    <>
      <nav>Menu do Centro</nav>
      <PageContent route="operacao" />
    </>,
  );
  const alert = await screen.findByRole('alert');
  expect(alert.textContent).toContain('Saúde do Sistema indisponível');
  expect(screen.getByRole('button', { name: 'Recarregar' })).toBeTruthy();
  expect(screen.getByText('Menu do Centro')).toBeTruthy();
});

it('a failure in an area of the Painel stays there, and another area opens (A14)', async () => {
  const mock = operationsMockV1();
  const fetcher = vi.fn(async (path: string, init: RequestInit) => {
    if (path === '/api/me')
      return opJsonV1({
        authenticated: true,
        identityKey: 'synthetic-boundary-session',
        expiresAt: new Date(Date.now() + 3600_000).toISOString(),
        capabilities: ['platform.settings.read', 'area.painel-do-aluno'],
      });
    if (path === CLASS_CATALOG_PATH_V1) return opJsonV1(classCatalogV1());
    const input = JSON.parse(String(init.body));
    return opJsonV1(
      input.contractVersion === 2 ? await mock.reader.query(input) : await mock.client.query(input),
    );
  });
  window.history.replaceState(null, '', '/#/painel-do-aluno');
  render(<StudentPortalAdminPage fetcher={fetcher} />, { wrapper: SchoolYearV1 });
  expect(await screen.findByText('Operando normalmente')).toBeTruthy();
  openPanelAreaV1('sessions');
  const alert = await screen.findByRole('alert');
  expect(alert.textContent).toContain('Área do Painel indisponível');
  expect(screen.getByRole('button', { name: 'Recarregar' })).toBeTruthy();
  openPanelAreaV1('audit');
  expect(await screen.findByRole('heading', { name: 'Auditoria' })).toBeTruthy();
  expect(screen.queryByText(/Área do Painel indisponível/)).toBeNull();
});

it('the whole Centro has a limit too: no white screen, a way to reload', () => {
  const Broken = () => {
    throw new Error('Cabeçalho sintético falhou');
  };
  render(
    <AreaErrorBoundaryV1 label="Centro de Administração" whole>
      <Broken />
    </AreaErrorBoundaryV1>,
  );
  expect(screen.getByText('Centro de Administração indisponível')).toBeTruthy();
  expect(screen.getByText(/Recarregue a página para continuar/)).toBeTruthy();
  expect(screen.queryByText(/O restante do Centro continua disponível/)).toBeNull();
  expect(screen.getByRole('button', { name: 'Recarregar' })).toBeTruthy();
});

it('a failure in the Banco de notas page stays in its area', async () => {
  render(<PageContent route="banco-de-notas" />);
  expect(await screen.findByText('Banco de notas indisponível')).toBeTruthy();
  // The Banco's own boundary, the only one of its route.
  expect(screen.getByText(/BN-TELA/)).toBeTruthy();
});
