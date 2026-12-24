import { DoorOpen, IdCard, MonitorSmartphone, ShieldAlert, UserRoundCheck } from 'lucide-react';
import type { AdminReadResponseV2 } from '../../../../shared/student-portal-contracts/admin-read-v2';
import { DeskCardV1, DeskRingV1, DeskStatV1, DeskStatsV1 } from '../../../shared/ui/desk-v1';
import { ACCOUNT_STATES_V1 } from '../accounts/account-filters-v1';

export type OverviewCountsV1 = Extract<AdminReadResponseV2, { state: 'overview' }>['counts'];
/** What the Alunos area opens filtered by, when its number here is chosen. */
export type AccountsViewV1 = Readonly<{ state?: string; block?: string }>;

const STATE_COUNTS_V1 = {
  active: 'active',
  'pending-activation': 'pendingActivation',
  'reset-required': 'resetRequired',
  'no-card': 'withoutCard',
} as const satisfies Record<(typeof ACCOUNT_STATES_V1)[number]['id'], keyof OverviewCountsV1>;
/** How many accounts are in each state; together they are every student. */
export const accountStateCountsV1 = (counts: OverviewCountsV1 | null) =>
  ACCOUNT_STATES_V1.map((state) => ({ ...state, value: counts?.[STATE_COUNTS_V1[state.id]] ?? 0 }));

const PERCENT_V1 = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 0 });
const shareOfV1 = (part: number, whole: number) => (whole > 0 ? part / whole : 0);
const numberV1 = (value: number) => value.toLocaleString('pt-BR');

/** The accounts of the school or of one class: only the server's own counts, no trend and no
 * estimate. `counts` is null while they are read: the numbers change in place. */
export function OverviewDashboardV1({
  counts,
  reading,
  onOpenAccounts,
  onOpenSessions,
}: Readonly<{
  counts: OverviewCountsV1 | null;
  reading: boolean;
  onOpenAccounts?: (view: AccountsViewV1) => void;
  onOpenSessions?: () => void;
}>) {
  const total = counts?.accounts ?? 0;
  const figure = (value: number | undefined) => (value === undefined ? '—' : numberV1(value));
  const open = (view: AccountsViewV1) => onOpenAccounts && (() => onOpenAccounts(view));
  const states = accountStateCountsV1(counts);
  return (
    <>
      <DeskCardV1
        icon={IdCard}
        title="Contas dos alunos"
        count={counts ? numberV1(total) : null}
        reading={reading}
      >
        <div className="pa-overview-accounts">
          <DeskRingV1 parts={states}>
            <strong>
              {counts && total > 0 ? PERCENT_V1.format(shareOfV1(counts.active, total)) : '—'}
            </strong>
            <span>ativadas</span>
          </DeskRingV1>
          <DeskStatsV1 label="Situação das contas">
            {states.map(({ id, label, tone, icon, value }) => (
              <DeskStatV1
                key={id}
                icon={icon}
                tone={tone}
                label={label}
                value={figure(counts ? value : undefined)}
                note={counts ? PERCENT_V1.format(shareOfV1(value, total)) : undefined}
                share={shareOfV1(value, total)}
                onOpen={open({ state: id })}
              />
            ))}
          </DeskStatsV1>
        </div>
      </DeskCardV1>
      <div className="pa-overview-now">
        <DeskStatsV1 label="Acesso ao Portal">
          <DeskStatV1
            icon={UserRoundCheck}
            tone="success"
            label="Podem entrar agora"
            value={figure(counts?.accessPermitted)}
            note={counts ? `de ${numberV1(total)}` : undefined}
          />
          <DeskStatV1
            icon={DoorOpen}
            label="Acesso ativado"
            value={figure(counts?.accessEnabled)}
            note={counts ? `de ${numberV1(total)}` : undefined}
          />
          <DeskStatV1
            icon={MonitorSmartphone}
            label="Sessões ativas"
            value={figure(counts?.validSessions)}
            onOpen={onOpenSessions}
          />
          <DeskStatV1
            icon={ShieldAlert}
            tone="danger"
            label="Bloqueadas"
            value={figure(counts?.blocked)}
            onOpen={open({ block: 'blocked' })}
          />
        </DeskStatsV1>
      </div>
    </>
  );
}
