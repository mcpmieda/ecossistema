import type { GroupRoleV1 } from './platform-groups-v1';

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
/** What redoing the MFA takes away: the same Microsoft's own button does. */
export const REDONE_METHODS_V1: readonly AccountMethodKindV1[] = [
  'phone',
  'authenticator',
  'code-app',
];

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
  | { contractVersion: 1; operation: 'methods'; accountId: string }
  /** Before a change of ACCOUNT_SIGN_IN_OPERATIONS_V1: where to sign in again, if it is needed. */
  | { contractVersion: 1; operation: 'sign-in' }
  | {
      contractVersion: 1;
      operation: 'create';
      name: string;
      email: string;
      jobTitle: string;
      department: string;
      licence: AccountLicenceV1 | null;
      /** The person was told that this job title gives administrator access to the Centro. */
      confirmAdmin?: boolean;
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
      confirmAdmin?: boolean;
    }
  | { contractVersion: 1; operation: 'set-enabled'; accountId: string; enabled: boolean }
  | { contractVersion: 1; operation: 'reset-password'; accountId: string }
  | { contractVersion: 1; operation: 'end-sessions'; accountId: string }
  | { contractVersion: 1; operation: 'reset-mfa'; accountId: string }
  | { contractVersion: 1; operation: 'delete'; accountId: string; confirmName: string }
  | { contractVersion: 1; operation: 'restore'; accountId: string };
export type AccountsOperationV1 = AccountsRequestV1['operation'];

export const ACCOUNTS_READ_OPERATIONS_V1: readonly AccountsOperationV1[] = [
  'list',
  'deleted',
  'history',
  'methods',
  'sign-in',
];
/** Changes that ask for a Microsoft sign-in, with the password, of the last ten minutes. */
export const ACCOUNT_SIGN_IN_OPERATIONS_V1: readonly AccountsOperationV1[] = [
  'create',
  'reset-password',
  'end-sessions',
  'reset-mfa',
  'delete',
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
    }
  | { contractVersion: 1; state: 'ok'; operation: 'deleted'; accounts: DeletedAccountV1[] }
  | { contractVersion: 1; state: 'ok'; operation: 'history'; changes: AccountChangeV1[] }
  | { contractVersion: 1; state: 'ok'; operation: 'methods'; methods: AccountMethodV1[] }
  | { contractVersion: 1; state: 'ok'; operation: 'sign-in'; authorizeUrl: string | null }
  /** `password` is in this answer and nowhere else. */
  | {
      contractVersion: 1;
      state: 'ok';
      operation: 'create';
      account: AccountViewV1;
      password: string;
    }
  | {
      contractVersion: 1;
      state: 'ok';
      operation: 'edit';
      account: AccountViewV1;
      /** Names of the groups it could not be taken out of. */
      notLeft: string[];
    }
  | { contractVersion: 1; state: 'ok'; operation: 'set-enabled' | 'end-sessions' | 'delete' }
  | { contractVersion: 1; state: 'ok'; operation: 'reset-password'; password: string }
  /** `remaining`: what Microsoft did not let the Centro take away. */
  | { contractVersion: 1; state: 'ok'; operation: 'reset-mfa'; remaining: AccountMethodV1[] }
  /** `account` is null while Entra does not show the restored account yet. */
  | { contractVersion: 1; state: 'ok'; operation: 'restore'; account: AccountViewV1 | null };

/** How the new sign-in ended, in the address the browser comes back to (`#/configuracoes?contas=`). */
export const ACCOUNTS_SIGN_IN_RESULTS_V1 = [
  'confirmado',
  'cancelado',
  'recusado',
  'falhou',
] as const;
export type AccountsSignInResultV1 = (typeof ACCOUNTS_SIGN_IN_RESULTS_V1)[number];

/**
 * - `not-connected`: the Contas app does not exist yet, or its key cannot be read;
 * - `sign-in-required`: the change asks for a recent Microsoft sign-in;
 * - `own-account`: nobody changes their own account from the Centro;
 * - `admin-account`: the account holds a directory role, so it is only shown;
 * - `last-admin`: the Secretaria would be left without an active member;
 * - `admin-confirmation`: the job title gives administrator access and this was not confirmed;
 * - `name-mismatch`: the name typed to confirm a deletion is not the account's;
 * - `email-taken`: an account already has that e-mail;
 * - `email-refused`: Microsoft does not take that e-mail (its domain, or another object has it);
 * - `microsoft-refused`: the Contas app lacks a permission, its role or an accepted certificate.
 */
export type AccountsFailureStateV1 =
  | 'invalid-request'
  | 'not-authorized'
  | 'not-connected'
  | 'sign-in-required'
  | 'account-not-found'
  | 'own-account'
  | 'admin-account'
  | 'last-admin'
  | 'admin-confirmation'
  | 'name-mismatch'
  | 'email-taken'
  | 'email-refused'
  | 'microsoft-refused'
  | 'unavailable';
