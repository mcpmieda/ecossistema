import type { StudentPortalPostgresSqlV1 } from '../../../server/student-portal/persistence/postgres-persistence-v1';

/** Exercise helper only. Never import into a deployed Worker or expose a recovery/reset API. */
export async function quarantineSyntheticRestoreV1(
  sql: StudentPortalPostgresSqlV1,
  servingGate: 'closed',
) {
  if (servingGate !== 'closed') throw new Error('synthetic-recovery-gate-required');
  return sql.begin(async (tx) => {
    const identity = await tx.unsafe('SELECT current_database() AS database');
    if (!/^portal_runtime_[a-f0-9]{12}$/u.test(String(identity[0]?.database)))
      throw new Error('synthetic-recovery-database-required');
    await tx.unsafe('SELECT pg_advisory_xact_lock(613,0)');
    await tx.unsafe('SELECT pg_advisory_xact_lock(613,2026)');
    await tx.unsafe(`UPDATE student_portal.account SET blocked=true,auth_state='reset-required',security_version=security_version+1,
      version=version+1,updated_at=statement_timestamp()`);
    await tx.unsafe(
      `UPDATE student_portal.qr_credential SET state='revoked',revoked_at=statement_timestamp() WHERE state='active'`,
    );
    await tx.unsafe(
      'UPDATE student_portal.session SET revoked_at=statement_timestamp() WHERE revoked_at IS NULL',
    );
    await tx.unsafe(
      'UPDATE student_portal.auth_challenge SET consumed_at=statement_timestamp() WHERE consumed_at IS NULL',
    );
    await tx.unsafe(
      'UPDATE student_portal.password_credential SET password_verifier=NULL,updated_at=statement_timestamp()',
    );
    await tx.unsafe('DELETE FROM student_portal.publication_release_v2');
    await tx.unsafe('DELETE FROM student_portal.operation_receipt');
    await tx.unsafe(
      'UPDATE student_portal.year_reset_preview_proof SET consumed_at=statement_timestamp() WHERE consumed_at IS NULL',
    );
    // Preserve academic facts, all key versions, audit and revision authority.
  });
}
