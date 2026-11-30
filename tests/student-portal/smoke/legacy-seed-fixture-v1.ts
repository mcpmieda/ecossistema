import { PortalCryptoV1 } from '../../../server/student-portal/crypto/crypto-v1';
import type { StudentPortalPostgresSqlV1 } from '../../../server/student-portal/persistence/postgres-persistence-v1';
import type { CryptoPortV1 } from '../../../shared/student-portal-contracts/ports-v1';

/**
 * Synthetic owner seed by direct SQL: the legacy birth row the transition still reads and the PIN
 * credential written as the reconciliation does (0025): new PIN version, open proofs consumed.
 * `year: null` clears both.
 */
export async function writeBirthFixtureV1(
  sql: StudentPortalPostgresSqlV1,
  cryptoPort: CryptoPortV1,
  accountId: string,
  year: string | null,
  confirmation: 'confirmed' | 'unconfirmed-test' = 'confirmed',
) {
  const verifier = year === null ? null : await cryptoPort.deriveVerifier(year, 1);
  await sql.begin(async (tx) => {
    await tx.unsafe(
      `INSERT INTO student_portal.account_access_data(account_id,birth_year,confirmation,version)
      VALUES($1::uuid,$2,$3,1) ON CONFLICT(account_id) DO UPDATE SET birth_year=EXCLUDED.birth_year,
      confirmation=EXCLUDED.confirmation,version=student_portal.account_access_data.version+1`,
      [accountId, year === null ? null : Number(year), year === null ? null : confirmation],
    );
    await tx.unsafe(
      `INSERT INTO student_portal.password_credential(account_id,pin_verifier,pin_version)
      SELECT id,$2::text::jsonb,pin_version+1 FROM student_portal.account WHERE id=$1::uuid
      ON CONFLICT(account_id) DO UPDATE SET pin_verifier=EXCLUDED.pin_verifier,
      pin_version=EXCLUDED.pin_version,updated_at=statement_timestamp()`,
      [accountId, verifier === null ? null : JSON.stringify(verifier)],
    );
    const updated = await tx.unsafe(
      `UPDATE student_portal.account SET version=version+1,pin_version=pin_version+1,
      updated_at=statement_timestamp() WHERE id=$1::uuid RETURNING id`,
      [accountId],
    );
    if (updated.length !== 1) throw new Error('synthetic-existing-account-missing');
    await tx.unsafe(
      `UPDATE student_portal.auth_challenge SET consumed_at=statement_timestamp()
      WHERE account_id=$1::uuid AND consumed_at IS NULL`,
      [accountId],
    );
  });
}

/** Local synthetic baseline: these integration suites exercise access already issued before #1269. */
export async function seedExistingBirthFixtureV1(
  sql: StudentPortalPostgresSqlV1,
  accountId: string,
) {
  const cryptoPort = new PortalCryptoV1(
    new Map([[1, new Uint8Array(32).fill(71)]]),
    new Map([[1, new Uint8Array(32).fill(72)]]),
  );
  await writeBirthFixtureV1(sql, cryptoPort, accountId, '2001');
}
