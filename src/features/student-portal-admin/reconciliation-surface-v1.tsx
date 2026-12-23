import { useState } from 'react';
import { Button } from '@heroui/react';
import { useGradebookYear } from '../../platform/gradebook-year-context';
import {
  reconciliationPendingLabelV1,
  useLaterPendingV1,
} from '../../platform/reconciliation-pending-v1';
import { allowDraftNavigationV1 } from '../../shared/forms/draft-navigation-v1';
import { ClassTabsV1 } from '../../shared/ui/class-tabs-v1';
import type { PortalClientErrorV1, PortalFetchV1 } from '../student-portal/shared/transport-v1';
import { AccountsErrorV1 } from './accounts/accounts-presentation-v1';
import { useClassOptionsV1 } from './accounts/class-filter-v1';
import { StudentReconciliationV1 } from './accounts/student-reconciliation-v1';
import type { PortalAdminIdentityV1 } from './shared/admin-identity-v1';
import {
  PortalAdminGateV1,
  panelCanWriteV1,
  usePanelClientsV1,
} from './shared/portal-admin-gate-v1';
import { reconciliationYearV1 } from './shared/reconciliation-client-v1';
import './shared/admin-page-v1.css';

/**
 * The Conciliação, a tab of the Importação: the Portal's session, the classes and the pending rows
 * of the Banco's year.
 */
export function ReconciliationSurfaceV1({
  fetcher,
  onLogin,
}: Readonly<{ fetcher?: PortalFetchV1; onLogin?: () => void }>) {
  const scope = useGradebookYear();
  // Without the years nothing says which one to open; the workspace shows why.
  if (scope?.year === null && (scope.loading || scope.failure)) return null;
  const first = reconciliationYearV1(null);
  if (scope?.year != null && scope.year < first)
    return <p>A Conciliação começa em {first}. Escolha outro ano no topo.</p>;
  return (
    <PortalAdminGateV1 title="Conciliação" fetcher={fetcher} onLogin={onLogin}>
      {(identity, onLost) => (
        <ReconciliationWorkspaceV1
          key={identity.identityKey + ':' + identity.capabilities.join(',')}
          year={reconciliationYearV1(scope?.year ?? null)}
          identity={identity}
          onLost={onLost}
          fetcher={fetcher}
        />
      )}
    </PortalAdminGateV1>
  );
}

function ReconciliationWorkspaceV1({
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
  const clients = usePanelClientsV1(year, onLost, fetcher);
  const { read: classRead, items: classItems } = useClassOptionsV1(clients.catalog);
  const [classId, setClassId] = useState<number | null>(null);
  const scope = useGradebookYear();
  const later = useLaterPendingV1();
  const canWrite = panelCanWriteV1(identity);
  return (
    <section className="pa-admin-page">
      <ClassTabsV1
        items={classItems}
        selectedId={classId}
        allLabel="Todas as turmas"
        onChange={(id) => {
          if (allowDraftNavigationV1()) setClassId(id);
        }}
      >
        {classRead.state.state === 'error' ? (
          <AccountsErrorV1
            error={classRead.state.error}
            canReload={classRead.canReload}
            onReload={classRead.reload}
          />
        ) : null}
        {!canWrite && (
          <p className="text-xs text-muted">
            <output className="contents">Somente leitura</output>
          </p>
        )}
        {later.map(({ academicYear, pending }) => (
          <div key={academicYear} className="mb-4 flex flex-wrap items-center gap-2 text-sm">
            <p>
              {reconciliationPendingLabelV1(pending)} para conferir em {academicYear}
            </p>
            <Button size="sm" variant="secondary" onPress={() => scope?.selectYear(academicYear)}>
              Abrir {academicYear}
            </Button>
          </div>
        ))}
        <StudentReconciliationV1
          client={clients.reconciliation}
          year={year}
          classId={classId}
          canWrite={canWrite}
        />
      </ClassTabsV1>
    </section>
  );
}
