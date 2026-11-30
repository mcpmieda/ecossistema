import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { PLATFORM_CAPABILITIES, type PlatformCapability } from '../shared/platform-contract';

const { mounts } = vi.hoisted(() => ({ mounts: vi.fn() }));
// Render the actual Center/authentication/navigation, replacing only the child workspace.
vi.mock('../src/platform/pages', async () => {
  const React = await import('react');
  return {
    PageContent: function PageContent({ route }: { route: string }) {
      const [value, setValue] = React.useState('');
      React.useEffect(() => {
        mounts(route);
      }, [route]);
      return (
        <input
          aria-label={`workspace-${route}`}
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      );
    },
  };
});
/** Only /api/me answers; every other request fails, as the retired opening request could. */
const onlyIdentity = (capabilities: readonly PlatformCapability[] = PLATFORM_CAPABILITIES) =>
  vi.fn<typeof fetch>(async (path) =>
    path === '/api/me'
      ? Response.json({ authenticated: true, name: 'SYNTHETIC ADMIN', capabilities })
      : Response.json({}, { status: 503 }),
  );
// jsdom has no Web Animations, which HeroUI controls may request.
const animations = Object.getOwnPropertyDescriptor(Element.prototype, 'getAnimations');
beforeEach(() => {
  Object.defineProperty(Element.prototype, 'getAnimations', {
    configurable: true,
    value: () => [],
  });
  mounts.mockClear();
  window.history.replaceState(null, '', '/#/banco-de-notas');
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
  }));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  cleanup();
  if (animations) Object.defineProperty(Element.prototype, 'getAnimations', animations);
  else Reflect.deleteProperty(Element.prototype, 'getAnimations');
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
const flush = async () => {
  for (let index = 0; index < 20; index++) await Promise.resolve();
};

it('uses independent main links without remounting Importação and respects interrupted drafts', async () => {
  vi.stubGlobal('fetch', onlyIdentity());
  render(<App />);
  const input = await screen.findByRole('textbox', { name: 'workspace-banco-de-notas' });
  const main = within(screen.getByRole('navigation', { name: 'Navegação principal' }));
  const user = userEvent.setup();
  await user.type(input, 'interrupted synthetic import');
  await user.click(main.getByRole('link', { name: 'Banco de notas' }));
  expect(window.location.hash).toBe('#/banco-de-notas?area=performance');
  await user.click(main.getByRole('link', { name: 'Importação' }));
  // The Importação opens on its first tab, the OneDrive.
  expect(window.location.hash).toBe('#/banco-de-notas?area=onedrive');
  expect(main.getByRole('link', { name: 'Importação' }).getAttribute('aria-current')).toBe('page');
  expect(screen.getByRole('textbox', { name: 'workspace-banco-de-notas' })).toBe(input);
  expect((input as HTMLInputElement).value).toBe('interrupted synthetic import');
  // The Conciliação is a tab of the Importação, not an entry of the side column.
  expect(main.queryByRole('link', { name: 'Conciliação' })).toBeNull();
  const block = (event: Event) => event.preventDefault();
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
  window.addEventListener('ecossistema-before-navigation', block);
  try {
    // An open edit asks once; keeping it leaves the address as it is (MAN-079).
    await user.click(main.getByRole('link', { name: 'Painel do Aluno' }));
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(window.location.hash).toBe('#/banco-de-notas?area=onedrive');
    // Ctrl/Cmd+click (a new tab) keeps the edit: it is neither asked nor cancelled (BUG-105).
    const open = main.getByRole('link', { name: 'Importação' });
    const clicks: Event[] = [];
    open.addEventListener('click', (event) => clicks.push(event), { once: true });
    fireEvent.click(open, { metaKey: true });
    expect(clicks[0]?.defaultPrevented).toBe(false);
    expect(confirm).toHaveBeenCalledTimes(1);
    // Discarding the edit opens the area.
    confirm.mockReturnValue(true);
    await user.click(main.getByRole('link', { name: 'Painel do Aluno' }));
    expect(confirm).toHaveBeenCalledTimes(2);
  } finally {
    window.removeEventListener('ecossistema-before-navigation', block);
  }
  expect(screen.queryByRole('link', { name: 'Acessos e QR' })).toBeNull();
  expect(screen.queryByRole('tab', { name: 'Acessos e QR' })).toBeNull();
  expect(window.location.hash).toBe('#/painel-do-aluno');
  // The header links navigate by address; the side column still lists areas only.
  const sections = within(
    await screen.findByRole('navigation', { name: 'Seções de Painel do Aluno' }),
  );
  expect(sections.getAllByRole('link', { name: 'Alunos' })).toHaveLength(1);
  expect(main.queryByRole('link', { name: 'Alunos' })).toBeNull();
  await user.click(sections.getByRole('link', { name: 'Sessões' }));
  expect(window.location.hash).toBe('#/painel-do-aluno?area=sessions');
  expect(main.queryByRole('link', { name: 'Conciliação' })).toBeNull();
});

it('opens the Centro from /api/me alone: no other request can keep it from opening (D20)', async () => {
  const fetcher = onlyIdentity();
  vi.stubGlobal('fetch', fetcher);
  render(<App />);
  expect(await screen.findByRole('textbox', { name: 'workspace-banco-de-notas' })).toBeTruthy();
  expect(screen.queryByText('Não foi possível carregar o Centro')).toBeNull();
  const main = within(screen.getByRole('navigation', { name: 'Navegação principal' }));
  for (const area of ['Banco de notas', 'Importação', 'Painel do Aluno', 'Saúde', 'Configurações'])
    expect(main.getByRole('link', { name: area })).toBeTruthy();
  await act(async () => {
    window.location.hash = '#/operacao';
    window.dispatchEvent(new Event('hashchange'));
    await flush();
  });
  expect(await screen.findByRole('textbox', { name: 'workspace-operacao' })).toBeTruthy();
  await act(async () => {
    window.location.hash = '#/configuracoes';
    window.dispatchEvent(new Event('hashchange'));
    await flush();
  });
  expect(await screen.findByRole('textbox', { name: 'workspace-configuracoes' })).toBeTruthy();
  expect(fetcher.mock.calls.map(([path]) => String(path))).not.toContain('/api/platform/bootstrap');
});

it('a return to the window reads only the identity again and keeps unsaved work', async () => {
  let clock = Date.now();
  vi.spyOn(Date, 'now').mockImplementation(() => clock);
  const fetcher = onlyIdentity();
  vi.stubGlobal('fetch', fetcher);
  render(<App />);
  const input = await screen.findByRole('textbox', { name: 'workspace-banco-de-notas' });
  await userEvent.type(input, 'unsaved local work');
  const identityReads = () => fetcher.mock.calls.filter(([path]) => path === '/api/me').length;
  const before = identityReads();
  clock += 120_000;
  await act(async () => {
    window.dispatchEvent(new Event('focus'));
    await flush();
  });
  expect(identityReads()).toBe(before + 1);
  expect(screen.getByRole('textbox', { name: 'workspace-banco-de-notas' })).toBe(input);
  expect((input as HTMLInputElement).value).toBe('unsaved local work');
  expect(mounts).toHaveBeenCalledTimes(1);
});

it.each([
  [
    ['platform.snapshot.read', 'area.painel-do-aluno'],
    ['Importação', 'Painel do Aluno'],
    // The Conciliação comes with the Painel do Aluno grant, under the Importação.
    '#/banco-de-notas?area=reconciliation',
  ],
  [['platform.snapshot.read', 'area.saude'], ['Saúde'], '#/operacao'],
  [
    ['platform.snapshot.read', 'area.desempenho'],
    ['Banco de notas'],
    '#/banco-de-notas?area=performance',
  ],
] as const)(
  'a person given %j sees only those areas and an address outside them leads to the first (#1513)',
  async (capabilities, areas, first) => {
    window.history.replaceState(null, '', '/#/configuracoes');
    vi.stubGlobal('fetch', onlyIdentity(capabilities));
    render(<App />);
    const main = within(await screen.findByRole('navigation', { name: 'Navegação principal' }));
    const titles = main.getAllByRole('link').map((link) => link.getAttribute('title'));
    expect(titles.filter(Boolean)).toEqual(areas);
    await vi.waitFor(() => expect(window.location.hash).toBe(first));
  },
);

it('a person without the Centro capability gets the restricted screen and no area', async () => {
  vi.stubGlobal('fetch', onlyIdentity(['area.saude']));
  render(<App />);
  expect(await screen.findByText('Você não tem acesso a esta área')).toBeTruthy();
  expect(screen.queryByRole('navigation', { name: 'Navegação principal' })).toBeNull();
  expect(mounts).not.toHaveBeenCalled();
});

it('keeps the keyboard inside the phone drawer, closes it on Escape and gives focus back', async () => {
  vi.stubGlobal('fetch', onlyIdentity());
  render(<App />);
  await screen.findByRole('textbox', { name: 'workspace-banco-de-notas' });
  const user = userEvent.setup();
  const menu = screen.getByRole('button', { name: 'Abrir menu' });
  await user.click(menu);
  const drawer = screen.getByRole('dialog', { name: 'Menu do Centro' });
  expect(drawer.getAttribute('aria-modal')).toBe('true');
  // Focus starts on the open area, and the page and the top bar behind are inert.
  expect(drawer.contains(document.activeElement)).toBe(true);
  expect(document.activeElement?.getAttribute('data-open')).toBe('true');
  expect(document.querySelector('main')?.hasAttribute('inert')).toBe(true);
  expect(document.querySelector('.shell-topbar')?.hasAttribute('inert')).toBe(true);
  // The drawer holds one navigation only; no hidden copy of the old section row is a tab stop.
  expect(drawer.querySelector('.shell-sidenav')).toBeNull();
  expect(within(drawer).getAllByRole('navigation')).toHaveLength(1);
  const stops = [...drawer.querySelectorAll<HTMLElement>('a[href], button')];
  const first = stops[0]!,
    last = stops.at(-1)!;
  // The drawer lists areas only; section navigation remains in the top bar.
  expect(drawer.querySelector('[role="tab"]')).toBeNull();
  expect(last.textContent).toBe('Configurações');
  // The two edges wrap inside the drawer.
  last.focus();
  await user.tab();
  expect(document.activeElement).toBe(first);
  await user.tab({ shift: true });
  expect(document.activeElement).toBe(last);
  // Both directions, more steps than there are stops: focus never leaves the drawer.
  for (let step = 0; step < 30; step++) {
    await user.tab({ shift: step % 2 === 0 });
    expect(drawer.contains(document.activeElement)).toBe(true);
  }
  for (let step = 0; step < 30; step++) {
    await user.tab();
    expect(drawer.contains(document.activeElement)).toBe(true);
  }
  for (let step = 0; step < 30; step++) {
    await user.tab({ shift: true });
    expect(drawer.contains(document.activeElement)).toBe(true);
  }
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog', { name: 'Menu do Centro' })).toBeNull();
  expect(document.querySelector('main')?.hasAttribute('inert')).toBe(false);
  expect(document.querySelector('.shell-topbar')?.hasAttribute('inert')).toBe(false);
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Abrir menu' }));
  // The drawer has its own visible way out.
  await user.click(screen.getByRole('button', { name: 'Abrir menu' }));
  await user.click(
    within(screen.getByRole('dialog', { name: 'Menu do Centro' })).getByRole('button', {
      name: 'Fechar menu',
    }),
  );
  expect(screen.queryByRole('dialog', { name: 'Menu do Centro' })).toBeNull();
});

it('names the header search and the profile menu, which offers Sair', async () => {
  vi.stubGlobal('fetch', onlyIdentity());
  render(<App />);
  expect(await screen.findByRole('searchbox', { name: 'Buscar no Centro' })).toBeTruthy();
  await userEvent.setup().click(screen.getByRole('button', { name: 'Abrir menu do perfil' }));
  expect(await screen.findByRole('menuitem', { name: /Sair/u })).toBeTruthy();
});

it('closes the phone drawer when the window grows past phone width', async () => {
  const wide = { matches: false, listeners: new Set<() => void>() };
  vi.stubGlobal('matchMedia', (query: string) => ({
    get matches() {
      return query === '(min-width: 901px)' ? wide.matches : false;
    },
    addEventListener: (_type: string, listener: () => void) => {
      if (query === '(min-width: 901px)') wide.listeners.add(listener);
    },
    removeEventListener: (_type: string, listener: () => void) => wide.listeners.delete(listener),
    addListener: vi.fn(),
    removeListener: vi.fn(),
  }));
  vi.stubGlobal('fetch', onlyIdentity());
  render(<App />);
  await screen.findByRole('textbox', { name: 'workspace-banco-de-notas' });
  await userEvent.setup().click(screen.getByRole('button', { name: 'Abrir menu' }));
  expect(screen.getByRole('dialog', { name: 'Menu do Centro' })).toBeTruthy();
  wide.matches = true;
  act(() => wide.listeners.forEach((listener) => listener()));
  expect(screen.queryByRole('dialog', { name: 'Menu do Centro' })).toBeNull();
  expect(document.querySelector('main')?.hasAttribute('inert')).toBe(false);
});

/** A shell opened by a person given some areas only (#1513). */
function delegatedShell(options: {
  capabilities: string[];
  roles?: string[];
  name?: string;
  views?: Record<string, unknown>;
}) {
  const fetcher = vi.fn<typeof fetch>(async (path) => {
    if (path === '/api/me')
      return Response.json({
        authenticated: true,
        name: options.name,
        roles: options.roles,
        capabilities: options.capabilities,
      });
    if (path === '/api/platform/bootstrap')
      return Response.json({
        version: '1.0.0',
        releaseState: 'production',
        generatedAt: '2026-11-30T00:00:00.000Z',
        correlationId: 'synthetic',
        coreModules: options.capabilities.includes('area.saude')
          ? [
              {
                id: 'platform.operations',
                name: 'Saúde',
                description: 'Saúde.',
                route: 'operacao',
                state: 'ready',
                requiredRole: 'ADMINISTRADOR',
                capabilities: ['area.saude'],
              },
            ]
          : [],
      });
    if (path === '/api/gradebook/view-preferences')
      return Response.json({ contractVersion: 1, state: 'ready', views: options.views ?? {} });
    return new Response(null, { status: 404 });
  });
  vi.stubGlobal('fetch', fetcher);
  return fetcher;
}

it('never mounts an area the person may not open before leading to one they may (#1513)', async () => {
  delegatedShell({ capabilities: ['platform.snapshot.read', 'area.saude'] });
  render(<App />);
  expect(await screen.findByRole('textbox', { name: 'workspace-operacao' })).toBeTruthy();
  expect(window.location.hash).toBe('#/operacao');
  // The Banco de notas, the address it opened on, was never mounted (so none of its reads ran).
  await waitFor(() => expect(mounts.mock.calls).toEqual([['operacao']]));
  const home = screen.getAllByRole('link', { name: 'Ir para o início do Centro de Administração' });
  expect(home.map((link) => link.getAttribute('href'))).toEqual(['#/operacao', '#/operacao']);
});

it('moves a retired Conciliação address restored from the account to its new place', async () => {
  // This file imported the App on an address-less page, so the account's last address applies.
  delegatedShell({
    capabilities: ['platform.snapshot.read', 'area.painel-do-aluno'],
    views: { 'platform-address': '#/painel-do-aluno?area=reconciliation' },
  });
  render(<App />);
  expect(await screen.findByRole('textbox', { name: 'workspace-banco-de-notas' })).toBeTruthy();
  expect(window.location.hash).toBe('#/banco-de-notas?area=reconciliation');
  await waitFor(() => expect(mounts.mock.calls).toEqual([['banco-de-notas']]));
});

it.each([
  [['PROFESSOR'], false],
  [['ADMINISTRADOR'], true],
])('names the profile of %s in the account menu', async (roles, administrator) => {
  delegatedShell({
    capabilities:
      roles[0] === 'ADMINISTRADOR'
        ? ['platform.snapshot.read', 'area.desempenho', 'area.importacao']
        : ['platform.snapshot.read', 'area.desempenho'],
    roles,
    name: 'SYNTHETIC PERSON',
  });
  render(<App />);
  await screen.findByRole('textbox', { name: 'workspace-banco-de-notas' });
  await userEvent.click(screen.getByRole('button', { name: 'Abrir menu do perfil' }));
  expect(await screen.findByText('SYNTHETIC PERSON')).toBeTruthy();
  expect(screen.queryByText('Administrador') !== null).toBe(administrator);
});
