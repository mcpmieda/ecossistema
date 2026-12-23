import type { ReactNode } from 'react';
import { Button, Chip } from '@heroui/react';
import type { AdminAccountReadV2 } from '../../../../shared/student-portal-contracts/admin-read-v2';
import type { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import { StudentAvatarV1 } from '../shared/student-avatar-v1';
import { accountStateLabelV1 } from './accounts-values-v1';

const STATE_COLORS_V1 = {
  active: 'success',
  'pending-activation': 'warning',
  'reset-required': 'warning',
} as const;

export function AccountIdentityV1({
  account,
  detail = false,
  birth,
}: Readonly<{ account: AdminAccountReadV2; detail?: boolean; birth?: ReactNode }>) {
  const name = account.name || 'Nome indisponível';
  return (
    <div
      className={detail ? 'pa-account-identity pa-account-identity--detail' : 'pa-account-identity'}
    >
      <StudentAvatarV1
        academicYear={account.link.academicYear}
        id={account.accountId}
        detail={detail}
      />
      <div>
        <strong>{name}</strong>
        {birth}
        <span>{account.classLabel || `Sem turma em ${account.link.academicYear}`}</span>
      </div>
    </div>
  );
}
export function AccountStatusV1({ account }: Readonly<{ account: AdminAccountReadV2 }>) {
  return (
    <div className="pa-account-tags">
      <Chip
        size="sm"
        color={account.state === null ? 'default' : STATE_COLORS_V1[account.state]}
        variant="soft"
      >
        {accountStateLabelV1(account)}
      </Chip>
      {account.blocked && (
        <Chip size="sm" color="danger" variant="soft">
          Bloqueado
        </Chip>
      )}
    </div>
  );
}
export function AccountsErrorV1({
  error,
  onReload,
  canReload = true,
}: Readonly<{
  error: PortalClientErrorV1;
  onReload: () => void;
  canReload?: boolean;
}>) {
  let message:
    | 'Sessão administrativa expirada. Entre novamente.'
    | 'Sem permissão para esta consulta.'
    | 'Os dados mudaram. Recarregue antes de continuar.'
    | 'A consulta ou a página expirou. Volte à primeira página ou recarregue.'
    | 'Limite temporário. Aguarde para consultar novamente.'
    | 'Consulta indisponível. Tente novamente.';
  if (error.state === 'unauthenticated') {
    message = 'Sessão administrativa expirada. Entre novamente.';
  } else if (error.state === 'forbidden') {
    message = 'Sem permissão para esta consulta.';
  } else if (error.state === 'conflict') {
    message = 'Os dados mudaram. Recarregue antes de continuar.';
  } else if (error.state === 'invalid-request') {
    message = 'A consulta ou a página expirou. Volte à primeira página ou recarregue.';
  } else if (error.state === 'rate-limited') {
    message = 'Limite temporário. Aguarde para consultar novamente.';
  } else {
    message = 'Consulta indisponível. Tente novamente.';
  }
  return (
    <div role="alert" className="pa-account-notice">
      <p>{message}</p>
      <Button variant="secondary" isDisabled={!canReload} onPress={onReload}>
        Tentar novamente
      </Button>
    </div>
  );
}
