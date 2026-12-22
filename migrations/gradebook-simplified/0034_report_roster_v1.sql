-- From 2027 on the Smecel report is the school's roster (BN-DEC-131): it names students who are not
-- in the year yet, some already known from an earlier year and some new.
-- - A prepared row points at the person, no longer at the student of the year, whom only applying the
--   report creates.
-- - The row of a new student carries the chosen profile before the person exists.
-- - The input guard (Portal 0018) lets an earlier student be enrolled again with the same UID while a
--   row of a prepared batch of that year, still in its term, points at that person. Any other reuse
--   is still refused.
-- - Applying a report samples the roster's tables again (ANALYZE needs MAINTAIN): the planner expects
--   one student in a year it has never seen, and the first lists of it would take a minute.
-- No data is changed. Apply before the code that writes these rows is published.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
ALTER TABLE gradebook.student_report_pending_row_v1
  DROP CONSTRAINT student_report_pending_row_v1_target_uid_academic_year_fkey,
  ADD FOREIGN KEY(target_uid) REFERENCES gradebook.student_identity(id) ON DELETE NO ACTION,
  DROP CONSTRAINT student_report_pending_row_v1_check,
  ADD CONSTRAINT student_report_pending_row_v1_check CHECK(NOT selected_profile OR target_uid IS NOT NULL
    OR target_rule IS NOT DISTINCT FROM 'new_student');
CREATE OR REPLACE FUNCTION gradebook.guard_student_uid_input_v1()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER
SET search_path = pg_catalog
AS $$
BEGIN
  IF NEW.student_uid IS NULL THEN RETURN NEW; END IF;
  IF current_user=(SELECT pg_get_userbyid(c.relowner) FROM pg_class c WHERE c.oid=TG_RELID) THEN
    RETURN NEW;
  END IF;
  IF EXISTS (SELECT 1 FROM gradebook.aluno s
    WHERE s.id=NEW.id AND s.ano=NEW.ano AND s.student_uid=NEW.student_uid) THEN
    RETURN NEW;
  END IF;
  IF EXISTS (SELECT 1 FROM gradebook.student_report_pending_row_v1 r
    JOIN gradebook.student_report_batch_v1 b ON b.id=r.batch_id
    WHERE r.academic_year=NEW.ano AND r.target_uid=NEW.student_uid
      AND b.state='preparing' AND b.expires_at>clock_timestamp()) THEN
    RETURN NEW;
  END IF;
  RAISE EXCEPTION 'student-identity-reuse-requires-owner-restore' USING ERRCODE='42501';
END
$$;
GRANT MAINTAIN ON gradebook.turma,gradebook.aluno,gradebook.vinculo,gradebook.student_report_class_v1,gradebook.student_report_profile_v1,
  gradebook.student_source_record_v1,gradebook.student_source_observation_v1,gradebook.student_source_link_v1 TO gradebook_app;
COMMIT;
