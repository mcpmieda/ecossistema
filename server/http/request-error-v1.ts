import { AuthorizationError } from '../auth/roles';
import { AuthenticationError } from '../auth/session';
import { HttpError } from './security';

/** The status a request error carries (HTTP, sign-in or permission), or the fallback for anything else. */
export function requestErrorStatusV1(error: unknown, fallback: number): number {
  return error instanceof HttpError ||
    error instanceof AuthenticationError ||
    error instanceof AuthorizationError
    ? error.status
    : fallback;
}

/** The failure state the gradebook DTOs use for an error status. */
export function failureStateOfV1(
  status: number,
): 'not-authorized' | 'invalid-request' | 'unavailable' {
  if (status === 401 || status === 403) return 'not-authorized';
  return status < 500 ? 'invalid-request' : 'unavailable';
}
