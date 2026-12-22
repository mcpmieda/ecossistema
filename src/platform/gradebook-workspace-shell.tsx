import { allowDraftNavigationV1 } from '../shared/forms/draft-navigation-v1';
import { LiveRefreshScopeV1 } from '../shared/live-data/live-refresh-scope-v1';
import {
  Component,
  memo,
  Suspense,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Alert, Button, Surface } from '@heroui/react';
import { SchoolCoinV1 } from '../shared/brand/school-coin-v1';
import { GradebookYearContextBanner, GradebookYearProvider } from './gradebook-year-provider';
import { useGradebookYear } from './gradebook-year-context';
import { NotesImportPanel } from '../features/gradebook/import/import-panel';
import { preloadedSectionV1, usePreloadedSectionsV1 } from '../shared/ui/preloaded-section-v1';
import { shouldReloadFailedModuleV1 } from '../shared/live-data/route-load-failure-v1';
import { usePlatformCapabilitiesV1 } from './capabilities-context-v1';
import { notesSectionCapabilityV1 } from './notes-module';

export const GRADEBOOK_WORKSPACE_SURFACES = [
  { id: 'importacao', label: 'Importação' },
  { id: 'performance', label: 'Desempenho' },
  { id: 'records', label: 'Boletim e ficha' },
  { id: 'registrations', label: 'Cadastros' },
  { id: 'council', label: 'Conselho' },
  { id: 'audit', label: 'Auditoria' },
  { id: 'onedrive', label: 'OneDrive' },
  { id: 'reconciliation', label: 'Conciliação' },
  { id: 'settings', label: 'Configurações' },
] as const;

type GradebookWorkspaceSurfaceV1 = (typeof GRADEBOOK_WORKSPACE_SURFACES)[number];
type GradebookWorkspaceSurfaceId = GradebookWorkspaceSurfaceV1['id'];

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
  import('../features/gradebook/audit-workspace/relational-current-audit-page-v2').then(
    (module) => module.RelationalCurrentAuditPageV2,
  ),
);

const PerformancePage = preloadedSectionV1<{ isActive?: boolean }>(() =>
  import('../features/gradebook/performance/relational-performance-page-v2').then(
    (module) => module.RelationalPerformancePageV2,
  ),
);

const RecordsPage = preloadedSectionV1<{ isActive?: boolean }>(() =>
  import('../features/gradebook/records/student-records-page-v1').then(
    (module) => module.StudentRecordsPageV1,
  ),
);

const CouncilWorkspaceSurface = preloadedSectionV1(() =>
  import('../features/gradebook/council/relational-council-page-v3').then(
    (module) => module.RelationalCouncilPageV3,
  ),
);

const RegistrationsPage = preloadedSectionV1<{ isActive?: boolean }>(() =>
  import('../features/gradebook/registrations/registrations-page-v1').then(
    (module) => module.RegistrationsPageV1,
  ),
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

/** Every area besides the Importação, by its id: the one place an area is registered. */
const SURFACE_SECTIONS_V1 = {
  audit: GradebookAuditSurface,
  performance: PerformancePage,
  records: RecordsPage,
  council: CouncilWorkspaceSurface,
  registrations: RegistrationsPage,
  settings: SettingsPage,
  onedrive: OneDriveSyncPage,
  reconciliation: ReconciliationSurface,
} as const satisfies Record<Exclude<GradebookWorkspaceSurfaceId, 'importacao'>, unknown>;

// The area in the address is the first one shown: ask for it at once.
if (typeof window !== 'undefined') {
  const opened = workspaceSurfaceFromHash();
  if (opened !== 'importacao') SURFACE_SECTIONS_V1[opened].preload();
}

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
      if (allowDraftNavigationV1() && shouldReloadFailedModuleV1(error, window.history, Date.now()))
        window.location.reload();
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
        <SchoolCoinV1 className="w-5" />
        Carregando {label}…
      </div>
    </Surface>
  );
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
  const capabilities = usePlatformCapabilitiesV1();
  // Only the areas this person may open come down while the browser is idle (#1513).
  const preloadable = useMemo(
    () =>
      Object.entries(SURFACE_SECTIONS_V1)
        .filter(
          ([id]) => capabilities === null || capabilities.includes(notesSectionCapabilityV1(id)),
        )
        .map(([, section]) => section),
    [capabilities],
  );
  usePreloadedSectionsV1(preloadable);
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

  return (
    <section
      aria-labelledby="gradebook-workspace-heading"
      className="gradebook-workspace grid min-w-0 grid-cols-1 gap-4"
    >
      <h2 id="gradebook-workspace-heading" className="sr-only">
        {activeSurface === 'importacao' ? 'Importação' : 'Banco de notas'}
      </h2>
      {/* The areas are chosen in the top bar; this row keeps the year warning. */}
      <div className="gradebook-area-nav">
        {/* Desempenho carries the year in its own header; the Conciliação, which has none, here. */}
        {activeSurface === 'performance' ? null : (
          <GradebookYearContextBanner failureOnly={activeSurface !== 'reconciliation'} />
        )}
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
    <section
      aria-label={surface.id === 'importacao' ? undefined : surface.label}
      hidden={!active}
      className="min-w-0"
    >
      <LiveRefreshScopeV1 active={active}>
        {surface.id === 'importacao' ? (
          <NotesImportPanel />
        ) : (
          <GradebookSurfaceBoundary label={surface.label} onLeave={onLeave}>
            <Suspense fallback={<SurfaceLoading label={surface.label} />}>
              {(() => {
                if (surface.id === 'performance')
                  return <PerformancePage key={scopeKey} isActive={active} />;
                if (surface.id === 'records')
                  return <RecordsPage key={scopeKey} isActive={active} />;
                if (surface.id === 'registrations')
                  return <RegistrationsPage key={scopeKey} isActive={active} />;
                if (surface.id === 'settings')
                  return <SettingsPage key={scopeKey} isActive={active} />;
                if (surface.id === 'onedrive')
                  return <OneDriveSyncPage key={scopeKey} isActive={active} />;
                const SurfaceComponent = SURFACE_SECTIONS_V1[surface.id];
                return <SurfaceComponent key={scopeKey} />;
              })()}
            </Suspense>
          </GradebookSurfaceBoundary>
        )}
      </LiveRefreshScopeV1>
    </section>
  );
});
