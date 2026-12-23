import { z } from 'zod';
import { STUDENT_NAME_MAX_LENGTH_V1 } from '../../../shared/student-identity/student-identity-v1';
import {
  assessmentLabelV1,
  assessmentNamesSchemaV1,
} from '../../../shared/gradebook-contracts/settings/assessment-names-v1';
import { academicLabelV1 } from '../../../shared/gradebook-contracts/student-portal/academic-student-reader-v1';
import {
  selfResponseV1,
  type SelfResponseV1,
} from '../../../shared/student-portal-contracts/self-v1';
import type {
  AccountRecordV1,
  PortalTransactionV1,
} from '../../../shared/student-portal-contracts/ports-v1';
import type {
  StudentPortalPostgresQueryV1,
  StudentPortalPostgresSqlV1,
} from '../persistence/postgres-persistence-v1';
import { accessContextV1, type AccessContextV1 } from '../auth/transaction-v1';
import type { StudentYearV1 } from '../auth/student-years-v1';
import { attendanceShownV1 } from '../policies/attendance-v1';
import type { PolicyServiceV1 } from '../policies/policy-service-v1';
import { scopedSelfV2 } from './scoped-self-v2';

/** The student's record as the ADM previews it in one school year: the same reading as /me, whether
 * the access is open or not. Reserved for a caller-owned REPEATABLE READ READ ONLY transaction. */
export async function publicationContextV1(
  sql: StudentPortalPostgresSqlV1,
  tx: StudentPortalPostgresQueryV1,
  store: PortalTransactionV1,
  accountId: string,
  year: number,
) {
  const access = await accessContextV1(sql, tx, store, accountId, { includeClosed: true, year });
  if (!access) return null;
  return publicationContextFromRowsV1(
    access,
    await readPublicationProfileRowsV1(tx, access.student),
  );
}

/** What of the profile a publication is shown with; over `student_year_v1 s`. */
export const PUBLICATION_PROFILE_SQL_V1 = `s.name,s.class_name,s.status,
    COALESCE((SELECT y.assessment_names FROM student_portal.academic_year_policy_v1 y
      WHERE y.academic_year=s.academic_year),'{}'::jsonb) AS assessment_names,
    COALESCE((SELECT jsonb_agg(jsonb_build_object('id',i.assessment_id,'term',i.term,'slot',i.slot,'label',i.label))
      FROM student_portal.academic_offer_v1 o JOIN student_portal.academic_instrument_v1 i ON i.offer_id=o.offer_id
      WHERE o.academic_year=s.academic_year AND o.class_id=s.class_id AND i.slot IN (1,2)),'[]'::jsonb) AS assessments`;
/** The profile the projection is scoped by: names, class, status and assessment labels. */
function readPublicationProfileRowsV1(
  tx: StudentPortalPostgresQueryV1,
  { academicYear, studentId }: StudentYearV1,
) {
  return tx.unsafe(
    `SELECT ${PUBLICATION_PROFILE_SQL_V1} FROM student_portal.student_year_v1 s
    WHERE s.academic_year=$1 AND s.student_id=$2`,
    [academicYear, studentId],
  );
}

/**
 * /me: the session already resolved account, year, policy and clock in this same snapshot
 * (withSession, access open), so only the profile is read before the projection.
 */
export async function readSelfForAccessContextV1(
  tx: StudentPortalPostgresQueryV1,
  context: AccessContextV1,
  requestId: string,
): Promise<SelfResponseV1 | null> {
  if (context.account.state !== 'active') return null;
  const publication = publicationContextFromRowsV1(
    context,
    await readPublicationProfileRowsV1(tx, context.student),
  );
  if (!publication) return null;
  const self = labelPublishedAssessmentsV1(
    await scopedSelfV2(tx, publication, requestId),
    publication.assessmentLabels,
  );
  return selfResponseV1.parse({
    ...self,
    ...(context.years.length > 1 ? { years: context.years } : {}),
    showFrequency: attendanceShownV1(context, 'showFrequency'),
    showSchedule: attendanceShownV1(context, 'showSchedule'),
    showIncidents: attendanceShownV1(context, 'showIncidents'),
  });
}

// Built once: a schema created for each student costs more than the validation it performs.
const profileNameV1 = z.string().min(1).max(STUDENT_NAME_MAX_LENGTH_V1);
const profileClassLabelV1 = z.string().min(1).max(80);
const profileAssessmentsV1 = z
  .array(
    z.object({
      id: z.number().int().positive(),
      term: z.number().int().min(1).max(3),
      slot: z.union([z.literal(1), z.literal(2)]),
      label: z.string().nullable(),
    }),
  )
  .max(600);

/** Single-target and batched reads share this profile validation and presentation assembly. */
export function publicationContextFromRowsV1(
  context: {
    account: AccountRecordV1;
    student: Pick<StudentYearV1, 'academicYear' | 'studentId'>;
    policy: Awaited<ReturnType<PolicyServiceV1['readSnapshotInTransaction']>>;
    now: Date;
  },
  rows: readonly Record<string, unknown>[],
) {
  const accountId = context.account.id;
  const [row] = rows;
  if (!row || context.policy.classId === null) return null;
  let academicState;
  if (row.status === 2) {
    academicState = 'assisted' as const;
  } else if (row.status === 1) {
    academicState = 'special' as const;
  } else {
    academicState = 'regular' as const;
  }
  const profile = {
    accountId,
    link: { academicYear: context.student.academicYear, studentId: context.student.studentId },
    name: profileNameV1.parse(row.name),
    classLabel: profileClassLabelV1.parse(row.class_name),
    academicState,
    result: academicState === 'assisted' ? ('not-applicable' as const) : ('in-progress' as const),
  };
  const names = assessmentNamesSchemaV1.parse(row.assessment_names ?? {});
  const assessments = profileAssessmentsV1.parse(row.assessments ?? []);
  const assessmentLabels = new Map(
    assessments.map((item) => [
      item.id,
      academicLabelV1(assessmentLabelV1(item.slot, item.term, names, item.label)),
    ]),
  );
  return { ...context, profile, assessmentLabels };
}

/** Presentation-only overlay. Frozen marks, visibility, and publication revisions stay intact. */
export function labelPublishedAssessmentsV1(
  value: SelfResponseV1,
  labels: ReadonlyMap<number, string>,
): SelfResponseV1 {
  if (!labels.size || value.state !== 'ready') return value;
  return {
    ...value,
    subjects: value.subjects.map((subject) => ({
      ...subject,
      periods: subject.periods.map((period) =>
        period.partials
          ? {
              ...period,
              partials: period.partials.map((partial) => ({
                ...partial,
                label: labels.get(partial.assessmentId) ?? partial.label,
              })),
            }
          : period,
      ),
    })),
  };
}
