/** Trusted SQL fragments shared by Self, administrative summaries and the inventory.
 * Callers provide SQL expressions from source code, never request text. Aliases p/t are
 * period/current target; `year` is the expression of the school year being read. Account decisions
 * remain bound to their publication class. */
const targetReleaseKeysV1 = (year: string) =>
  `ARRAY['school:'||${year},'class:'||${year}||':'||t.class_id,'account:'||${year}||':'||t.account_id]`;
export const schoolReleaseKeysV1 = (year: string) => `ARRAY['school:'||${year}]`;
export const parentReleaseKeysV1 = (year: string) =>
  `ARRAY['school:'||${year},CASE WHEN t.scope_kind='account' THEN 'class:'||${year}||':'||t.class_id END]`;
export function releaseSelectionSqlV1(year: string, keys = targetReleaseKeysV1(year)) {
  return `SELECT release.* FROM student_portal.publication_release_v2 release
    WHERE release.academic_year=${year} AND release.period=p.period
      AND release.scope_key=ANY(${keys})
      AND release.version>release.inherit_version
      AND (release.scope_kind<>'account' OR release.target_revision IS NULL OR release.bound_class_id=t.class_id)
    ORDER BY release.version DESC LIMIT 1`;
}
/** A deliberate return to a parent must not resurrect an origin-less legacy approval.
 * New explicit decisions still win normally; their versions exceed the inheritance marker. */
export const legacyAllowedSqlV1 = (year: string) => `NOT EXISTS(
  SELECT 1 FROM student_portal.publication_release_v2 inherited
  WHERE inherited.academic_year=${year} AND inherited.period=p.period
    AND inherited.scope_key=ANY(${targetReleaseKeysV1(year)})
    AND inherited.inherit_version>0
)`;
