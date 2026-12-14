-- A new publication format reaches every student, and a student who left the year leaves the
-- publication (owner decision of 14/12/2026, BN-DEC-086).
-- 1. A student has one source per revision. When a new format arrived at the revision of the last
--    capture, as 0050's did, the full capture kept the source of whoever got one then: with another
--    format they would have kept the old one until their next change. The capture now records a
--    new format as a change of what every source holds ('academic-policy', as the year's rules do)
--    and captures at its revision. Sources already published are never rewritten.
-- 2. A student the Conciliação removes keeps the last source captured before the removal, with no
--    class, and the nightly pruning kept the newest source of every student. It now also removes
--    every source of a student no longer in the year with no open account.
-- Same owner, grants and signatures (CREATE OR REPLACE). The capture's definition changed, so this
-- migration ends with the full capture (0046), at a new revision and writing no source.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='60s';
SELECT pg_advisory_xact_lock_shared(613,0);
SELECT pg_advisory_xact_lock(613,2026);
CREATE OR REPLACE FUNCTION student_portal.capture_publication_source_v2() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog SET work_mem='16MB' AS $$
DECLARE
  source_generation char(32); source_revision numeric(20,0); previous_revision numeric(20,0);
  covered numeric; unknown_scope boolean; changed_ids integer[]; class_wide_ids integer[];
  expanded_ids integer[];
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
  IF previous_revision=source_revision THEN
    -- A new format at the revision of the last capture. A student has one source per revision, so
    -- whoever got one then would keep the old format. A new format changes what every source
    -- holds, as a change of the year's rules does: record it as one, and capture at its revision.
    SELECT split_part(r.data_version,':',2)::numeric INTO source_revision
      FROM student_portal.record_gradebook_change_v1(gen_random_uuid(),2026::smallint,'academic-policy',
        true,ARRAY[]::integer[],statement_timestamp()) r;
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
      (SELECT array_agg(DISTINCT id ORDER BY id) FROM events CROSS JOIN LATERAL unnest(student_ids) id),
      -- A Conselho record changes only the students it names: the decision and the previous
      -- Conselho are each student's own, and the class's regimento depends on grades alone.
      (SELECT array_agg(DISTINCT id ORDER BY id) FROM events e CROSS JOIN LATERAL unnest(e.student_ids) id
        WHERE e.cause<>'council')
    INTO covered,unknown_scope,changed_ids,class_wide_ids FROM events;
  IF previous_revision IS NOT NULL AND previous_format IS NOT DISTINCT FROM source_format
    AND covered=source_revision-previous_revision AND NOT unknown_scope AND cardinality(changed_ids)>0 THEN
    -- An instrument's definition or presence changes every student in its class, not just
    -- the rows that received marks. Expand current AND previous classes of grade and Relação
    -- changes before evaluating.
    WITH classes AS (
      SELECT class_id FROM student_portal.academic_binding_v1
        WHERE academic_year=2026 AND student_id=ANY(class_wide_ids) AND status IS DISTINCT FROM 6
      UNION
      SELECT class_id FROM student_portal.publication_source_v2
        WHERE academic_year=2026 AND generation=source_generation AND student_id=ANY(class_wide_ids)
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
CREATE OR REPLACE FUNCTION student_portal.prune_publication_source_v1()
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE removed integer;
BEGIN
  -- The same locks as the preparation of a new edition: no capture runs meanwhile.
  PERFORM pg_advisory_xact_lock_shared(613,0);
  PERFORM pg_advisory_xact_lock(613,2026);
  WITH h AS (
    SELECT generation, revision FROM student_portal.publication_source_head_v2 WHERE academic_year=2026
  ), students AS (
    SELECT DISTINCT s.student_id FROM student_portal.publication_source_v2 s, h
    WHERE s.academic_year=2026 AND s.generation=h.generation
  ), targets AS (
    SELECT st.student_id, split_part(p.published_revision,':',2)::numeric AS revision
    FROM students st
    JOIN student_portal.account a ON a.academic_year=2026 AND a.gradebook_student_id=st.student_id
    JOIN student_portal.publication p ON p.account_id=a.id, h
    WHERE p.published_revision IS NOT NULL AND split_part(p.published_revision,':',1)=h.generation::text
    UNION
    SELECT st.student_id, split_part(r.target_revision,':',2)::numeric
    FROM students st CROSS JOIN student_portal.publication_release_v2 r, h
    WHERE r.academic_year=2026 AND r.target_revision IS NOT NULL
      AND split_part(r.target_revision,':',1)=h.generation::text
    UNION
    SELECT st.student_id, h.revision FROM students st, h
  ), caps AS (
    -- The edition of a target is shown only in its own class, and the pin applies only in the pin's
    -- class: an edition of another class stays reachable when the student goes back there.
    SELECT t.student_id, CASE WHEN e.class_id<>pin.class_id THEN t.revision
      ELSE GREATEST(t.revision, COALESCE(pin.revision,0)) END AS cap
    FROM targets t CROSS JOIN h
    LEFT JOIN student_portal.publication_auto_approval_v2 pin ON pin.academic_year=2026
      AND pin.student_id=t.student_id AND pin.generation=h.generation
    LEFT JOIN LATERAL (SELECT s.class_id FROM student_portal.publication_source_v2 s
      WHERE s.academic_year=2026 AND s.student_id=t.student_id AND s.generation=h.generation
        AND s.revision<=t.revision ORDER BY s.revision DESC LIMIT 1) e ON true
  ), keep_from AS (
    SELECT c.student_id, min(e.revision) AS revision
    FROM caps c CROSS JOIN h
    JOIN LATERAL (SELECT s.revision FROM student_portal.publication_source_v2 s
      WHERE s.academic_year=2026 AND s.student_id=c.student_id AND s.generation=h.generation
        AND s.revision<=c.cap ORDER BY s.revision DESC LIMIT 1) e ON true
    GROUP BY c.student_id
  ), unreachable AS (
    SELECT s.student_id, s.generation, s.revision
    FROM student_portal.publication_source_v2 s
    JOIN keep_from k ON k.student_id=s.student_id, h
    WHERE s.academic_year=2026 AND s.generation=h.generation AND s.revision<k.revision
    UNION
    -- A student who left the year's Banco (the Conciliação closes the link, then removes the
    -- student) has no account nor class left to see an edition: all of them go.
    SELECT s.student_id, s.generation, s.revision
    FROM student_portal.publication_source_v2 s, h
    WHERE s.academic_year=2026 AND s.generation=h.generation
      AND NOT EXISTS (SELECT 1 FROM student_portal.academic_student_v1 st
        WHERE st.academic_year=2026 AND st.student_id=s.student_id)
      AND NOT EXISTS (SELECT 1 FROM student_portal.account a
        WHERE a.academic_year=2026 AND a.gradebook_student_id=s.student_id AND a.closed_at IS NULL)
  ), batch AS (
    -- One bounded batch: a backlog drains over the calls instead of failing whole.
    SELECT * FROM unreachable ORDER BY revision, student_id LIMIT 500
  )
  DELETE FROM student_portal.publication_source_v2 s
  USING batch b
  WHERE s.academic_year=2026 AND s.student_id=b.student_id AND s.generation=b.generation
    AND s.revision=b.revision;
  GET DIAGNOSTICS removed = ROW_COUNT;
  RETURN removed;
END $$;
SELECT student_portal.capture_publication_source_v2();
COMMIT;
