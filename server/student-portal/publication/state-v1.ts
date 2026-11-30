import { academicVersionSchemaV1 } from '../../../shared/gradebook-contracts/student-portal/academic-revision-v1';

/** The query's one parameter: the account or the class; the whole school has none. */
export function scopeParametersV1(scope: { kind: string; accountId?: unknown; classId?: unknown }) {
  if (scope.kind === 'account') return [scope.accountId];
  return scope.kind === 'class' ? [scope.classId] : [];
}

export const PERIODS_V1 = ['T1', 'T2', 'T3', 'REC1', 'REC2', 'REC3'] as const;
export { adminDigestV1 as publicationDigestV1 } from '../admin/common-v1';
/** Exact per-period provenance within the V1 128-character revision bound; no hidden academic values. */
export function dataVectorV1(revisions: readonly (string | null)[]): string {
  if (revisions.length !== 6) throw new Error('student-portal-publication-vector-invalid');
  const generations = new Set(
    revisions
      .filter((value) => value !== null)
      .map((value) => academicVersionSchemaV1.parse(value).split(':')[0]),
  );
  if (generations.size > 1) throw new Error('student-portal-publication-generation-conflict');
  const generation = [...generations][0] ?? '0'.repeat(32);
  const value = `data:${generation}:${revisions.map((revision) => (revision === null ? '0' : BigInt(revision.split(':')[1]!).toString(36))).join('_')}`;
  if (value.length > 128) throw new Error('student-portal-publication-vector-invalid');
  return value;
}
