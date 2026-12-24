import { PanelScopeContextV1 } from './shared/panel-scope-v1';
import { PublicDemoControlV1 } from './settings/public-demo-control-v1';
import { AccountClosingPreviewV1 } from './accounts/account-closing-preview-v1';
import { useClassOptionsV1 } from './accounts/class-filter-v1';
import { AccountsErrorV1 } from './accounts/accounts-presentation-v1';
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ContextType,
  type ReactNode,
} from 'react';
import { allowDraftNavigationV1 } from '../../shared/forms/draft-navigation-v1';
import { useHistoryStepV1 } from '../../shared/ui/history-step-v1';
import { FIRST_PORTAL_YEAR_V1 } from '../../../shared/student-portal-contracts/core-v1';
import { useGradebookYear } from '../../platform/gradebook-year-context';
import { GradebookYearFailureV1 } from '../../platform/gradebook-year-provider';
import type { PolicyScopeV1, ScopeV1 } from '../../../shared/student-portal-contracts/core-v1';
import type { CustomizationRowV1 } from '../../../shared/student-portal-contracts/customizations-v1';
import { notifyLiveChangeV1 } from '../../shared/live-data/live-refresh-v1';
import type { CustomizationAreaV1 } from './settings/customization-values-v1';
import {
  portalSectionFromHash,
  studentPortalHref,
  type StudentPortalSection,
} from '../../platform/student-portal-module';
import type { AccountsViewV1 } from './overview/overview-dashboard-v1';
import type { createPortalAdminClientV1 } from './shared/admin-client-v1';
import type { ReconciliationClientV1 } from './shared/reconciliation-client-v1';
import type { PortalAdminIdentityV1 } from './shared/admin-identity-v1';
import {
  PortalAdminGateV1,
  panelCanWriteV1,
  usePanelClientsV1,
} from './shared/portal-admin-gate-v1';
import { useAccountQrHandoffV1 } from './shared/qr-handoff-v1';
import type {
  createPortalAdminReadClientV2,
  createPortalClassCatalogV2,
} from './accounts/accounts-client-v2';
import { AccountDetailV1, type AccountSlotsV1 } from './accounts/account-detail-v1';
import { PortalClientErrorV1, type PortalFetchV1 } from '../student-portal/shared/transport-v1';
import { AccountOpenContextV1 } from './shared/account-open-v1';
import './shared/admin-page-v1.css';
import { preloadedSectionV1, usePreloadedSectionsV1 } from '../../shared/ui/preloaded-section-v1';
import {
  claimPanelHashV1,
  panelAccountIdV1,
  panelClassIdV1,
  panelHashAccountIdV1,
  readPanelHashParamV1,
  writePanelHashParamsV1,
} from './shared/panel-hash-v1';
import { LiveRefreshScopeV1 } from '../../shared/live-data/live-refresh-scope-v1';
import { AreaErrorBoundaryV1 } from '../../shared/ui/area-error-boundary-v1';

const StudentAccountsV1 = preloadedSectionV1(() =>
  import('./accounts/student-accounts-v1').then((module) => module.StudentAccountsV1),
);
const StudentCredentialsV1 = preloadedSectionV1(() =>
  import('./credentials/student-credentials-v1').then((module) => module.StudentCredentialsV1),
);
const RemoveAccountsV1 = preloadedSectionV1(() =>
  import('./settings/remove-accounts-v1').then((module) => module.RemoveAccountsV1),
);
const StudentSessionsV1 = preloadedSectionV1(() =>
  import('./sessions/student-sessions-v1').then((module) => module.StudentSessionsV1),
);
const StudentAuditV1 = preloadedSectionV1(() =>
  import('./audit/student-audit-v1').then((module) => module.StudentAuditV1),
);
const StudentOverviewV1 = preloadedSectionV1(() =>
  import('./overview/student-overview-v1').then((module) => module.StudentOverviewV1),
);
const CustomizationTargetV1 = preloadedSectionV1(() =>
  import('./settings/customization-target-v1').then((module) => module.CustomizationTargetV1),
);
const PoliciesAreaV1 = preloadedSectionV1(() =>
  import('./settings/student-policies-v1').then((module) => module.PoliciesAreaV1),
);
const StudentPoliciesV1 = preloadedSectionV1(() =>
  import('./settings/student-policies-v1').then((module) => module.StudentPoliciesV1),
);
const PANEL_SECTIONS_V1 = [
  StudentOverviewV1,
  StudentAccountsV1,
  StudentPoliciesV1,
  StudentSessionsV1,
  StudentAuditV1,
  RemoveAccountsV1,
  StudentCredentialsV1,
  CustomizationTargetV1,
];
// The area in the address is the first one shown: ask for it at once, while the session is
// still being checked.
if (typeof window !== 'undefined') {
  const opened = portalSectionFromHash(window.location.hash);
  if (opened === 'accounts') StudentAccountsV1.preload();
  else if (opened === 'sessions') StudentSessionsV1.preload();
  else if (opened === 'audit') StudentAuditV1.preload();
  else if (opened === 'policies') PoliciesAreaV1.preload();
  else StudentOverviewV1.preload();
}
const sectionFallback = (
  <output className="block py-6 text-sm text-muted">Carregando área do Painel…</output>
);
/** What every area of the Painel do Aluno receives: the clients, the panel's scope and the rights. */
type PanelCommonV1 = {
  client: ReturnType<typeof createPortalAdminClientV1>;
  reader: ReturnType<typeof createPortalAdminReadClientV2>;
  reconciliation: ReconciliationClientV1;
  catalog: ReturnType<typeof createPortalClassCatalogV2>;
  scope: ScopeV1;
  scopeLabel: string;
  identityKey: string;
  canWrite: boolean;
  /** The Centro's own settings (the public demonstration) are the Secretaria's (#1530 A4). */
  platformSettings: boolean;
  onAuthorizationLost: (error: PortalClientErrorV1) => void;
};

/** The student record's own areas (birth year, card, sessions, closing, audit, settings), opened inside it. */
function accountSlotsV1(common: PanelCommonV1): AccountSlotsV1 {
  return {
    credentials: (context) => (
      <StudentCredentialsV1
        {...common}
        refreshKey={context.account.version}
        scope={context.scope}
        scopeLabel={context.account.name}
        canWrite={context.canWrite}
        regenerateQr={context.regenerateQr}
      />
    ),
    sessions: (context) => (
      <StudentSessionsV1
        {...common}
        scope={context.scope}
        scopeLabel={context.account.name}
        canWrite={context.canWrite}
      />
    ),
    closing: (context) => (
      <AccountClosingPreviewV1
        reader={common.reader}
        scope={context.scope}
        refreshKey={context.revision}
      />
    ),
    audit: (context) => (
      <StudentAuditV1
        {...common}
        scope={context.scope}
        scopeLabel={context.account.name}
        canWrite={context.canWrite}
      />
    ),
    settings: (context) => (
      <StudentPoliciesV1
        client={common.client}
        reader={common.reader}
        scope={context.scope}
        scopeLabel={context.account.name}
        canWrite={context.canWrite}
        onCommitted={context.refresh}
      />
    ),
  };
}

const customizationChanged = () => notifyLiveChangeV1('portal');
/**
 * Administrative Portal entry, on the school year chosen at the top: another year is another panel,
 * with nothing of the one before. Heavyweight sections load only when the selected route needs them.
 */
export function StudentPortalAdminPage({
  fetcher,
  onLogin,
}: Readonly<{
  fetcher?: PortalFetchV1;
  onLogin?: () => void;
}>) {
  const scope = useGradebookYear();
  const year = scope?.year ?? null;
  if (year !== null && year < FIRST_PORTAL_YEAR_V1)
    return <p>O Painel do Aluno começa em {FIRST_PORTAL_YEAR_V1}. Escolha outro ano no topo.</p>;
  return (
    <PortalAdminGateV1 title="Painel do Aluno" fetcher={fetcher} onLogin={onLogin}>
      {(identity, onLost) =>
        year === null ? (
          <>
            {scope?.loading ? (
              <p>
                <output className="contents">Carregando o ano letivo…</output>
              </p>
            ) : null}
            <GradebookYearFailureV1 />
          </>
        ) : (
          <PortalWorkspace
            key={[identity.identityKey, ...identity.capabilities, year].join(':')}
            year={year}
            identity={identity}
            onLost={onLost}
            fetcher={fetcher}
          />
        )
      }
    </PortalAdminGateV1>
  );
}
type ShiftKeyV1 = Extract<PolicyScopeV1, { kind: 'shift' }>['shift'];
const PANEL_SHIFTS_V1: readonly ShiftKeyV1[] = ['MATUTINO', 'VESPERTINO', 'NOTURNO'];
/** Class, shift and a record opened outside the accounts list, restored after a reload. */
function panelStateFromHashV1() {
  const shift = readPanelHashParamV1('turno');
  return {
    classId: panelClassIdV1(Number(readPanelHashParamV1('turma'))),
    shift: PANEL_SHIFTS_V1.find((item) => item === shift) ?? null,
    accountId: panelHashAccountIdV1('ficha'),
  };
}

/** The open area's content. */
function sectionContentV1({
  section,
  year,
  common,
  slots,
  onQr,
  accountsView,
  selectedShift,
  onShiftChange,
  onOpenCustomization,
  onOpenAccounts,
}: {
  section: StudentPortalSection;
  year: number;
  common: PanelCommonV1;
  slots: ReturnType<typeof accountSlotsV1>;
  onQr: ReturnType<typeof useAccountQrHandoffV1>['accept'];
  accountsView: AccountsViewV1;
  selectedShift: ShiftKeyV1 | null;
  onShiftChange: (shift: ShiftKeyV1 | null) => void;
  onOpenCustomization: (row: CustomizationRowV1, area: CustomizationAreaV1) => void;
  onOpenAccounts: (view: AccountsViewV1) => void;
}): ReactNode {
  const school: ScopeV1 = { kind: 'school', academicYear: year };
  switch (section) {
    case 'accounts':
      return <StudentAccountsV1 {...common} view={accountsView} slots={slots} onQr={onQr} />;
    case 'sessions':
      // Sessions are read for the whole school only.
      return <StudentSessionsV1 {...common} scope={school} scopeLabel="Toda a escola" />;
    case 'audit':
      return <StudentAuditV1 {...common} />;
    case 'policies':
      return (
        <PoliciesAreaV1
          client={common.client}
          reader={common.reader}
          canWrite={common.canWrite}
          selectedShift={selectedShift}
          onShiftChange={onShiftChange}
          onCommitted={customizationChanged}
          onOpenCustomization={onOpenCustomization}
          removals={
            common.scope.kind === 'school' && !selectedShift ? (
              <Suspense fallback={sectionFallback}>
                <RemoveAccountsV1
                  client={common.client}
                  reader={common.reader}
                  reconciliation={common.reconciliation}
                  academicYear={year}
                  canWrite={common.canWrite}
                  onCommitted={customizationChanged}
                />
              </Suspense>
            ) : null
          }
        />
      );
    default:
      // Every class at once from the school summary.
      return (
        <StudentOverviewV1
          {...common}
          academicYear={year}
          demo={
            <PublicDemoControlV1 canWrite={common.canWrite} controls={common.platformSettings} />
          }
          onOpenAccounts={onOpenAccounts}
          onOpenSessions={() => goToV1('sessions')}
        />
      );
  }
}
const goToV1 = (section: StudentPortalSection) => {
  if (allowDraftNavigationV1()) window.location.hash = studentPortalHref(section);
};

/** Keeps identity, scope and drafts mounted while section bundles are loaded on demand. */
function PortalWorkspace({
  year,
  identity,
  onLost,
  fetcher,
}: Readonly<{
  year: number;
  identity: PortalAdminIdentityV1;
  onLost: (error: PortalClientErrorV1) => void;
  fetcher?: PortalFetchV1;
}>) {
  const [section, setSection] = useState(() => portalSectionFromHash(window.location.hash));
  usePreloadedSectionsV1(PANEL_SECTIONS_V1);
  // A class kept in the address belongs to a year, as it belongs to who left it there.
  const panelAuthority = [identity.identityKey, identity.capabilities.join(','), year].join(':');
  const school = useMemo<ScopeV1>(() => ({ kind: 'school', academicYear: year }), [year]);
  const initialPanel = useMemo(() => {
    claimPanelHashV1(panelAuthority);
    return panelStateFromHashV1();
  }, [panelAuthority]);
  const [selectedClass, setSelectedClass] = useState<{ id: number; label: string } | null>(() =>
    initialPanel.classId === null ? null : { id: initialPanel.classId, label: '' },
  );
  const [selectedShift, setSelectedShift] = useState<ShiftKeyV1 | null>(initialPanel.shift);
  // What Alunos opens filtered by when reached from a number of the Visão geral, and only then.
  const [accountsView, setAccountsView] = useState<AccountsViewV1>({});
  const [customizationTarget, setCustomizationTarget] = useState<{
    row: CustomizationRowV1;
    area: CustomizationAreaV1;
  } | null>(null);
  const qr = useAccountQrHandoffV1();
  const [openedAccount, setOpenedAccount] = useState<{ id: string; parentScope: ScopeV1 } | null>(
    () =>
      initialPanel.accountId === null
        ? null
        : {
            id: initialPanel.accountId,
            parentScope:
              initialPanel.classId === null
                ? school
                : { kind: 'class', academicYear: year, classId: initialPanel.classId },
          },
  );
  useEffect(() => {
    const change = () => {
      const next = portalSectionFromHash(window.location.hash);
      setSection(next);
      if (next !== 'accounts') setAccountsView({});
      setOpenedAccount(null);
      setCustomizationTarget(null);
      qr.clear();
    };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, [qr.clear]);
  const clients = usePanelClientsV1(year, onLost, fetcher);
  const { read: classRead, items: classItems } = useClassOptionsV1(clients.catalog);
  // A class restored from the address takes its label from the catalog, or is dropped if gone.
  useEffect(() => {
    if (classRead.state.state !== 'ready' || !selectedClass || selectedClass.label) return;
    setSelectedClass(classRead.state.data.find((item) => item.id === selectedClass.id) ?? null);
  }, [classRead.state, selectedClass]);
  useEffect(() => {
    writePanelHashParamsV1({
      turma: selectedClass ? String(selectedClass.id) : null,
      turno: selectedShift,
      ficha: openedAccount?.id ?? null,
    });
  }, [section, selectedClass, selectedShift, openedAccount]);
  // The phone's back button returns to the class, shift and record shown before.
  useHistoryStepV1(
    `panel-scope:${year}`,
    { turma: selectedClass?.id ?? null, turno: selectedShift, ficha: openedAccount?.id ?? null },
    (restored) => {
      if (!allowDraftNavigationV1()) return false;
      setSelectedShift(restored.turno);
      setSelectedClass(
        restored.turma === null
          ? null
          : (classItems.find((item) => item.id === restored.turma) ?? {
              id: restored.turma,
              label: '',
            }),
      );
      setCustomizationTarget(null);
      setOpenedAccount(
        restored.ficha === null
          ? null
          : {
              id: restored.ficha,
              parentScope:
                restored.turma === null
                  ? school
                  : { kind: 'class', academicYear: year, classId: restored.turma },
            },
      );
      qr.clear();
    },
    (value) => {
      if (value === null || typeof value !== 'object') return null;
      const stored = value as Record<string, unknown>;
      return {
        turma: panelClassIdV1(stored.turma),
        turno: PANEL_SHIFTS_V1.find((item) => item === stored.turno) ?? null,
        ficha: panelAccountIdV1(stored.ficha),
      };
    },
  );
  const panelScope = useMemo(
    () => ({
      scope: selectedClass
        ? { kind: 'class' as const, academicYear: year, classId: selectedClass.id }
        : school,
      label: selectedClass ? selectedClass.label || 'Turma' : 'Escola',
    }),
    [school, year, selectedClass],
  );
  const common = useMemo<PanelCommonV1>(
    () => ({
      ...clients,
      scope: panelScope.scope,
      scopeLabel: panelScope.label,
      identityKey: identity.identityKey,
      canWrite: panelCanWriteV1(identity),
      platformSettings: identity.capabilities.includes('platform.settings.read'),
      onAuthorizationLost: onLost,
    }),
    [clients, identity, onLost, panelScope],
  );
  // Another class or shift: a record open in the one before must not reopen in the next list.
  const choose = (shift: ShiftKeyV1 | null, classId: number | null) => {
    if (!allowDraftNavigationV1()) return;
    writePanelHashParamsV1({ aluno: null });
    setSelectedShift(shift);
    setSelectedClass(classItems.find((item) => item.id === classId) ?? null);
    setCustomizationTarget(null);
    setOpenedAccount(null);
    qr.clear();
  };
  const openCustomization = useCallback((row: CustomizationRowV1, area: CustomizationAreaV1) => {
    if (allowDraftNavigationV1()) setCustomizationTarget({ row, area });
  }, []);
  const closeCustomization = () => {
    setCustomizationTarget(null);
    customizationChanged();
  };
  const slots = useMemo(() => accountSlotsV1(common), [common]);
  const openAccount = useMemo<ContextType<typeof AccountOpenContextV1>>(
    () =>
      (id, parentScope = common.scope) => {
        setCustomizationTarget(null);
        setOpenedAccount({ id, parentScope });
      },
    [common.scope],
  );
  const content = sectionContentV1({
    section,
    year,
    common,
    slots,
    onQr: qr.accept,
    accountsView,
    selectedShift,
    onShiftChange: (shift) => choose(shift, null),
    onOpenCustomization: openCustomization,
    onOpenAccounts: (view) => {
      setAccountsView(view);
      goToV1('accounts');
    },
  });
  return (
    <AccountOpenContextV1.Provider value={openAccount}>
      <PanelScopeContextV1.Provider
        value={{
          ...panelScope,
          canWrite: common.canWrite,
          classes: classItems,
          chooseClass: (id) => choose(null, id),
        }}
      >
        <section className="pa-admin-page">
          <h1 className="sr-only">Painel do Aluno</h1>
          {section !== 'sessions' && classRead.state.state === 'error' ? (
            <AccountsErrorV1
              error={classRead.state.error}
              canReload={classRead.canReload}
              onReload={classRead.reload}
            />
          ) : null}
          <Suspense fallback={sectionFallback}>
            <LiveRefreshScopeV1 active={!customizationTarget && !openedAccount}>
              <div key={section}>
                <AreaErrorBoundaryV1 label="Área do Painel">{content}</AreaErrorBoundaryV1>
              </div>
            </LiveRefreshScopeV1>
          </Suspense>
          {customizationTarget ? (
            <Suspense fallback={sectionFallback}>
              <CustomizationTargetV1
                key={customizationTarget.row.id + ':' + customizationTarget.area}
                row={customizationTarget.row}
                area={customizationTarget.area}
                client={clients.client}
                reader={clients.reader}
                canWrite={common.canWrite}
                slots={slots}
                onClose={closeCustomization}
                onChanged={customizationChanged}
                onAuthorizationLost={onLost}
                onQr={qr.accept}
              />
            </Suspense>
          ) : null}
          {openedAccount && (
            <AccountDetailV1
              accountId={openedAccount.id}
              parentScope={openedAccount.parentScope}
              reader={clients.reader}
              client={clients.client}
              canWrite={common.canWrite}
              slots={slots}
              onQr={qr.accept}
              onChanged={customizationChanged}
              onAuthorizationLost={onLost}
              onClose={() => {
                setOpenedAccount(null);
                qr.clear();
              }}
            />
          )}
          {qr.dialog}
        </section>
      </PanelScopeContextV1.Provider>
    </AccountOpenContextV1.Provider>
  );
}
