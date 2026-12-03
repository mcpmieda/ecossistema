import { hasExactKeysV1, isPlainRecordV1 } from './plain-record-v1';

const FRONTEND_DIAGNOSTIC_VERSION_V1 = 1 as const;
export const FRONTEND_DIAGNOSTIC_ROUTE_V1 = '/api/observability/frontend-diagnostic';

export const FRONTEND_DIAGNOSTIC_CATEGORIES_V1 = ['module-load', 'render', 'read'] as const;

export type FrontendDiagnosticCategoryV1 = (typeof FRONTEND_DIAGNOSTIC_CATEGORIES_V1)[number];

/** All the Portal's browser reports: which kind of failure. No person, page, release or id. */
interface FrontendDiagnosticSubmissionV1 {
  readonly version: 1;
  readonly category: FrontendDiagnosticCategoryV1;
}

export function inspectFrontendDiagnosticSubmissionV1(
  value: unknown,
): value is FrontendDiagnosticSubmissionV1 {
  return (
    isPlainRecordV1(value) &&
    hasExactKeysV1(value, ['version', 'category']) &&
    value.version === FRONTEND_DIAGNOSTIC_VERSION_V1 &&
    typeof value.category === 'string' &&
    (FRONTEND_DIAGNOSTIC_CATEGORIES_V1 as readonly string[]).includes(value.category)
  );
}
