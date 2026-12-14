-- Faster capture of the Portal's publication (owner decision of 14/12/2026). Every academic write
-- waits for this capture at its commit, and it took about 1.25 s for a class of 35:
-- 1. For each student and subject, the instruments were joined to the marks view, which the planner
--    answered by reading every instrument of the school (7 105) each time. Each mark is now looked
--    up by its key, which builds the same sources byte for byte (compared on every 2026 student in
--    production before applying) in about a third of the time.
-- 2. A Conselho decision, or the previous Conselho's mark, changes only the students it names, yet
--    their whole classes were built again. They are now built alone; grade and Relação changes
--    still widen to the whole class.
-- Same owner, grants and signatures (CREATE OR REPLACE). The format changed, so the capture runs
-- full at once (0046); with the same sources it writes none.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='60s';
SELECT pg_advisory_xact_lock_shared(613,0);
SELECT pg_advisory_xact_lock(613,2026);
CREATE OR REPLACE FUNCTION student_portal.publication_source_rows_v3(p_student_ids integer[])
RETURNS TABLE(student_id integer,class_id integer,payload_json jsonb,period_mask integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $$
WITH context AS MATERIALIZED (
  SELECT s.student_id,s.name,y.minimum_approval,y.max_council_components,y.regiment_limit,y.assessment_names,
    COALESCE((SELECT jsonb_agg(jsonb_build_object('academicYear',b.academic_year,'studentId',b.student_id,
      'classId',b.class_id,'status',b.status,'classLabel',b.class_name))
      FROM student_portal.academic_binding_v1 b WHERE b.academic_year=2026 AND b.student_id=s.student_id
        AND b.status IS DISTINCT FROM 6),'[]'::jsonb) AS bindings,
    (SELECT decision FROM student_portal.academic_council_decision_v1 c
      WHERE c.academic_year=2026 AND c.student_id=s.student_id) AS decision,
    COALESCE((SELECT p.previous_council FROM student_portal.academic_previous_council_v1 p
      WHERE p.student_id=s.student_id),false) AS previous_council
  FROM student_portal.academic_student_v1 s
  JOIN student_portal.academic_year_policy_v1 y ON y.academic_year=s.academic_year
  WHERE s.academic_year=2026 AND (p_student_ids IS NULL OR s.student_id=ANY(p_student_ids))
), target AS (
  SELECT *,CASE WHEN jsonb_array_length(bindings)=1 THEN (bindings->0->>'classId')::integer END AS class_id FROM context
), ready AS MATERIALIZED (
  -- The regimento counts once every component of the class has grades of the 3º trimestre.
  SELECT c.class_id,EXISTS (SELECT 1 FROM student_portal.academic_offer_v1 o
      WHERE o.academic_year=2026 AND o.class_id=c.class_id)
    AND NOT EXISTS (SELECT 1 FROM student_portal.academic_offer_v1 o
      WHERE o.academic_year=2026 AND o.class_id=c.class_id
        AND NOT EXISTS (SELECT 1 FROM student_portal.academic_instrument_v1 i
          JOIN student_portal.academic_mark_v1 n ON n.assessment_id=i.assessment_id
          WHERE i.offer_id=o.offer_id AND i.term=3 AND n.value IS NOT NULL)) AS regiment_ready
  FROM (SELECT DISTINCT class_id FROM target WHERE class_id IS NOT NULL) c
), raw AS MATERIALIZED (
  SELECT target.student_id,target.class_id,jsonb_build_object('name',target.name,
    'assessment_names',target.assessment_names,'minimum_approval',target.minimum_approval,'max_council_components',target.max_council_components,
    'regiment_limit',target.regiment_limit,
    'regiment_ready',COALESCE((SELECT r.regiment_ready FROM ready r WHERE r.class_id=target.class_id),false),
    'bindings',target.bindings,'decision',target.decision,'previous_council',target.previous_council,
    'offers',COALESCE((SELECT jsonb_agg(jsonb_build_object('offerId',o.offer_id,'subjectId',o.subject_id,'label',o.subject_label,
      'instruments',COALESCE((SELECT jsonb_agg(jsonb_build_object('id',i.id,'term',i.trimestre,'slot',i.slot,
        'maximum',i.maximo,'label',i.descricao,'value',n.value,'observed',n.assessment_id IS NOT NULL) ORDER BY i.trimestre,i.slot)
        FROM (SELECT assessment_id AS id,offer_id AS oferta_id,term AS trimestre,slot,maximum AS maximo,label AS descricao
          FROM student_portal.academic_instrument_v1) i
        -- Each mark by its key: a plain join here read every instrument of the school for each
        -- student and subject. OFFSET 0 keeps the lookup inside the loop.
        LEFT JOIN LATERAL (SELECT m.assessment_id,m.value FROM student_portal.academic_mark_v1 m
          WHERE m.assessment_id=i.id AND m.student_id=target.student_id OFFSET 0) n ON true
        WHERE i.oferta_id=o.offer_id AND (
          i.slot < 11 OR i.maximo IS NOT NULL
          OR (NULLIF(btrim(i.descricao), '') IS NOT NULL
            AND NOT btrim(i.descricao) ~ ('^' || (i.slot - 10)::text || '([.,]0+)?$'))
          OR EXISTS (SELECT 1 FROM student_portal.academic_mark_v1 evidence WHERE evidence.assessment_id=i.id)
        )),'[]'::jsonb),
      'closure',(SELECT jsonb_build_object('am1',f.am1_fonte,'am2',f.am2_fonte,'am3',f.am3_fonte,
        'rec1',f.rec1,'rec2',f.rec2,'rec3',f.rec3,'nc',f.rec_nc_mask,'annual',f.u_fonte)
        FROM student_portal.academic_closure_v1 f WHERE f.offer_id=o.offer_id AND f.student_id=target.student_id)))
      FROM (SELECT * FROM student_portal.academic_offer_v1 WHERE academic_year=2026 AND class_id=target.class_id
        ORDER BY offer_id LIMIT 101) o),'[]'::jsonb)) AS payload_json
  FROM target
)
SELECT raw.student_id,raw.class_id,raw.payload_json,COALESCE((
  SELECT sum(1 << p.position)::integer FROM (VALUES(0,'am1',1),(1,'am2',2),(2,'am3',3),
    (3,'rec1',1),(4,'rec2',2),(5,'rec3',3)) p(position,field,term)
  WHERE EXISTS (SELECT 1 FROM jsonb_array_elements(raw.payload_json->'offers') o
    WHERE o->'closure'->>p.field IS NOT NULL
      OR (p.position<3 AND EXISTS (SELECT 1 FROM jsonb_array_elements(o->'instruments') i
        WHERE (i->>'term')::integer=p.term AND (i->>'value' IS NOT NULL OR (i->>'observed')::boolean IS TRUE)))
      OR (p.position>=3 AND (COALESCE((o->'closure'->>'nc')::integer,0) & (1 << (p.term-1)))<>0))
),0) FROM raw;
$$;
REVOKE ALL ON FUNCTION student_portal.publication_source_rows_v3(integer[]) FROM PUBLIC;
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
SELECT student_portal.capture_publication_source_v2();
COMMIT;
