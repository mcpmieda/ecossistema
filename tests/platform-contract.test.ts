// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  PLATFORM_CAPABILITIES,
  PLATFORM_ROUTES,
  normalizePlatformRoute,
} from '../shared/platform-contract';
import { capabilityGrantsByRole } from '../server/auth/capabilities';
import { modulesForCapabilitiesV1 } from '../src/platform/modules-for-capabilities-v1';

const navigableModules = modulesForCapabilitiesV1(capabilityGrantsByRole.ADMINISTRADOR);

describe('Centro de Administração module contract', () => {
  it('declares one stable navigable module per platform route', () => {
    expect(navigableModules).toHaveLength(PLATFORM_ROUTES.length);
    expect(new Set(navigableModules.map((module) => module.id)).size).toBe(navigableModules.length);
    expect(new Set(navigableModules.map((module) => module.route))).toEqual(
      new Set(PLATFORM_ROUTES),
    );
  });

  it('keeps the production platform restricted to administrators', () => {
    expect(navigableModules.every((module) => module.requiredRole === 'ADMINISTRADOR')).toBe(true);
  });

  it('requires explicit capabilities in every area', () => {
    expect(navigableModules.every((module) => module.capabilities.length > 0)).toBe(true);
    for (const module of navigableModules)
      expect(
        module.capabilities.every((capability) => PLATFORM_CAPABILITIES.includes(capability)),
      ).toBe(true);
  });

  it('opens each area only with its capabilities (#1513)', () => {
    const routes = (capabilities: Parameters<typeof modulesForCapabilitiesV1>[0]) =>
      modulesForCapabilitiesV1(capabilities).map((module) => module.route);
    // A teacher (no capability) and the Centro capability alone open nothing.
    expect(routes([])).toEqual([]);
    expect(routes(['platform.snapshot.read'])).toEqual([]);
    expect(routes(['platform.snapshot.read', 'platform.settings.read'])).toEqual(['configuracoes']);
    expect(routes(['platform.snapshot.read', 'area.saude'])).toEqual(['operacao']);
    // The Painel do Aluno grant also brings the Conciliação, a tab of the Banco de notas.
    const panel = modulesForCapabilitiesV1(['platform.snapshot.read', 'area.painel-do-aluno']);
    expect(panel.map((module) => module.route)).toEqual(['painel-do-aluno', 'banco-de-notas']);
    expect(panel.find((module) => module.route === 'banco-de-notas')?.capabilities).toEqual([
      'area.painel-do-aluno',
    ]);
    // The Painel dos Professores is of the administrator's capability itself. The year settings come
    // only with it too, never with an area alone.
    expect(routes(['platform.snapshot.read', 'gradebook.persistence.admin'])).toEqual([
      'professores',
    ]);
    expect(
      modulesForCapabilitiesV1(['area.desempenho', 'gradebook.persistence.admin']).find(
        (module) => module.route === 'banco-de-notas',
      )?.capabilities,
    ).toEqual(['area.desempenho', 'gradebook.persistence.admin']);
  });

  it('restores known routes, accepts scoped hash query data and falls back safely', () => {
    expect(normalizePlatformRoute('operacao')).toBe('operacao');
    expect(normalizePlatformRoute('auditoria')).toBe('banco-de-notas');
    expect(normalizePlatformRoute('banco-de-notas')).toBe('banco-de-notas');
    expect(normalizePlatformRoute('banco-de-notas?area=council')).toBe('banco-de-notas');
    expect(normalizePlatformRoute('banco-de-notas#council')).toBe('banco-de-notas');
    expect(normalizePlatformRoute('rota-inexistente?area=council')).toBe('banco-de-notas');
  });
});
