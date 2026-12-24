import { useState } from 'react';
import { CalendarX, ListChecks, Users } from 'lucide-react';
import { useGradebookYear } from '../../platform/gradebook-year-context';
import { allowDraftNavigationV1 } from '../../shared/forms/draft-navigation-v1';
import {
  DeskCardV1,
  DeskChoiceV1,
  DeskEmptyV1,
  DeskGroupV1,
  DeskPanelV1,
  DeskV1,
} from '../../shared/ui/desk-v1';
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
 * of the Banco's year. Another year starts it again: neither its classes nor its rows are the same.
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
    return (
      <DeskV1
        panel={<DeskPanelV1 icon={Users} title="Conciliação" note={`Escola · ${scope.year}`} />}
      >
        <DeskCardV1 icon={ListChecks} title="Pendências">
          <DeskEmptyV1 icon={CalendarX}>
            A Conciliação começa em {first}. Escolha outro ano no topo.
          </DeskEmptyV1>
        </DeskCardV1>
      </DeskV1>
    );
  const year = reconciliationYearV1(scope?.year ?? null);
  return (
    <PortalAdminGateV1 title="Conciliação" fetcher={fetcher} onLogin={onLogin}>
      {(identity, onLost) => (
        <ReconciliationWorkspaceV1
          key={`${year}:${identity.identityKey}:${identity.capabilities.join(',')}`}
          year={year}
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
  const { read: classRead, items: classItems, waiting } = useClassOptionsV1(clients.catalog);
  const [classId, setClassId] = useState<number | null>(null);
  return (
    <section className="pa-admin-page">
      <h1 className="sr-only">Conciliação</h1>
      <StudentReconciliationV1
        client={clients.reconciliation}
        year={year}
        classId={classId}
        about={classItems.find((item) => item.id === classId)?.label}
        canWrite={panelCanWriteV1(identity)}
      >
        {classRead.state.state === 'error' ? (
          <AccountsErrorV1
            error={classRead.state.error}
            canReload={classRead.canReload}
            onReload={classRead.reload}
          />
        ) : (
          <DeskGroupV1 columns={4} look="pills" waiting={waiting}>
            <DeskChoiceV1
              label="Turmas"
              items={[
                { id: 'all', label: 'Todas as turmas', wide: 'line' },
                ...classItems.map((item) => ({ id: String(item.id), label: item.label })),
              ]}
              value={classId === null ? 'all' : String(classId)}
              onChange={(id) => {
                if (allowDraftNavigationV1()) setClassId(id === 'all' ? null : Number(id));
              }}
            />
          </DeskGroupV1>
        )}
      </StudentReconciliationV1>
    </section>
  );
}
