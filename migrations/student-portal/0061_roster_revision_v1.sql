-- What changes the students and their classes counted apart from their grades. In a year typed in the
-- teachers' portal every grade saved moves `academic_counter`, all day long, and whatever was being
-- decided on it was refused as old: the reading of the Smecel's list, the accounts, the QR codes.
-- - `academic_revision.roster_counter`: only what changes the list of students moves it.
-- - The Conciliação of a year after 2026 goes by it. 2026, whose grades and list come from workbooks,
--   stays as it is: nothing prepared for it is lost. The accounts go by it in every year
--   (server/student-portal/admin/common-v1.ts).
-- Same owners, grants and signatures. After 0060 and BEFORE the deploy: the code before it does not read
-- the new column.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
SELECT pg_advisory_xact_lock_shared(613,0);
SELECT pg_advisory_xact_lock(613,academic_year) FROM student_portal.academic_revision ORDER BY academic_year ASC;

ALTER TABLE student_portal.academic_revision ADD COLUMN roster_counter numeric(20,0) NOT NULL DEFAULT 1;
CREATE OR REPLACE FUNCTION student_portal.record_gradebook_change_v1(
  p_event_id uuid,
  p_academic_year smallint,
  p_cause text,
  p_affects_academic boolean,
  p_student_ids integer[],
  p_occurred_at timestamptz
)
RETURNS TABLE(data_version text, reset_version text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, student_portal
AS $$
DECLARE
  v_row student_portal.academic_revision%ROWTYPE;
  v_existing student_portal.revision_event%ROWTYPE;
BEGIN
  IF p_academic_year IS NULL OR p_academic_year NOT BETWEEN 2000 AND 9999 THEN
    RAISE EXCEPTION 'student-portal-year-not-supported' USING ERRCODE = '22023';
  END IF;
  IF p_cause NOT IN ('relation','marks','council','academic-policy','diagnostics','audit-treatment','bulletin-snapshot') THEN
    RAISE EXCEPTION 'student-portal-revision-cause-invalid' USING ERRCODE = '22023';
  END IF;
  IF p_student_ids IS NULL OR EXISTS (SELECT 1 FROM unnest(p_student_ids) AS id WHERE id IS NULL OR id <= 0) THEN
    RAISE EXCEPTION 'student-portal-student-ids-invalid' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_existing
  FROM student_portal.revision_event
  WHERE event_id = p_event_id;
  IF FOUND THEN
    RETURN QUERY SELECT v_existing.data_version, v_existing.reset_version;
    RETURN;
  END IF;

  UPDATE student_portal.academic_revision
  SET academic_counter = academic_counter + CASE WHEN p_affects_academic THEN 1 ELSE 0 END,
      roster_counter = roster_counter + CASE WHEN p_cause = 'relation' THEN 1 ELSE 0 END,
      reset_counter = reset_counter + 1,
      updated_at = p_occurred_at
  WHERE academic_year = p_academic_year
  RETURNING * INTO v_row;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'student-portal-revision-state-missing' USING ERRCODE = '55000';
  END IF;

  INSERT INTO student_portal.revision_event
    (event_id, academic_year, student_ids, cause, affects_academic, affects_reset,
     data_version, reset_version, portal_link_version, occurred_at)
  VALUES
    (p_event_id, p_academic_year, p_student_ids, p_cause, p_affects_academic, true,
     v_row.academic_generation || ':' || v_row.academic_counter::text,
     v_row.reset_generation || ':' || v_row.reset_counter::text,
     v_row.portal_link_generation || ':' || v_row.portal_link_counter::text,
     p_occurred_at);

  RETURN QUERY SELECT
    v_row.academic_generation || ':' || v_row.academic_counter::text,
    v_row.reset_generation || ':' || v_row.reset_counter::text;
END
$$;

-- Only the owner may replace this one: borrow the bridge role, as 0039 did, and give it back.
GRANT student_reconciliation_bridge_v1 TO CURRENT_USER WITH SET TRUE, INHERIT FALSE;
GRANT CREATE ON SCHEMA student_portal TO student_reconciliation_bridge_v1;
DO $$ DECLARE migrator name := current_user; BEGIN
  SET LOCAL ROLE student_reconciliation_bridge_v1;
  CREATE OR REPLACE FUNCTION student_portal.reconciliation_revision_v1(p_year smallint)
  RETURNS text LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog AS $fn$
    SELECT concat(academic_generation,':',CASE WHEN academic_year>2026 THEN roster_counter ELSE academic_counter END,
        ':',portal_link_generation,':',portal_link_counter)
      FROM student_portal.academic_revision WHERE academic_year=p_year
  $fn$;
  EXECUTE format('SET LOCAL ROLE %I', migrator);
END $$;
REVOKE CREATE ON SCHEMA student_portal FROM student_reconciliation_bridge_v1;
REVOKE student_reconciliation_bridge_v1 FROM CURRENT_USER;
COMMIT;
