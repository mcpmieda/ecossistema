// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { SystemHealthSnapshotV1 } from '../../shared/system-health-v1';
import type { PlatformCapability } from '../../shared/platform-contract';
import { SystemHealthPageV1 } from '../../src/platform/system-health-page-v1';
import { PlatformCapabilitiesProviderV1 } from '../../src/platform/capabilities-context-v1';

const now = Date.parse('2026-09-21T18:00:00.000Z');
const at = new Date(now).toISOString();
const sample = (): SystemHealthSnapshotV1 => ({
  schemaVersion: 1,
  generatedAt: at,
  portalReadState: 'ok',
  publicEntry: { outcome: 'ok', status: 200, durationMs: 30, observedAt: at },
  portal: {
    schemaVersion: 1,
    observedAt: at,
    servingEnabled: true,
    credentialsConfigured: true,
    database: 'ok',
    readDurationMs: 20,
    maintenance: {
      status: 'normal',
      liveOutboxAvailable: true,
      expiredIp: 0,
      expiredAudit: 0,
      liveBacklog: false,
      livePending: 0,
      liveRetrying: 0,
      oldestLiveDueMs: 0,
      waitingConnections: 0,
      oldestWaitingQueryMs: 0,
    },
  },
});
const CAPABILITIES: PlatformCapability[] = ['platform.settings.read', 'area.saude'];
/** The page as the Centro mounts it: the shell's capabilities, one workspace per identity. */
const page = (capabilities = CAPABILITIES, identityKey = 'synthetic-health-admin') => (
  <PlatformCapabilitiesProviderV1 value={capabilities}>
    <SystemHealthPageV1 key={identityKey} />
  </PlatformCapabilitiesProviderV1>
);
let readHealth: ReturnType<typeof vi.fn<typeof fetch>>;
const flush = () =>
  act(async () => {
    for (let i = 0; i < 50; i++) await Promise.resolve();
  });
const advance = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
const metric = (title: string) => {
  const card = screen
    .getByText(title, { selector: '[data-slot="card-description"]' })
    .closest('[data-slot="card"]');
  if (!(card instanceof HTMLElement)) throw new Error(`Missing metric: ${title}`);
  return within(card);
};
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(now);
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
  Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
  readHealth = vi.fn<typeof fetch>(async () => Response.json(sample()));
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>((path, init) => {
      // No identity read of its own (DES-043): the shell already keeps it.
      if (path === '/api/platform/system-health') return readHealth(path, init);
      throw new Error('Unexpected synthetic request');
    }),
  );
});
afterEach(async () => {
  cleanup();
  await flush();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it('keeps absent data unknown while the first read is pending', async () => {
  readHealth.mockImplementation(() => new Promise<Response>(() => undefined));
  const view = render(page());
  await flush();
  expect(screen.getByRole('heading', { name: 'Não há confirmação suficiente' })).toBeTruthy();
  expect(screen.getByText('Nenhuma coleta disponível.')).toBeTruthy();
  expect(screen.queryByText('Normal')).toBeNull();
  expect(metric('Entrada pública').getByText('Sem confirmação')).toBeTruthy();
  expect((screen.getByRole('button', { name: 'Verificando…' }) as HTMLButtonElement).disabled).toBe(
    true,
  );
  view.unmount();
  expect(readHealth.mock.calls[0]![1]?.signal?.aborted).toBe(true);
});

it('shows until when the keys at Microsoft last, and says so before the first ends', async () => {
  render(page());
  await flush();
  expect(readHealth.mock.calls[0]![1]?.body).toBe('{"keys":true}');
  expect(metric('Chaves da Microsoft').getByText('Sem dados', { selector: 'h3' })).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Verificações básicas normais' })).toBeTruthy();
  readHealth.mockImplementation(async () =>
    Response.json({ ...sample(), microsoftKeysUntil: '2026-10-21T02:00:00.000Z' }),
  );
  await advance(5_000);
  fireEvent.click(screen.getByRole('button', { name: 'Atualizar' }));
  await flush();
  expect(metric('Chaves da Microsoft').getByText('Até 20/10/2026')).toBeTruthy();
  expect(metric('Chaves da Microsoft').getByText('Atenção')).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Há pontos de atenção' })).toBeTruthy();
});

it('does not read monitoring without area.saude', async () => {
  render(page(CAPABILITIES.filter((item) => item !== 'area.saude')));
  await flush();
  expect(screen.getByRole('status').textContent).toBe('Acesso ao monitoramento não autorizado.');
  expect(readHealth).not.toHaveBeenCalled();
});

it('keeps a successful public sample visible when the private source is unavailable', async () => {
  readHealth.mockResolvedValue(
    Response.json({ ...sample(), portalReadState: 'unavailable', portal: null }),
  );
  render(page());
  await flush();
  expect(screen.getByRole('heading', { name: 'Não há confirmação suficiente' })).toBeTruthy();
  expect(metric('Entrada pública').getByText('Respondeu')).toBeTruthy();
  expect(metric('Leitura técnica do banco').getAllByText('Sem dados')).toHaveLength(2);
  expect(metric('Conexões em espera').getByText('—')).toBeTruthy();
  expect(screen.queryByText('Publicações aguardando')).toBeNull();
});

it('distinguishes a missing live structure from a healthy zero', async () => {
  const data = sample();
  data.portal!.maintenance!.liveOutboxAvailable = false;
  readHealth.mockResolvedValue(Response.json(data));
  render(page());
  await flush();
  expect(metric('Avisos de atualização').getByText('Sem dados')).toBeTruthy();
  expect(metric('Avisos de atualização').getByText('—')).toBeTruthy();
  expect(screen.getByRole('rowheader', { name: /Avisos de atualização pendentes/u })).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Não há confirmação suficiente' })).toBeTruthy();
});

it('points the critical state of an IP kept too long to the cleanup card (BUG-106)', async () => {
  const data = sample();
  data.portal!.maintenance = { ...data.portal!.maintenance!, status: 'intervention', expiredIp: 1 };
  readHealth.mockResolvedValue(Response.json(data));
  render(page());
  await flush();
  expect(screen.getByRole('heading', { name: 'Uma verificação exige intervenção' })).toBeTruthy();
  const card = screen.getByText('Limpeza de registros técnicos').closest('[data-slot="card"]');
  expect(card instanceof HTMLElement && within(card).getByText('Crítico')).toBeTruthy();
  // Expired records only waiting for the cleanup are a point of attention.
  data.portal!.maintenance = { ...data.portal!.maintenance!, status: 'attention' };
  readHealth.mockResolvedValue(Response.json(data));
  await advance(5_000);
  fireEvent.click(screen.getByRole('button', { name: 'Atualizar' }));
  await flush();
  const again = screen.getByText('Limpeza de registros técnicos').closest('[data-slot="card"]');
  expect(again instanceof HTMLElement && within(again).getByText('Atenção')).toBeTruthy();
});

it('caps counts', async () => {
  const data = sample();
  data.portal!.maintenance!.livePending = 1001;
  readHealth.mockResolvedValue(Response.json(data));
  render(page());
  await flush();
  expect(metric('Avisos de atualização').getByText('1.000+')).toBeTruthy();
});

it.each(['envelope', 'private source', 'public source', 'future envelope'])(
  'does not show normal metrics for an expired or incoherent %s',
  async (field) => {
    const data = sample();
    const stale = new Date(now - 120_001).toISOString();
    if (field === 'envelope') data.generatedAt = stale;
    if (field === 'private source') data.portal!.observedAt = stale;
    if (field === 'public source') data.publicEntry.observedAt = stale;
    if (field === 'future envelope') data.generatedAt = new Date(now + 60_000).toISOString();
    readHealth.mockResolvedValue(Response.json(data));
    render(page());
    await flush();
    expect(screen.getByRole('heading', { name: 'Não há confirmação suficiente' })).toBeTruthy();
    expect(screen.queryByText('Normal')).toBeNull();
    expect(metric('Leitura técnica do banco').queryByText('20 ms')).toBeNull();
  },
);

it('reads only when Saúde opens or on Atualizar, never on a clock (owner decision 15/11/2026)', async () => {
  render(page());
  await flush();
  expect(screen.getByRole('heading', { name: 'Verificações básicas normais' })).toBeTruthy();
  await advance(600_000);
  expect(readHealth).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('heading', { name: 'Verificações básicas normais' })).toBeTruthy();
  expect(screen.getByText('Última coleta: 21/09/2026, 15:00:00 (Bahia)')).toBeTruthy();
});

it('retains the collection time after a transient failure without confirming normality', async () => {
  render(page());
  await flush();
  readHealth.mockRejectedValueOnce(new Error('synthetic-provider-failure'));
  await advance(5_000);
  fireEvent.click(screen.getByRole('button', { name: 'Atualizar' }));
  await flush();
  expect(screen.getByRole('alert').textContent).toContain('Não foi possível atualizar.');
  expect(screen.getByText('Última coleta: 21/09/2026, 15:00:00 (Bahia)')).toBeTruthy();
  expect(screen.queryByText('Normal')).toBeNull();
  expect(screen.queryByText('synthetic-provider-failure')).toBeNull();
});

it('refreshes once after the manual cooldown and prevents concurrent reads', async () => {
  render(page());
  await flush();
  expect(screen.getByRole('heading', { name: 'Verificações básicas normais' })).toBeTruthy();
  let finish!: (response: Response) => void;
  readHealth.mockImplementationOnce(
    () =>
      new Promise<Response>((resolve) => {
        finish = resolve;
      }),
  );
  fireEvent.click(screen.getByRole('button', { name: 'Atualizar' }));
  fireEvent.click(screen.getByRole('button', { name: 'Atualizar' }));
  await advance(4_999);
  expect(readHealth).toHaveBeenCalledTimes(1);
  await advance(1);
  expect(readHealth).toHaveBeenCalledTimes(2);
  const button = screen.getByRole('button', { name: 'Verificando…' });
  expect((button as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(button);
  expect(readHealth).toHaveBeenCalledTimes(2);
  await act(async () => finish(Response.json(sample())));
  await flush();
  expect(screen.getByRole('button', { name: 'Atualizar' })).toBeTruthy();
});

it('confirms a fresh manual response immediately between clock ticks', async () => {
  render(page());
  await flush();
  await advance(10_000);
  const latest = sample();
  latest.generatedAt =
    latest.portal!.observedAt =
    latest.publicEntry.observedAt =
      new Date(Date.now()).toISOString();
  readHealth.mockResolvedValueOnce(Response.json(latest));
  fireEvent.click(screen.getByRole('button', { name: 'Atualizar' }));
  await flush();
  expect(screen.getByText('Última coleta: 21/09/2026, 15:00:10 (Bahia)')).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Verificações básicas normais' })).toBeTruthy();
  expect(metric('Leitura técnica do banco').getByText('20 ms')).toBeTruthy();
  expect(readHealth).toHaveBeenCalledTimes(2);
});

it.each([401, 403])(
  'clears the sample and stops refresh after monitoring returns %i',
  async (status) => {
    render(page());
    await flush();
    readHealth.mockResolvedValue(new Response(null, { status }));
    await advance(5_000);
    fireEvent.click(screen.getByRole('button', { name: 'Atualizar' }));
    await flush();
    expect(screen.getByRole('alert').textContent).toContain(
      'Acesso ao monitoramento não autorizado.',
    );
    expect(screen.getByText('Nenhuma coleta disponível.')).toBeTruthy();
    expect(screen.queryByText('Normal')).toBeNull();
    expect((screen.getByRole('button', { name: 'Atualizar' }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    await advance(300_000);
    expect(readHealth).toHaveBeenCalledTimes(2);
  },
);

it('discards the previous identity sample and rejects its late response', async () => {
  const view = render(page());
  await flush();
  await advance(5_000);
  let finishOld!: (response: Response) => void;
  readHealth.mockImplementationOnce(
    () =>
      new Promise<Response>((resolve) => {
        finishOld = resolve;
      }),
  );
  fireEvent.click(screen.getByRole('button', { name: 'Atualizar' }));
  await flush();
  await advance(5_000);
  readHealth.mockImplementationOnce(() => new Promise<Response>(() => undefined));
  // Another identity mounts the shell, and so this page, again.
  view.rerender(page(CAPABILITIES, 'synthetic-other-admin'));
  await flush();
  expect(readHealth.mock.calls[1]![1]?.signal?.aborted).toBe(true);
  expect(screen.getByText('Nenhuma coleta disponível.')).toBeTruthy();
  await act(async () => finishOld(Response.json(sample())));
  await flush();
  expect(screen.queryByText('Normal')).toBeNull();
  expect(screen.getByText('Nenhuma coleta disponível.')).toBeTruthy();
  expect(readHealth).toHaveBeenCalledTimes(3);
});

it.each(['hidden', 'offline'])(
  'pauses while %s and does not read again on return',
  async (condition) => {
    render(page());
    await flush();
    if (condition === 'hidden')
      Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
    else Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
    await act(async () =>
      condition === 'hidden'
        ? document.dispatchEvent(new Event('visibilitychange'))
        : window.dispatchEvent(new Event('offline')),
    );
    expect(screen.getByRole('status').textContent).toBe('Atualização pausada.');
    expect(screen.queryByText('Normal')).toBeNull();
    expect((screen.getByRole('button', { name: 'Atualizar' }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    await advance(180_000);
    expect(readHealth).toHaveBeenCalledTimes(1);
    const latest = sample();
    latest.generatedAt =
      latest.portal!.observedAt =
      latest.publicEntry.observedAt =
        new Date(Date.now()).toISOString();
    readHealth.mockResolvedValueOnce(Response.json(latest));
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
    await act(async () => {
      window.dispatchEvent(new Event('online'));
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await flush();
    // Back on the window the screen keeps the reading it has: a new one only on Atualizar or F5.
    expect(readHealth).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Atualização pausada.')).toBeNull();
    expect(screen.getByRole('heading', { name: 'Verificações básicas normais' })).toBeTruthy();
  },
);
