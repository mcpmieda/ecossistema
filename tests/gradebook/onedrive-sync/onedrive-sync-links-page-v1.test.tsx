// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { previewOneDriveSyncV1 } from '../../../src/adm-preview/onedrive-sync-preview-v1';
import { requestOneDriveSyncV1 } from '../../../src/features/gradebook/onedrive-sync/onedrive-sync-client-v1';
import { OneDriveSyncPageV1 } from '../../../src/features/gradebook/onedrive-sync/onedrive-sync-page-v1';

vi.mock('../../../src/platform/gradebook-year-context', () => ({
  useGradebookYear: () => ({ year: 2026 }),
}));
vi.mock('../../../src/features/gradebook/onedrive-sync/onedrive-sync-client-v1');

beforeEach(() => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
  vi.mocked(requestOneDriveSyncV1).mockImplementation(async (request) =>
    previewOneDriveSyncV1(JSON.stringify(request)),
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/** The links are the other choice of the panel. */
async function openLinks() {
  render(<OneDriveSyncPageV1 />);
  await screen.findByText('Ligada');
  await act(async () => {
    fireEvent.click(screen.getByRole('tab', { name: 'Vínculos' }));
  });
  return {
    panel: screen.getByRole('complementary', { name: 'Controles de OneDrive' }),
    list: screen.getByRole('region', { name: 'Planilhas com vínculos' }),
  };
}

it('shows the links like the reading: panel with the last update, then the workbooks, latest first (#1541)', async () => {
  const { panel, list } = await openLinks();
  expect(within(panel).getByText('Vínculos entre planilhas')).toBeTruthy();
  const state = within(panel).getByRole('region', { name: 'Situação: Vínculos entre planilhas' });
  expect(within(state).getByText('Ligada')).toBeTruthy();
  expect(within(state).getByText('Última atualização')).toBeTruthy();
  expect(within(state).getByText('Planilha Sintética Professora A 2026')).toBeTruthy();
  const chosen = within(panel).getByRole('region', { name: 'Pastas e planilhas' });
  expect(within(chosen).getByRole('listitem').getAttribute('title')).toContain(
    'PEDAGÓGICO/CONTROLE DE NOTAS/CONTROLE DE NOTAS 2026',
  );

  expect(within(list).getByText('4')).toBeTruthy();
  const rows = within(list)
    .getAllByRole('row')
    .slice(1)
    .map((row) => row.textContent ?? '');
  expect(rows.map((row) => row.match(/Professor[a]? [A-E]/u)?.[0])).toEqual([
    'Professora A',
    'Professora C',
    'Professor B',
    'Professor D',
  ]);
  expect(rows[0]).toContain('Atualizado');
  expect(within(list).getByText('Aberto por alguém — nova tentativa automática')).toBeTruthy();
  expect(within(list).getByText('Em dia')).toBeTruthy();

  await act(async () => {
    fireEvent.click(within(panel).getByRole('button', { name: 'Desligar' }));
  });
  expect(vi.mocked(requestOneDriveSyncV1)).toHaveBeenCalledWith({ action: 'links-off' });
  expect(await within(state).findByText('Desligada')).toBeTruthy();

  await act(async () => {
    fireEvent.click(
      within(list).getByRole('button', {
        name: /Atualizar os vínculos de Planilha Sintética Professora A/u,
      }),
    );
  });
  expect(vi.mocked(requestOneDriveSyncV1)).toHaveBeenCalledWith({
    action: 'links-refresh-now',
    fileId: 'item-1',
  });
});

it('recalculation of the cells: always on, with the audit of each workbook whole one tap away (BN-DEC-048)', async () => {
  const { list } = await openLinks();
  const note =
    'Recálculo: 2 fórmula(s) deixadas como estavam; principal motivo: função TEXT não calculada aqui (1, ex.: 6A1º!K1)';
  const line = within(list).getByRole('button', { name: new RegExp('^1204 célula', 'u') });
  expect(within(line).getByText('1204 célula(s) recalculada(s)')).toBeTruthy();
  expect(within(line).getByText(note)).toBeTruthy();
  await act(async () => {
    fireEvent.click(line);
  });
  const whole = await screen.findByRole('dialog', { name: 'Planilha Sintética Professora A 2026' });
  expect(within(whole).getByText(note)).toBeTruthy();
  expect(screen.queryByText('Recalcular células')).toBeNull();
  expect(screen.queryByRole('button', { name: /recálculo/u })).toBeNull();
});
