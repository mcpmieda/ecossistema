import type { GradebookPostgresReadPortV1 } from '../../../gradebook/persistence/postgres/postgres-database-v1';
import { bytesToHexV1 } from '../../../../shared/sha256-hex-v1';

type ProofState = 'clear' | 'has-grades' | 'open-loans' | 'not-found' | 'preview-changed';

export { sha256HexV1 as yearResetDigestV1 } from '../../../../shared/sha256-hex-v1';

export function newYearResetTokenV1(): string {
  return bytesToHexV1(crypto.getRandomValues(new Uint8Array(32)));
}

// Receives the caller's physical transaction. It never opens another connection.
export async function lockYearResetV1(
  transaction: GradebookPostgresReadPortV1,
  year: number,
  operation: 'preview' | 'execute',
): Promise<void> {
  if (!Number.isInteger(year) || year < 2000 || year > 9999) {
    throw new Error('year-reset-invalid-year');
  }
  await transaction.query(
    operation === 'execute'
      ? 'SELECT pg_advisory_xact_lock(613,0)'
      : 'SELECT pg_advisory_xact_lock_shared(613,0)',
    [],
  );
  await transaction.query('SELECT pg_advisory_xact_lock(613,$1::integer)', [year]);
}

/** Only against a reset in progress (any year), for work that records no write for the reset. */
export async function lockYearResetSharedV1(
  transaction: GradebookPostgresReadPortV1,
): Promise<void> {
  await transaction.query('SELECT pg_advisory_xact_lock_shared(613,0)', []);
}

export async function yearResetProofV1(
  transaction: GradebookPostgresReadPortV1,
  operation: 'prepare' | 'consume',
  year: number,
  actorDigest: string,
  tokenDigest: string,
): Promise<ProofState> {
  const query =
    operation === 'prepare'
      ? 'SELECT student_portal.prepare_year_reset_v1($1::smallint,$2::text,$3::text) AS state'
      : 'SELECT student_portal.consume_year_reset_v1($1::smallint,$2::text,$3::text) AS state';
  const row = (
    await transaction.query<{ state: unknown }>(query, [year, actorDigest, tokenDigest])
  )[0];
  const allowed =
    operation === 'prepare'
      ? ['clear', 'has-grades', 'open-loans', 'not-found']
      : ['clear', 'has-grades', 'open-loans', 'preview-changed'];
  if (!row || typeof row.state !== 'string' || !allowed.includes(row.state)) {
    throw new Error('year-reset-proof-unavailable');
  }
  return row.state as ProofState;
}

export async function completeYearResetV1(
  transaction: GradebookPostgresReadPortV1,
  year: number,
  actorDigest: string,
  tokenDigest: string,
): Promise<void> {
  await transaction.query(
    'SELECT student_portal.complete_year_reset_v1($1::smallint,$2::text,$3::text)',
    [year, actorDigest, tokenDigest],
  );
}
