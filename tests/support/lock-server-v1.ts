import { seal } from '../../server/auth/sealed';
import type { Session } from '../../server/auth/session';
import { setSessionDirectoryPortForTestsV1 } from '../../server/auth/session-directory-v1';
import {
  newSessionIdV1,
  setSessionRevocationPortForTestsV1,
} from '../../server/auth/session-revocation-v1';
import {
  setLockRequestsForTestsV1,
  type AnsweredChangeV1,
  type HeldChangeV1,
} from '../../server/platform/lock/lock-requests-v1';
import { LOCK_SIGNED_IN_COOKIE_V1 } from '../../server/platform/lock/lock-sign-in-v1';
import { testEnv } from '../fixtures';

/** The cookie of a password typed a moment ago in this session; `act`, when for one change only. */
export async function passwordCookieV1(
  { oid, sid }: Pick<Session, 'oid' | 'sid'>,
  proof: object = {},
): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + 600;
  const sealed = await seal(
    { id: newSessionIdV1(), oid, sid, exp, act: null, ...proof },
    testEnv.SESSION_SECRET,
    'lock-signed-in',
  );
  return `${LOCK_SIGNED_IN_COOKIE_V1}=${sealed}`;
}

/** Nothing ended, and what serves once is kept until its hour, as in the database. The answer is the
 * people whose sessions were ended, by their id there. */
export function openSessionsV1(): string[] {
  const taken = new Map<string, number>();
  const ended: string[] = [];
  setSessionRevocationPortForTestsV1({
    isRevoked: async () => false,
    revoke: async () => undefined,
    endPerson: async (person) => void ended.push(person),
    takeOnce: async (id, until) => {
      if ((taken.get(id) ?? 0) * 1000 > Date.now()) return false;
      taken.set(id, until);
      return true;
    },
  });
  return ended;
}
/** Entra vouches for whoever asks as somebody of the Secretaria. */
export function vouchedSecretariaV1(): void {
  setSessionDirectoryPortForTestsV1({
    person: async () => ({ enabled: true, sessionsValidFrom: 0, roles: ['ADMINISTRADOR'] }),
  });
}

/** The requests in memory, with the rules the database keeps (tests/admin-lock-v1.test.ts). */
export function memoryLockRequestsV1() {
  type RowV1 = HeldChangeV1 & {
    id: string;
    by: Pick<Session, 'oid' | 'name'>;
    answer: AnsweredChangeV1['answer'] | null;
  };
  const rows: RowV1[] = [];
  setLockRequestsForTestsV1({
    add: async (held, { oid, name }) => {
      const same = (row: RowV1) =>
        row.answer === null && JSON.stringify(row.input) === JSON.stringify(held.input);
      if (rows.some(same)) return false;
      rows.push({ ...held, id: crypto.randomUUID(), by: { oid, name }, answer: null });
      return true;
    },
    waiting: async ({ oid }) =>
      rows
        .filter(({ answer }) => answer === null)
        .map(({ id, by, change, subject, detail }) => ({
          id,
          askedAt: '2026-12-30T12:00:00.000Z',
          askedBy: by.name,
          mine: by.oid === oid,
          change,
          subject,
          detail,
          isFresh: false,
        })),
    answer: async (id, approve, { oid }) => {
      const row = rows.find((item) => item.id === id && item.answer === null);
      if (!row || (approve && row.by.oid === oid)) return null;
      row.answer = approve ? 'approved' : row.by.oid === oid ? 'withdrawn' : 'refused';
      const { change, input, subject, detail, answer } = row;
      return { change, input, subject, detail, answer, askedBy: row.by.name };
    },
    reopen: async (id) => {
      rows.find((row) => row.id === id)!.answer = null;
    },
  });
  return rows;
}

export function resetLockV1(): void {
  setLockRequestsForTestsV1(undefined);
  setSessionDirectoryPortForTestsV1(undefined);
  setSessionRevocationPortForTestsV1(undefined);
}
