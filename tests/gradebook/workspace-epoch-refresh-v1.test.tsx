// @vitest-environment jsdom
import type { ReactNode } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { GradebookWorkspaceShell } from '../../src/platform/gradebook-workspace-shell';
import { SectionLinksV1 } from '../../src/platform/section-links-v1';

const probe = vi.hoisted(() => ({
  epoch: 0,
  year: 2026,
  reads: [] as { area: string; year: number }[],
  importMounts: 0,
}));
vi.mock('../../src/platform/gradebook-year-context', () => ({
  useGradebookYear: () => ({
    year: probe.year,
    epoch: probe.epoch,
  }),
}));
vi.mock('../../src/platform/gradebook-year-provider', () => ({
  GradebookYearProvider: ({ children }: { children: ReactNode }) => children,
  GradebookYearContextBanner: ({ failureOnly }: { failureOnly?: boolean }) =>
    failureOnly ? null : <p>Ano letivo {probe.year}</p>,
}));
vi.mock('../../src/features/student-portal-admin/reconciliation-surface-v1', () => ({
  ReconciliationSurfaceV1: () => null,
}));
vi.mock('../../src/features/gradebook/import/import-panel', async () => {
  const { useEffect } = await import('react');
  return {
    NotesImportPanel() {
      useEffect(() => {
        probe.importMounts++;
      }, []);
      return (
        <input aria-label="Importação sintética em andamento" defaultValue="lote em leitura" />
      );
    },
  };
});
vi.mock(
  '../../src/features/gradebook/audit-workspace/relational-current-audit-page-v2',
  async () => {
    const { useEffect } = await import('react');
    return {
      RelationalCurrentAuditPageV2() {
        useEffect(() => {
          probe.reads.push({ area: 'audit', year: probe.year });
        }, []);
        return <div data-testid="synthetic-audit">Auditoria sintética</div>;
      },
    };
  },
);
vi.mock('../../src/features/gradebook/performance/relational-performance-page-v2', async () => {
  const { useEffect } = await import('react');
  return {
    RelationalPerformancePageV2() {
      useEffect(() => {
        probe.reads.push({ area: 'performance', year: probe.year });
      }, []);
      return <div data-testid="synthetic-performance">Desempenho sintético</div>;
    },
  };
});
/** The top bar's tabs change the address; the shell follows it. */
async function openArea(area: string) {
  await act(async () => {
    window.location.hash = `#/banco-de-notas?area=${area}`;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
}
// An area with an edit of its own, kept mounted out of sight like the real ones.
vi.mock('../../src/features/gradebook/settings/gradebook-settings-page-v1', async () => {
  const { useState } = await import('react');
  const { useDraftNavigationGuardV1 } = await import('../../src/shared/forms/draft-navigation-v1');
  return {
    GradebookSettingsPageV1() {
      const [value, setValue] = useState('');
      useDraftNavigationGuardV1(value !== '');
      return (
        <input
          aria-label="Nome sintético"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      );
    },
  };
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.history.replaceState(null, '', '#/banco-de-notas');
});

it('loads only the active academic area in a new year and preserves an already mounted import', async () => {
  window.history.replaceState(null, '', '#/banco-de-notas');
  const view = render(<GradebookWorkspaceShell />);
  const importInput = screen.getByLabelText(
    'Importação sintética em andamento',
  ) as HTMLInputElement;
  fireEvent.change(importInput, { target: { value: 'lote parcialmente processado' } });
  expect(screen.getByRole('region', { name: 'Importação' })).toBeTruthy();
  expect(screen.queryByRole('tablist', { name: 'Áreas do Banco de notas' })).toBeNull();
  await act(async () => {
    window.location.hash = '#/banco-de-notas?area=audit';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
  await waitFor(() => expect(probe.reads).toEqual([{ area: 'audit', year: 2026 }]));
  expect(screen.getByRole('region', { name: 'Auditoria' })).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Banco de notas' })).toBeTruthy();
  expect(importInput.closest('[hidden]')).not.toBeNull();
  await openArea('performance');
  await waitFor(() => expect(probe.reads).toHaveLength(2));

  await act(async () => {
    probe.year = 2027;
    probe.epoch++;
    view.rerender(<GradebookWorkspaceShell />);
  });
  await waitFor(() =>
    expect(probe.reads).toEqual([
      { area: 'audit', year: 2026 },
      { area: 'performance', year: 2026 },
      { area: 'performance', year: 2027 },
    ]),
  );
  expect(screen.queryByTestId('synthetic-audit')).toBeNull();
  expect(screen.getByLabelText('Importação sintética em andamento')).toBe(importInput);
  expect(importInput.value).toBe('lote parcialmente processado');
  expect(probe.importMounts).toBe(1);
  expect(window.location.hash).toBe('#/banco-de-notas?area=performance');

  await openArea('audit');
  await waitFor(() => expect(probe.reads).toHaveLength(4));
  expect(probe.reads.at(-1)).toEqual({ area: 'audit', year: 2027 });
  expect(probe.importMounts).toBe(1);
  expect(importInput.value).toBe('lote parcialmente processado');
  await act(async () => {
    window.location.hash = '#/banco-de-notas?area=importacao';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
  expect(screen.getByRole('region', { name: 'Importação' })).toBeTruthy();
  expect(screen.queryByRole('tablist', { name: 'Áreas do Banco de notas' })).toBeNull();
  expect(screen.getByLabelText('Importação sintética em andamento')).toBe(importInput);
  expect(importInput.closest('[hidden]')).toBeNull();
  expect(importInput.value).toBe('lote parcialmente processado');
  expect(probe.importMounts).toBe(1);
  expect(probe.reads).toHaveLength(4);
});

it('says which year the Conciliação is on, the one area without a header of its own', async () => {
  window.history.replaceState(null, '', '#/banco-de-notas?area=reconciliation');
  render(<GradebookWorkspaceShell />);
  expect(screen.getByText(`Ano letivo ${probe.year}`)).toBeTruthy();
  await openArea('audit');
  expect(screen.queryByText(`Ano letivo ${probe.year}`)).toBeNull();
});

it('closes the area whose edit was discarded, so the next link of the Banco does not ask again', async () => {
  window.history.replaceState(null, '', '#/banco-de-notas?area=settings');
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
  render(
    <>
      <SectionLinksV1
        label="Seções sintéticas"
        section="settings"
        sections={[
          { id: 'performance', label: 'Desempenho', href: '#/banco-de-notas?area=performance' },
          { id: 'audit', label: 'Auditoria', href: '#/banco-de-notas?area=audit' },
        ]}
      />
      <GradebookWorkspaceShell />
    </>,
  );
  const draft = await screen.findByLabelText('Nome sintético');
  fireEvent.change(draft, { target: { value: 'unsaved' } });
  // Keeping the edit leaves the area and the address as they are.
  fireEvent.click(screen.getByRole('link', { name: 'Desempenho' }));
  expect(confirm).toHaveBeenCalledTimes(1);
  expect(window.location.hash).toBe('#/banco-de-notas?area=settings');
  expect(screen.getByLabelText('Nome sintético')).toBe(draft);
  // Discarding it closes the area left instead of hiding it with the edit still open.
  confirm.mockReturnValue(true);
  fireEvent.click(screen.getByRole('link', { name: 'Desempenho' }));
  await waitFor(() => expect(screen.getByTestId('synthetic-performance')).toBeTruthy());
  expect(confirm).toHaveBeenCalledTimes(2);
  expect(screen.queryByLabelText('Nome sintético')).toBeNull();
  fireEvent.click(screen.getByRole('link', { name: 'Auditoria' }));
  await waitFor(() => expect(screen.getByTestId('synthetic-audit')).toBeTruthy());
  expect(window.location.hash).toBe('#/banco-de-notas?area=audit');
  expect(confirm).toHaveBeenCalledTimes(2);
});
