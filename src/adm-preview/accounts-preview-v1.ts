import {
  ACCOUNT_SIGN_IN_OPERATIONS_V1,
  REDONE_METHODS_V1,
  type AccountChangeV1,
  type AccountJobTitleV1,
  type AccountMethodV1,
  type AccountsRequestV1,
  type AccountsResponseV1,
  type AccountViewV1,
  type DeletedAccountV1,
} from '../../shared/platform-accounts-v1';
import { cargoKeyV1 } from '../../shared/platform-groups-v1';

/** Synthetic accounts for the local preview of Configurações › Contas; no real person. */
const SECRETARIA = '10000000-0000-4000-8000-000000000001';
const jobTitles: AccountJobTitleV1[] = [
  { title: 'aluno', groupId: '10000000-0000-4000-8000-000000000003', role: 'ALUNO' },
  { title: 'coordenador pedagógico', groupId: SECRETARIA, role: 'ADMINISTRADOR' },
  { title: 'equipe de apoio', groupId: '10000000-0000-4000-8000-000000000004', role: 'APOIO' },
  { title: 'professor', groupId: '10000000-0000-4000-8000-000000000002', role: 'PROFESSOR' },
  { title: 'secretaria', groupId: SECRETARIA, role: 'ADMINISTRADOR' },
];
const GROUP_NAMES = new Map([
  [SECRETARIA, 'GRUPO DA SECRETARIA'],
  ['10000000-0000-4000-8000-000000000002', 'PROFESSORES'],
  ['10000000-0000-4000-8000-000000000003', 'ALUNOS'],
  ['10000000-0000-4000-8000-000000000004', 'EQUIPE DE APOIO'],
]);
const groupsOf = (jobTitle: string | null) =>
  jobTitles
    .filter(({ title }) => cargoKeyV1(title) === cargoKeyV1(jobTitle ?? ''))
    .map(({ groupId }) => ({ id: groupId, name: GROUP_NAMES.get(groupId)! }));

let nextId = 1;
const person = (
  name: string,
  jobTitle: string | null,
  more: Partial<AccountViewV1> = {},
): AccountViewV1 => ({
  id: `40000000-0000-4000-8000-${String(nextId++).padStart(12, '0')}`,
  name,
  email: `${name
    .normalize('NFD')
    .replaceAll(/[̀-ͯ]/gu, '')
    .toLowerCase()
    .replaceAll(' ', '.')}@escola.example`,
  jobTitle,
  department: null,
  enabled: true,
  licensed: true,
  locked: null,
  titleGroups: groupsOf(jobTitle),
  ...more,
});
let accounts: AccountViewV1[] = [
  person('Administração Sintética', 'administrador global', { locked: 'admin' }),
  person('Ana Exemplo', 'secretaria'),
  person('Bruno Fictício', 'professor', { department: 'Matemática' }),
  person('Carla Sintética', 'professor', { department: 'Ciências' }),
  person('Davi Modelo', 'equipe de apoio'),
  person('Elisa Teste', 'professor', { enabled: false }),
  person('Fábio Amostra', null, { licensed: false }),
  person('Preview Local', 'secretaria', { locked: 'self' }),
];
let deleted: DeletedAccountV1[] = [
  {
    id: '40000000-0000-4000-8000-000000000099',
    name: 'Gabriel Exemplo',
    email: 'gabriel.exemplo@escola.example',
    jobTitle: 'professor',
    deletedAt: new Date(Date.now() - 12 * 86_400_000).toISOString(),
  },
];
const methods = new Map<string, AccountMethodV1[]>(
  accounts.map(({ id }) => [
    id,
    [
      { kind: 'phone', ending: '88' },
      { kind: 'authenticator', ending: null },
      { kind: 'email', ending: null },
    ],
  ]),
);
/** The person whose phone Microsoft does not let go, to see what the screen says then. */
const STUBBORN = accounts.find(({ name }) => name === 'Carla Sintética')!.id;
const changes: AccountChangeV1[] = [];
let signedInUntil = 0;

/** `?contas=desligadas` in the address shows the screen before the Contas app exists. */
const connected = () => new URLSearchParams(window.location.search).get('contas') !== 'desligadas';

type PreviewReplyV1 = { status: number; value: object };
const ok = (value: DistributiveOmit<AccountsResponseV1, 'contractVersion' | 'state'>) => ({
  status: 200,
  value: { contractVersion: 1, state: 'ok', ...value },
});
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
const refuse = (status: number, state: string) => ({
  status,
  value: { contractVersion: 1, state },
});
const record = (change: Pick<AccountChangeV1, 'action' | 'account'> & Partial<AccountChangeV1>) =>
  changes.unshift({
    at: new Date().toISOString(),
    actor: 'Administração sintética',
    detail: null,
    outcome: 'done',
    ...change,
  });
/** Not a password of anything: the preview has no Microsoft behind it. */
const samplePassword = () =>
  Array.from({ length: 3 }, () => crypto.randomUUID().slice(0, 4)).join('-');

function changeV1(
  input: Extract<AccountsRequestV1, { accountId: string }>,
  account: AccountViewV1,
): PreviewReplyV1 {
  const put = (next: Partial<AccountViewV1>) => {
    const changed = { ...account, ...next };
    accounts = accounts.map((item) => (item.id === account.id ? changed : item));
    return changed;
  };
  switch (input.operation) {
    case 'methods':
      return ok({ operation: 'methods', methods: methods.get(account.id) ?? [] });
    case 'edit': {
      const {
        name = account.name,
        jobTitle: typed = account.jobTitle ?? '',
        department = account.department ?? '',
      } = input;
      const jobTitle = typed || null;
      const titleChanged = cargoKeyV1(typed) !== cargoKeyV1(account.jobTitle ?? '');
      if (titleChanged && leadsToAdmin(typed) && !input.confirmAdmin)
        return refuse(409, 'admin-confirmation');
      record({
        action: 'edit',
        account: account.email,
        detail: titleChanged
          ? `${account.jobTitle ?? 'sem cargo'} → ${jobTitle ?? 'sem cargo'}`
          : null,
      });
      return ok({
        operation: 'edit',
        account: put({
          name,
          jobTitle,
          department: department || null,
          licensed: account.licensed || input.licence !== null,
          titleGroups: groupsOf(jobTitle),
        }),
        notLeft: [],
      });
    }
    case 'set-enabled':
      put({ enabled: input.enabled });
      record({ action: input.enabled ? 'enable' : 'disable', account: account.email });
      return ok({ operation: 'set-enabled' });
    case 'reset-password':
      record({ action: 'reset-password', account: account.email });
      return ok({ operation: 'reset-password', password: samplePassword() });
    case 'end-sessions':
      record({ action: 'end-sessions', account: account.email });
      return ok({ operation: 'end-sessions' });
    case 'reset-mfa': {
      const kept = (methods.get(account.id) ?? []).filter(
        ({ kind }) =>
          !REDONE_METHODS_V1.includes(kind) || (account.id === STUBBORN && kind === 'phone'),
      );
      methods.set(account.id, kept);
      const remaining = kept.filter(({ kind }) => REDONE_METHODS_V1.includes(kind));
      record({
        action: 'reset-mfa',
        account: account.email,
        outcome: remaining.length > 0 ? 'partial' : 'done',
      });
      return ok({ operation: 'reset-mfa', remaining });
    }
    case 'delete':
      if (input.confirmName !== account.name) return refuse(400, 'name-mismatch');
      accounts = accounts.filter(({ id }) => id !== account.id);
      deleted = [{ ...account, deletedAt: new Date().toISOString() }, ...deleted];
      record({ action: 'delete', account: account.email });
      return ok({ operation: 'delete' });
    case 'restore':
      return refuse(404, 'account-not-found');
  }
}
const leadsToAdmin = (jobTitle: string) => groupsOf(jobTitle).some(({ id }) => id === SECRETARIA);

function restoreV1(accountId: string): PreviewReplyV1 {
  const found = deleted.find(({ id }) => id === accountId);
  if (!found) return refuse(404, 'account-not-found');
  deleted = deleted.filter((item) => item !== found);
  const account = person(found.name, found.jobTitle, { id: found.id, email: found.email });
  accounts = [...accounts, account];
  record({ action: 'restore', account: account.email });
  return ok({ operation: 'restore', account });
}

function createV1(input: Extract<AccountsRequestV1, { operation: 'create' }>): PreviewReplyV1 {
  if (accounts.some(({ email }) => email === input.email)) return refuse(409, 'email-taken');
  if (leadsToAdmin(input.jobTitle) && !input.confirmAdmin) return refuse(409, 'admin-confirmation');
  const account = person(input.name, input.jobTitle || null, {
    email: input.email,
    department: input.department || null,
    licensed: input.licence !== null,
    // The flow puts the person in the group minutes later.
    titleGroups: [],
  });
  accounts = [...accounts, account];
  record({ action: 'create', account: account.email, detail: account.jobTitle });
  return ok({ operation: 'create', account, password: samplePassword() });
}

/** The answer of POST /api/platform/accounts in the preview, with its status. */
export function previewAccountsV1(body: string): PreviewReplyV1 {
  const input = JSON.parse(body) as AccountsRequestV1;
  const signedIn = Date.now() < signedInUntil;
  if (ACCOUNT_SIGN_IN_OPERATIONS_V1.includes(input.operation) && !signedIn)
    return refuse(403, 'sign-in-required');
  switch (input.operation) {
    case 'list':
      return ok({ operation: 'list', connected: connected(), accounts, jobTitles });
    case 'deleted':
      return ok({ operation: 'deleted', accounts: deleted });
    case 'history':
      return ok({ operation: 'history', changes });
    case 'sign-in':
      // The preview has no Microsoft sign-in: the page comes back at once, as it would from there.
      signedInUntil = signedIn ? signedInUntil : Date.now() + 600_000;
      return ok({
        operation: 'sign-in',
        authorizeUrl: signedIn ? null : '#/configuracoes?contas=confirmado',
      });
    case 'create':
      return createV1(input);
    case 'restore':
      return restoreV1(input.accountId);
    default: {
      const account = accounts.find(({ id }) => id === input.accountId);
      if (!account) return refuse(404, 'account-not-found');
      return account.locked ? refuse(403, 'admin-account') : changeV1(input, account);
    }
  }
}
