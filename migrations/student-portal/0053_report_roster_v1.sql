-- From 2027 on the Smecel report is the school's roster (BN-DEC-131), so what this schema kept for
-- 2026 alone follows the year:
-- - The retention (0033, every 10 minutes) only looked at 2026: an expired report of another year
--   would keep its rows, with the students' data, for good. It now takes the year of the batch that
--   expired first; another year's is taken by the next run. Same body otherwise.
-- - The school calendar (0029) accepts the years after 2026.
-- Same owner, signature and grants; no data is changed. Depends on 0029 and 0033.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
ALTER TABLE student_portal.school_calendar_v1
  DROP CONSTRAINT school_calendar_v1_academic_year_check,
  ADD CONSTRAINT school_calendar_v1_academic_year_check CHECK (academic_year >= 2026);

-- Only the owner may replace the function: borrow the bridge role, as 0033 did, and give it back.
GRANT student_reconciliation_bridge_v1 TO CURRENT_USER WITH SET TRUE, INHERIT FALSE;
GRANT CREATE ON SCHEMA student_portal TO student_reconciliation_bridge_v1;
DO $$ DECLARE migrator name := current_user; BEGIN
  SET LOCAL ROLE student_reconciliation_bridge_v1;
  CREATE OR REPLACE FUNCTION student_portal.cleanup_reconciliation_pending_v1(p_limit integer DEFAULT 100)
  RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $fn$
  DECLARE v_year smallint; b record; v_count integer:=0;
  BEGIN
    IF p_limit<1 OR p_limit>200 THEN RAISE EXCEPTION 'student-reconciliation-cleanup-limit'; END IF;
    SELECT academic_year INTO v_year FROM gradebook.student_report_batch_v1
      WHERE state IN ('awaiting_relation','review_required','preparing') AND expires_at<=clock_timestamp()
      ORDER BY expires_at LIMIT 1;
    -- Nothing expired: no lock, so ADM writes never wait for an empty run.
    IF v_year IS NULL THEN RETURN 0; END IF;
    PERFORM pg_advisory_xact_lock_shared(613,0);
    PERFORM pg_advisory_xact_lock(613,v_year);
    PERFORM academic_year FROM gradebook.student_reconciliation_scope_v1 WHERE academic_year=v_year FOR UPDATE;
    FOR b IN SELECT id FROM gradebook.student_report_batch_v1 WHERE academic_year=v_year
      AND state IN ('awaiting_relation','review_required','preparing') AND expires_at<=clock_timestamp()
      ORDER BY expires_at,id LIMIT p_limit FOR UPDATE SKIP LOCKED LOOP
      DELETE FROM student_portal.reconciliation_credential_stage_v1 WHERE batch_id=b.id;
      DELETE FROM student_portal.reconciliation_credential_attempt_v1 WHERE batch_id=b.id;
      DELETE FROM gradebook.student_report_pending_row_v1 WHERE batch_id=b.id;
      UPDATE gradebook.student_report_batch_v1 SET state='expired',class_links='[]'::jsonb WHERE id=b.id;
      v_count:=v_count+1;
    END LOOP;
    IF v_count>0 THEN
      UPDATE gradebook.student_reconciliation_scope_v1 SET revision=revision+1 WHERE academic_year=v_year;
    END IF;
    RETURN v_count;
  END $fn$;
  EXECUTE format('SET LOCAL ROLE %I', migrator);
END $$;
REVOKE CREATE ON SCHEMA student_portal FROM student_reconciliation_bridge_v1;
REVOKE student_reconciliation_bridge_v1 FROM CURRENT_USER;
COMMIT;
