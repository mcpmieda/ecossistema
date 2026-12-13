// @vitest-environment jsdom
import type { ReactNode } from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { GradebookWorkspaceShell } from '../../src/platform/gradebook-workspace-shell';
import { PlatformCapabilitiesProviderV1 } from '../../src/platform/capabilities-context-v1';

const loaded = vi.hoisted(() => new Set<string>());
vi.mock('../../src/platform/gradebook-year-context', () => ({
  useGradebookYear: () => ({ year: 2026, epoch: 1 }),
}));
vi.mock('../../src/platform/gradebook-year-provider', () => ({
  GradebookYearProvider: ({ children }: { children: ReactNode }) => children,
  GradebookYearContextBanner: () => null,
}));
vi.mock('../../src/features/gradebook/import/import-panel', () => ({
  NotesImportPanel: () => null,
}));
vi.mock('../../src/features/gradebook/audit-workspace/relational-current-audit-page-v2', () => {
  loaded.add('audit');
  return { RelationalCurrentAuditPageV2: () => null };
});
vi.mock('../../src/features/gradebook/onedrive-sync/onedrive-sync-page-v1', () => {
  loaded.add('onedrive');
  return { OneDriveSyncPageV1: () => null };
});
vi.mock('../../src/features/gradebook/performance/relational-performance-page-v2', () => {
  loaded.add('performance');
  return { RelationalPerformancePageV2: () => null };
});
vi.mock('../../src/features/gradebook/council/relational-council-page-v3', () => {
  loaded.add('council');
  return { RelationalCouncilPageV3: () => null };
});
vi.mock('../../src/features/gradebook/settings/gradebook-settings-page-v1', () => {
  loaded.add('settings');
  return { GradebookSettingsPageV1: () => null };
});
vi.mock('../../src/features/student-portal-admin/reconciliation-surface-v1', () => {
  loaded.add('reconciliation');
  return { ReconciliationSurfaceV1: () => null };
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it('brings while idle only the areas the person may open', async () => {
  vi.useFakeTimers();
  window.history.replaceState(null, '', '#/banco-de-notas');
  render(
    <PlatformCapabilitiesProviderV1 value={['platform.snapshot.read', 'area.importacao']}>
      <GradebookWorkspaceShell />
    </PlatformCapabilitiesProviderV1>,
  );
  await act(async () => {
    await vi.runAllTimersAsync();
    await vi.dynamicImportSettled();
  });
  expect([...loaded].sort()).toEqual(['audit', 'onedrive']);
});
