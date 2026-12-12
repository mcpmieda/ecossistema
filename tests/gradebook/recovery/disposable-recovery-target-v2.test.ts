// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  LogicalBackupRecoveryErrorV2,
  assertDisposableRecoveryTargetV2,
} from '../../../server/gradebook/recovery/disposable-recovery-target-v2';

describe('disposable recovery target guard', () => {
  it.each([
    ['postgres://owner@db.example/gradebook_recovery_662', 'recovery-target-not-loopback'],
    ['postgres://owner@127.0.0.1/production', 'recovery-target-name-invalid'],
    ['https://127.0.0.1/gradebook_recovery_662', 'recovery-target-protocol-invalid'],
    ['', 'recovery-target-url-invalid'],
  ])('refuses unsafe target %s', (target, code) => {
    expect(() => assertDisposableRecoveryTargetV2(target)).toThrowError(
      new LogicalBackupRecoveryErrorV2(code),
    );
  });

  it('accepts only an explicitly named disposable loopback database', () => {
    expect(
      assertDisposableRecoveryTargetV2('postgres://owner@127.0.0.1:55432/gradebook_recovery_662'),
    ).toMatchObject({
      host: '127.0.0.1',
      databaseName: 'gradebook_recovery_662',
    });
  });
});
