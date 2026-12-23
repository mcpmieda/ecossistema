-- What the Portal stopped reading (BN-DEC-132). Since 0055 an account is of a person: where they are in
-- each year comes from `student_year_v1`, and the year of birth, the first access's PIN, from
-- `student_birth_v1`. What kept that account by account goes:
-- - the synchronization that gave every student an account and followed the class of each;
-- - the year of birth typed by hand, the password made from it and the credentials the Conciliação
--   prepared to change them;
-- - the closure of links, with the accounts the school had closed, which nobody ever used;
-- - the account's own year, link, eligibility, closure and PIN version.
-- Applied AFTER the deploy: the code before it still reads all this. Cards, passwords, sessions,
-- settings and the audit stay. Depends on 0056 and on attendance 0015.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '60s';
SELECT pg_advisory_xact_lock(613,0);

DROP TRIGGER account_student_uid_v1 ON student_portal.account;
DROP FUNCTION student_portal.assign_student_uid_v1(),
  student_portal.synchronize_gradebook_profiles_v1(),
  student_portal.synchronize_profiles_v1(boolean),
  student_portal.apply_reconciliation_credentials_v1(uuid,uuid),
  student_portal.stage_reconciliation_credential_v1(uuid,uuid,uuid,jsonb),
  student_portal.reconciliation_credential_targets_v1(uuid,uuid,uuid,bigint,integer),
  student_portal.prepare_reconciliation_separation_v1(uuid,uuid,uuid,bigint),
  student_portal.assert_reconciliation_batch_v1(uuid,uuid,uuid,bigint),
  student_portal.cleanup_reconciliation_credentials_v1(integer),
  student_portal.clear_reconciliation_credentials_v1(smallint),
  student_portal.reconciliation_credential_counts_v1(smallint),
  student_portal.reconciliation_accounts_v1(smallint),
  student_portal.reset_reconciliation_state_v1(smallint);
DROP VIEW student_portal.account_birth_v1;

-- The reports that expired waiting, now with no credentials of theirs to discard. Only the owner may
-- replace it: borrow the bridge role, as 0033 did, and give it back.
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
-- With the credentials, the role has nothing else to do with the accounts.
DROP POLICY reconciliation_bridge_v1 ON student_portal.account;
DROP POLICY reconciliation_bridge_v1 ON student_portal.audit_event;
DROP POLICY reconciliation_bridge_v1 ON student_portal.auth_challenge;
DROP POLICY reconciliation_bridge_v1 ON student_portal.password_credential;
REVOKE ALL ON student_portal.account, student_portal.audit_event, student_portal.auth_challenge,
  student_portal.password_credential, student_portal.academic_binding_v1, student_portal.student_year_v1
  FROM student_reconciliation_bridge_v1;

DROP TABLE student_portal.reconciliation_credential_stage_v1, student_portal.reconciliation_credential_attempt_v1,
  student_portal.reconciliation_birth_v1, student_portal.account_access_data, student_portal.link_close_preview,
  student_portal.link_closure, student_portal.lifecycle_snapshot, student_portal.lifecycle_control;
ALTER TABLE student_portal.year_reset_preview_proof DROP COLUMN reconciliation_staging_digest;

-- What the closed accounts added to the version of every list of accounts goes on (accounts-remove-v1.ts).
WITH closed AS (DELETE FROM student_portal.account WHERE closed_at IS NOT NULL RETURNING version)
UPDATE student_portal.academic_revision
  SET portal_link_counter=portal_link_counter+(SELECT COALESCE(sum(version),0)+1 FROM closed),updated_at=now();
-- The view of 0055, without the closure.
CREATE OR REPLACE VIEW student_portal.student_year_v1 AS
SELECT a.ano AS academic_year, a.id AS student_id, a.student_uid, COALESCE(account.id,a.student_uid) AS account_id,
  account.id IS NOT NULL AS has_account,
  s.name, t.id AS class_id, t.codigo AS class_code, t.nome AS class_name, t.etapa AS grade,
  CASE upper(btrim(t.turno)) WHEN 'MATUTINO' THEN 'MATUTINO' WHEN 'VESPERTINO' THEN 'VESPERTINO'
    WHEN 'NOTURNO' THEN 'NOTURNO' END AS shift, v.situacao AS status
FROM gradebook.aluno a
-- Each name by its key: every request of the Portal reads one student, and a plain join would work
-- out the names of the whole school for it. OFFSET 0 keeps the lookup inside the loop.
CROSS JOIN LATERAL (SELECT p.name FROM student_portal.academic_student_v1 p WHERE p.student_id=a.id OFFSET 0) s
LEFT JOIN gradebook.vinculo v ON v.aluno_id=a.id AND v.situacao IS DISTINCT FROM 6
LEFT JOIN gradebook.turma t ON t.id=v.turma_id
LEFT JOIN student_portal.account account ON account.student_uid=a.student_uid
WHERE a.ano>=2026;
-- The checks of the versions go with the PIN's and come back without it.
ALTER TABLE student_portal.account DROP COLUMN academic_year, DROP COLUMN gradebook_student_id,
  DROP COLUMN eligibility, DROP COLUMN closed_at, DROP COLUMN pin_version,
  ADD CONSTRAINT student_portal_account_versions_v1 CHECK (version>=0 AND security_version>=0);
ALTER TABLE student_portal.password_credential DROP COLUMN pin_verifier, DROP COLUMN pin_version;
ALTER TABLE student_portal.auth_challenge DROP COLUMN pin_version,
  ADD CONSTRAINT student_portal_auth_challenge_versions_v1 CHECK (security_version>=0);
-- An account never changes hands: the application writes everything of it but whose it is.
REVOKE UPDATE ON student_portal.account FROM student_portal_app;
GRANT UPDATE(auth_state,blocked,version,security_version,updated_at) ON student_portal.account TO student_portal_app;

-- The report of the Coletor no longer stops halfway for the credentials: one left there is read again.
UPDATE attendance.student_report_state_v2 SET outcome='awaiting_relation' WHERE outcome='preparing';
ALTER TABLE attendance.student_report_state_v2 DROP CONSTRAINT student_report_state_v2_outcome_check,
  ADD CONSTRAINT student_report_state_v2_outcome_check CHECK (outcome IN ('applied','awaiting_relation','review'));
COMMIT;
