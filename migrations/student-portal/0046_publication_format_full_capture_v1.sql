-- A new publication format reaches every student (owner request of 10/12/2026). 0045 changed what
-- the publication carries, but the capture stayed incremental: only students whose grades changed
-- afterwards got the new fields, and 288 of 384 kept the regimento off until a full capture was
-- forced by hand. The head now keeps a fingerprint of what builds a source (this capture, the
-- source function and the Portal's academic views); when it differs, the capture is full. A
-- migration that changes any of them ends with SELECT student_portal.capture_publication_source_v2(),
-- as this one does, so the full capture runs at once instead of waiting for the next grade.
-- shortcut: the fingerprint covers the Portal's own objects only; a change only in a gradebook
-- object they read is not seen, so such a migration must still call the capture after a format
-- change of its own.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='60s';
SELECT pg_advisory_xact_lock_shared(613,0);
SELECT pg_advisory_xact_lock(613,2026);
ALTER TABLE student_portal.publication_source_head_v2 ADD COLUMN format text;
CREATE OR REPLACE FUNCTION student_portal.capture_publication_source_v2() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog SET work_mem='16MB' AS $$
DECLARE
  source_generation char(32); source_revision numeric(20,0); previous_revision numeric(20,0);
  covered numeric; unknown_scope boolean; changed_ids integer[]; expanded_ids integer[];
  scanned integer; written integer; started timestamptz := clock_timestamp();
  previous_format text; source_format text;
BEGIN
  SELECT academic_generation,academic_counter INTO source_generation,source_revision
    FROM student_portal.academic_revision WHERE academic_year=2026;
  IF source_generation IS NULL THEN RETURN; END IF;
  SELECT revision,format INTO previous_revision,previous_format FROM student_portal.publication_source_head_v2
    WHERE academic_year=2026 AND generation=source_generation;
  -- What builds a source: a new definition of any of these is a new publication format.
  SELECT md5(pg_get_functiondef('student_portal.capture_publication_source_v2()'::regprocedure)
      || pg_get_functiondef('student_portal.publication_source_rows_v3(integer[])'::regprocedure)
      || COALESCE((SELECT string_agg(c.relname||':'||pg_get_viewdef(c.oid),'' ORDER BY c.relname)
        FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
        WHERE n.nspname='student_portal' AND c.relkind='v' AND c.relname LIKE 'academic\_%'),''))
    INTO source_format;
  IF previous_revision=source_revision AND previous_format IS NOT DISTINCT FROM source_format THEN
    RETURN;
  END IF;

  -- The domain writer records the affected students in the same transaction as the facts.
  -- Missing revision coverage, global changes and empty scope MUST fall back to full preparation.
  WITH events AS MATERIALIZED (
    SELECT * FROM student_portal.revision_event e WHERE e.academic_year=2026 AND e.affects_academic
      AND split_part(e.data_version,':',1)=source_generation::text
      AND split_part(e.data_version,':',2)::numeric>previous_revision
      AND split_part(e.data_version,':',2)::numeric<=source_revision
  ) SELECT count(DISTINCT data_version),
      COALESCE(bool_or(cardinality(student_ids)=0 OR cause NOT IN('marks','relation','council')),true),
      (SELECT array_agg(DISTINCT id ORDER BY id) FROM events CROSS JOIN LATERAL unnest(student_ids) id)
    INTO covered,unknown_scope,changed_ids FROM events;
  IF previous_revision IS NOT NULL AND previous_format IS NOT DISTINCT FROM source_format
    AND covered=source_revision-previous_revision AND NOT unknown_scope AND cardinality(changed_ids)>0 THEN
    -- An instrument's definition or presence changes every student in its class, not just
    -- the rows that received marks. Expand current AND previous classes before evaluating.
    WITH classes AS (
      SELECT class_id FROM student_portal.academic_binding_v1
        WHERE academic_year=2026 AND student_id=ANY(changed_ids) AND status IS DISTINCT FROM 6
      UNION
      SELECT class_id FROM student_portal.publication_source_v2
        WHERE academic_year=2026 AND generation=source_generation AND student_id=ANY(changed_ids)
          AND revision<=previous_revision
    ), affected AS (
      SELECT unnest(changed_ids) AS id
      UNION SELECT student_id FROM student_portal.academic_binding_v1
        WHERE academic_year=2026 AND class_id IN(SELECT class_id FROM classes) AND status IS DISTINCT FROM 6
    ) SELECT array_agg(id ORDER BY id) INTO expanded_ids FROM affected;
  ELSE expanded_ids := NULL;
  END IF;

  WITH candidates AS MATERIALIZED (
    SELECT s.* FROM student_portal.publication_source_rows_v3(expanded_ids) s
  ), inserted AS (
    INSERT INTO student_portal.publication_source_v2(academic_year,student_id,generation,revision,class_id,payload_json,period_mask)
    SELECT 2026,s.student_id,source_generation,source_revision,s.class_id,s.payload_json,s.period_mask
    FROM candidates s LEFT JOIN LATERAL (
      SELECT payload_json FROM student_portal.publication_source_v2 previous
      WHERE previous.academic_year=2026 AND previous.student_id=s.student_id AND previous.generation=source_generation
      ORDER BY previous.revision DESC LIMIT 1) previous ON true
    WHERE previous.payload_json IS DISTINCT FROM s.payload_json
    ON CONFLICT DO NOTHING RETURNING student_id
  ) SELECT (SELECT count(*) FROM candidates),(SELECT count(*) FROM inserted) INTO scanned,written;
  INSERT INTO student_portal.publication_source_head_v2(academic_year,generation,revision,format)
    VALUES(2026,source_generation,source_revision,source_format)
  ON CONFLICT(academic_year) DO UPDATE SET generation=EXCLUDED.generation,revision=EXCLUDED.revision,
    format=EXCLUDED.format,prepared_at=statement_timestamp();
  PERFORM student_portal.pin_publication_auto_approval_v2();
  INSERT INTO student_portal.publication_preparation_metrics_v3
    VALUES(2026,source_generation||':'||source_revision::text,
      CASE WHEN expanded_ids IS NULL THEN 'full' ELSE 'incremental' END,scanned,written,
      extract(epoch FROM clock_timestamp()-started)*1000,statement_timestamp())
  ON CONFLICT(academic_year) DO UPDATE SET revision=EXCLUDED.revision,mode=EXCLUDED.mode,
    scanned_students=EXCLUDED.scanned_students,written_sources=EXCLUDED.written_sources,
    elapsed_ms=EXCLUDED.elapsed_ms,prepared_at=EXCLUDED.prepared_at;
END;
$$;
SELECT student_portal.capture_publication_source_v2();
COMMIT;
