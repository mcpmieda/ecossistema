import { allowDraftNavigationV1 } from '../shared/forms/draft-navigation-v1';
import { LiveRefreshScopeV1 } from '../shared/live-data/live-refresh-scope-v1';
import {
  Component,
  memo,
  Suspense,
  type ComponentType,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Alert, Button, Spinner, Surface } from '@heroui/react';
import { GradebookYearContextBanner, GradebookYearProvider } from './gradebook-year-provider';
import { useGradebookYear } from './gradebook-year-context';
import { NotesImportPanel } from '../features/gradebook/import/import-panel';
import { preloadedSectionV1, usePreloadedSectionsV1 } from '../shared/ui/preloaded-section-v1';
import { shouldReloadFailedModuleV1 } from '../shared/live-data/route-load-failure-v1';

export const GRADEBOOK_WORKSPACE_SURFACES = [
  {
    id: 'importacao',
    label: 'Importação',
    description: 'Importe e reconheça planilhas sem persistir dados acadêmicos no navegador.',
  },
  {
    id: 'performance',
    label: 'Desempenho',
    description: 'Explore as lentes oficiais de desempenho sem recalcular resultados na interface.',
  },
  {
    id: 'council',
    label: 'Conselho',
    description:
      'Abra a fila oficial, registre decisões humanas e feche a turma institucionalmente.',
  },
  {
    id: 'audit',
    label: 'Auditoria',
    description:
      'Entenda pendências atuais da fonte e as ações sugeridas, sem correção automática.',
  },
  {
    id: 'onedrive',
    label: 'OneDrive',
    description: 'Leitura automática das planilhas salvas na pasta do OneDrive da secretaria.',
  },
  {
    id: 'reconciliation',
    label: 'Conciliação',
    description: 'Conferir pendências e conciliar alunos.',
  },
  {
    id: 'settings',
    label: 'Configurações',
    description: 'Administre com segurança o ciclo de vida dos anos letivos materializados.',
  },
] as const;

type GradebookWorkspaceSurfaceV1 = (typeof GRADEBOOK_WORKSPACE_SURFACES)[number];
type GradebookWorkspaceSurfaceId = GradebookWorkspaceSurfaceV1['id'];
const NOTES_TABS_V1 = GRADEBOOK_WORKSPACE_SURFACES.filter((surface) => surface.id !== 'importacao');

const DEFAULT_SURFACE: GradebookWorkspaceSurfaceId = 'importacao';

function workspaceSurfaceFromHash(): GradebookWorkspaceSurfaceId {
  const query = window.location.hash.split('?')[1] ?? '';
  const requested = new URLSearchParams(query).get('area');
  return GRADEBOOK_WORKSPACE_SURFACES.some((surface) => surface.id === requested)
    ? (requested as GradebookWorkspaceSurfaceId)
    : DEFAULT_SURFACE;
}

function workspaceSurfaceHash(surfaceId: GradebookWorkspaceSurfaceId): string {
  return surfaceId === DEFAULT_SURFACE
    ? '#/banco-de-notas'
    : `#/banco-de-notas?area=${encodeURIComponent(surfaceId)}`;
}

function replaceWorkspaceSurfaceHash(surfaceId: GradebookWorkspaceSurfaceId): void {
  const nextHash = workspaceSurfaceHash(surfaceId);
  if (window.location.hash !== nextHash) window.history.replaceState(null, '', nextHash);
}

function normalizeRetiredWorkspaceSurfaceHash(): void {
  if (!/^#\/?banco-de-notas$/u.test(window.location.hash.split('?')[0] ?? '')) return;
  const query = window.location.hash.split('?')[1] ?? '';
  if (['operational', 'reports'].includes(new URLSearchParams(query).get('area') ?? '')) {
    replaceWorkspaceSurfaceHash(DEFAULT_SURFACE);
  }
}

const GradebookAuditSurface = preloadedSectionV1(() =>
  import('../features/gradebook/audit-workspace/gradebook-audit-surface').then(
    (module) => module.GradebookAuditSurface,
  ),
);

const PerformancePage = preloadedSectionV1<{ isActive?: boolean }>(() =>
  import('../features/gradebook/performance/relational-performance-page-v2').then(
    (module) => module.RelationalPerformancePageV2,
  ),
);

const CouncilWorkspaceSurface = preloadedSectionV1(() =>
  import('./gradebook-council-surface').then((module) => module.GradebookCouncilSurface),
);

const SettingsPage = preloadedSectionV1<{ isActive?: boolean }>(() =>
  import('../features/gradebook/settings/gradebook-settings-page-v1').then(
    (module) => module.GradebookSettingsPageV1,
  ),
);

const ReconciliationSurface = preloadedSectionV1(() =>
  import('../features/student-portal-admin/reconciliation-surface-v1').then(
    (module) => module.ReconciliationSurfaceV1,
  ),
);

const OneDriveSyncPage = preloadedSectionV1<{ isActive?: boolean }>(() =>
  import('../features/gradebook/onedrive-sync/onedrive-sync-page-v1').then(
    (module) => module.OneDriveSyncPageV1,
  ),
);

// The area in the address is the first one shown: ask for it at once.
if (typeof window !== 'undefined') {
  const opened = workspaceSurfaceFromHash();
  if (opened === 'onedrive') OneDriveSyncPage.preload();
  else if (opened === 'audit') GradebookAuditSurface.preload();
  else if (opened === 'performance') PerformancePage.preload();
  else if (opened === 'council') CouncilWorkspaceSurface.preload();
  else if (opened === 'settings') SettingsPage.preload();
  else if (opened === 'reconciliation') ReconciliationSurface.preload();
}

const WORKSPACE_SECTIONS_V1 = [
  GradebookAuditSurface,
  PerformancePage,
  CouncilWorkspaceSurface,
  SettingsPage,
  OneDriveSyncPage,
  ReconciliationSurface,
];
const SURFACE_COMPONENTS: Record<
  Exclude<GradebookWorkspaceSurfaceId, 'importacao'>,
  ComponentType
> = {
  audit: GradebookAuditSurface,
  performance: PerformancePage,
  council: CouncilWorkspaceSurface,
  settings: SettingsPage,
  onedrive: OneDriveSyncPage,
  reconciliation: ReconciliationSurface,
};

type SurfaceBoundaryProps = {
  readonly label: string;
  readonly onLeave: () => void;
  readonly children: ReactNode;
};

type SurfaceBoundaryState = { readonly failed: boolean };

class GradebookSurfaceBoundary extends Component<SurfaceBoundaryProps, SurfaceBoundaryState> {
  override state: SurfaceBoundaryState = { failed: false };

  static getDerivedStateFromError(): SurfaceBoundaryState {
    return { failed: true };
  }

  override componentDidCatch(error: Error): void {
    try {
      if (shouldReloadFailedModuleV1(error, window.history, Date.now())) window.location.reload();
    } catch {
      // The existing area error remains available if navigation is blocked.
    }
  }

  override render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    return (
      <Alert status="danger" role="alert">
        <Alert.Indicator />
        <Alert.Content>
          <Alert.Title>{this.props.label} indisponível</Alert.Title>
          <Alert.Description>
            Esta experiência falhou isoladamente. As demais áreas do Banco continuam disponíveis.
          </Alert.Description>
          <div className="mt-3">
            <Button size="sm" variant="outline" onPress={this.props.onLeave}>
              Voltar à Importação
            </Button>
          </div>
        </Alert.Content>
      </Alert>
    );
  }
}

function SurfaceLoading({ label }: { readonly label: string }) {
  return (
    <Surface
      variant="secondary"
      className="rounded-2xl border border-border/60 p-5"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="flex items-center gap-3 text-sm text-muted">
        <Spinner size="sm" />
        Carregando {label}…
      </div>
    </Surface>
  );
}

function nextSurfaceFromKey(
  current: GradebookWorkspaceSurfaceId,
  event: KeyboardEvent<HTMLButtonElement>,
): GradebookWorkspaceSurfaceId | null {
  const index = NOTES_TABS_V1.findIndex((surface) => surface.id === current);
  if (index < 0) return null;
  if (event.key === 'Home') return NOTES_TABS_V1[0]?.id ?? null;
  if (event.key === 'End') return NOTES_TABS_V1.at(-1)?.id ?? null;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return null;
  const direction = event.key === 'ArrowRight' ? 1 : -1;
  const nextIndex = (index + direction + NOTES_TABS_V1.length) % NOTES_TABS_V1.length;
  return NOTES_TABS_V1[nextIndex]?.id ?? null;
}

export function GradebookWorkspaceShell() {
  return (
    <GradebookYearProvider>
      <GradebookWorkspaceShellContent />
    </GradebookYearProvider>
  );
}

function GradebookWorkspaceShellContent() {
  const scope = useGradebookYear();
  usePreloadedSectionsV1(WORKSPACE_SECTIONS_V1);
  const [activeSurface, setActiveSurface] = useState<GradebookWorkspaceSurfaceId>(() =>
    workspaceSurfaceFromHash(),
  );
  const epoch = scope?.epoch ?? 0;
  const [visits, setVisits] = useState<{
    epoch: number;
    surfaces: ReadonlySet<GradebookWorkspaceSurfaceId>;
  }>(() => ({ epoch, surfaces: new Set([workspaceSurfaceFromHash()]) }));
  let visitedSurfaces = visits.surfaces;
  if (visits.epoch !== epoch) {
    visitedSurfaces = new Set<GradebookWorkspaceSurfaceId>([
      activeSurface,
      ...(visits.surfaces.has('importacao') ? ['importacao' as const] : []),
    ]);
    // Reset before children render: hidden readers must not load the new year.
    // Importation is independent of the selected year and can still be running.
    setVisits({ epoch, surfaces: visitedSurfaces });
  }
  const tabRefs = useRef(new Map<GradebookWorkspaceSurfaceId, HTMLButtonElement>());

  // Stable: it reads only setters and the address, so the areas kept mounted can skip renders.
  const activateSurface = useCallback((surfaceId: GradebookWorkspaceSurfaceId) => {
    if (!allowDraftNavigationV1()) return;
    setVisits((current) => {
      if (current.surfaces.has(surfaceId)) return current;
      const next = new Set(current.surfaces);
      next.add(surfaceId);
      return { ...current, surfaces: next };
    });
    setActiveSurface(surfaceId);
    // A new history entry, so the phone's back button returns to the previous area.
    const nextHash = workspaceSurfaceHash(surfaceId);
    if (window.location.hash !== nextHash) window.location.hash = nextHash;
  }, []);
  const leaveSurface = useCallback(() => activateSurface(DEFAULT_SURFACE), [activateSurface]);

  useEffect(() => {
    const onHashChange = () => {
      const requested = workspaceSurfaceFromHash();
      normalizeRetiredWorkspaceSurfaceHash();
      // An address that reaches here past an open edit was confirmed as its discard: the area
      // left closes with it, instead of keeping the edit and its guard out of sight.
      const discarded =
        requested !== activeSurface && !allowDraftNavigationV1() ? activeSurface : null;
      setVisits((current) => {
        if (current.surfaces.has(requested) && discarded === null) return current;
        const next = new Set(current.surfaces);
        next.add(requested);
        if (discarded !== null) next.delete(discarded);
        return { ...current, surfaces: next };
      });
      setActiveSurface(requested);
    };
    normalizeRetiredWorkspaceSurfaceHash();
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [activeSurface]);

  const handleTabKeyDown = (
    surfaceId: GradebookWorkspaceSurfaceId,
    event: KeyboardEvent<HTMLButtonElement>,
  ) => {
    const next = nextSurfaceFromKey(surfaceId, event);
    if (next === null) return;
    event.preventDefault();
    activateSurface(next);
    window.requestAnimationFrame(() => tabRefs.current.get(next)?.focus());
  };

  return (
    <section
      aria-labelledby="gradebook-workspace-heading"
      className="gradebook-workspace grid min-w-0 grid-cols-1 gap-4"
    >
      <h2 id="gradebook-workspace-heading" className="sr-only">
        {activeSurface === 'importacao' ? 'Importação' : 'Banco de notas'}
      </h2>
      <div className="gradebook-area-nav">
        {activeSurface !== 'importacao' && (
          <div
            role="tablist"
            aria-label="Áreas do Banco de notas"
            className="gradebook-area-tabs max-w-full overflow-x-auto"
          >
            {NOTES_TABS_V1.map((surface) => {
              const selected = surface.id === activeSurface;
              return (
                <button
                  key={surface.id}
                  ref={(element) => {
                    if (element) tabRefs.current.set(surface.id, element);
                    else tabRefs.current.delete(surface.id);
                  }}
                  id={`gradebook-tab-${surface.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`gradebook-panel-${surface.id}`}
                  tabIndex={selected ? 0 : -1}
                  className={`gradebook-area-tab ${selected ? 'gradebook-area-tab--selected' : ''}`}
                  onClick={() => activateSurface(surface.id)}
                  onKeyDown={(event) => handleTabKeyDown(surface.id, event)}
                >
                  {surface.label}
                </button>
              );
            })}
          </div>
        )}
        {/* Desempenho carries the year in its own header. */}
        {activeSurface === 'performance' ? null : <GradebookYearContextBanner failureOnly />}
      </div>

      <p className="sr-only" aria-live="polite">
        {GRADEBOOK_WORKSPACE_SURFACES.find((surface) => surface.id === activeSurface)?.label} ativa.
      </p>

      {GRADEBOOK_WORKSPACE_SURFACES.map((surface) => {
        if (!visitedSurfaces.has(surface.id)) return null;
        return (
          <WorkspaceSurfaceV1
            key={surface.id}
            surface={surface}
            active={surface.id === activeSurface}
            scopeKey={scope?.epoch}
            onLeave={leaveSurface}
          />
        );
      })}
    </section>
  );
}

/**
 * One area of the workspace. Memoized: an area kept mounted out of sight renders again only when
 * it is shown or hidden, not on every change of the workspace around it.
 */
const WorkspaceSurfaceV1 = memo(function WorkspaceSurfaceV1({
  surface,
  active,
  scopeKey,
  onLeave,
}: {
  readonly surface: GradebookWorkspaceSurfaceV1;
  readonly active: boolean;
  readonly scopeKey: number | undefined;
  readonly onLeave: () => void;
}) {
  return (
    <div
      id={`gradebook-panel-${surface.id}`}
      role={surface.id === 'importacao' ? undefined : 'tabpanel'}
      aria-labelledby={surface.id === 'importacao' ? undefined : `gradebook-tab-${surface.id}`}
      hidden={!active}
      className="min-w-0"
    >
      <LiveRefreshScopeV1 active={active}>
        <p className="sr-only">{surface.description}</p>
        {surface.id === 'importacao' ? (
          <NotesImportPanel />
        ) : (
          <GradebookSurfaceBoundary label={surface.label} onLeave={onLeave}>
            <Suspense fallback={<SurfaceLoading label={surface.label} />}>
              {(() => {
                const SurfaceComponent = SURFACE_COMPONENTS[surface.id];
                if (surface.id === 'performance')
                  return <PerformancePage key={scopeKey} isActive={active} />;
                if (surface.id === 'settings')
                  return <SettingsPage key={scopeKey} isActive={active} />;
                if (surface.id === 'onedrive')
                  return <OneDriveSyncPage key={scopeKey} isActive={active} />;
                return <SurfaceComponent key={scopeKey} />;
              })()}
            </Suspense>
          </GradebookSurfaceBoundary>
        )}
      </LiveRefreshScopeV1>
    </div>
  );
});
