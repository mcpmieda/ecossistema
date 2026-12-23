import {
  adminReadResponseV2,
  type AdminReadQueryV2,
} from '../../../shared/student-portal-contracts/admin-read-v2';
import {
  boundSqlV1,
  portalStoreV1,
  type StudentPortalPostgresQueryV1,
} from '../persistence/postgres-persistence-v1';
import { publicationContextV1 } from '../publication/self-projection-reader-v1';
import { PortalYearErrorV1 } from '../runtime/http-v1';
import { termClosingPreviewV2 } from '../publication/scoped-self-v2';

/**
 * Fechamento do trimestre preview in the student's record (D12, R7). Same engine and
 * variants as the student page, inside the caller's read-only snapshot; like the other record
 * reads it writes nothing. `available: false` for who does not open that year in the Portal: blocked,
 * out of the school, or with its lessons still to begin.
 */
export async function readClosingPreviewV2(
  tx: StudentPortalPostgresQueryV1,
  query: AdminReadQueryV2,
  requestId: string,
  now: Date,
) {
  if (query.scope.kind !== 'account')
    throw new Error('student-portal-closing-preview-invalid-request');
  const accountId = query.scope.accountId.toLowerCase();
  const context = await publicationContextV1(
    boundSqlV1(tx),
    tx,
    portalStoreV1(tx),
    accountId,
    query.scope.academicYear,
  ).catch((error: unknown) => {
    if (error instanceof PortalYearErrorV1) return null;
    throw error;
  });
  const preview = context
    ? await termClosingPreviewV2(tx, context)
    : {
        mode: 'conclusion' as const,
        closedPeriods: [],
        visibleToStudent: false,
        subjects: [],
        summary: undefined,
      };
  return adminReadResponseV2.parse({
    contractVersion: 2,
    requestId,
    observedAt: now.toISOString(),
    state: 'closing-preview',
    scope: query.scope,
    available: context !== null,
    visibleToStudent: preview.visibleToStudent,
    mode: preview.mode,
    closedPeriods: preview.closedPeriods,
    subjects: preview.subjects,
    ...(preview.summary ? { summary: preview.summary } : {}),
  });
}
