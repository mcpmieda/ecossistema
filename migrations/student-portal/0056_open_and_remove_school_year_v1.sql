-- What the Centro creates and removes across the Banco and the Portal (BN-DEC-132): a school year, in
-- Configurações, and, in the Conciliação, a student entered by mistake and the account of who was
-- taken for another one.
-- - `open_school_year_v1` creates everything a year needs to work, in one transaction: the Banco and
--   the Portal are written by different roles, and in two steps a year could be born by half. The
--   calendar is not created: the school fills it in, and until then nothing of the year begins.
-- - Removing a year (the reset of before) takes also what the Portal has of it and, of who only exists
--   in it, the account and the photo. A year with grades, from 2026 on, is never removed; nor one
--   whose only-there students still hold a book.
-- - The audit keeps who took each account: the actor and the name of the transaction (0016).
-- Applied BEFORE the deploy; no data changes. Depends on 0055, library 0001 and student-photos 0007.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

CREATE FUNCTION student_portal.open_school_year_v1(p_year smallint)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $fn$
DECLARE
  v_last smallint;
  v_scope jsonb := jsonb_build_object('kind','school','academicYear',p_year);
  v_off jsonb := '{"enabled":false,"schedule":[]}';
BEGIN
  PERFORM student_portal.assert_year_reset_locks_v1(p_year,false);
  SELECT max(ano) INTO v_last FROM gradebook.ano_letivo;
  IF p_year IS DISTINCT FROM v_last+1 THEN
    RAISE EXCEPTION 'school-year-not-next' USING ERRCODE='22023';
  END IF;
  -- The rules of the year before stay until somebody changes them.
  INSERT INTO gradebook.ano_letivo(ano,minimo_aprovacao,max_componentes_conselho,nomes_avaliacoes,
      max_recuperacoes_regimento,bloquear_conselho_anterior)
    SELECT p_year,minimo_aprovacao,max_componentes_conselho,nomes_avaliacoes,
      max_recuperacoes_regimento,bloquear_conselho_anterior FROM gradebook.ano_letivo WHERE ano=v_last;
  PERFORM student_portal.ensure_year_coordination_v1(p_year);
  INSERT INTO student_portal.publication_control_v2(academic_year,enabled) VALUES(p_year,true);
  INSERT INTO student_portal.school_bells_v1(academic_year,bells_json,version,updated_by)
    SELECT p_year,bells_json,1,updated_by FROM student_portal.school_bells_v1 WHERE academic_year=v_last;
  -- How the Portal shows the marks goes on as it was; what the year still does not have starts hidden.
  INSERT INTO student_portal.setting(scope_key,field_key,scope_kind,academic_year,value_json,source_scope_json,version)
    SELECT 'school:'||p_year,field_key,'school',p_year,value_json,v_scope,1 FROM student_portal.setting
      WHERE scope_key='school:'||v_last
        AND field_key IN ('showPartials','autoUpdate','showTermClosing','termClosingConclusive','risk')
    UNION ALL
    SELECT 'school:'||p_year,f.field_key,'school',p_year,f.value_json,v_scope,1 FROM (VALUES
      ('accessEnabled','true'::jsonb),('accessSchedule','[]'::jsonb),('allowedPeriods','[]'::jsonb),
      ('showFinalResult','false'::jsonb),('showFrequency','false'::jsonb),('showSchedule','false'::jsonb),
      ('showIncidents','false'::jsonb),
      ('calendar',jsonb_build_object('timezone','America/Bahia','enrollmentStartsAt',NULL,'yearStartsAt',NULL,
        't1EndsAt',NULL,'t2StartsAt',NULL,'t2EndsAt',NULL,'t3StartsAt',NULL,'t3EndsAt',NULL,'recoveriesStartAt',NULL,
        'yearEndsAt',NULL,'finalDisclosureAt',NULL,'finalAgenda',v_off,'finalWithT3',false,
        'disclosure',jsonb_build_object('mode','agenda','periods',jsonb_build_object('T1',v_off,'T2',v_off,'T3',v_off,
          'REC1',v_off,'REC2',v_off,'REC3',v_off))))) f(field_key,value_json);
END
$fn$;

-- Who has no other year in the Banco: everything of theirs goes with this one.
CREATE FUNCTION student_portal.only_in_school_year_v1(p_year smallint)
RETURNS SETOF uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $fn$
  SELECT a.student_uid FROM gradebook.aluno a WHERE a.ano=p_year
    AND NOT EXISTS(SELECT 1 FROM gradebook.aluno other WHERE other.student_uid=a.student_uid AND other.ano<>p_year)
$fn$;
-- Why a year cannot be removed; null when it can.
CREATE FUNCTION student_portal.school_year_held_v1(p_year smallint)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $fn$
  SELECT CASE
    WHEN p_year>=2026 AND (EXISTS(SELECT 1 FROM gradebook.oferta o JOIN gradebook.instrumento i ON i.oferta_id=o.id
        JOIN gradebook.nota n ON n.instrumento_id=i.id AND n.valor IS NOT NULL WHERE o.ano=p_year)
      -- Only the total or the recovery of a trimester typed; the total of the year writes itself (BN-DEC-133).
      OR EXISTS(SELECT 1 FROM gradebook.fechamento f JOIN gradebook.oferta o ON o.id=f.oferta_id WHERE o.ano=p_year
        AND greatest(f.am1_fonte,f.am2_fonte,f.am3_fonte,f.rec1,f.rec2,f.rec3)>0)) THEN 'has-grades'
    WHEN EXISTS(SELECT 1 FROM library.loan l WHERE l.returned_on IS NULL
      AND l.student_uid IN (SELECT student_portal.only_in_school_year_v1(p_year))) THEN 'open-loans'
  END
$fn$;
-- What the Portal and the photos have of the year, for the preview.
CREATE FUNCTION student_portal.school_year_counts_v1(p_year smallint)
RETURNS TABLE(accounts integer, photos integer, portal integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $fn$
  WITH only_here AS MATERIALIZED (SELECT student_portal.only_in_school_year_v1(p_year) AS student_uid)
  SELECT (SELECT count(*) FROM student_portal.account WHERE student_uid IN (SELECT student_uid FROM only_here))::integer,
    (SELECT count(*) FROM student_photos.photo_family_v1 WHERE student_uid IN (SELECT student_uid FROM only_here))::integer,
    ((SELECT count(*) FROM student_portal.setting WHERE academic_year=p_year)
      +(SELECT count(*) FROM student_portal.publication_release_v2 WHERE academic_year=p_year)
      +(SELECT count(*) FROM student_portal.publication_source_v2 WHERE academic_year=p_year)
      +(SELECT count(*) FROM student_portal.publication_source_head_v2 WHERE academic_year=p_year)
      +(SELECT count(*) FROM student_portal.publication_auto_approval_v2 WHERE academic_year=p_year)
      +(SELECT count(*) FROM student_portal.publication_preparation_metrics_v3 WHERE academic_year=p_year)
      +(SELECT count(*) FROM student_portal.publication_control_v2 WHERE academic_year=p_year)
      +(SELECT count(*) FROM student_portal.school_calendar_v1 WHERE academic_year=p_year)
      +(SELECT count(*) FROM student_portal.school_bells_v1 WHERE academic_year=p_year))::integer
$fn$;
-- Takes the accounts of these people, with their cards, passwords and sessions; the audit of the year
-- keeps each name, as "Excluir contas" does (accounts-remove-v1.ts).
CREATE FUNCTION student_portal.remove_accounts_v1(p_students uuid[], p_year smallint)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $fn$
DECLARE
  v_actor uuid := current_setting('student_portal.audit_actor_id')::uuid;
  v_request uuid := gen_random_uuid();
  v_versions bigint;
BEGIN
  -- The rows of the years before the accounts, as whoever changes an account takes them.
  PERFORM 1 FROM student_portal.academic_revision ORDER BY academic_year FOR UPDATE;
  INSERT INTO student_portal.audit_event(event_id,occurred_at,actor_id,account_id,scope_json,kind,result,request_id,version)
    SELECT gen_random_uuid(),now(),v_actor,a.id,
      jsonb_build_object('kind','account','academicYear',p_year,'accountId',a.id),'account-removed','success',v_request,a.version
    FROM student_portal.account a WHERE a.student_uid=ANY(p_students);
  WITH removed AS (DELETE FROM student_portal.account WHERE student_uid=ANY(p_students) RETURNING version)
    SELECT sum(version) INTO v_versions FROM removed;
  -- What they added to the version of every list of accounts goes on.
  UPDATE student_portal.academic_revision SET portal_link_counter=portal_link_counter+v_versions+1,updated_at=now()
    WHERE v_versions IS NOT NULL;
END
$fn$;

-- Runs before the Banco's own rows go: it needs them to tell who only exists in the year. The files of
-- the photos live in the Storage: the caller removes them once the transaction commits.
CREATE FUNCTION student_portal.remove_school_year_v1(p_year smallint)
RETURNS TABLE(photo_path text) LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $fn$
DECLARE v_only uuid[]; v_held text; v_table text;
BEGIN
  PERFORM student_portal.assert_year_reset_locks_v1(p_year,true);
  v_held := student_portal.school_year_held_v1(p_year);
  IF v_held IS NOT NULL THEN RAISE EXCEPTION 'school-year-%', v_held USING ERRCODE='55000'; END IF;
  SELECT COALESCE(array_agg(u),'{}') INTO v_only FROM student_portal.only_in_school_year_v1(p_year) u;
  -- Told in the audit of the year in course: the removed one is no longer there to be read.
  PERFORM student_portal.remove_accounts_v1(v_only,(SELECT COALESCE(max(academic_year),2026)::smallint
    FROM student_portal.school_year_v1 WHERE started AND academic_year<>p_year));
  -- An own release or rule of an account of another year goes with the year, not with the account.
  FOREACH v_table IN ARRAY ARRAY['setting','publication_release_v2','publication_source_v2','publication_source_head_v2',
    'publication_auto_approval_v2','publication_preparation_metrics_v3','publication_control_v2',
    'school_calendar_v1','school_bells_v1','seal_count_cache_v1','live_event_outbox_v1'] LOOP
    EXECUTE format('DELETE FROM student_portal.%I WHERE academic_year=$1',v_table) USING p_year;
  END LOOP;
  RETURN QUERY SELECT DISTINCT asset->>'itemId' FROM (
      SELECT jsonb_path_query(f.assets,'$.*') AS asset FROM student_photos.photo_family_v1 f WHERE f.student_uid=ANY(v_only)
      UNION ALL
      -- A change of photo that stopped halfway still has the files of before.
      SELECT jsonb_path_query(o.receipt->'previous','$.*') FROM student_photos.write_operation_v1 o
        WHERE o.student_uid=ANY(v_only) AND o.receipt->>'phase'<>'complete'
    ) files WHERE jsonb_typeof(asset)='object';
  DELETE FROM student_photos.recovery_audit_v1 r USING student_photos.write_operation_v1 o
    WHERE o.request_id=r.request_id AND o.student_uid=ANY(v_only);
  DELETE FROM student_photos.write_payload_v1 p USING student_photos.write_operation_v1 o
    WHERE o.request_id=p.request_id AND o.student_uid=ANY(v_only);
  DELETE FROM student_photos.write_operation_v1 WHERE student_uid=ANY(v_only);
  DELETE FROM student_photos.asset_delivery_v1 WHERE student_uid=ANY(v_only);
  DELETE FROM student_photos.portal_delivery_v1 WHERE student_uid=ANY(v_only);
  DELETE FROM student_photos.photo_family_v1 WHERE student_uid=ANY(v_only);
END
$fn$;

-- "Excluir aluno lançado por engano": once the Banco no longer has the student in the year, who is in
-- no other one loses the account too. False when somebody used it, which is of a real student: the
-- caller then gives up the whole removal.
CREATE FUNCTION student_portal.remove_unused_account_v1(p_student_uid uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $fn$
DECLARE v_version bigint;
BEGIN
  IF EXISTS(SELECT 1 FROM gradebook.aluno WHERE student_uid=p_student_uid) THEN RETURN true; END IF;
  DELETE FROM student_portal.account a WHERE a.student_uid=p_student_uid AND a.auth_state='pending-activation'
    AND NOT EXISTS(SELECT 1 FROM student_portal.audit_event e
      WHERE e.account_id=a.id AND e.kind IN ('login','activated') AND e.result='success')
    RETURNING a.version INTO v_version;
  IF NOT FOUND THEN
    RETURN NOT EXISTS(SELECT 1 FROM student_portal.account WHERE student_uid=p_student_uid);
  END IF;
  -- What it added to the version of every list of accounts goes on (accounts-remove-v1.ts).
  UPDATE student_portal.academic_revision SET portal_link_counter=portal_link_counter+v_version+1,updated_at=now();
  RETURN true;
END
$fn$;

-- The five-minute proof of before; instead of refusing a year with linked accounts, it refuses the
-- years above.
CREATE OR REPLACE FUNCTION student_portal.prepare_year_reset_v1(p_year smallint, p_actor text, p_token text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,student_portal AS $fn$
DECLARE r student_portal.academic_revision%ROWTYPE; c record; issued timestamptz; held text;
BEGIN
 PERFORM student_portal.assert_year_reset_locks_v1(p_year,false);
 IF p_actor IS NULL OR p_actor !~ '^[a-f0-9]{64}$' OR p_token IS NULL OR p_token !~ '^[a-f0-9]{64}$' THEN
  RAISE EXCEPTION 'year-reset-invalid-proof' USING ERRCODE='22023';
 END IF;
 SELECT generation,revision INTO c FROM gradebook.student_reconciliation_scope_v1 WHERE academic_year=p_year;
 IF NOT EXISTS(SELECT 1 FROM gradebook.ano_letivo WHERE ano=p_year)
  AND NOT EXISTS(SELECT 1 FROM gradebook.student_report_batch_v1 WHERE academic_year=p_year) THEN
  RETURN 'not-found';
 END IF;
 SELECT * INTO r FROM student_portal.academic_revision WHERE academic_year=p_year FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'year-reset-coordination-missing' USING ERRCODE='55000'; END IF;
 held:=student_portal.school_year_held_v1(p_year);
 IF held IS NOT NULL THEN RETURN held; END IF;
 issued:=clock_timestamp();
 INSERT INTO student_portal.year_reset_preview_proof(token_digest,actor_digest,academic_year,issued_at,expires_at,
  academic_revision,reset_revision,portal_link_revision,reconciliation_generation,reconciliation_revision)
 VALUES(p_token,p_actor,p_year,issued,issued+interval '5 minutes',
  r.academic_generation||':'||r.academic_counter::text,r.reset_generation||':'||r.reset_counter::text,
  r.portal_link_generation||':'||r.portal_link_counter::text,c.generation,c.revision);
 RETURN 'clear';
END $fn$;
CREATE OR REPLACE FUNCTION student_portal.consume_year_reset_v1(p_year smallint, p_actor text, p_token text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,student_portal AS $fn$
DECLARE r student_portal.academic_revision%ROWTYPE; c record; affected integer; held text;
BEGIN
 PERFORM student_portal.assert_year_reset_locks_v1(p_year,true);
 SELECT generation,revision INTO c FROM gradebook.student_reconciliation_scope_v1 WHERE academic_year=p_year;
 IF NOT EXISTS(SELECT 1 FROM gradebook.ano_letivo WHERE ano=p_year)
  AND NOT EXISTS(SELECT 1 FROM gradebook.student_report_batch_v1 WHERE academic_year=p_year) THEN
  RETURN 'preview-changed';
 END IF;
 SELECT * INTO r FROM student_portal.academic_revision WHERE academic_year=p_year FOR UPDATE;
 IF NOT FOUND THEN RETURN 'preview-changed'; END IF;
 held:=student_portal.school_year_held_v1(p_year);
 IF held IS NOT NULL THEN RETURN held; END IF;
 UPDATE student_portal.year_reset_preview_proof SET consumed_at=clock_timestamp(),consumed_transaction=pg_current_xact_id()
 WHERE token_digest=p_token AND actor_digest=p_actor AND academic_year=p_year AND consumed_at IS NULL
  AND issued_at<=clock_timestamp() AND expires_at>clock_timestamp()
  AND academic_revision=r.academic_generation||':'||r.academic_counter::text
  AND reset_revision=r.reset_generation||':'||r.reset_counter::text
  AND portal_link_revision=r.portal_link_generation||':'||r.portal_link_counter::text
  AND reconciliation_generation IS NOT DISTINCT FROM c.generation
  AND reconciliation_revision IS NOT DISTINCT FROM c.revision;
 GET DIAGNOSTICS affected=ROW_COUNT;
 RETURN CASE WHEN affected=1 THEN 'clear' ELSE 'preview-changed' END;
END $fn$;
CREATE OR REPLACE FUNCTION student_portal.complete_year_reset_v1(p_year smallint, p_actor text, p_token text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,student_portal AS $fn$
DECLARE affected integer;
BEGIN
  PERFORM student_portal.assert_year_reset_locks_v1(p_year,true);
  IF EXISTS(SELECT 1 FROM gradebook.ano_letivo WHERE ano=p_year) THEN
    RAISE EXCEPTION 'year-reset-postcondition-failed' USING ERRCODE='55000';
  END IF;
  IF NOT EXISTS(SELECT 1 FROM student_portal.year_reset_preview_proof
    WHERE token_digest=p_token AND actor_digest=p_actor AND academic_year=p_year
      AND consumed_at IS NOT NULL AND consumed_transaction=pg_current_xact_id()) THEN
    RAISE EXCEPTION 'year-reset-proof-not-consumed-here' USING ERRCODE='55000';
  END IF;
  DELETE FROM student_portal.revision_event WHERE academic_year=p_year;
  DELETE FROM student_portal.year_reset_preview_proof WHERE academic_year=p_year;
  DELETE FROM student_portal.academic_revision WHERE academic_year=p_year;
  GET DIAGNOSTICS affected=ROW_COUNT;
  IF affected<>1 THEN RAISE EXCEPTION 'year-reset-coordination-missing' USING ERRCODE='55000'; END IF;
END
$fn$;

REVOKE ALL ON FUNCTION student_portal.open_school_year_v1(smallint),student_portal.only_in_school_year_v1(smallint),
  student_portal.school_year_held_v1(smallint),student_portal.school_year_counts_v1(smallint),
  student_portal.remove_accounts_v1(uuid[],smallint),student_portal.remove_school_year_v1(smallint),
  student_portal.remove_unused_account_v1(uuid) FROM PUBLIC;
DO $$ DECLARE client_role text; BEGIN
  FOREACH client_role IN ARRAY ARRAY['anon','authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname=client_role) THEN
      EXECUTE format('REVOKE ALL ON FUNCTION student_portal.open_school_year_v1(smallint),
        student_portal.only_in_school_year_v1(smallint),student_portal.school_year_held_v1(smallint),
        student_portal.school_year_counts_v1(smallint),student_portal.remove_accounts_v1(uuid[],smallint),
        student_portal.remove_school_year_v1(smallint),student_portal.remove_unused_account_v1(uuid) FROM %I', client_role);
    END IF;
  END LOOP;
END $$;
GRANT EXECUTE ON FUNCTION student_portal.open_school_year_v1(smallint),student_portal.school_year_counts_v1(smallint),
  student_portal.remove_accounts_v1(uuid[],smallint),student_portal.remove_school_year_v1(smallint),
  student_portal.remove_unused_account_v1(uuid) TO gradebook_app;
COMMIT;
