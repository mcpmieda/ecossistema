/**
 * The lock of Configurações › Acessos, Contas and Grupos (owner decision of 30/12/2026): every change
 * asks for the person's Microsoft password, and what makes somebody an administrator of the Centro
 * also waits for another person of the Secretaria.
 */
export const LOCK_PATH_V1 = '/api/platform/lock';
/** How long a password typed at Microsoft serves the ordinary changes. */
export const LOCK_OPEN_SECONDS_V1 = 600;
/** How long a request waits for the other person: over a weekend. */
export const LOCK_REQUEST_HOURS_V1 = 72;

/** Changes whose password is typed for each one, and serves that one alone. */
export type LockActV1 = 'delete' | 'reset-password' | 'reset-mfa' | 'approve';
/** What such a password opens: this change of this account (or this request), once. */
export const lockActV1 = (act: LockActV1, id: string) => `${act}:${id.toLowerCase()}`;
export const LOCK_ACT_PATTERN_V1 =
  /^(?:delete|reset-password|reset-mfa|approve):[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/u;

/** The changes that wait for another person of the Secretaria. */
export const LOCK_REQUEST_CHANGES_V1 = [
  'add-member',
  'save-rule',
  'create',
  'edit',
  'enable',
  'restore',
  'reset-password',
  'reset-mfa',
] as const;
export type LockRequestChangeV1 = (typeof LOCK_REQUEST_CHANGES_V1)[number];
export type LockRequestViewV1 = {
  id: string;
  askedAt: string;
  askedBy: string;
  /** Whoever asks does not approve. */
  mine: boolean;
  change: LockRequestChangeV1;
  /** The person, or the job title of a rule. */
  subject: string;
  /** The job title of a new account, or the one before and after. */
  detail: string | null;
  /** The account is new, or had its password or MFA changed by the Centro in the last days: whoever
   * did it may be who signs in with it. */
  isFresh: boolean;
};
/** How long an account counts as fresh. */
export const LOCK_FRESH_DAYS_V1 = 7;
/** What is asked for, on the screen and in the e-mail. */
export function lockRequestTextV1({
  change,
  subject,
  detail,
}: Pick<LockRequestViewV1, 'change' | 'subject' | 'detail'>): string {
  switch (change) {
    case 'add-member':
      return `Pôr ${subject} na Secretaria`;
    case 'save-rule':
      return `Pôr na Secretaria quem tem o cargo ${subject}`;
    case 'create':
      return `Criar a conta de ${subject}, com o cargo ${detail}`;
    case 'edit':
      return `Mudar o cargo de ${subject}: ${detail}`;
    case 'enable':
      return `Reativar a conta de ${subject}`;
    case 'restore':
      return `Restaurar a conta de ${subject}`;
    case 'reset-password':
      return `Trocar a senha de ${subject}`;
    case 'reset-mfa':
      return `Refazer o MFA de ${subject}`;
  }
}

export type LockRequestV1 =
  /** Where to type the password; `act` when it is for one change only. */
  | { contractVersion: 1; operation: 'sign-in'; act: string | null }
  | { contractVersion: 1; operation: 'requests' }
  | { contractVersion: 1; operation: 'approve'; requestId: string }
  /** Whoever asked gives up; anybody else refuses. */
  | { contractVersion: 1; operation: 'refuse'; requestId: string };
export type LockOperationV1 = LockRequestV1['operation'];
export const LOCK_READ_OPERATIONS_V1: readonly LockOperationV1[] = ['sign-in', 'requests'];

export type LockResponseV1 =
  /** Null when the password of the last minutes still serves. */
  | { contractVersion: 1; state: 'ok'; operation: 'sign-in'; authorizeUrl: string | null }
  | { contractVersion: 1; state: 'ok'; operation: 'requests'; requests: LockRequestViewV1[] }
  /** `answer`: what the change itself answers (a provisional password, for one). */
  | { contractVersion: 1; state: 'ok'; operation: 'approve'; answer: unknown }
  | { contractVersion: 1; state: 'ok'; operation: 'refuse' };

/** How the password ended, after the `#` of the page the small window comes back to. */
export const LOCK_SIGN_IN_RESULTS_V1 = ['confirmado', 'cancelado', 'recusado', 'falhou'] as const;
export type LockSignInResultV1 = (typeof LOCK_SIGN_IN_RESULTS_V1)[number];

/**
 * What the lock itself answers, in any of the APIs it stands before:
 * - `sign-in-required`: the password has to be typed, for this change or again;
 * - `approval-requested`: the change waits for another person of the Secretaria;
 * - `request-gone`: somebody answered the request, it expired, or it is the person's own.
 */
export type LockFailureStateV1 =
  | 'invalid-request'
  | 'not-authorized'
  | 'sign-in-required'
  | 'approval-requested'
  | 'request-gone'
  | 'unavailable';
