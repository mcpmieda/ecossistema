import {
  ACCOUNTS_PATH_V1,
  type AccountMethodKindV1,
  type AccountMethodV1,
  type AccountsFailureStateV1,
  type AccountsRequestV1,
  type AccountsResponseV1,
  type AccountViewV1,
} from '../../shared/platform-accounts-v1';
import type { GroupsResponseV1 } from '../../shared/platform-groups-v1';
import { LOCK_FAILURE_TEXT_V1 } from './lock-client-v1';
import { callPlatformV1, knownRefusalV1 } from './platform-call-v1';

type CallOfV1<T> = T extends unknown ? Omit<T, 'contractVersion'> : never;
type AccountsCallV1 = CallOfV1<AccountsRequestV1>;
type AnswerOfV1<O> = Extract<
  AccountsResponseV1,
  | { operation: O }
  | (O extends 'set-enabled' | 'end-sessions' | 'delete' ? { operation: never } : never)
>;
type AccountsClientStateV1 = AccountsFailureStateV1 | 'session-ended';

export class AccountsClientErrorV1 extends Error {
  constructor(readonly state: AccountsClientStateV1) {
    super(state);
  }
}

/** Configurações › Contas: one call to the accounts API (#1744). */
export async function requestAccountsV1<C extends AccountsCallV1>(
  call: C,
  signal?: AbortSignal,
): Promise<AnswerOfV1<C['operation']>> {
  const answer = await callPlatformV1(ACCOUNTS_PATH_V1, call, signal);
  if (!answer.ok)
    throw new AccountsClientErrorV1(knownRefusalV1(ACCOUNTS_FAILURE_TEXT_V1, answer.state));
  return answer.body as AnswerOfV1<C['operation']>;
}

export const ACCOUNTS_FAILURE_TEXT_V1: Record<AccountsClientStateV1, string> = {
  ...LOCK_FAILURE_TEXT_V1,
  'not-connected': 'As contas ainda não foram ligadas.',
  'account-not-found': 'Esta conta não existe mais.',
  'own-account': 'Ninguém muda a própria conta por aqui.',
  'admin-account': 'Conta de administrador: só pode ser mudada no portal da Microsoft.',
  'last-admin': 'A Secretaria ficaria sem ninguém ativo.',
  'name-mismatch': 'O nome digitado não é o da conta.',
  'email-taken': 'Já existe uma conta com esse e-mail.',
  'email-refused': 'A Microsoft não aceitou esse e-mail.',
  'group-required': 'A conta precisa ficar em pelo menos um grupo.',
  'microsoft-refused':
    'A Microsoft recusou. Confira a chave, as permissões e o papel do app Contas.',
};
export const accountsFailureV1 = (error: unknown) =>
  ACCOUNTS_FAILURE_TEXT_V1[error instanceof AccountsClientErrorV1 ? error.state : 'unavailable'];

const METHOD_LABELS_V1: Record<AccountMethodKindV1, string> = {
  phone: 'Telefone',
  authenticator: 'Microsoft Authenticator',
  'code-app': 'Aplicativo de códigos',
  email: 'E-mail',
  passkey: 'Chave de acesso',
  windows: 'Windows Hello',
  other: 'Outro método',
};
export const methodTextV1 = ({ kind, ending }: AccountMethodV1) =>
  METHOD_LABELS_V1[kind] + (ending ? ` com final ${ending}` : '');

/** What of a change Microsoft did not do, to tell after it; null when it did all of it. */
export function undoneV1(done: AccountsResponseV1 | GroupsResponseV1): string | null {
  switch (done.operation) {
    case 'create': {
      const missed = [
        ...(done.licenceRefused
          ? ['A Microsoft não deu a licença. Confira se há A1 livre e tente em Editar.']
          : []),
        ...(done.notJoined.length > 0
          ? [`Não entrou em ${done.notJoined.join(', ')}. Confira em Grupos daqui a 5 minutos.`]
          : []),
      ];
      return missed.join(' ') || null;
    }
    case 'edit': {
      const missed = [
        ...done.notLeft.map((group) => `continua no grupo ${group}`),
        ...done.notJoined.map((group) => `não entrou no grupo ${group}`),
        ...(done.licenceRefused ? ['a Microsoft não deu a licença'] : []),
      ];
      return missed.length === 0 ? null : `Conta salva, mas ${missed.join(' e ')}.`;
    }
    case 'reset-mfa':
      return done.remaining.length === 0
        ? null
        : `A Microsoft não deixou tirar: ${done.remaining.map(methodTextV1).join(', ')}. Um administrador tira no portal do Entra, em Métodos de autenticação.`;
    default:
      return null;
  }
}

/** Text compared without accents and without case. */
export const plainTextV1 = (value: string) =>
  value
    .normalize('NFD')
    .replaceAll(/\p{Diacritic}/gu, '')
    .toLowerCase();

const JOINING_WORDS_V1 = new Set(['da', 'das', 'de', 'do', 'dos', 'e']);
/**
 * The e-mail proposed for a new account, as the school's are: `nome.sobrenome` at the domain most of
 * them have; with every surname when somebody already has the short one.
 */
export function proposedEmailV1(name: string, accounts: readonly AccountViewV1[]): string {
  const [first, ...others] = plainTextV1(name)
    .replaceAll(/[^a-z0-9\s]/gu, '')
    .split(/\s+/u)
    .filter((word) => word !== '' && !JOINING_WORDS_V1.has(word));
  if (!first) return '';
  const count = new Map<string, number>();
  for (const { email } of accounts) {
    const domain = email.split('@')[1]?.toLowerCase() ?? '';
    count.set(domain, (count.get(domain) ?? 0) + 1);
  }
  const [domain = ''] = [...count].sort((left, right) => right[1] - left[1])[0] ?? [];
  const taken = new Set(accounts.map(({ email }) => email.toLowerCase()));
  const short = [first, ...others.slice(-1)].join('.');
  const own = taken.has(`${short}@${domain}`) ? [first, ...others].join('.') : short;
  return `${own}@${domain}`;
}
