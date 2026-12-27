import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { CollectNowV2 } from '../../../src/features/gradebook/import/collect-now-v2';
import { FrequencyClientErrorV2 } from '../../../src/features/student-portal/frequency/client-v2';
import type { FrequencyCollectionRequestsV2 } from '../../../shared/attendance-contracts/frequency-v2';

const sync = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock('../../../src/features/gradebook/onedrive-sync/onedrive-sync-client-v1', () => ({
  requestOneDriveSyncV1: sync.request,
}));

type RequestV2 = FrequencyCollectionRequestsV2['requests'][number];
const answer = (
  request: Partial<RequestV2> | null,
  computers = { online: 1, ready: 1 },
): FrequencyCollectionRequestsV2 => ({
  contractVersion: 2,
  state: 'ready',
  requests: request
    ? [
        {
          kind: 'frequency',
          state: 'waiting',
          requestedAt: '2026-12-27T12:00:00Z',
          finishedAt: null,
          code: null,
          ...request,
        },
      ]
    : [],
  computers,
});
function page(first: FrequencyCollectionRequestsV2) {
  const client = {
    read: vi.fn(async () => first),
    request: vi.fn(async (_kind: string, _year: number) => {}),
  };
  render(<CollectNowV2 year={2026} client={client} />);
  return client;
}
const settle = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));
const button = (name: string) => screen.getByRole('button', { name: `Coletar ${name} agora` });

beforeEach(() => {
  vi.useFakeTimers();
  sync.request.mockReset();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it('asks for the frequency and follows it until it ends, then stops asking', async () => {
  const client = page(answer(null));
  await settle();
  await settle(60_000);
  // Nothing asked for: one look, and no more.
  expect(client.read).toHaveBeenCalledOnce();
  client.read.mockResolvedValue(answer({}));
  fireEvent.click(button('Frequência'));
  await settle();
  expect(client.request.mock.calls).toEqual([['frequency', 2026]]);
  expect(screen.getByText('Esperando o computador')).toBeTruthy();
  client.read.mockResolvedValue(answer({ state: 'collecting' }));
  await settle(5_000);
  expect(screen.getByText('Coletando')).toBeTruthy();
  client.read.mockResolvedValue(answer({ state: 'done', finishedAt: '2026-12-27T12:01:00Z' }));
  await settle(5_000);
  expect(screen.getByText(/^Concluída em 27\/12\/2026/u)).toBeTruthy();
  const reads = client.read.mock.calls.length;
  await settle(60_000);
  expect(client.read).toHaveBeenCalledTimes(reads);
});

it.each([
  [answer({}, { online: 0, ready: 0 }), 'Nenhum computador com o Coletor aberto'],
  [answer({}, { online: 1, ready: 0 }), 'Smecel desconectado: entre pelo Coletor'],
  [answer({ state: 'expired' }), 'Nenhum computador respondeu'],
  [answer({ state: 'failed' }), 'O computador não terminou a coleta'],
  [
    answer({ state: 'failed', code: 'SOURCE_LOGIN_REQUIRED', finishedAt: '2026-12-27T12:01:00Z' }),
    'Smecel desconectado',
  ],
])('says what holds the reading: %#', async (state, text) => {
  page(state);
  await settle();
  expect(screen.getByText(text)).toBeTruthy();
});

it('gives the button back when the page stops hearing of the reading', async () => {
  const client = page(answer({}));
  await settle();
  fireEvent.click(button('Frequência'));
  // Still waiting: the button does not ask twice.
  expect(client.request).not.toHaveBeenCalled();
  client.read.mockRejectedValue(new FrequencyClientErrorV2('unavailable'));
  await settle(30_000);
  expect(screen.getByText('Esperando o computador')).toBeTruthy();
  await settle(30_000);
  expect(screen.queryByText('Esperando o computador')).toBeNull();
  fireEvent.click(button('Frequência'));
  await settle();
  expect(client.request).toHaveBeenCalledOnce();
});

it('says why a request was refused and lets it be asked again', async () => {
  const client = page(answer(null));
  await settle();
  client.request.mockRejectedValueOnce(new FrequencyClientErrorV2('paused'));
  fireEvent.click(button('Relatório'));
  await settle();
  expect(screen.getByText('A coleta escolar está pausada.')).toBeTruthy();
  fireEvent.click(button('Relatório'));
  await settle();
  expect(client.request).toHaveBeenCalledTimes(2);
  expect(screen.queryByText('A coleta escolar está pausada.')).toBeNull();
});

it('reads the grades from the workbooks, without any computer', async () => {
  const client = page(answer(null));
  const status = (states: string[], lastOutcome = 'applied') => ({
    state: 'status',
    status: {
      settings: { enabled: true, paused: false },
      files: states.map((state) => ({ state, removed: false, lastOutcome })),
    },
  });
  sync.request.mockResolvedValue(status(['pending', 'pending']));
  fireEvent.click(button('Notas'));
  await settle();
  expect(sync.request.mock.calls[0]![0]).toEqual({ action: 'read-all' });
  expect(screen.getByText('Lendo 0 de 2')).toBeTruthy();
  sync.request.mockResolvedValue(status(['idle', 'reading']));
  await settle(5_000);
  expect(screen.getByText('Lendo 1 de 2')).toBeTruthy();
  // One answer that did not come is not the end.
  sync.request.mockResolvedValueOnce({ state: 'unavailable' });
  sync.request.mockResolvedValue(status(['idle', 'idle']));
  await settle(5_000);
  expect(screen.getByText('Lendo 1 de 2')).toBeTruthy();
  await settle(5_000);
  expect(screen.getByText(/^Concluída em [^.]+$/u)).toBeTruthy();
  sync.request.mockResolvedValue(status(['idle', 'idle'], 'blocked'));
  fireEvent.click(button('Notas'));
  await settle();
  expect(screen.getByText(/Com pendência no OneDrive: 2$/u)).toBeTruthy();
  expect(client.request).not.toHaveBeenCalled();
});
