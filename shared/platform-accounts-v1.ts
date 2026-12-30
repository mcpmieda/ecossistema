import type { GroupRoleV1 } from './platform-groups-v1';
import type { LockFailureStateV1 } from './platform-lock-v1';

/**
 * The school's Microsoft 365 accounts, managed from the Centro by the Secretaria (#1744). Reading
 * goes through the Graph Backend app; every change goes through the Contas app, whose key serves
 * nothing else. An account with any directory role is only shown.
 */
export const ACCOUNTS_PATH_V1 = '/api/platform/accounts';
/** Within what Entra keeps (256, 128 and 64). */
export const ACCOUNT_NAME_MAX_V1 = 120;
export const ACCOUNT_JOB_TITLE_MAX_V1 = 120;
export const ACCOUNT_DEPARTMENT_MAX_V1 = 64;
/** The sign-in name of a new account, as Entra takes it: no accents, no spaces. */
export const NEW_ACCOUNT_EMAIL_PATTERN_V1 =
  /^[a-z0-9](?:[a-z0-9._-]{0,62}[a-z0-9])?@[a-z0-9.-]{1,48}$/u;

/** Office 365 A1, by who it is for. */
export const ACCOUNT_LICENCES_V1 = ['faculty', 'student'] as const;
export type AccountLicenceV1 = (typeof ACCOUNT_LICENCES_V1)[number];

export type AccountViewV1 = {
  id: string;
  name: string;
  /** What the person signs in with. */
  email: string;
  jobTitle: string | null;
  department: string | null;
  enabled: boolean;
  /** Without a licence there is no mailbox, Teams or OneDrive. */
  licensed: boolean;
  /** Why it is only shown: it holds a directory role, or is the person who is looking. */
  locked: 'admin' | 'self' | null;
  /** The groups its job title put it in, which a new title may take it out of. */
  titleGroups: { id: string; name: string }[];
};

/** A job title with an active rule of the flow "Grupos por Cargo", and the group it leads to. */
export type AccountJobTitleV1 = { title: string; groupId: string; role: GroupRoleV1 | null };
/** A group of the Centro, which a new account may enter as it is made. */
export type AccountGroupV1 = { id: string; name: string; role: GroupRoleV1 | null };

export type DeletedAccountV1 = {
  id: string;
  name: string;
  email: string;
  jobTitle: string | null;
  deletedAt: string;
};
/** How long Entra keeps a deleted account. */
export const DELETED_ACCOUNT_DAYS_V1 = 30;

export type AccountMethodKindV1 =
  'phone' | 'authenticator' | 'code-app' | 'email' | 'passkey' | 'windows' | 'other';
/** A way the person proves who they are; `ending` closes a phone number, never the whole of it. */
export type AccountMethodV1 = { kind: AccountMethodKindV1; ending: string | null };
/** What redoing the MFA takes away: what Microsoft's own button does, and the access key, which would
 * go on opening the account from a lost phone. */
export const REDONE_METHODS_V1: readonly AccountMethodKindV1[] = [
  'phone',
  'authenticator',
  'code-app',
  'passkey',
];
/** The day Microsoft starts ending the codes by SMS and by call. */
export const SMS_ENDS_V1 = '1º/02/2027';
/** Whoever has nothing else has to register an access key to go on signing in. */
export const hasOnlySmsV1 = (kinds: readonly AccountMethodKindV1[]) =>
  kinds.includes('phone') && kinds.every((kind) => kind === 'phone' || kind === 'email');

export type AccountChangeActionV1 =
  | 'create'
  | 'edit'
  | 'disable'
  | 'enable'
  | 'reset-password'
  | 'end-sessions'
  | 'reset-mfa'
  | 'delete'
  | 'restore';
/** `partial`: the account changed, but not all that was asked of it. */
export type AccountChangeOutcomeV1 = 'done' | 'partial' | 'failed';
export type AccountChangeV1 = {
  at: string;
  actor: string;
  action: AccountChangeActionV1;
  /** The sign-in name, which outlives the account. */
  account: string;
  /** The job title before and after, when it changed. */
  detail: string | null;
  outcome: AccountChangeOutcomeV1;
};

export type AccountsRequestV1 =
  | { contractVersion: 1; operation: 'list' }
  | { contractVersion: 1; operation: 'deleted' }
  | { contractVersion: 1; operation: 'history' }
  | { contractVersion: 1; operation: 'mfa' }
  | { contractVersion: 1; operation: 'methods'; accountId: string }
  | {
      contractVersion: 1;
      operation: 'create';
      name: string;
      email: string;
      jobTitle: string;
      department: string;
      licence: AccountLicenceV1 | null;
      /** Besides the ones its job title leads to. */
      groups: string[];
      /** The person makes a password of their own on the first sign-in. */
      mustChange: boolean;
    }
  | {
      contractVersion: 1;
      operation: 'edit';
      accountId: string;
      /** Only what was changed in the form: somebody else may have changed the rest meanwhile. */
      name?: string;
      jobTitle?: string;
      department?: string;
      /** Only for an account that has none. */
      licence: AccountLicenceV1 | null;
      /** Of the account's `titleGroups`, the ones the new job title takes it out of. */
      leaveGroups: string[];
    }
  | { contractVersion: 1; operation: 'set-enabled'; accountId: string; enabled: boolean }
  | { contractVersion: 1; operation: 'reset-password'; accountId: string; mustChange: boolean }
  | { contractVersion: 1; operation: 'end-sessions'; accountId: string }
  | { contractVersion: 1; operation: 'reset-mfa'; accountId: string }
  | { contractVersion: 1; operation: 'delete'; accountId: string; confirmName: string }
  | { contractVersion: 1; operation: 'restore'; accountId: string };
export type AccountsOperationV1 = AccountsRequestV1['operation'];

export const ACCOUNTS_READ_OPERATIONS_V1: readonly AccountsOperationV1[] = [
  'list',
  'deleted',
  'history',
  'mfa',
  'methods',
];

export type AccountsResponseV1 =
  | {
      contractVersion: 1;
      state: 'ok';
      operation: 'list';
      /** False until the Contas app exists: the accounts are shown and nothing can change. */
      connected: boolean;
      accounts: AccountViewV1[];
      jobTitles: AccountJobTitleV1[];
      groups: AccountGroupV1[];
    }
  | { contractVersion: 1; state: 'ok'; operation: 'deleted'; accounts: DeletedAccountV1[] }
  | { contractVersion: 1; state: 'ok'; operation: 'history'; changes: AccountChangeV1[] }
  /** By account id; one Microsoft did not answer for is left out. */
  | {
      contractVersion: 1;
      state: 'ok';
      operation: 'mfa';
      accounts: Record<string, AccountMethodKindV1[]>;
    }
  | { contractVersion: 1; state: 'ok'; operation: 'methods'; methods: AccountMethodV1[] }
  /** `password` is in this answer and nowhere else. */
  | {
      contractVersion: 1;
      state: 'ok';
      operation: 'create';
      account: AccountViewV1;
      password: string;
      /** Always so for somebody of the Secretaria, whatever was asked. */
      mustChange: boolean;
      /** Asked for, and Microsoft did not give it: none left, usually. */
      licenceRefused: boolean;
      /** Names of the groups it could not be put in. */
      notJoined: string[];
    }
  | {
      contractVersion: 1;
      state: 'ok';
      operation: 'edit';
      account: AccountViewV1;
      /** Names of the groups it could not be taken out of. */
      notLeft: string[];
      notJoined: string[];
      licenceRefused: boolean;
    }
  | { contractVersion: 1; state: 'ok'; operation: 'set-enabled' | 'end-sessions' | 'delete' }
  | {
      contractVersion: 1;
      state: 'ok';
      operation: 'reset-password';
      account: Pick<AccountViewV1, 'name' | 'email'>;
      password: string;
      mustChange: boolean;
    }
  /** `remaining`: what Microsoft did not let the Centro take away. */
  | { contractVersion: 1; state: 'ok'; operation: 'reset-mfa'; remaining: AccountMethodV1[] }
  /** `account` is null while Entra does not show the restored account yet. */
  | { contractVersion: 1; state: 'ok'; operation: 'restore'; account: AccountViewV1 | null };

/**
 * - `not-connected`: the Contas app does not exist yet, or its key cannot be read;
 * - `own-account`: nobody changes their own account from the Centro;
 * - `admin-account`: the account holds a directory role, so it is only shown;
 * - `last-admin`: the Secretaria would be left without an active member;
 * - `name-mismatch`: the name typed to confirm a deletion is not the account's;
 * - `email-taken`: an account already has that e-mail;
 * - `email-refused`: Microsoft does not take that e-mail (its domain, or another object has it);
 * - `microsoft-refused`: the Contas app lacks a permission, its role or an accepted certificate.
 */
export type AccountsFailureStateV1 =
  | LockFailureStateV1
  | 'not-connected'
  | 'account-not-found'
  | 'own-account'
  | 'admin-account'
  | 'last-admin'
  | 'name-mismatch'
  | 'email-taken'
  | 'email-refused'
  | 'group-required'
  | 'microsoft-refused';
