import { cleanup, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AreaErrorBoundaryV1 } from '../src/shared/ui/area-error-boundary-v1';
import { PageContent } from '../src/platform/pages';
import {
  allowLeavingToV1,
  useDraftNavigationGuardV1,
} from '../src/shared/forms/draft-navigation-v1';

vi.mock('../src/platform/gradebook-workspace-page', () => ({
  GradebookWorkspacePage: () => {
    throw new Error('Banco sintético falhou');
  },
}));

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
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

it('a search result with an open edit asks once; refusing leaves address and history alone', () => {
  window.location.hash = '#/painel-do-aluno';
  window.dispatchEvent(new HashChangeEvent('hashchange'));
  renderHook(() => useDraftNavigationGuardV1(true));
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
  const push = vi.spyOn(window.history, 'pushState');
  expect(allowLeavingToV1('#/banco-de-notas')).toBe(false);
  expect(confirm).toHaveBeenCalledTimes(1);
  expect(window.location.hash).toBe('#/painel-do-aluno');
  expect(push).not.toHaveBeenCalled();

  // Accepting asks no second time when the address arrives.
  confirm.mockClear();
  confirm.mockReturnValue(true);
  expect(allowLeavingToV1('#/banco-de-notas')).toBe(true);
  confirm.mockReturnValue(false);
  window.location.hash = '#/banco-de-notas';
  window.dispatchEvent(new HashChangeEvent('hashchange', { newURL: window.location.href }));
  expect(confirm).toHaveBeenCalledTimes(1);
  expect(window.location.hash).toBe('#/banco-de-notas');
});
