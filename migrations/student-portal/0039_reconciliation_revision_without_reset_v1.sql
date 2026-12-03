-- BUG-001 (auditoria de 25/11/2026): the Conciliação revision included reset_counter, which every
-- Frequência write and every OneDrive diagnostics write increments, so decisions, prepared credential
-- batches and the Relação movement review failed with "Dados alterados" without a real change.
-- The revision now has only the academic and portal-link counters; the yearly reset still rotates
-- both generations. assert_reconciliation_batch_v1 reads it through reconciliation_revision_v1, so
-- the format lives in one place.
-- DES-011: apply_reconciliation_credentials_v1 no longer rewrites a reconciliation_birth_v1 row whose
-- observation and birth date did not change (it only refreshed updated_at, which nothing reads).
-- Same owner (student_reconciliation_bridge_v1), signatures and grants; no data is changed. Batches
-- prepared before this migration conflict once and are prepared again. Depends on 0025.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

-- Only the owner may replace the functions: borrow the bridge role, as 0033 did, and give it back.
GRANT student_reconciliation_bridge_v1 TO CURRENT_USER WITH SET TRUE, INHERIT FALSE;
GRANT CREATE ON SCHEMA student_portal TO student_reconciliation_bridge_v1;
DO $$ DECLARE migrator name := current_user; BEGIN
  SET LOCAL ROLE student_reconciliation_bridge_v1;
  CREATE OR REPLACE FUNCTION student_portal.reconciliation_revision_v1(p_year smallint)
  RETURNS text LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog AS $fn$
    SELECT concat(academic_generation,':',academic_counter,':',portal_link_generation,':',portal_link_counter)
      FROM student_portal.academic_revision WHERE academic_year=p_year
  $fn$;

  CREATE OR REPLACE FUNCTION student_portal.assert_reconciliation_batch_v1(p_batch uuid,p_actor uuid,p_generation uuid,p_revision bigint)
  RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $fn$
  DECLARE b record; s record; v_academic text;
  BEGIN
    PERFORM pg_advisory_xact_lock_shared(613,0);
    PERFORM pg_advisory_xact_lock(613,2026);
    v_academic:=student_portal.reconciliation_revision_v1(2026::smallint);
    SELECT * INTO s FROM gradebook.student_reconciliation_scope_v1 WHERE academic_year=2026;
    SELECT * INTO b FROM gradebook.student_report_batch_v1 WHERE id=p_batch;
    IF b.id IS NULL OR b.actor_id IS DISTINCT FROM p_actor OR b.academic_year<>2026
      OR b.generation IS DISTINCT FROM p_generation OR s.generation IS DISTINCT FROM p_generation
      OR b.base_revision IS DISTINCT FROM p_revision OR s.revision IS DISTINCT FROM p_revision
      OR b.base_academic_revision IS DISTINCT FROM v_academic
      OR b.state NOT IN ('preparing','review_required') THEN
      RAISE EXCEPTION 'student-reconciliation-credential-conflict' USING ERRCODE='40001';
    END IF;
    IF b.expires_at<=clock_timestamp() THEN
      RAISE EXCEPTION 'student-reconciliation-credential-expired' USING ERRCODE='P0001';
    END IF;
  END $fn$;

  CREATE OR REPLACE FUNCTION student_portal.apply_reconciliation_credentials_v1(p_batch uuid,p_actor uuid)
  RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $fn$
  DECLARE b record; s record; m record; v_count integer; v_expected integer; v_birth_version bigint; v_source text; v_changed boolean;
  BEGIN
    SELECT * INTO b FROM gradebook.student_report_batch_v1 WHERE id=p_batch;
    IF b.id IS NULL THEN RAISE EXCEPTION 'student-reconciliation-credential-conflict'; END IF;
    PERFORM student_portal.assert_reconciliation_batch_v1(p_batch,p_actor,b.generation,b.base_revision);
    IF NOT EXISTS(SELECT 1 FROM student_portal.reconciliation_credential_attempt_v1 WHERE batch_id=p_batch AND expires_at>clock_timestamp()) THEN
      RAISE EXCEPTION 'student-reconciliation-credential-expired';
    END IF;
    PERFORM a.id FROM student_portal.account a JOIN gradebook.student_report_pending_row_v1 r ON r.target_uid=a.student_uid
      WHERE r.batch_id=p_batch AND (r.selected_profile OR EXISTS(SELECT 1 FROM gradebook.student_report_batch_v1 target_batch WHERE target_batch.id=p_batch AND target_batch.purpose='decision' AND target_batch.resolution->>'action'='separate')) AND a.academic_year=2026 AND a.closed_at IS NULL ORDER BY a.id FOR UPDATE OF a;
    SELECT count(*)::integer INTO v_expected FROM gradebook.student_report_pending_row_v1 r JOIN student_portal.account a
      ON a.student_uid=r.target_uid AND a.academic_year=2026 AND a.closed_at IS NULL WHERE r.batch_id=p_batch AND (r.selected_profile OR (b.purpose='decision' AND b.resolution->>'action'='separate'));
    SELECT count(*)::integer INTO v_count FROM student_portal.reconciliation_credential_stage_v1 WHERE batch_id=p_batch;
    IF v_expected<>v_count THEN RAISE EXCEPTION 'student-reconciliation-credential-incomplete'; END IF;
    -- Revalidate the entire set before touching the first credential. A later SQL failure still rolls back the caller's transaction.
    FOR s IN SELECT * FROM student_portal.reconciliation_credential_stage_v1 WHERE batch_id=p_batch ORDER BY account_id FOR UPDATE LOOP
      IF NOT s.prepared OR s.expires_at<=clock_timestamp() OR s.actor_id IS DISTINCT FROM p_actor
        OR s.generation IS DISTINCT FROM b.generation OR s.expected_scope_revision<>b.base_revision THEN
        RAISE EXCEPTION 'student-reconciliation-credential-conflict-stage';
      END IF;
      IF NOT EXISTS(SELECT 1 FROM student_portal.account a WHERE a.id=s.account_id AND a.student_uid=s.student_uid
          AND a.academic_year=s.academic_year AND a.closed_at IS NULL AND a.version=s.expected_account_version AND a.pin_version=s.expected_pin_version) THEN
        RAISE EXCEPTION 'student-reconciliation-credential-conflict-account';
      END IF;
      IF NOT EXISTS(SELECT 1 FROM gradebook.student_report_pending_row_v1 r WHERE r.batch_id=p_batch AND r.selected_profile=(s.action='apply')
          AND r.target_uid=s.student_uid AND r.target_observation_id=s.target_observation_id AND r.birth_date=s.birth_date) THEN
        RAISE EXCEPTION 'student-reconciliation-credential-conflict-target';
      END IF;
      IF s.action='separate' THEN
        SELECT * INTO m FROM student_portal.reconciliation_birth_v1 WHERE account_id=s.account_id;
        IF m.first_decision_id::text IS DISTINCT FROM b.resolution->>'revertsDecisionId'
          OR m.observation_id IS DISTINCT FROM s.target_observation_id OR m.first_observation_id IS DISTINCT FROM m.observation_id
          OR m.legacy_year IS DISTINCT FROM s.credential_year OR m.applied_account_version<>s.expected_account_version
          OR m.applied_pin_version<>s.expected_pin_version
          OR EXISTS(SELECT 1 FROM gradebook.student_report_profile_v1 WHERE academic_year=s.academic_year AND student_uid=s.student_uid)
          OR EXISTS(SELECT 1 FROM gradebook.student_source_link_v1 WHERE academic_year=s.academic_year AND source_id=(b.resolution->>'sourceId')::uuid)
          OR NOT EXISTS(SELECT 1 FROM gradebook.student_reconciliation_decision_v1 WHERE academic_year=s.academic_year
            AND action='separate' AND reverts_decision_id=m.first_decision_id AND student_uid=s.student_uid AND source_id=(b.resolution->>'sourceId')::uuid)
          OR (m.legacy_year IS NULL AND (NOT m.legacy_pin_missing OR m.legacy_confirmation IS NOT NULL))
          OR NOT (EXISTS(SELECT 1 FROM student_portal.account_access_data d WHERE d.account_id=s.account_id AND d.birth_year IS NOT DISTINCT FROM m.legacy_year
            AND d.confirmation IS NOT DISTINCT FROM m.legacy_confirmation AND d.version=m.legacy_version)
            OR (m.legacy_version=0 AND m.legacy_year IS NULL AND m.legacy_confirmation IS NULL
              AND NOT EXISTS(SELECT 1 FROM student_portal.account_access_data d WHERE d.account_id=s.account_id))) THEN
          RAISE EXCEPTION 'student-reconciliation-credential-conflict-separation';
        END IF;
      ELSIF NOT EXISTS(SELECT 1 FROM gradebook.student_report_profile_v1 p JOIN gradebook.student_source_observation_v1 o ON o.id=p.observation_id
          JOIN gradebook.student_source_link_v1 l ON l.academic_year=p.academic_year AND l.source_id=o.source_id AND l.student_uid=p.student_uid
          WHERE p.academic_year=s.academic_year AND p.student_uid=s.student_uid AND p.observation_id=s.target_observation_id
            AND o.birth_date=s.birth_date AND NOT p.review_required AND NOT l.review_required) THEN
        RAISE EXCEPTION 'student-reconciliation-credential-conflict-profile';
      END IF;
      SELECT COALESCE(r.version,d.version,0),CASE WHEN r.account_id IS NOT NULL THEN 'report' WHEN d.birth_year IS NOT NULL THEN 'legacy' ELSE 'missing' END
        INTO v_birth_version,v_source FROM student_portal.account a LEFT JOIN student_portal.reconciliation_birth_v1 r ON r.account_id=a.id
        LEFT JOIN student_portal.account_access_data d ON d.account_id=a.id AND r.account_id IS NULL WHERE a.id=s.account_id;
      IF s.expected_birth_source='profile' THEN
        IF v_source='report' THEN RAISE EXCEPTION 'student-reconciliation-credential-conflict'; END IF;
      ELSIF v_birth_version<>s.expected_birth_version OR v_source<>s.expected_birth_source THEN
        RAISE EXCEPTION 'student-reconciliation-credential-conflict';
      END IF;
    END LOOP;
    FOR s IN SELECT * FROM student_portal.reconciliation_credential_stage_v1 WHERE batch_id=p_batch ORDER BY account_id LOOP
      SELECT NOT EXISTS(SELECT 1 FROM student_portal.reconciliation_birth_v1 r WHERE r.account_id=s.account_id AND r.birth_date=s.birth_date) INTO v_changed;
      IF s.action='separate' THEN
        DELETE FROM student_portal.reconciliation_birth_v1 WHERE account_id=s.account_id;
        v_changed:=true;
      ELSE
      INSERT INTO student_portal.reconciliation_birth_v1(account_id,academic_year,student_uid,observation_id,birth_date,version,
        first_observation_id,first_decision_id,legacy_year,legacy_confirmation,legacy_version,legacy_pin_missing,applied_account_version,applied_pin_version)
        SELECT s.account_id,s.academic_year,s.student_uid,s.target_observation_id,s.birth_date,s.expected_birth_version+1,
          s.target_observation_id,l.decision_id,d.birth_year,d.confirmation,COALESCE(d.version,0),c.pin_verifier IS NULL,
          s.expected_account_version+CASE WHEN s.requires_kdf THEN 1 ELSE 0 END,s.expected_pin_version+CASE WHEN s.requires_kdf THEN 1 ELSE 0 END
        FROM gradebook.student_report_profile_v1 p JOIN gradebook.student_source_link_v1 l
          ON l.academic_year=p.academic_year AND l.source_id=p.source_id AND l.student_uid=p.student_uid
        LEFT JOIN student_portal.account_access_data d ON d.account_id=s.account_id
        LEFT JOIN student_portal.password_credential c ON c.account_id=s.account_id
        WHERE p.academic_year=s.academic_year AND p.student_uid=s.student_uid
        ON CONFLICT(account_id) DO UPDATE SET observation_id=EXCLUDED.observation_id,birth_date=EXCLUDED.birth_date,
          version=CASE WHEN student_portal.reconciliation_birth_v1.observation_id=EXCLUDED.observation_id THEN student_portal.reconciliation_birth_v1.version ELSE EXCLUDED.version END,
          updated_at=statement_timestamp()
        WHERE student_portal.reconciliation_birth_v1.observation_id IS DISTINCT FROM EXCLUDED.observation_id
          OR student_portal.reconciliation_birth_v1.birth_date IS DISTINCT FROM EXCLUDED.birth_date;
      END IF;
      IF s.requires_kdf OR (s.action='separate' AND s.credential_year IS NULL) THEN
        INSERT INTO student_portal.password_credential(account_id,pin_verifier,pin_version)
          VALUES(s.account_id,s.verifier,s.expected_pin_version+1) ON CONFLICT(account_id) DO UPDATE
          SET pin_verifier=EXCLUDED.pin_verifier,pin_version=EXCLUDED.pin_version,updated_at=statement_timestamp();
        UPDATE student_portal.account SET version=version+1,pin_version=pin_version+1,updated_at=statement_timestamp() WHERE id=s.account_id;
        UPDATE student_portal.auth_challenge SET consumed_at=statement_timestamp() WHERE account_id=s.account_id AND consumed_at IS NULL;
      END IF;
      IF v_changed THEN
        INSERT INTO student_portal.audit_event(event_id,occurred_at,actor_id,account_id,scope_json,kind,result,request_id,version)
          VALUES(gen_random_uuid(),statement_timestamp(),p_actor,s.account_id,jsonb_build_object('kind','account','academicYear',2026,'accountId',s.account_id),
            'birth-changed','success',p_batch,s.expected_birth_version+1);
      END IF;
      -- The legacy row is a private transition fallback only after an explicitly staged reversal.
    END LOOP;
    DELETE FROM student_portal.reconciliation_credential_stage_v1 WHERE batch_id=p_batch;
    DELETE FROM student_portal.reconciliation_credential_attempt_v1 WHERE batch_id=p_batch;
    RETURN v_count;
  END $fn$;
  EXECUTE format('SET LOCAL ROLE %I', migrator);
END $$;
REVOKE CREATE ON SCHEMA student_portal FROM student_reconciliation_bridge_v1;
REVOKE student_reconciliation_bridge_v1 FROM CURRENT_USER;
COMMIT;
