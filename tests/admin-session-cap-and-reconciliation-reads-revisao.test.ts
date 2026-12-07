// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { seal } from '../server/auth/sealed';
import { createApplicationSession, readSession, SESSION_COOKIE } from '../server/auth/session';
import {
  DIRECTORY_RECHECK_MS_V1,
  setSessionDirectoryPortForTestsV1,
  type DirectoryPersonV1,
} from '../server/auth/session-directory-v1';
import { setSessionRevocationPortForTestsV1 } from '../server/auth/session-revocation-v1';
import { SESSION_DURATION_OPTIONS_HOURS } from '../server/auth/session-policy';
import { classifyAdminOperationV1 } from '../server/http/admin-rate-limit-v1';
import {
  RECONCILIATION_READ_OPERATIONS_V1,
  RECONCILIATION_ROUTE_V1,
} from '../shared/student-identity/reconciliation-v1';
import { testEnv } from './fixtures';

const oid = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const hour = 60 * 60;

describe('A25: a long ADM session lasts only while Entra vouches for the person', () => {
  let person: DirectoryPersonV1 | null;
  let asked = 0;
  const read = async (startedHoursAgo: number) => {
    const at = Math.floor(Date.now() / 1000) - startedHoursAgo * hour;
    const session = createApplicationSession(
      {
        oid,
        name: 'Pessoa',
        roles: ['ADMINISTRADOR'],
        sid: `sessao-de-teste-${startedHoursAgo}`.padEnd(22, 'x'),
      },
      720,
      at,
    );
    const cookie = await seal(session, testEnv.SESSION_SECRET, 'admin-session');
    const request = new Request('https://example.test/api/me', {
      headers: { Cookie: `${SESSION_COOKIE}=${cookie}` },
    });
    return readSession(request, testEnv);
  };
  beforeEach(() => {
    person = { enabled: true, sessionsValidFrom: 0, roles: ['ADMINISTRADOR'] };
    asked = 0;
    setSessionRevocationPortForTestsV1(null);
    setSessionDirectoryPortForTestsV1({
      person: () => {
        asked += 1;
        return Promise.resolve(person);
      },
    });
  });
  afterEach(() => {
    setSessionDirectoryPortForTestsV1(undefined);
    setSessionRevocationPortForTestsV1(undefined);
  });

  it('offers 30 days to everyone, administrators included', () => {
    expect(SESSION_DURATION_OPTIONS_HOURS).toContain(720);
    const admin = createApplicationSession(
      { oid, name: 'Pessoa', roles: ['ADMINISTRADOR'] },
      720,
      1_800_000_000,
    );
    expect(admin.exp).toBe(1_800_000_000 + 30 * 24 * hour);
  });

  it('trusts the sign-in in its first 8 h and asks Entra after them', async () => {
    person = null;
    expect(await read(7)).not.toBeNull();
    expect(asked).toBe(0);
    expect(await read(9)).toBeNull();
    expect(asked).toBe(1);
  });

  it('ends a session whose person left the group, was disabled or had sessions revoked', async () => {
    expect(await read(24)).not.toBeNull();
    setSessionDirectoryPortForTestsV1({
      person: () => Promise.resolve({ enabled: true, sessionsValidFrom: 0, roles: ['PROFESSOR'] }),
    });
    expect(await read(25)).toBeNull();
    setSessionDirectoryPortForTestsV1({
      person: () =>
        Promise.resolve({ enabled: false, sessionsValidFrom: 0, roles: ['ADMINISTRADOR'] }),
    });
    expect(await read(26)).toBeNull();
    setSessionDirectoryPortForTestsV1({
      person: () =>
        Promise.resolve({
          enabled: true,
          sessionsValidFrom: Math.floor(Date.now() / 1000) - hour,
          roles: ['ADMINISTRADOR'],
        }),
    });
    expect(await read(27)).toBeNull();
  });

  it('asks Entra again only after a while, and lets the session through when Graph fails', async () => {
    expect(await read(30)).not.toBeNull();
    expect(await read(30)).not.toBeNull();
    expect(asked).toBe(1);
    expect(DIRECTORY_RECHECK_MS_V1).toBe(10 * 60_000);
    setSessionDirectoryPortForTestsV1({ person: () => Promise.reject(new Error('Graph down')) });
    expect(await read(31)).not.toBeNull();
  });
});

describe('A26: Conciliação reads spend the read budget', () => {
  it.each(['pending-count', 'automatic-report', 'catalog', 'list', 'detail'])(
    '%s is a read',
    (operation) => {
      expect(classifyAdminOperationV1(RECONCILIATION_ROUTE_V1, 'POST', { operation })).toBe('read');
      expect(RECONCILIATION_READ_OPERATIONS_V1).toContain(operation);
    },
  );

  it('keeps every other operation a write', () => {
    expect(classifyAdminOperationV1(RECONCILIATION_ROUTE_V1, 'POST', { operation: 'import' })).toBe(
      'write',
    );
  });
});
