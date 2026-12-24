// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { accountFixtureV1, accountPageV1, ACCOUNT_CLASS_V1 } from './fixtures-v1';
import {
  ACCOUNT_ACTIONS_V1,
  accountCommandV1,
  accountCredentialPreparableV1,
  accountEnrolmentLabelV1,
  accountManageableV1,
  accountPageMatchesV1,
  lastAuthenticationLabelV1,
} from '../../../../src/features/student-portal-admin/accounts/accounts-values-v1';
import { accountStateV1 } from '../../../../src/features/student-portal-admin/accounts/account-filters-v1';
describe('account presentation decisions', () => {
  it('tells who studies this year, who left and who has no class; only the first may be managed', () => {
    const account = accountFixtureV1();
    const withoutClass = { ...account, classId: null };
    const left = { ...account, eligibility: 'exit' as const };
    expect(accountEnrolmentLabelV1(account)).toBe('Vigente');
    expect(accountEnrolmentLabelV1(withoutClass)).toBe('Sem turma');
    expect(accountEnrolmentLabelV1(left)).toBe('Saiu da escola');
    expect([account, withoutClass, left].map(accountManageableV1)).toEqual([true, false, false]);
    expect(() => accountCommandV1(left, 'block')).toThrow();
  });
  it('has no account to act on before the first card, which needs the year of birth', () => {
    const student = {
      ...accountFixtureV1(),
      state: null,
      firstAccess: { state: 'qr-missing' as const, qrIssued: false, recoveryReady: true },
    };
    expect(accountStateV1(student).label).toBe('Sem cartão');
    expect(accountManageableV1(student)).toBe(false);
    expect(accountCredentialPreparableV1(student)).toBe(true);
    const birthMissing = { state: 'birth-missing' as const, qrIssued: false, recoveryReady: false };
    expect(accountCredentialPreparableV1({ ...student, firstAccess: birthMissing })).toBe(false);
  });
  it('captures independent security intentions and account CAS without academic mutation', () => {
    const account = accountFixtureV1();
    const reset = accountCommandV1(account, 'account-reset');
    expect(reset).toMatchObject({
      academicYear: 2026,
      accountId: account.accountId,
      expectedVersion: 9,
      operation: 'account-reset',
      confirmed: true,
    });
    expect(accountCommandV1(account, 'password-reset').operation).toBe('password-reset');
    expect(accountCommandV1(account, 'qr-regenerate').operation).toBe('qr-regenerate');
    expect(accountCommandV1(account, 'unblock')).toMatchObject({
      operation: 'block',
      blocked: false,
    });
    expect(ACCOUNT_ACTIONS_V1.unblock.description).toContain('Não remove o bloqueio temporário');
    account.version++;
    expect(reset.expectedVersion).toBe(9);
  });
  it('never turns missing retained authentication into never and rejects wrong identities', () => {
    expect(lastAuthenticationLabelV1(null)).toBe('Nenhum em 12 meses');
    expect(lastAuthenticationLabelV1('2026-09-13T15:00:00Z')).toContain('12:00');
    const account = accountFixtureV1();
    expect(() =>
      accountPageMatchesV1(accountPageV1([account, account]), ACCOUNT_CLASS_V1),
    ).toThrow();
    expect(() =>
      accountPageMatchesV1(accountPageV1([account]), { ...ACCOUNT_CLASS_V1, classId: 753002 }),
    ).toThrow();
  });
});
