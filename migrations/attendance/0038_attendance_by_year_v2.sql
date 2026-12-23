-- The Frequência, the Horário and the Ocorrências of every school year, not only of 2026 (BN-DEC-135).
-- Whether a year is read, and which one a student may open, stay the server's rules
-- (server/attendance/service-v2.ts, server/student-portal/auth/transaction-v1.ts): here only the fixed
-- 2026 goes.
--   * school_state_v2, the evidence check, the reset write and the policies take any year.
--   * read_portal_schedule_v1, read_portal_incidents_v1, acknowledge_portal_incident_v1 and the
--     internal portal_current_rows_v1 gain p_year, with no default. The ones without it, of 2026 only,
--     stay for the server in production until 0039.
--   * read_portal_frequency_v4 keeps its signature: the year is the one of its two months.
--   * What the Portal's reader had of school_state_v2 goes: unused since 0033.
-- Applied BEFORE the deploy: the server in production works the same with it. No data changes.
-- Current body of every function below: this one.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

-- First, as a collection takes them: the year's revision, then the school's row.
ALTER POLICY frequency_reset_bridge_v2 ON student_portal.academic_revision USING (true) WITH CHECK (true);
ALTER TABLE attendance.school_state_v2 DROP CONSTRAINT school_state_v2_academic_year_check,
  ADD CONSTRAINT school_state_v2_academic_year_check CHECK (academic_year >= 2026);

CREATE OR REPLACE FUNCTION gradebook.reconciliation_evidence_valid_v2(p_year smallint,p_uid uuid,p_class integer,p_sources jsonb,p_observations jsonb)
 RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path=pg_catalog AS $$
 SELECT p_uid IS NOT NULL AND jsonb_typeof(p_sources)='array' AND jsonb_typeof(p_observations)='array'
  AND jsonb_array_length(p_sources)>0 AND jsonb_array_length(p_observations)>0
  AND NOT EXISTS(SELECT 1 FROM jsonb_array_elements_text(p_sources) i
   LEFT JOIN gradebook.student_source_record_v1 r ON r.id=i.value::uuid AND r.academic_year=p_year
   LEFT JOIN gradebook.student_source_link_v1 l ON l.source_id=r.id AND l.academic_year=r.academic_year
   WHERE r.id IS NULL OR r.review_required OR l.student_uid IS DISTINCT FROM p_uid OR l.review_required)
  AND NOT EXISTS(SELECT 1 FROM jsonb_array_elements_text(p_observations) i
   LEFT JOIN gradebook.student_source_observation_v1 o ON o.id=i.value::uuid AND o.academic_year=p_year
   LEFT JOIN gradebook.student_report_class_v1 c ON c.id=o.report_class_id AND c.academic_year=o.academic_year
   WHERE o.id IS NULL OR c.gradebook_class_id IS DISTINCT FROM p_class OR c.review_required
    OR NOT p_sources @> jsonb_build_array(o.source_id::text));
 $$;

ALTER POLICY frequency_portal_source_record_v2 ON gradebook.student_source_record_v1 USING (true);
ALTER POLICY frequency_portal_source_link_v2 ON gradebook.student_source_link_v1 USING (true);
ALTER POLICY frequency_portal_source_observation_v2 ON gradebook.student_source_observation_v1 USING (true);
ALTER POLICY frequency_portal_source_class_v2 ON gradebook.student_report_class_v1 USING (true);
DROP POLICY frequency_portal_read_v2 ON attendance.school_state_v2;
REVOKE SELECT (academic_year,schedule_json) ON attendance.school_state_v2 FROM frequency_portal_bridge_v2;

-- Each function is written as its owner; back to the migration's own role (saved here) in between.
SELECT set_config('attendance.migration_role',current_user,true);
GRANT CREATE ON SCHEMA attendance TO frequency_bridge_v2,frequency_portal_bridge_v2;
GRANT frequency_bridge_v2,frequency_portal_bridge_v2 TO CURRENT_USER;

SET LOCAL ROLE frequency_bridge_v2;
CREATE OR REPLACE FUNCTION attendance.record_reset_write_v2(p_year smallint) RETURNS text
 LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
 DECLARE v_version text; BEGIN
  PERFORM student_portal.assert_year_reset_locks_v1(p_year,false);
  UPDATE student_portal.academic_revision SET reset_counter=reset_counter+1,updated_at=clock_timestamp()
   WHERE academic_year=p_year RETURNING reset_generation||':'||reset_counter::text INTO v_version;
  IF NOT FOUND THEN RAISE EXCEPTION 'frequency-reset-state-missing' USING ERRCODE='55000'; END IF;
  RETURN v_version;
 END $$;
DO $$ BEGIN EXECUTE format('SET LOCAL ROLE %I',current_setting('attendance.migration_role')); END $$;

SET LOCAL ROLE frequency_portal_bridge_v2;
-- The student's current row in each class of the year (0013).
CREATE FUNCTION attendance.portal_current_rows_v1(p_uid uuid,p_year smallint)
 RETURNS TABLE(academic_year smallint,class_id integer,record_key text)
 LANGUAGE sql STABLE SET search_path=pg_catalog AS $$
 SELECT latest.academic_year,latest.class_id,latest.record_key FROM (
  SELECT DISTINCT ON(b.class_id,s.record_key) b.academic_year,b.class_id,s.record_key,s.student_uid,
   s.source_ids_json,s.observation_ids_json,s.eligibility_json
  FROM (SELECT DISTINCT b0.class_id,s0.record_key FROM attendance.source_row_v2 s0
         JOIN attendance.batch_v2 b0 ON b0.id=s0.batch_id WHERE b0.academic_year=p_year AND s0.student_uid=p_uid) mine
  JOIN attendance.batch_v2 b ON b.academic_year=p_year AND b.class_id=mine.class_id
  JOIN attendance.source_row_v2 s ON s.batch_id=b.id AND s.record_key=mine.record_key
  ORDER BY b.class_id,s.record_key,b.received_at DESC,b.id DESC
 ) latest
 WHERE latest.student_uid=p_uid
  AND gradebook.reconciliation_evidence_valid_v2(latest.academic_year,latest.student_uid,latest.class_id,latest.source_ids_json,latest.observation_ids_json)
  -- An enrolment that ended (transferred out of this class) before today no longer counts.
  AND attendance.portal_enrolment_open_v1(latest.eligibility_json,(clock_timestamp() AT TIME ZONE 'America/Bahia')::date) $$;

CREATE FUNCTION attendance.read_portal_schedule_v1(p_account uuid,p_session uuid,p_year smallint) RETURNS jsonb
 LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
 DECLARE v_uid uuid;v_classes jsonb; BEGIN
  v_uid:=attendance.portal_session_student_v1(p_account,p_session);
  IF v_uid IS NULL THEN RETURN NULL; END IF;
  SELECT coalesce(jsonb_agg(jsonb_build_object('label',data.label,'observedAt',data.observed_at,'validFrom',data.valid_from,'lessons',data.lessons)
   ORDER BY data.label),'[]'::jsonb) INTO v_classes FROM (
   SELECT DISTINCT ON(r.class_id) v.source_class_label AS label,st.last_observed_at::text AS observed_at,
    (v.observed_at AT TIME ZONE 'America/Bahia')::date::text AS valid_from,v.lessons_json AS lessons
   FROM attendance.portal_current_rows_v1(v_uid,p_year) r
   JOIN attendance.schedule_state_v2 st ON st.academic_year=r.academic_year AND st.class_id=r.class_id
   JOIN attendance.schedule_version_v2 v ON v.id=st.current_version_id
   ORDER BY r.class_id
  ) data;
  -- Recheck with the database clock after the read; a long wait never extends a session.
  IF attendance.portal_session_student_v1(p_account,p_session) IS DISTINCT FROM v_uid THEN RETURN NULL; END IF;
  RETURN jsonb_build_object('classes',v_classes);
 END $$;

CREATE FUNCTION attendance.read_portal_incidents_v1(p_account uuid,p_session uuid,p_year smallint) RETURNS jsonb
 LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
 DECLARE v_uid uuid;v_incidents jsonb; BEGIN
  v_uid:=attendance.portal_session_student_v1(p_account,p_session);
  IF v_uid IS NULL THEN RETURN NULL; END IF;
  SELECT coalesce(jsonb_agg(jsonb_build_object('id',v.id,'kind',v.kind,'date',v.occurred_on,'classLabel',v.source_class_label,
    'leaveFrom',v.leave_from,'leaveTo',v.leave_to,'leaveDays',v.leave_days,'description',v.description,'acknowledgedAt',k.acknowledged_at)
   ORDER BY v.occurred_on DESC,i.first_seen_at DESC,v.id),'[]'::jsonb) INTO v_incidents
  FROM attendance.incident_v2 i
  JOIN attendance.incident_version_v2 v ON v.id=i.current_version_id
  LEFT JOIN attendance.incident_ack_v2 k ON k.version_id=v.id
  WHERE i.academic_year=p_year AND i.student_uid=v_uid AND i.removed_at IS NULL
   AND gradebook.reconciliation_evidence_valid_v2(i.academic_year,i.student_uid,i.class_id,i.source_ids_json,i.observation_ids_json);
  -- Recheck with the database clock after the read; a long wait never extends a session.
  IF attendance.portal_session_student_v1(p_account,p_session) IS DISTINCT FROM v_uid THEN RETURN NULL; END IF;
  RETURN jsonb_build_object('incidents',v_incidents);
 END $$;

CREATE FUNCTION attendance.acknowledge_portal_incident_v1(p_account uuid,p_session uuid,p_version uuid,p_year smallint) RETURNS jsonb
 LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
 DECLARE v_uid uuid;v_at timestamptz; BEGIN
  v_uid:=attendance.portal_session_student_v1(p_account,p_session);
  IF v_uid IS NULL THEN RETURN NULL; END IF;
  -- No lock (the bridge has no UPDATE): a collection replacing the version meanwhile leaves this
  -- confirmation on the old one, and the new one open, as an edit after it would.
  PERFORM 1 FROM attendance.incident_v2 i
   WHERE i.academic_year=p_year AND i.student_uid=v_uid AND i.removed_at IS NULL AND i.current_version_id=p_version
    AND gradebook.reconciliation_evidence_valid_v2(i.academic_year,i.student_uid,i.class_id,i.source_ids_json,i.observation_ids_json);
  IF NOT FOUND THEN RETURN jsonb_build_object('state','changed'); END IF;
  INSERT INTO attendance.incident_ack_v2(academic_year,version_id,account_id) VALUES(p_year,p_version,p_account)
   ON CONFLICT(version_id) DO NOTHING;
  SELECT acknowledged_at INTO v_at FROM attendance.incident_ack_v2 WHERE version_id=p_version;
  RETURN jsonb_build_object('state','acknowledged','acknowledgedAt',v_at);
 END $$;

CREATE OR REPLACE FUNCTION attendance.read_portal_frequency_v4(p_account uuid,p_session uuid,p_from text,p_to text) RETURNS jsonb
 LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
 DECLARE v_year smallint;v_uid uuid;v_from date;v_until date;v_origins jsonb;v_days jsonb;v_today text;v_read text; BEGIN
  IF p_from IS NULL OR p_to IS NULL OR p_from!~'^[1-9][0-9]{3}-(0[1-9]|1[0-2])$' OR p_to!~'^[1-9][0-9]{3}-(0[1-9]|1[0-2])$'
   OR left(p_from,4)<>left(p_to,4) OR p_from>p_to THEN RETURN NULL; END IF;
  v_year:=left(p_from,4)::smallint;
  v_from:=(p_from||'-01')::date;
  v_until:=(p_to||'-01')::date+interval '1 month';
  v_uid:=attendance.portal_session_student_v1(p_account,p_session);
  IF v_uid IS NULL THEN RETURN NULL; END IF;
  -- Marks: the v3 reader over the range, with each evidence key checked once.
  WITH r AS MATERIALIZED (
   SELECT o.id,o.date,o.slot,o.shift,o.mark,c.id AS cid,b.source_class_label,b.id AS bid,b.observed_at,b.received_at,
     cs.last_batch_id,cs.last_observed_at,cs.last_received_at,b.academic_year,s.student_uid,b.class_id,s.source_ids_json,s.observation_ids_json
   FROM attendance.occurrence_v2 o JOIN attendance.origin_v2 p ON p.occurrence_id=o.id
   JOIN attendance.source_row_v2 s ON s.batch_id=p.batch_id AND s.record_key=p.record_key
   JOIN attendance.batch_v2 b ON b.id=p.batch_id
   LEFT JOIN attendance.class_state_v2 cs ON cs.academic_year=b.academic_year AND cs.class_id=b.class_id
   LEFT JOIN attendance.conflict_v2 c ON c.occurrence_id=o.id AND c.state='open'
   WHERE o.academic_year=v_year AND o.student_uid=v_uid AND o.date>=v_from AND o.date<v_until),
  k AS MATERIALIZED (SELECT DISTINCT academic_year,student_uid,class_id,source_ids_json,observation_ids_json FROM r),
  v AS MATERIALIZED (SELECT k.*,gradebook.reconciliation_evidence_valid_v2(k.academic_year,k.student_uid,k.class_id,k.source_ids_json,k.observation_ids_json) AS ok FROM k)
  SELECT coalesce(jsonb_agg(to_jsonb(data)),'[]'::jsonb) INTO v_origins FROM (
   SELECT r.id::text AS occurrence_id,r.date::text,r.slot,r.shift,r.mark,r.cid::text AS conflict_id,r.source_class_label,
    max(CASE WHEN r.last_batch_id=r.bid THEN r.last_observed_at ELSE r.observed_at END)::text AS observed_at,
    max(CASE WHEN r.last_batch_id=r.bid THEN r.last_received_at ELSE r.received_at END)::text AS received_at,
    bool_and(v.ok) AS mapping_valid
   FROM r JOIN v ON v.academic_year=r.academic_year AND v.student_uid IS NOT DISTINCT FROM r.student_uid AND v.class_id=r.class_id
     AND v.source_ids_json IS NOT DISTINCT FROM r.source_ids_json AND v.observation_ids_json IS NOT DISTINCT FROM r.observation_ids_json
   GROUP BY r.id,r.date,r.slot,r.shift,r.mark,r.cid,r.source_class_label ORDER BY r.date,r.shift,r.slot,r.source_class_label
  ) data;
  -- Lesson days: the latest coverage of each class/ficha/day, then each evidence key checked once.
  WITH latest AS MATERIALIZED (
   SELECT DISTINCT ON(b.class_id,c.record_key,c.date) c.date,b.shift,c.slots_json,c.complete,c.pending_json,
     b.academic_year,s.student_uid,b.class_id,s.source_ids_json,s.observation_ids_json
   FROM attendance.coverage_v2 c JOIN attendance.batch_v2 b ON b.id=c.batch_id
   JOIN attendance.source_row_v2 s ON s.batch_id=c.batch_id AND s.record_key=c.record_key
   WHERE b.academic_year=v_year AND s.student_uid=v_uid AND c.date>=v_from AND c.date<v_until
   ORDER BY b.class_id,c.record_key,c.date,b.received_at DESC,b.id DESC),
  k AS MATERIALIZED (SELECT DISTINCT academic_year,student_uid,class_id,source_ids_json,observation_ids_json FROM latest),
  v AS MATERIALIZED (SELECT k.*,gradebook.reconciliation_evidence_valid_v2(k.academic_year,k.student_uid,k.class_id,k.source_ids_json,k.observation_ids_json) AS ok FROM k)
  SELECT coalesce(jsonb_agg(to_jsonb(data) ORDER BY data.date,data.shift),'[]'::jsonb) INTO v_days FROM (
   SELECT l.date::text,l.shift,l.slots_json,l.complete,l.pending_json FROM latest l JOIN v ON v.academic_year=l.academic_year
     AND v.student_uid IS NOT DISTINCT FROM l.student_uid AND v.class_id=l.class_id
     AND v.source_ids_json IS NOT DISTINCT FROM l.source_ids_json AND v.observation_ids_json IS NOT DISTINCT FROM l.observation_ids_json
   WHERE v.ok
  ) data;
  -- The school's today (SCHOOL_TIME_ZONE_V1), as the Horário and the collection's date check read it.
  v_today:=(clock_timestamp() AT TIME ZONE 'America/Bahia')::date::text;
  -- The diary of the student's class(es) as last read: every class whose current roster lists them.
  SELECT max(cs.last_observed_at)::text INTO v_read FROM attendance.portal_current_rows_v1(v_uid,v_year) r
   JOIN attendance.class_state_v2 cs ON cs.academic_year=r.academic_year AND cs.class_id=r.class_id;
  -- Recheck with the database clock after the read; a long wait never extends a session.
  IF attendance.portal_session_student_v1(p_account,p_session) IS DISTINCT FROM v_uid THEN RETURN NULL; END IF;
  RETURN jsonb_build_object('origins',v_origins,'days',v_days,'today',v_today,'lastReadAt',v_read,'now',clock_timestamp()::text);
 END $$;

-- A new function is open to PUBLIC: only the Portal runs the three readers, and nobody the internal one.
-- Said by their owner: from a role that does not inherit its membership, a REVOKE changes nothing and
-- only warns.
REVOKE ALL ON FUNCTION attendance.portal_current_rows_v1(uuid,smallint) FROM PUBLIC,anon,authenticated,gradebook_app,student_portal_app;
REVOKE ALL ON FUNCTION attendance.read_portal_schedule_v1(uuid,uuid,smallint),attendance.read_portal_incidents_v1(uuid,uuid,smallint),
 attendance.acknowledge_portal_incident_v1(uuid,uuid,uuid,smallint) FROM PUBLIC,anon,authenticated,gradebook_app;
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='collector_runtime') THEN
  REVOKE ALL ON FUNCTION attendance.portal_current_rows_v1(uuid,smallint),attendance.read_portal_schedule_v1(uuid,uuid,smallint),
   attendance.read_portal_incidents_v1(uuid,uuid,smallint),attendance.acknowledge_portal_incident_v1(uuid,uuid,uuid,smallint) FROM collector_runtime;
 END IF;
END $$;
GRANT EXECUTE ON FUNCTION attendance.read_portal_schedule_v1(uuid,uuid,smallint),attendance.read_portal_incidents_v1(uuid,uuid,smallint),
 attendance.acknowledge_portal_incident_v1(uuid,uuid,uuid,smallint) TO student_portal_app;
DO $$ BEGIN EXECUTE format('SET LOCAL ROLE %I',current_setting('attendance.migration_role')); END $$;

REVOKE CREATE ON SCHEMA attendance FROM frequency_bridge_v2,frequency_portal_bridge_v2;
REVOKE frequency_bridge_v2,frequency_portal_bridge_v2 FROM CURRENT_USER;
COMMIT;
