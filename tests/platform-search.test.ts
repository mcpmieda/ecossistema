import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PlatformSnapshotContract } from '../shared/platform-contract';
import { STUDENT_PORTAL_MODULE } from '../shared/platform-contract';
import { PlatformSearch } from '../src/platform/search';
import { buildSearchItems, filterSearchItems, normalizeSearch } from '../src/platform/search-model';
import { notesModule } from '../src/platform/notes-module';

const snapshot = {
  version: '1.0.0',
  releaseState: 'production',
  generatedAt: '2026-08-24T19:00:00.000Z',
  correlationId: 'corr-search-test',
  coreModules: [
    {
      id: 'platform.settings',
      name: 'Configurações',
      description: 'Governança dos parâmetros da plataforma.',
      route: 'configuracoes',
      state: 'ready',
      requiredRole: 'ADMINISTRADOR',
      capabilities: ['platform.settings.read'],
    },
    {
      id: 'platform.operations',
      name: 'Saúde',
      description: 'Disponibilidade e trilha de auditoria.',
      route: 'operacao',
      state: 'ready',
      requiredRole: 'ADMINISTRADOR',
      capabilities: ['platform.health.read'],
    },
    notesModule,
  ],
} satisfies PlatformSnapshotContract;

describe('platform search model', () => {
  it('indexes the Conciliação as a tab of the Importação and keeps Alunos in the Panel', () => {
    const items = buildSearchItems({
      ...snapshot,
      coreModules: [...snapshot.coreModules, STUDENT_PORTAL_MODULE],
    });
    expect(items.find((item) => item.id === 'notes:reconciliation')).toMatchObject({
      label: 'Conciliação',
      category: 'Seção',
      href: '#/banco-de-notas?area=reconciliation',
    });
    expect(items.some((item) => item.id === 'students:reconciliation')).toBe(false);
    expect(filterSearchItems(items, 'conciliação pendências')[0]?.id).toBe('notes:reconciliation');
    expect(items.find((item) => item.id === 'student-portal:accounts')).toMatchObject({
      label: 'Alunos',
      category: 'Seção',
      href: '#/painel-do-aluno?area=accounts',
    });
  });
  it('normalizes accents and case for Portuguese search', () => {
    expect(normalizeSearch('Configurações')).toBe('configuracoes');
    expect(normalizeSearch('AUDITORIA')).toBe('auditoria');
  });

  it('indexes core areas and all gradebook entry points', () => {
    const items = buildSearchItems(snapshot);

    expect(items.map((item) => item.id)).toEqual([
      'core:platform.settings',
      'core:platform.operations',
      'core:content.notes',
      'notes:importacao',
      'notes:performance',
      'notes:council',
      'notes:audit',
      'notes:onedrive',
      'notes:reconciliation',
      'notes:settings',
    ]);
    expect(items.some((item) => item.id === 'notes:operational')).toBe(false);
    expect(items.some((item) => item.href.includes('area=operational'))).toBe(false);
    expect(filterSearchItems(items, 'Centrais')).toEqual([]);
  });

  it('finds accent-insensitive matches and routes core areas correctly', () => {
    const items = buildSearchItems(snapshot);

    expect(filterSearchItems(items, 'configuracoes')[0]?.href).toBe('#/configuracoes');
    // The platform's SharePoint audit was retired (#1473); nothing points to it.
    expect(items.some((item) => item.href.includes('#/operacao?area=audit'))).toBe(false);
    expect(filterSearchItems(items, 'importar planilha')[0]?.href).toBe('#/banco-de-notas');
    expect(filterSearchItems(items, 'conselho classe')[0]?.id).toBe('notes:council');
    expect(filterSearchItems(items, 'desempenho resultado')[0]?.id).toBe('notes:performance');
    expect(filterSearchItems(items, 'relatórios recuperação')).toEqual([]);
    expect(items.some((item) => item.href.includes('area=reports'))).toBe(false);
    expect(filterSearchItems(items, 'resetar ano letivo')[0]?.id).toBe('notes:settings');
  });

  it('enforces the result limit', () => {
    const items = buildSearchItems(snapshot);
    expect(filterSearchItems(items, '', 2)).toHaveLength(2);
    expect(filterSearchItems(items, '', 0)).toHaveLength(0);
  });
});

describe('platform search shortcut', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('focuses the computer search on Ctrl+K once the Centro is loaded', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: true, media: query }));
    render(createElement(PlatformSearch, { snapshot }));
    const [desktop] = screen.getAllByRole('searchbox', { name: 'Buscar no Centro' });

    act(() => {
      fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    });

    expect(document.activeElement).toBe(desktop);
  });
});
