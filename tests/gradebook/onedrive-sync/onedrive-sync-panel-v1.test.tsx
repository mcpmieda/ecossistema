// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { OneDriveSyncResponseV1 } from '../../../shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1';
import { previewOneDriveSyncV1 } from '../../../src/adm-preview/onedrive-sync-preview-v1';
import { requestOneDriveSyncV1 } from '../../../src/features/gradebook/onedrive-sync/onedrive-sync-client-v1';
import { OneDriveSyncPageV1 } from '../../../src/features/gradebook/onedrive-sync/onedrive-sync-page-v1';

vi.mock('../../../src/platform/gradebook-year-context', () => ({
  useGradebookYear: () => ({ year: 2026 }),
}));
vi.mock('../../../src/features/gradebook/onedrive-sync/onedrive-sync-client-v1');

type RequestV1 = Parameters<typeof requestOneDriveSyncV1>[0];
/** The local preview's answers, except for the actions given. */
function answerWith(overrides: Partial<Record<RequestV1['action'], OneDriveSyncResponseV1>>) {
  vi.mocked(requestOneDriveSyncV1).mockImplementation(
    async (request) => overrides[request.action] ?? previewOneDriveSyncV1(JSON.stringify(request)),
  );
}

beforeEach(() => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
  answerWith({});
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('Histórico: the Relação applied by a manual import and the Graph notices read as words (audit MAN-054)', async () => {
  const status = previewOneDriveSyncV1(JSON.stringify({ action: 'status' }));
  if (status.state !== 'status') throw new Error('unexpected');
  const at = Date.parse('2026-11-25T12:00:00Z');
  answerWith({
    status: {
      ...status,
      status: {
        ...status.status,
        events: [
          {
            at,
            kind: 'control',
            actor: 'Pessoa Sintética',
            detail: JSON.stringify({ action: 'reread-year', year: 2026 }),
          },
          { at, kind: 'webhook-renewed', actor: null, detail: '{"expiresAt":"x"}' },
          { at, kind: 'delta-resync', actor: null, detail: '{}' },
          { at, kind: 'source-listing', actor: null, detail: '{"files":18}' },
        ],
      },
    },
  });
  render(<OneDriveSyncPageV1 />);
  const history = (await screen.findByText('Histórico')).closest('details') as HTMLElement;
  const text = history.textContent ?? '';
  expect(text).toContain('atualizou os alunos; planilhas do ano lidas de novo (2026)');
  expect(text).toContain('aviso da Graph renovado');
  expect(text).toContain('OneDrive pediu nova listagem das fontes');
  expect(text).toContain('fontes listadas (18 arquivos)');
  expect(text).not.toMatch(/reread-year|webhook-renewed|delta-resync|source-listing/u);
});

async function openPreviewOf2026Folder(sample: 'unreadable' | 'ready') {
  answerWith({
    preview: {
      contractVersion: 1,
      state: 'preview',
      preview: {
        workbooks: 1,
        workbookBytes: 1_000_000,
        names: ['SINTETICO.xlsb'],
        sample: { outcome: sample, code: null, readMs: null, diagnostics: null },
        webhook: { tested: true, accepted: true },
      },
    },
  });
  render(<OneDriveSyncPageV1 />);
  const sources = await screen.findByRole('region', { name: 'Fontes' });
  await act(async () => {
    fireEvent.click(within(sources).getByRole('button', { name: /Adicionar/u }));
  });
  for (const folder of ['PEDAGÓGICO', 'CONTROLE DE NOTAS', 'CONTROLE DE NOTAS 2026'])
    await act(async () => {
      fireEvent.click(await within(sources).findByRole('button', { name: folder }));
    });
  await act(async () => {
    fireEvent.click(within(sources).getByRole('button', { name: 'Ver prévia desta pasta' }));
  });
  return sources;
}

it('the test read of a folder says why it is not ready, in words (audit MAN-055)', async () => {
  const sources = await openPreviewOf2026Folder('unreadable');
  expect(
    await within(sources).findByText(/Leitura de teste \(sem gravar\): planilha não reconhecida/u),
  ).toBeTruthy();
});

it('the folder picker stays open with its preview when adding the source fails (audit BUG-088)', async () => {
  const sources = await openPreviewOf2026Folder('ready');
  const use = within(sources).getByRole('button', { name: 'Ler esta pasta inteira em 2026' });
  vi.mocked(requestOneDriveSyncV1).mockImplementationOnce(async () => ({
    contractVersion: 1,
    state: 'unavailable',
  }));
  await act(async () => {
    fireEvent.click(use);
  });
  expect(within(sources).getByText(/Leitura de teste \(sem gravar\): reconhecida/u)).toBeTruthy();
  expect(
    screen.getByText('A leitura automática não respondeu agora. Tente de novo em instantes.'),
  ).toBeTruthy();
  await act(async () => {
    fireEvent.click(
      within(sources).getByRole('button', { name: 'Ler esta pasta inteira em 2026' }),
    );
  });
  expect(within(sources).queryByRole('button', { name: 'Ver prévia desta pasta' })).toBeNull();
});

it('a request cancelled while its answer is read is rejected, never taken as "unavailable" (audit BUG-087)', async () => {
  const { requestOneDriveSyncV1: request } = await vi.importActual<
    typeof import('../../../src/features/gradebook/onedrive-sync/onedrive-sync-client-v1')
  >('../../../src/features/gradebook/onedrive-sync/onedrive-sync-client-v1');
  const status = previewOneDriveSyncV1(JSON.stringify({ action: 'status' }));

  const midBody = new AbortController();
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      status: 200,
      json: () =>
        new Promise((_resolve, reject) => {
          midBody.signal.addEventListener('abort', () =>
            reject(new DOMException('aborted', 'AbortError')),
          );
        }),
    })),
  );
  const cancelled = request({ action: 'status' }, midBody.signal);
  await Promise.resolve();
  midBody.abort();
  await expect(cancelled).rejects.toMatchObject({ name: 'AbortError' });

  const afterBody = new AbortController();
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      status: 200,
      json: async () => {
        afterBody.abort();
        return status;
      },
    })),
  );
  await expect(request({ action: 'status' }, afterBody.signal)).rejects.toMatchObject({
    name: 'AbortError',
  });

  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ status: 200, json: async () => Promise.reject(new SyntaxError('x')) })),
  );
  expect(await request({ action: 'status' })).toMatchObject({ state: 'unavailable' });
});

it('a copy of a workbook in the folder: its row and the Histórico say so in words (BN-DEC-072)', async () => {
  const status = previewOneDriveSyncV1(JSON.stringify({ action: 'status' }));
  if (status.state !== 'status') throw new Error('unexpected');
  const at = Date.parse('2026-12-14T12:00:00Z');
  const [first] = status.status.files;
  if (!first) throw new Error('the preview lists no workbook');
  answerWith({
    status: {
      ...status,
      status: {
        ...status.status,
        files: [
          {
            ...first,
            name: 'NOTAS 6A - Cópia.xlsb',
            state: 'idle',
            removed: false,
            lastOutcome: 'no-changes',
            lastCode: 'OFFER-OWNED-ELSEWHERE',
            heldOffers: 1,
          },
        ],
        events: [
          {
            at,
            kind: 'offers-held',
            actor: null,
            detail: JSON.stringify({
              file: 'NOTAS 6A - Cópia.xlsb',
              count: 1,
              owners: ['NOTAS 6A.xlsb'],
            }),
          },
          {
            at,
            kind: 'offers-taken',
            actor: null,
            detail: JSON.stringify({
              file: 'NOTAS 6A - Cópia.xlsb',
              offers: ['6A · MATEMÁTICA'],
              count: 1,
              from: ['NOTAS 6A.xlsb'],
            }),
          },
        ],
      },
    },
  });
  render(<OneDriveSyncPageV1 />);
  expect(
    await screen.findByText('Turma/disciplina de outra planilha — ver Histórico'),
  ).toBeTruthy();
  const history = (await screen.findByText('Histórico')).closest('details') as HTMLElement;
  const text = history.textContent ?? '';
  expect(text).toContain(
    'NOTAS 6A - Cópia.xlsb: 1 turma(s)/disciplina(s) não lançada(s); já vêm de NOTAS 6A.xlsb',
  );
  expect(text).toContain(
    'NOTAS 6A - Cópia.xlsb passou a lançar 6A · MATEMÁTICA (antes de NOTAS 6A.xlsb)',
  );
});
