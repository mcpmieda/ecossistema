-- The auto-update approval without opening every student's publication (owner decision of
-- 14/12/2026, BN-DEC-087). Each capture, so each grade or Conselho write, ends by approving the head
-- for every student whose auto-update is on, and to know who may be approved it opened each
-- student's whole payload only to read its link: 0.53 s for 351 students, about half of what a
-- Conselho vote waited. A source has a class only when the student has exactly one link, and the
-- capture keeps every source equal to what it would build now, so the link is read live, as the
-- Portal's readers already do (TARGETS_V2). In production both rules approved the same 351 students
-- (compared before applying), this one in 18 ms.
-- The approval is not part of the publication format (0046): no full capture. The migration runs it
-- once, which writes the same approvals again. Same owner, grants, signature and settings (0022, 0034).
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='30s';
SELECT pg_advisory_xact_lock_shared(613,0);
SELECT pg_advisory_xact_lock(613,2026);
CREATE OR REPLACE FUNCTION student_portal.pin_publication_auto_approval_v2() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog SET work_mem='16MB' AS $$
BEGIN
  INSERT INTO student_portal.publication_auto_approval_v2(academic_year,student_id,class_id,generation,revision)
  SELECT 2026,s.student_id,s.class_id,h.generation,h.revision
  FROM student_portal.publication_source_head_v2 h
  JOIN student_portal.academic_revision r ON r.academic_year=h.academic_year
    AND r.academic_generation=h.generation AND r.academic_counter=h.revision
  CROSS JOIN LATERAL (SELECT DISTINCT ON(student_id) student_id,class_id
    FROM student_portal.publication_source_v2 WHERE academic_year=2026 AND generation=h.generation AND revision<=h.revision
    ORDER BY student_id,revision DESC) s
  LEFT JOIN student_portal.account a ON a.academic_year=2026 AND a.gradebook_student_id=s.student_id AND a.closed_at IS NULL
  LEFT JOIN student_portal.setting sa ON sa.scope_key='account:2026:'||a.id::text AND sa.field_key='autoUpdate'
  LEFT JOIN student_portal.academic_class_v1 c ON c.academic_year=2026 AND c.class_id=s.class_id
  LEFT JOIN student_portal.setting sh ON sh.scope_key='shift:2026:'||c.shift AND sh.field_key='autoUpdate'
  LEFT JOIN student_portal.setting sc ON sc.scope_key='class:2026:'||s.class_id::text AND sc.field_key='autoUpdate'
  LEFT JOIN student_portal.setting ss ON ss.scope_key='school:2026' AND ss.field_key='autoUpdate'
  WHERE h.academic_year=2026 AND s.class_id IS NOT NULL
    AND EXISTS (SELECT 1 FROM student_portal.academic_binding_v1 b WHERE b.academic_year=2026
      AND b.student_id=s.student_id AND b.class_id=s.class_id AND (b.status IS NULL OR b.status IN(1,2,7)))
    AND COALESCE(sa.value_json,sh.value_json,sc.value_json,ss.value_json,'false'::jsonb)='true'::jsonb
  ON CONFLICT(academic_year,student_id) DO UPDATE SET class_id=EXCLUDED.class_id,
    generation=EXCLUDED.generation,revision=EXCLUDED.revision;
END;
$$;
SELECT student_portal.pin_publication_auto_approval_v2();
COMMIT;
