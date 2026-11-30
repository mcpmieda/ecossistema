import type { CryptoPortV1 } from '../../../shared/student-portal-contracts/ports-v1';
import { portalIdV1 } from '../../../shared/student-portal-contracts/core-v1';
import {
  portraitMetadataV1,
  photoRevisionV1,
  STUDENT_PHOTO_MAX_BYTES_V1,
  type PortraitMetadataV1,
} from '../../../shared/student-photos/portrait-v1';
import { SessionServiceV1 } from '../auth/session-service-v1';
import type {
  StudentPortalPostgresQueryV1,
  StudentPortalPostgresSqlV1,
} from '../persistence/postgres-persistence-v1';

export type PortraitReadV1 =
  | { state: 'absent' }
  | { state: 'metadata'; metadata: PortraitMetadataV1 }
  | { state: 'content'; metadata: PortraitMetadataV1; bytes: Uint8Array };
/** The approved object the session may read; its bytes are fetched after the snapshot ends. */
type PortraitStorageObjectV1 = {
  path: string;
  byteSize: number;
  sha256: string;
  width: number;
  height: number;
};
export type PortraitLookupV1 =
  | Exclude<PortraitReadV1, { state: 'content' }>
  | { state: 'located'; metadata: PortraitMetadataV1; object: PortraitStorageObjectV1 };

/** A bound on what reaches the response, NOT the integrity check: the reader (PhotoStorageV1.read)
 * must deliver bytes already verified against the object's SHA-256, size, WebP type and
 * dimensions. Nor is it a decoder or upload validator: the publisher re-encodes before approval. */
export function storedPortraitBytesV1(value: unknown): Uint8Array {
  if (
    !(value instanceof Uint8Array) ||
    value.byteLength < 20 ||
    value.byteLength > STUDENT_PHOTO_MAX_BYTES_V1
  )
    throw new Error('student-photo-content-invalid');
  return value;
}

/** Internal only. The caller must already hold an authorized session snapshot.
 * Resolve the permanent UID from the actual account; never assume account.id == student_uid.
 */
export async function readPublishedPortraitV1(
  tx: StudentPortalPostgresQueryV1,
  accountId: string,
  revision: string | null,
): Promise<PortraitLookupV1> {
  const account = portalIdV1.parse(accountId).toLowerCase();
  const expected = revision === null ? null : photoRevisionV1.parse(revision);
  const rows = await tx.unsafe(
    `SELECT p.revision::text,p.width,p.height
    ${expected === null ? '' : ',p.storage_path,p.byte_size,p.portrait_sha256'}
    FROM student_portal.account a
    JOIN student_photos.portal_delivery_v1 p ON p.student_uid=a.student_uid
    WHERE a.id=$1::uuid AND p.image_use_authorized AND p.approved_at IS NOT NULL
      AND p.authorized_at <= statement_timestamp() AND p.approved_at <= statement_timestamp()
      AND p.approved_source_revision=p.source_revision AND p.revoked_at IS NULL
      AND p.storage_path IS NOT NULL ${expected === null ? '' : 'AND p.revision=$2::uuid'}
    LIMIT 2`,
    expected === null ? [account] : [account, expected],
  );
  if (rows.length === 0) return { state: 'absent' };
  if (rows.length !== 1) throw new Error('student-photo-identity-ambiguous');
  const row = rows[0]!;
  const metadata = portraitMetadataV1.parse({
    contractVersion: 1,
    accountId: account,
    revision: row.revision,
    width: Number(row.width),
    height: Number(row.height),
  });
  if (expected === null) return { state: 'metadata', metadata };
  if (metadata.revision !== expected) throw new Error('student-photo-revision-mismatch');
  if (typeof row.storage_path !== 'string' || typeof row.portrait_sha256 !== 'string')
    throw new Error('student-photo-storage-unavailable');
  return {
    state: 'located',
    metadata,
    object: {
      path: row.storage_path,
      byteSize: Number(row.byte_size),
      sha256: row.portrait_sha256,
      width: metadata.width,
      height: metadata.height,
    },
  };
}

/** Fresh accessEnabled/calendar/block/security-version/session checks share the data snapshot.
 * Bytes already in flight cannot be revoked; the Storage read happens after this snapshot ends. */
export async function readOwnPortraitV1(
  sql: StudentPortalPostgresSqlV1,
  cryptoPort: CryptoPortV1,
  token: string,
  revision: string | null,
  onVerifiedAccount?: (accountId: string) => Promise<void>,
): Promise<PortraitLookupV1 | null> {
  return new SessionServiceV1(sql, cryptoPort, undefined, true, onVerifiedAccount).withAuthorized(
    token,
    (context, tx) => readPublishedPortraitV1(tx, context.account.id, revision),
  );
}
