import {
  ACCOUNTS_READ_OPERATIONS_V1,
  REDONE_METHODS_V1,
  type AccountChangeV1,
  type AccountGroupV1,
  type AccountJobTitleV1,
  type AccountMethodV1,
  type AccountsRequestV1,
  type AccountsResponseV1,
  type AccountViewV1,
  type DeletedAccountV1,
} from '../../shared/platform-accounts-v1';
import { cargoKeyV1 } from '../../shared/platform-groups-v1';
import { lockActV1, type LockRequestViewV1 } from '../../shared/platform-lock-v1';
import { previewLockV1 } from './lock-preview-v1';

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
const groups: AccountGroupV1[] = [...GROUP_NAMES].map(([id, name]) => ({
  id,
  name,
  role: jobTitles.find(({ groupId }) => groupId === id)?.role ?? null,
}));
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
const PHONE: AccountMethodV1 = { kind: 'phone', ending: '88' };
/** Most with only the SMS, some with the access key already, one with nothing. */
const WAYS: AccountMethodV1[][] = [
  [PHONE],
  [PHONE, { kind: 'email', ending: null }],
  [PHONE],
  [PHONE, { kind: 'authenticator', ending: null }, { kind: 'passkey', ending: null }],
  [],
];
const methods = new Map(accounts.map(({ id }, index) => [id, WAYS[index % WAYS.length]!]));
/** The person whose phone Microsoft does not let go, to see what the screen says then. */
const STUBBORN = accounts.find(({ name }) => name === 'Carla Sintética')!.id;
const changes: AccountChangeV1[] = [];

/** The PROFESSORES group of the preview's own school (build/adm-preview-gradebook-v1.ts), whose records look
 * for their accounts here; only the preview has them. */
const TEACHERS: readonly (readonly [name: string, id: string])[] = [
  ['Helena Duarte', '16f7e524-ba16-4da9-2b91-438cec7014e0'],
  ['Marcos Tavares', '5f0d4e39-b471-1888-e546-e98f865d966e'],
  ['Lívia Nogueira', '283411db-204a-875f-215d-ef5a56f340f5'],
  ['Rafael Pimentel', 'dd8c4ea5-b160-e6d4-f229-7eda4b248340'],
  ['Cecília Barros', '606dd901-3b6b-80d1-7c79-2a3d31ff29a5'],
  ['Otávio Lacerda', '7d08aa4e-d433-5c97-963c-ee30fad02ed0'],
  ['Renata Fontes', '1bab1644-1ae0-9aa6-35fc-5dbdd97a684b'],
  ['Sérgio Amaral', '340892ef-9a09-666a-07f0-c3717b7ca717'],
  ['Beatriz Coutinho', '168af54a-6c6d-9281-328a-b11b172df782'],
  ['Paulo Vilela', 'c76aa858-39b4-fa83-f776-f900bae5b5a8'],
  ['Tânia Moura', 'b3f0a16f-5571-6de9-90fc-4316a715cf57'],
];
export function previewTeachersAccountsV1(): void {
  for (const [index, [name, id]] of TEACHERS.entries()) {
    // One without an account in working order, as there is in a school.
    accounts.push(person(name, 'professor', { id, enabled: name !== 'Tânia Moura' }));
    methods.set(id, WAYS[index % WAYS.length]!);
  }
}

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
let samples = 4826;
const samplePassword = () => `Exemplo${++samples}`;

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
        notJoined: [],
        licenceRefused: false,
      });
    }
    case 'set-enabled':
      put({ enabled: input.enabled });
      record({ action: input.enabled ? 'enable' : 'disable', account: account.email });
      return ok({ operation: 'set-enabled' });
    case 'reset-password':
      record({ action: 'reset-password', account: account.email });
      return ok({
        operation: 'reset-password',
        account,
        password: samplePassword(),
        mustChange: input.mustChange || leadsToAdmin(account.jobTitle ?? ''),
      });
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
  if (groupsOf(input.jobTitle).length + (input.groups?.length ?? 0) === 0)
    return refuse(400, 'group-required');
  const account = person(input.name, input.jobTitle || null, {
    email: input.email,
    department: input.department || null,
    licensed: input.licence !== null,
  });
  accounts = [...accounts, account];
  record({ action: 'create', account: account.email, detail: account.jobTitle });
  return ok({
    operation: 'create',
    account,
    password: samplePassword(),
    mustChange: input.mustChange || account.titleGroups.some(({ id }) => id === SECRETARIA),
    licenceRefused: false,
    notJoined: [],
  });
}

/** What waits for a second person: a job title of the Secretaria, or the account of one of it. */
function heldV1(
  input: AccountsRequestV1,
  account: Pick<AccountViewV1, 'name' | 'email' | 'jobTitle'> | undefined,
  body: string,
) {
  const held = (
    change: LockRequestViewV1['change'],
    { name, email }: Pick<AccountViewV1, 'name' | 'email'>,
    detail: string | null = null,
  ) => ({
    change,
    subject: `${name} (${email})`,
    detail,
    run: () => previewAccountsV1(body, true),
  });
  if (input.operation === 'create' && leadsToAdmin(input.jobTitle))
    return held('create', input, input.jobTitle);
  if (input.operation === 'create' && input.groups.includes(SECRETARIA))
    return held('create', input, `${input.jobTitle} e no grupo da Secretaria`);
  if (!account) return null;
  if (input.operation === 'edit' && input.jobTitle !== undefined && leadsToAdmin(input.jobTitle))
    return held('edit', account, `${account.jobTitle ?? 'sem cargo'} → ${input.jobTitle}`);
  const change =
    input.operation === 'set-enabled' && input.enabled
      ? 'enable'
      : (['restore', 'reset-password', 'reset-mfa'] as const).find((is) => is === input.operation);
  return change && leadsToAdmin(account.jobTitle ?? '') ? held(change, account) : null;
}
/** Before a change, the lock; it is not there for one a second person approved. */
function stoppedV1(input: AccountsRequestV1, body: string): PreviewReplyV1 | null {
  if (ACCOUNTS_READ_OPERATIONS_V1.includes(input.operation)) return null;
  const { operation } = input;
  const account =
    'accountId' in input && [...accounts, ...deleted].find(({ id }) => id === input.accountId);
  const act =
    operation === 'delete' || operation === 'reset-password' || operation === 'reset-mfa'
      ? lockActV1(operation, input.accountId)
      : null;
  return previewLockV1(act, heldV1(input, account || undefined, body));
}

/** The answer of POST /api/platform/accounts in the preview, with its status. */
export function previewAccountsV1(body: string, approved = false): PreviewReplyV1 {
  const input = JSON.parse(body) as AccountsRequestV1;
  const stopped = approved ? null : stoppedV1(input, body);
  if (stopped) return stopped;
  switch (input.operation) {
    case 'list':
      return ok({ operation: 'list', connected: connected(), accounts, jobTitles, groups });
    case 'deleted':
      return ok({ operation: 'deleted', accounts: deleted });
    case 'history':
      return ok({ operation: 'history', changes });
    case 'mfa':
      return ok({
        operation: 'mfa',
        accounts: Object.fromEntries(
          accounts.map(({ id }) => [id, (methods.get(id) ?? []).map(({ kind }) => kind)]),
        ),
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
