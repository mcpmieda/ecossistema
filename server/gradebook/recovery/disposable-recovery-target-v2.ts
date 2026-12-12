/**
 * Guard of the disposable PostgreSQL gates: only a loopback database named
 * `gradebook_recovery_*` is accepted. The error keeps the name it had in the #662
 * logical-backup rehearsal this guard was written for.
 */
interface RecoveryTargetV2 {
  readonly connectionString: string;
  readonly databaseName: string;
  readonly host: '127.0.0.1' | 'localhost' | '::1';
}

export class LogicalBackupRecoveryErrorV2 extends Error {
  readonly code: string;

  constructor(code: string) {
    super(code);
    this.name = 'LogicalBackupRecoveryErrorV2';
    this.code = code;
  }
}

function fail(code: string): never {
  throw new LogicalBackupRecoveryErrorV2(code);
}

export function assertDisposableRecoveryTargetV2(connectionString: string): RecoveryTargetV2 {
  let target: URL;
  try {
    target = new URL(connectionString);
  } catch {
    fail('recovery-target-url-invalid');
  }
  if (!['postgres:', 'postgresql:'].includes(target.protocol))
    fail('recovery-target-protocol-invalid');
  const host = target.hostname.toLowerCase();
  if (host !== '127.0.0.1' && host !== 'localhost' && host !== '[::1]' && host !== '::1') {
    fail('recovery-target-not-loopback');
  }
  const databaseName = decodeURIComponent(target.pathname.replace(/^\//u, ''));
  if (!/^gradebook_recovery_[a-z0-9_]+$/u.test(databaseName)) fail('recovery-target-name-invalid');
  return {
    connectionString,
    databaseName,
    host: host === '[::1]' ? '::1' : (host as RecoveryTargetV2['host']),
  };
}
