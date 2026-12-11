// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { PLATFORM_CAPABILITIES } from '../shared/platform-contract';

const years = {
  contractVersion: 2,
  state: 'ready',
  operation: 'bootstrap',
  years: [2026, 2025].map((year) => ({
    year,
    minimumApprovalMilli: 60000,
    maxCouncilComponents: 2,
  })),
};
const session = {
  version: 1,
  policy: 'absolute',
  defaultDurationHours: 8,
  allowedDurationsHours: [4, 8, 12],
  currentDurationHours: 8,
  configured: true,
  authenticatedAt: '2026-10-14T00:00:00Z',
  expiresAt: '2026-10-14T08:00:00Z',
};
const animations = Object.getOwnPropertyDescriptor(Element.prototype, 'getAnimations');
beforeEach(() => {
  window.history.replaceState(null, '', '/#/configuracoes');
});
afterEach(() => {
  cleanup();
  if (animations) Object.defineProperty(Element.prototype, 'getAnimations', animations);
  else Reflect.deleteProperty(Element.prototype, 'getAnimations');
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
function network(academic: () => Promise<Response> = async () => Response.json(years)) {
  const fetcher = vi.fn<typeof fetch>(async (path, init) => {
    if (path === '/api/me')
      return Response.json({ authenticated: true, capabilities: PLATFORM_CAPABILITIES });
    if (path === '/api/platform/settings/session') return Response.json(session);
    if (path === '/api/gradebook/operational-workspace') return academic();
    if (path === '/api/gradebook/performance')
      return Response.json({ transportVersion: 2, state: 'unavailable' }, { status: 503 });
    throw new Error(
      `Unexpected synthetic request: ${String(path)} ${String(init?.method ?? 'GET')}`,
    );
  });
  vi.stubGlobal('fetch', fetcher);
  return fetcher;
}
const bootstrapCalls = (fetcher: ReturnType<typeof network>) =>
  fetcher.mock.calls.filter(([path]) => path === '/api/gradebook/operational-workspace').length;
async function yearSelector(container: HTMLElement) {
  // Query the actual year card, not unrelated controls or portals elsewhere in document.body.
  // findByRole still enforces uniqueness: duplicate controls inside this card remain a failure.
  const heading = await within(container).findByRole('heading', { name: 'Ano letivo' });
  const card = heading.closest<HTMLElement>('[data-slot="card"], .card');
  if (!card) throw new Error('The school-year heading must belong to its rendered settings card');
  // The trigger is named by its value and its label, e.g. "2026 Ano letivo global".
  return within(card).findByRole('button', { name: /Ano letivo global$/u });
}

it('keeps native settings mounted and carries the selected year to the real Banco', async () => {
  const fetcher = network();
  const view = render(<App />);
  const trigger = await yearSelector(view.container);
  await waitFor(() => expect(trigger.hasAttribute('disabled')).toBe(false));
  const user = userEvent.setup();
  await user.click(trigger);
  await user.click(await screen.findByRole('option', { name: '2025' }));
  expect(trigger.textContent).toContain('2025');
  const main = within(view.container).getByRole('navigation', { name: 'Navegação principal' });
  await user.click(within(main).getByRole('link', { name: 'Banco de notas' }));
  await waitFor(() =>
    expect(
      fetcher.mock.calls.some(
        ([path, init]) =>
          path === '/api/gradebook/performance' && String(init?.body).includes('"year":2025'),
      ),
    ).toBe(true),
  );
  expect(bootstrapCalls(fetcher)).toBe(2);
  await user.click(within(main).getByRole('link', { name: 'Configurações' }));
  const second = await yearSelector(view.container);
  await waitFor(() => expect(second.textContent).toContain('2025'));
  expect(bootstrapCalls(fetcher)).toBe(3);
});

it('opens the settings and reads the session duration', async () => {
  const fetcher = network();
  const view = render(<App />);
  const trigger = await yearSelector(view.container);
  await waitFor(() => expect(trigger.hasAttribute('disabled')).toBe(false));
  expect(fetcher.mock.calls.some(([path]) => path === '/api/platform/settings/session')).toBe(true);
});

it('saves a new session duration through the authenticated route', async () => {
  const fetcher = network();
  render(<App />);
  const user = userEvent.setup();
  await user.click(await screen.findByRole('button', { name: /Limite absoluto$/u }));
  await user.click(await screen.findByRole('option', { name: '12 horas' }));
  await user.click(screen.getByRole('button', { name: 'Aplicar duração' }));
  await waitFor(() =>
    expect(
      fetcher.mock.calls.some(
        ([path, init]) =>
          path === '/api/platform/settings/session' &&
          init?.method === 'POST' &&
          init.body === JSON.stringify({ durationHours: 12 }),
      ),
    ).toBe(true),
  );
});

it.each([
  [401, 'Entre para continuar'],
  [403, 'Não foi possível verificar seu acesso.'],
])('opens no settings when the identity answers %i', async (status, shown) => {
  const fetcher = network();
  fetcher.mockImplementation(async (path) =>
    path === '/api/me' ? new Response(null, { status }) : Response.json({}, { status: 503 }),
  );
  const view = render(<App />);
  expect(await within(view.container).findByText(shown)).toBeTruthy();
  expect(within(view.container).queryByRole('button', { name: /Ano letivo global$/u })).toBeNull();
  const paths = fetcher.mock.calls.map(([path]) => String(path));
  expect(paths).toContain('/api/me');
  expect(paths).not.toContain('/api/platform/settings/session');
  expect(paths).not.toContain('/api/gradebook/operational-workspace');
});

it('does not manufacture academic years when the PostgreSQL catalogue is unavailable', async () => {
  network(async () => Response.json({ contractVersion: 2, state: 'unavailable' }, { status: 503 }));
  const view = render(<App />);
  const trigger = await yearSelector(view.container);
  await within(view.container).findByText('Não foi possível carregar os anos letivos disponíveis.');
  expect(trigger.hasAttribute('disabled')).toBe(true);
  expect(trigger.textContent).not.toContain('2025');
  expect(trigger.textContent).not.toContain('2026');
  expect(within(view.container).getByRole('heading', { name: 'Ano letivo' })).toBeTruthy();
});

it('does not bootstrap an academic catalogue merely to open a nonacademic area', async () => {
  window.history.replaceState(null, '', '/#/operacao');
  const fetcher = network();
  const view = render(<App />);
  await within(view.container).findByRole('heading', { name: 'Saúde' });
  expect(bootstrapCalls(fetcher)).toBe(0);
});

it('uses semantic section links with current-route state and no dangling tab controls', async () => {
  window.history.replaceState(null, '', '/#/banco-de-notas?area=performance');
  network();
  const view = render(<App />);
  const app = within(view.container);
  const nav = await app.findByRole('navigation', { name: 'Seções de Banco de notas' });
  const links = within(nav).getAllByRole('link');
  expect(links.map((link) => link.textContent)).toEqual([
    'Desempenho',
    'Boletim e ficha',
    'Conselho',
    'Cadastros',
    'Configurações',
  ]);
  expect(within(nav).getByRole('link', { name: 'Desempenho' }).getAttribute('aria-current')).toBe(
    'page',
  );
  expect(nav.querySelector('[role="tab"],[role="tablist"],[aria-controls]')).toBeNull();
  // The shell arrives before the real, lazy-loaded workspace. Wait for that workspace,
  // not only for its navigation, so a cold import cannot race this integration assertion.
  const workspace = await app.findByRole('region', { name: 'Banco de notas' });
  const user = userEvent.setup();
  const configuration = within(nav).getByRole('link', { name: 'Configurações' });
  await user.click(configuration);
  await waitFor(() => {
    expect(window.location.hash).toBe('#/banco-de-notas?area=settings');
    expect(configuration.getAttribute('aria-current')).toBe('page');
  });
  expect(app.getByRole('region', { name: 'Banco de notas' })).toBe(workspace);
});

it('supports focus-only arrow keys and guarded mouse and native Enter activation', async () => {
  window.history.replaceState(null, '', '/#/banco-de-notas?area=performance');
  network();
  const view = render(<App />);
  const app = within(view.container);
  // Let the real lazy screen and its focus-related effects mount before sending keys.
  await app.findByRole('region', { name: 'Desempenho relacional' });
  const nav = app.getByRole('navigation', { name: 'Seções de Banco de notas' });
  const first = within(nav).getByRole('link', { name: 'Desempenho' });
  const last = within(nav).getByRole('link', { name: 'Configurações' });
  const user = userEvent.setup();
  const clicks: Event[] = [];
  const observeClick = (event: Event) => {
    clicks.push(event);
  };
  const block = vi.fn((event: Event) => event.preventDefault());
  // An open edit asks once before the tab leaves it (MAN-079); here the person keeps editing.
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
  last.addEventListener('click', observeClick);
  window.addEventListener('ecossistema-before-navigation', block);
  try {
    first.focus();
    await user.keyboard('{End}');
    expect(document.activeElement).toBe(last);
    expect(window.location.hash).toBe('#/banco-de-notas?area=performance');
    await user.click(last);
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(clicks).toHaveLength(1);
    expect(clicks[0]?.defaultPrevented).toBe(true);
    expect(window.location.hash).toBe('#/banco-de-notas?area=performance');
    expect(first.getAttribute('aria-current')).toBe('page');
    expect(document.activeElement).toBe(last);
    await user.keyboard('{Enter}');
    expect(confirm).toHaveBeenCalledTimes(2);
    expect(clicks).toHaveLength(2);
    expect(clicks[1]?.defaultPrevented).toBe(true);
    expect(window.location.hash).toBe('#/banco-de-notas?area=performance');
    expect(first.getAttribute('aria-current')).toBe('page');
    // Ctrl/Cmd+click opens a new tab, which keeps the edit: nothing asks and nothing cancels it
    // (BUG-105). The current tab is used so the test page itself does not move.
    const firstClicks: Event[] = [];
    first.addEventListener('click', (event) => firstClicks.push(event), { once: true });
    const asked = block.mock.calls.length;
    fireEvent.click(first, { ctrlKey: true });
    expect(firstClicks[0]?.defaultPrevented).toBe(false);
    expect(block).toHaveBeenCalledTimes(asked);
    expect(confirm).toHaveBeenCalledTimes(2);
    // Discarding the edit follows the tab.
    confirm.mockReturnValue(true);
    await user.click(last);
    expect(confirm).toHaveBeenCalledTimes(3);
    await waitFor(() => expect(window.location.hash).toBe('#/banco-de-notas?area=settings'));
    window.removeEventListener('ecossistema-before-navigation', block);
    window.history.replaceState(null, '', '/#/banco-de-notas?area=performance');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await waitFor(() => expect(first.getAttribute('aria-current')).toBe('page'));
    await user.keyboard('{Home}');
    expect(document.activeElement).toBe(first);
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(within(nav).getByRole('link', { name: 'Boletim e ficha' }));
    await user.keyboard('{End}');
    expect(document.activeElement).toBe(last);
    expect(last.getAttribute('href')).toBe('#/banco-de-notas?area=settings');
    const before = block.mock.calls.length;
    await user.keyboard('{Enter}');
    expect(clicks).toHaveLength(4);
    expect(clicks[3]?.defaultPrevented).toBe(false);
    expect(block).toHaveBeenCalledTimes(before);
    expect(confirm).toHaveBeenCalledTimes(3);
    await waitFor(() => {
      expect(window.location.hash).toBe('#/banco-de-notas?area=settings');
      expect(last.getAttribute('aria-current')).toBe('page');
    });
  } finally {
    window.removeEventListener('ecossistema-before-navigation', block);
    last.removeEventListener('click', observeClick);
  }
});

describe('student photos kept in the browser', () => {
  /** The browser's stores, and the ones opened since. */
  function keptPhotos() {
    const stores = new Set(['student-photos-v1:someone-else']);
    const opened: string[] = [];
    vi.stubGlobal('caches', {
      keys: async () => [...stores],
      delete: async (name: string) => stores.delete(name),
      open: async (name: string) => {
        opened.push(name);
        stores.add(name);
        return { matchAll: async () => [], put: async () => undefined };
      },
    });
    return { stores, opened };
  }
  const signedIn = (capabilities: readonly string[]) =>
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>(async (path) =>
        path === '/api/me'
          ? Response.json({ authenticated: true, identityKey: 'person-a:1', capabilities })
          : new Response(null, { status: 503 }),
      ),
    );

  it('erases them for a person signed in without an area that shows photos, and opens no store', async () => {
    const { stores, opened } = keptPhotos();
    signedIn(['platform.snapshot.read', 'area.saude']);
    render(<App />);
    await waitFor(() => expect(stores.size).toBe(0));
    expect(opened).toEqual([]);
  });

  it("opens the person's own store and erases another person's", async () => {
    const { stores, opened } = keptPhotos();
    signedIn(PLATFORM_CAPABILITIES);
    render(<App />);
    await waitFor(() => expect(opened).toEqual(['student-photos-v1:person-a']));
    expect([...stores]).toEqual(['student-photos-v1:person-a']);
  });
});
