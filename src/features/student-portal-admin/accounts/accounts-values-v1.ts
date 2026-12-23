import { schoolShortDateTimeTextV1 } from '../../../../shared/locale-format-v1';
import type { AdminAccountReadV2 } from '../../../../shared/student-portal-contracts/admin-read-v2';
import type { AdminCommandV1 } from '../../../../shared/student-portal-contracts/admin-v1';
import {
  SHIFT_LABELS_V1,
  type PolicyScopeV1,
  type ScopeV1,
} from '../../../../shared/student-portal-contracts/core-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import type { AccountsReadPageV2 } from './accounts-client-v2';

export type AccountActionV1 =
  'block' | 'unblock' | 'password-reset' | 'account-reset' | 'qr-regenerate';
export type AccountCommandV1 = Extract<
  AdminCommandV1,
  { operation: 'block' | 'password-reset' | 'account-reset' | 'qr-regenerate' }
>;
export const ACCOUNT_ACTIONS_V1: Record<AccountActionV1, { label: string; description: string }> = {
  block: {
    label: 'Bloquear acesso',
    description:
      'Aplica o bloqueio administrativo e revoga as sessões. Preserva o QR e a senha. Vale para todos os anos.',
  },
  unblock: {
    label: 'Desbloquear acesso',
    description:
      'Retira apenas o bloqueio administrativo. Não remove o bloqueio temporário por tentativas nem as restrições de calendário, matrícula ou acesso.',
  },
  'password-reset': {
    label: 'Redefinir senha',
    description:
      'Invalida a senha atual e revoga as sessões. O aluno precisará definir outra senha usando o mesmo QR e o ano de nascimento já cadastrado.',
  },
  'account-reset': {
    label: 'Resetar conta',
    description:
      'Invalida o QR e a senha atuais, gera outro QR e revoga as sessões. Volta ao primeiro acesso. Não muda nada do Banco de Notas.',
  },
  'qr-regenerate': {
    label: 'Mudar QR',
    description: 'Invalida o QR atual, gera outro e revoga as sessões. Preserva a senha.',
  },
};
/** The record's "Matrícula" fact in its school year, short. */
export function accountEnrolmentLabelV1(account: AdminAccountReadV2) {
  if (account.classId === null) return 'Sem turma';
  return account.eligibility === 'exit' ? 'Saiu da escola' : 'Vigente';
}
/** In a class this year: the student may have a card. */
const accountEnrolledV1 = (account: AdminAccountReadV2) =>
  account.classId !== null && account.eligibility === 'eligible';
/** With an account to act on: it is born with the first card. */
export const accountManageableV1 = (account: AdminAccountReadV2) =>
  account.state !== null && accountEnrolledV1(account);
export function accountStateLabelV1(account: AdminAccountReadV2) {
  if (account.state === null) return 'Sem cartão';
  return {
    active: 'Ativa',
    'pending-activation': 'Primeiro acesso',
    'reset-required': 'Redefinição pendente',
  }[account.state];
}
export function firstAccessLabelV1(account: AdminAccountReadV2) {
  return {
    ready: 'Pronto para o primeiro acesso',
    'birth-missing': 'Falta o ano de nascimento',
    'qr-missing': 'Emita o QR de acesso',
    'not-required': account.firstAccess.qrIssued
      ? 'Conta ativa com QR'
      : 'Conta ativa sem QR válido',
  }[account.firstAccess.state];
}
/** Who can get a card now; the first one opens the account. */
export const accountCredentialPreparableV1 = (account: AdminAccountReadV2) =>
  accountEnrolledV1(account) && account.firstAccess.state !== 'birth-missing';
export function accountCommandV1(
  account: AdminAccountReadV2,
  action: AccountActionV1,
): AccountCommandV1 {
  if (!accountManageableV1(account)) throw new PortalClientErrorV1('invalid-request');
  const base = {
    contractVersion: 1 as const,
    academicYear: account.link.academicYear,
    accountId: account.accountId,
    expectedVersion: account.version,
    idempotencyKey: crypto.randomUUID(),
    confirmed: true as const,
  };
  if (action === 'block' || action === 'unblock')
    return { ...base, operation: 'block', blocked: action === 'block' };
  return { ...base, operation: action };
}
export function accountPageMatchesV1(page: AccountsReadPageV2, scope: ScopeV1) {
  if (
    new Set(page.items.map((item) => item.accountId)).size !== page.items.length ||
    page.items.some((item) => {
      if (scope.kind === 'account') {
        return item.accountId !== scope.accountId;
      }
      if (scope.kind === 'class') {
        return item.classId !== scope.classId;
      }
      return false;
    })
  )
    throw new PortalClientErrorV1('invalid-response');
  return page;
}
export function lastAuthenticationLabelV1(at: string | null) {
  return at === null ? 'Nenhum em 12 meses' : schoolShortDateTimeTextV1(at);
}
export function accountAccessOriginV1(source: PolicyScopeV1 | null) {
  if (source === null) return 'Origem não resolvida';
  if (source.kind === 'school') {
    return `Escola · ${source.academicYear}`;
  }
  if (source.kind === 'class') {
    return 'Turma';
  }
  if (source.kind === 'shift') {
    return `Turno ${SHIFT_LABELS_V1[source.shift]}`;
  }
  return 'Individual';
}
/** Why the last action failed, and what to do next. */
export function failureText(conflict: boolean, protectedFailure: boolean, retryable: boolean) {
  if (conflict) return 'A conta mudou. Recarregue e revise uma nova ação.';
  if (protectedFailure)
    return 'A autorização administrativa terminou. Os dados da conta foram removidos.';
  return retryable
    ? 'Não foi possível confirmar a resposta. A ação pode ter sido concluída; repetir usa a mesma solicitação.'
    : 'A ação foi recusada. Recarregue antes de decidir novamente.';
}
