import {
  Clock3,
  KeyRound,
  LockKeyhole,
  LockKeyholeOpen,
  QrCode,
  UserCheck,
  type LucideIcon,
} from 'lucide-react';
import type { AdminAccountReadV2 } from '../../../../shared/student-portal-contracts/admin-read-v2';
import type { DeskToneV1 } from '../../../shared/ui/desk-v1';

/** Where an account stands: every student is in one of the four, and only one. */
export const ACCOUNT_STATES_V1 = [
  { id: 'active', label: 'Ativa', tone: 'success', icon: UserCheck },
  { id: 'pending-activation', label: 'Primeiro acesso', tone: 'warning', icon: Clock3 },
  { id: 'reset-required', label: 'Redefinição pendente', tone: 'accent', icon: KeyRound },
  { id: 'no-card', label: 'Sem cartão', tone: 'neutral', icon: QrCode },
] as const satisfies readonly {
  id: NonNullable<AdminAccountReadV2['state']> | 'no-card';
  label: string;
  tone: DeskToneV1;
  icon: LucideIcon;
}[];
export const accountStateV1 = (account: Pick<AdminAccountReadV2, 'state'>) =>
  ACCOUNT_STATES_V1.find((item) => item.id === (account.state ?? 'no-card'))!;

const ACCOUNT_BLOCKS_V1 = [
  { id: 'blocked', label: 'Bloqueadas', icon: LockKeyhole },
  { id: 'unblocked', label: 'Sem bloqueio', icon: LockKeyholeOpen },
] as const;
const blockIdV1 = (account: AdminAccountReadV2) => (account.blocked ? 'blocked' : 'unblocked');

type AccountCountsV1 = ReadonlyMap<string, number>;
const optionsV1 = (
  items: readonly { id: string; label: string; icon: LucideIcon }[],
  counts: AccountCountsV1 | null,
) =>
  items.map(({ id, label, icon: Icon }) => ({
    id,
    label,
    icon: <Icon size={13} aria-hidden />,
    count: counts ? (counts.get(id) ?? 0) : undefined,
  }));
/** The filters of the list, each with how many accounts it finds once the whole list is read. */
export const accountStateOptionsV1 = (counts: AccountCountsV1 | null) =>
  optionsV1(ACCOUNT_STATES_V1, counts);
export const accountBlockOptionsV1 = (counts: AccountCountsV1 | null) =>
  optionsV1(ACCOUNT_BLOCKS_V1, counts);

/** Empty selection means unrestricted. Multiple values are OR within each group, AND across groups. */
export function matchesAccountFiltersV1(
  account: AdminAccountReadV2,
  states: ReadonlySet<string>,
  blocks: ReadonlySet<string>,
) {
  return (
    (!states.size || states.has(accountStateV1(account).id)) &&
    (!blocks.size || blocks.has(blockIdV1(account)))
  );
}
export function countAccountFiltersV1(accounts: readonly AdminAccountReadV2[]): AccountCountsV1 {
  const counts = new Map<string, number>();
  for (const account of accounts)
    for (const id of [accountStateV1(account).id, blockIdV1(account)])
      counts.set(id, (counts.get(id) ?? 0) + 1);
  return counts;
}
