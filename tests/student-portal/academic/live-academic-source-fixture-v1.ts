import { ACTIVE_INSTRUMENT_PREDICATE_V1 } from '../../../server/gradebook/persistence/postgres/active-instrument-predicate-v1';
import {
  AcademicStudentReaderPostgresV1,
  academicToSelfV1,
} from '../../../server/student-portal/academic/academic-reader-v1';
import type { StudentPortalPostgresQueryV1 } from '../../../server/student-portal/persistence/postgres-persistence-v1';
import {
  academicVersionSchemaV1,
  portalAcademicLinkSchemaV1,
  type PortalAcademicLinkV1,
} from '../../../shared/gradebook-contracts/student-portal/academic-revision-v1';

/*
 * Reference query for tests only: it reads the current academic views, which production never does
 * (the Portal serves only the stored, approved edition). It is the oracle that the SQL capture of
 * the prepared edition and the projector are compared against.
 */
// Preserve the official predicate verbatim apart from its relation adapter. Evidence is
// instrument-wide, but only this student's value is ever selected into the snapshot.
const activeInstrument = ACTIVE_INSTRUMENT_PREDICATE_V1.replace(
  'gradebook.nota evidence',
  '(SELECT assessment_id AS instrumento_id FROM student_portal.academic_mark_v1) evidence',
);

export const ACADEMIC_STUDENT_QUERY_V1 = `WITH context AS (
  SELECT a.id AS account_id,s.name,r.academic_generation||':'||r.academic_counter::text AS data_version,
    y.minimum_approval,y.max_council_components,COALESCE(to_jsonb(y)->'assessment_names','{}'::jsonb) AS assessment_names,
    COALESCE((to_jsonb(y)->>'regiment_limit')::integer,0) AS regiment_limit,
    COALESCE((SELECT jsonb_agg(jsonb_build_object('academicYear',b.academic_year,'studentId',b.student_id,
      'classId',b.class_id,'status',b.status,'classLabel',b.class_name)) FROM student_portal.academic_binding_v1 b
      WHERE b.academic_year=$1 AND b.student_id=$2 AND b.status IS DISTINCT FROM 6),'[]'::jsonb) AS bindings,
    (SELECT decision FROM student_portal.academic_council_decision_v1 WHERE academic_year=$1 AND student_id=$2) AS decision
  FROM student_portal.account a JOIN student_portal.academic_student_v1 s
    ON s.student_id=a.gradebook_student_id AND s.academic_year=a.academic_year
  JOIN student_portal.academic_revision r ON r.academic_year=a.academic_year
  JOIN student_portal.academic_year_policy_v1 y ON y.academic_year=a.academic_year
  WHERE a.academic_year=$1 AND a.gradebook_student_id=$2 AND a.closed_at IS NULL
), target AS (SELECT *,CASE WHEN jsonb_array_length(bindings)=1 THEN (bindings->0->>'classId')::integer ELSE NULL END AS class_id FROM context)
SELECT target.*,COALESCE((SELECT jsonb_agg(jsonb_build_object(
  'offerId',o.offer_id,'subjectId',o.subject_id,'label',o.subject_label,
  'instruments',COALESCE((SELECT jsonb_agg(jsonb_build_object('id',i.id,'term',i.trimestre,'slot',i.slot,
      'maximum',i.maximo,'label',i.descricao,'value',n.value,'observed',n.assessment_id IS NOT NULL) ORDER BY i.trimestre,i.slot)
    FROM (SELECT assessment_id AS id,offer_id AS oferta_id,term AS trimestre,slot,maximum AS maximo,label AS descricao
      FROM student_portal.academic_instrument_v1) i
    LEFT JOIN student_portal.academic_mark_v1 n ON n.assessment_id=i.id AND n.student_id=$2
    WHERE i.oferta_id=o.offer_id AND ${activeInstrument}),'[]'::jsonb),
  'closure',(SELECT jsonb_build_object('am1',f.am1_fonte,'am2',f.am2_fonte,'am3',f.am3_fonte,
    'rec1',f.rec1,'rec2',f.rec2,'rec3',f.rec3,'nc',f.rec_nc_mask,'annual',f.u_fonte)
    FROM student_portal.academic_closure_v1 f WHERE f.offer_id=o.offer_id AND f.student_id=$2)))
  FROM (SELECT * FROM student_portal.academic_offer_v1 WHERE academic_year=$1 AND class_id=target.class_id
    ORDER BY offer_id LIMIT 101) o),'[]'::jsonb) AS offers FROM target`;

/** The same engine over the live views, for a single account and revision. */
export async function readLiveSourceV1(
  tx: StudentPortalPostgresQueryV1,
  input: PortalAcademicLinkV1,
  expectedDataVersion: string,
) {
  const link = portalAcademicLinkSchemaV1.parse(input);
  academicVersionSchemaV1.parse(expectedDataVersion);
  const rows = await tx.unsafe(ACADEMIC_STUDENT_QUERY_V1, [link.academicYear, link.studentId]);
  if (rows.length !== 1 || rows[0]!.data_version !== expectedDataVersion) return null;
  return new AcademicStudentReaderPostgresV1().projectPreparedSourceV2(
    link,
    expectedDataVersion,
    rows[0]!,
  );
}

export async function readOfficialV1(
  tx: StudentPortalPostgresQueryV1,
  link: PortalAcademicLinkV1,
  expectedDataVersion: string,
) {
  const result = await readLiveSourceV1(tx, link, expectedDataVersion);
  return result === null
    ? null
    : {
        dataVersion: result.student.dataVersion,
        ...academicToSelfV1(result.student, result.accountId),
      };
}

export async function readOfficialInTransactionV1(
  tx: StudentPortalPostgresQueryV1,
  link: PortalAcademicLinkV1,
  expectedDataVersion: string,
) {
  return (await readLiveSourceV1(tx, link, expectedDataVersion))?.student ?? null;
}

/** The current academic revision (`generation:counter`), read from the live view. */
export async function currentRevisionV1(tx: StudentPortalPostgresQueryV1): Promise<string> {
  const rows = await tx.unsafe(
    "SELECT academic_generation||':'||academic_counter::text AS revision FROM student_portal.academic_revision WHERE academic_year=2026",
  );
  if (rows.length !== 1) throw new Error('student-portal-publication-unavailable');
  return academicVersionSchemaV1.parse(rows[0]!.revision);
}
