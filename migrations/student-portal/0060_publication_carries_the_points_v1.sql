-- The publication carries the points of the year (owner request of 29/12/2026: no grade's worth is
-- written in the code any more): what the year, each trimester and their parts are worth, and the
-- minimum. A family goes on seeing a published mark with the points it was published with, even after
-- the school changes them.
-- - `academic_year_policy_v1` gives them (`points`, as shared/gradebook-contracts/settings/year-points-v1.ts
--   reads them) and whether the grades of the year are typed in the site (`grades_on_site`).
-- - An edition carries them only in a year whose grades are typed in the site, the only one whose points
--   the school changes. A year of workbooks keeps the editions it has: nothing of 2026 is published
--   again, and the reader takes the points of the year itself.
-- - In that same year it also carries what a student who changed class brings from the one they left
--   (`brought`, of gradebook.nota_trazida_v1): the reader adds it up as the Banco does.
-- - `closed_terms`: how many trimesters of a year typed in the site no longer take grades, from the
--   first. The reader asks it of the year itself, since no edition is made the day one closes: before it
--   a trimester has only its total so far, and before the 3º closes the year has no result.
-- - A grade typed in the site prepares the edition of its student alone, not of the 30 of the class, under
--   the year's lock, and so does the approval of whoever follows the newest (`pin_...`, of the students
--   prepared). Workbooks go on by class.
-- - Before the policy of the approval changes, the students not prepared since theirs go to the newest too:
--   nothing newer of theirs exists, so their families see the same, and none of them reads as published
--   apart from the class (`pin_publication_after_policy_v2`).
-- - `prune_publication_source_v1` keeps, of each student, only the editions some target or approval shows
--   and the newest, not all since the oldest of them: one edition is born for each grade typed. It also
--   lets go of the revision events of more than 90 days.
-- Same owner, grants and signatures as in 0055, but for the students of `pin_...`. Current bodies of
-- publication_source_rows_v3, both pin_..., capture_publication_source_v2 and prune_...: these.
-- The format changed, so the capture of each year runs full at once (0046); in 2026, with the same
-- editions, it writes none. After gradebook-simplified 0038, which has the columns, and BEFORE the
-- deploy: the code before it reads the same columns and editions.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '120s';
SELECT pg_advisory_xact_lock_shared(613,0);
SELECT pg_advisory_xact_lock(613,academic_year) FROM student_portal.publication_control_v2 ORDER BY academic_year ASC;
CREATE OR REPLACE VIEW student_portal.academic_year_policy_v1 WITH (security_barrier=true) AS
SELECT ano AS academic_year, minimo_aprovacao AS minimum_approval, max_componentes_conselho AS max_council_components,
  nomes_avaliacoes AS assessment_names, max_recuperacoes_regimento AS regiment_limit,
  jsonb_build_object('annualMaximumMilli',total_anual,'minimumApprovalMilli',minimo_aprovacao,
    'terms',(SELECT jsonb_agg(jsonb_build_object('maximumMilli',trimestre_total[t],
      'qualitativeMilli',trimestre_qualitativo[t],'firstAssessmentMilli',trimestre_avaliacao1[t]) ORDER BY t)
      FROM generate_series(1,3) t)) AS points,
  notas_no_site AS grades_on_site,
  COALESCE((SELECT max(p.trimestre)::integer FROM gradebook.prazo_lancamento p WHERE p.ano=ano_letivo.ano
    AND p.trimestre<4 AND p.fecha_em<(now() AT TIME ZONE 'America/Bahia')::date),0) AS closed_terms
FROM gradebook.ano_letivo WHERE ano>=2026;
CREATE VIEW student_portal.academic_brought_mark_v1 WITH (security_barrier=true) AS
SELECT oferta_id AS offer_id, aluno_id AS student_id, trimestre AS term, slot, maximo AS maximum, valor AS value,
  turmas AS from_classes
FROM gradebook.nota_trazida_v1;
REVOKE ALL ON student_portal.academic_brought_mark_v1 FROM PUBLIC;
CREATE OR REPLACE FUNCTION student_portal.publication_source_rows_v3(p_year smallint, p_student_ids integer[])
RETURNS TABLE(student_id integer, class_id integer, payload_json jsonb, period_mask integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog
AS $fn$
WITH context AS MATERIALIZED (
  SELECT s.student_id,s.name,y.minimum_approval,y.max_council_components,y.regiment_limit,y.assessment_names,
    CASE WHEN y.grades_on_site THEN jsonb_build_object('points',y.points) ELSE '{}'::jsonb END AS own_points,
    y.grades_on_site,
    COALESCE((SELECT jsonb_agg(jsonb_build_object('academicYear',b.academic_year,'studentId',b.student_id,
      'classId',b.class_id,'status',b.status,'classLabel',b.class_name))
      FROM student_portal.academic_binding_v1 b WHERE b.academic_year=p_year AND b.student_id=s.student_id
        AND b.status IS DISTINCT FROM 6),'[]'::jsonb) AS bindings,
    (SELECT decision FROM student_portal.academic_council_decision_v1 c
      WHERE c.academic_year=p_year AND c.student_id=s.student_id) AS decision,
    COALESCE((SELECT p.previous_council FROM student_portal.academic_previous_council_v1 p
      WHERE p.student_id=s.student_id),false) AS previous_council
  FROM student_portal.academic_student_v1 s
  JOIN student_portal.academic_year_policy_v1 y ON y.academic_year=s.academic_year
  WHERE s.academic_year=p_year AND (p_student_ids IS NULL OR s.student_id=ANY(p_student_ids))
), target AS (
  SELECT *,CASE WHEN jsonb_array_length(bindings)=1 THEN (bindings->0->>'classId')::integer END AS class_id FROM context
), ready AS MATERIALIZED (
  -- The regimento counts once every component of the class has grades of the 3º trimestre. Each
  -- instrument looks for one of its own: joined, it read every mark of the year for each class.
  SELECT c.class_id,bool_and(o.graded) AS regiment_ready
  FROM (SELECT DISTINCT class_id FROM target WHERE class_id IS NOT NULL) c
  CROSS JOIN LATERAL (SELECT EXISTS (SELECT 1 FROM student_portal.academic_instrument_v1 i
      CROSS JOIN LATERAL (SELECT 1 FROM student_portal.academic_mark_v1 m
        WHERE m.assessment_id=i.assessment_id AND m.value IS NOT NULL LIMIT 1) n
      WHERE i.offer_id=offer.offer_id AND i.term=3) AS graded
    FROM student_portal.academic_offer_v1 offer WHERE offer.academic_year=p_year AND offer.class_id=c.class_id) o
  GROUP BY c.class_id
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
        FROM student_portal.academic_closure_v1 f WHERE f.offer_id=o.offer_id AND f.student_id=target.student_id))
        ||CASE WHEN target.grades_on_site THEN jsonb_build_object('brought',COALESCE((SELECT jsonb_agg(jsonb_build_object(
          'term',b.term,'slot',b.slot,'maximum',b.maximum,'value',b.value,'from',b.from_classes) ORDER BY b.term,b.slot)
          FROM student_portal.academic_brought_mark_v1 b WHERE b.offer_id=o.offer_id AND b.student_id=target.student_id),
          '[]'::jsonb)) ELSE '{}'::jsonb END)
      FROM (SELECT * FROM student_portal.academic_offer_v1 WHERE academic_year=p_year AND class_id=target.class_id
        ORDER BY offer_id LIMIT 101) o),'[]'::jsonb))||target.own_points AS payload_json
  FROM target
)
SELECT raw.student_id,raw.class_id,raw.payload_json,COALESCE((
  SELECT sum(1 << p.position)::integer FROM (VALUES(0,'am1',1),(1,'am2',2),(2,'am3',3),
    (3,'rec1',1),(4,'rec2',2),(5,'rec3',3)) p(position,field,term)
  WHERE EXISTS (SELECT 1 FROM jsonb_array_elements(raw.payload_json->'offers') o
    WHERE o->'closure'->>p.field IS NOT NULL
      OR (p.position<3 AND EXISTS (SELECT 1 FROM jsonb_array_elements(o->'instruments') i
        WHERE (i->>'term')::integer=p.term AND (i->>'value' IS NOT NULL OR (i->>'observed')::boolean IS TRUE)))
      OR (p.position<3 AND EXISTS (SELECT 1 FROM jsonb_array_elements(COALESCE(o->'brought','[]'::jsonb)) b
        WHERE (b->>'term')::integer=p.term))
      OR (p.position>=3 AND (COALESCE((o->'closure'->>'nc')::integer,0) & (1 << (p.term-1)))<>0))
),0) FROM raw;
$fn$;
REVOKE ALL ON FUNCTION student_portal.publication_source_rows_v3(smallint,integer[]) FROM PUBLIC;

DROP FUNCTION student_portal.pin_publication_auto_approval_v2(smallint);
CREATE FUNCTION student_portal.pin_publication_auto_approval_v2(p_year smallint, p_student_ids integer[] DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog SET work_mem='16MB'
AS $fn$
BEGIN
  INSERT INTO student_portal.publication_auto_approval_v2(academic_year,student_id,class_id,generation,revision)
  SELECT p_year,s.student_id,s.class_id,h.generation,h.revision
  FROM student_portal.publication_source_head_v2 h
  JOIN student_portal.academic_revision r ON r.academic_year=h.academic_year
    AND r.academic_generation=h.generation AND r.academic_counter=h.revision
  CROSS JOIN LATERAL (SELECT DISTINCT ON(student_id) student_id,class_id
    FROM student_portal.publication_source_v2 WHERE academic_year=p_year AND generation=h.generation AND revision<=h.revision
      AND (p_student_ids IS NULL OR student_id=ANY(p_student_ids))
    ORDER BY student_id,revision DESC) s
  JOIN gradebook.aluno st ON st.id=s.student_id
  LEFT JOIN student_portal.account a ON a.student_uid=st.student_uid
  LEFT JOIN student_portal.setting sa ON sa.scope_key='account:'||p_year||':'||a.id::text AND sa.field_key='autoUpdate'
  LEFT JOIN student_portal.academic_class_v1 c ON c.academic_year=p_year AND c.class_id=s.class_id
  LEFT JOIN student_portal.setting sh ON sh.scope_key='shift:'||p_year||':'||c.shift AND sh.field_key='autoUpdate'
  LEFT JOIN student_portal.setting sc ON sc.scope_key='class:'||p_year||':'||s.class_id::text AND sc.field_key='autoUpdate'
  LEFT JOIN student_portal.setting ss ON ss.scope_key='school:'||p_year AND ss.field_key='autoUpdate'
  WHERE h.academic_year=p_year AND s.class_id IS NOT NULL
    AND EXISTS (SELECT 1 FROM student_portal.academic_binding_v1 b WHERE b.academic_year=p_year
      AND b.student_id=s.student_id AND b.class_id=s.class_id AND (b.status IS NULL OR b.status IN(1,2,7)))
    AND COALESCE(sa.value_json,sh.value_json,sc.value_json,ss.value_json,'false'::jsonb)='true'::jsonb
  ON CONFLICT(academic_year,student_id) DO UPDATE SET class_id=EXCLUDED.class_id,
    generation=EXCLUDED.generation,revision=EXCLUDED.revision;
END;
$fn$;
REVOKE ALL ON FUNCTION student_portal.pin_publication_auto_approval_v2(smallint,integer[]) FROM PUBLIC;
CREATE OR REPLACE FUNCTION student_portal.pin_publication_after_policy_v2()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $fn$
DECLARE v_year smallint := COALESCE(NEW.academic_year,OLD.academic_year);
BEGIN
  IF COALESCE(NEW.field_key,OLD.field_key)='autoUpdate' THEN
    UPDATE student_portal.publication_auto_approval_v2 pin SET revision=h.revision
    FROM student_portal.publication_source_head_v2 h
    WHERE h.academic_year=v_year AND pin.academic_year=v_year AND pin.generation=h.generation
      AND pin.revision<h.revision
      AND NOT EXISTS (SELECT 1 FROM student_portal.publication_source_v2 s WHERE s.academic_year=v_year
        AND s.student_id=pin.student_id AND s.generation=pin.generation AND s.revision>pin.revision);
    PERFORM student_portal.pin_publication_auto_approval_v2(v_year);
  END IF;
  RETURN NULL;
END;
$fn$;

CREATE OR REPLACE FUNCTION student_portal.capture_publication_source_v2(p_year smallint)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog SET work_mem='16MB'
AS $fn$
DECLARE
  source_generation char(32); source_revision numeric(20,0); previous_revision numeric(20,0);
  covered numeric; unknown_scope boolean; changed_ids integer[]; class_wide_ids integer[];
  expanded_ids integer[];
  scanned integer; written integer; started timestamptz := clock_timestamp();
  previous_format text; source_format text; on_site boolean;
BEGIN
  SELECT academic_generation,academic_counter INTO source_generation,source_revision
    FROM student_portal.academic_revision WHERE academic_year=p_year;
  IF source_generation IS NULL THEN RETURN; END IF;
  SELECT revision,format INTO previous_revision,previous_format FROM student_portal.publication_source_head_v2
    WHERE academic_year=p_year AND generation=source_generation;
  -- What builds a source: a new definition of any of these is a new publication format.
  SELECT md5(pg_get_functiondef('student_portal.capture_publication_source_v2(smallint)'::regprocedure)
      || pg_get_functiondef('student_portal.publication_source_rows_v3(smallint,integer[])'::regprocedure)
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
      FROM student_portal.record_gradebook_change_v1(gen_random_uuid(),p_year,'academic-policy',
        true,ARRAY[]::integer[],statement_timestamp()) r;
  END IF;

  SELECT grades_on_site INTO on_site FROM student_portal.academic_year_policy_v1 WHERE academic_year=p_year;
  -- The domain writer records the affected students in the same transaction as the facts.
  -- Missing revision coverage, global changes and empty scope MUST fall back to full preparation.
  WITH events AS MATERIALIZED (
    SELECT * FROM student_portal.revision_event e WHERE e.academic_year=p_year AND e.affects_academic
      AND split_part(e.data_version,':',1)=source_generation::text
      AND split_part(e.data_version,':',2)::numeric>previous_revision
      AND split_part(e.data_version,':',2)::numeric<=source_revision
  ) SELECT count(DISTINCT data_version),
      COALESCE(bool_or(cardinality(student_ids)=0 OR cause NOT IN('marks','relation','council')),true),
      (SELECT array_agg(DISTINCT id ORDER BY id) FROM events CROSS JOIN LATERAL unnest(student_ids) id),
      -- A Conselho record changes only the students it names: the decision and the previous
      -- Conselho are each student's own, and the class's regimento depends on grades alone. So does a
      -- grade typed in the site: who writes it names the whole class when it changes the class
      -- (server/gradebook/application/teachers/marks-v1.ts).
      (SELECT array_agg(DISTINCT id ORDER BY id) FROM events e CROSS JOIN LATERAL unnest(e.student_ids) id
        WHERE e.cause='relation' OR (e.cause='marks' AND NOT COALESCE(on_site,false)))
    INTO covered,unknown_scope,changed_ids,class_wide_ids FROM events;
  IF previous_revision IS NOT NULL AND previous_format IS NOT DISTINCT FROM source_format
    AND covered=source_revision-previous_revision AND NOT unknown_scope AND cardinality(changed_ids)>0 THEN
    -- An instrument's definition or presence changes every student in its class, not just
    -- the rows that received marks. Expand current AND previous classes of grade and Relação
    -- changes before evaluating.
    WITH classes AS (
      SELECT class_id FROM student_portal.academic_binding_v1
        WHERE academic_year=p_year AND student_id=ANY(class_wide_ids) AND status IS DISTINCT FROM 6
      UNION
      SELECT class_id FROM student_portal.publication_source_v2
        WHERE academic_year=p_year AND generation=source_generation AND student_id=ANY(class_wide_ids)
          AND revision<=previous_revision
    ), affected AS (
      SELECT unnest(changed_ids) AS id
      UNION SELECT student_id FROM student_portal.academic_binding_v1
        WHERE academic_year=p_year AND class_id IN(SELECT class_id FROM classes) AND status IS DISTINCT FROM 6
    ) SELECT array_agg(id ORDER BY id) INTO expanded_ids FROM affected;
  ELSE expanded_ids := NULL;
  END IF;

  WITH candidates AS MATERIALIZED (
    SELECT s.* FROM student_portal.publication_source_rows_v3(p_year,expanded_ids) s
  ), inserted AS (
    INSERT INTO student_portal.publication_source_v2(academic_year,student_id,generation,revision,class_id,payload_json,period_mask)
    SELECT p_year,s.student_id,source_generation,source_revision,s.class_id,s.payload_json,s.period_mask
    FROM candidates s LEFT JOIN LATERAL (
      SELECT payload_json FROM student_portal.publication_source_v2 previous
      WHERE previous.academic_year=p_year AND previous.student_id=s.student_id AND previous.generation=source_generation
      ORDER BY previous.revision DESC LIMIT 1) previous ON true
    WHERE previous.payload_json IS DISTINCT FROM s.payload_json
    ON CONFLICT DO NOTHING RETURNING student_id
  ) SELECT (SELECT count(*) FROM candidates),(SELECT count(*) FROM inserted) INTO scanned,written;
  INSERT INTO student_portal.publication_source_head_v2(academic_year,generation,revision,format)
    VALUES(p_year,source_generation,source_revision,source_format)
  ON CONFLICT(academic_year) DO UPDATE SET generation=EXCLUDED.generation,revision=EXCLUDED.revision,
    format=EXCLUDED.format,prepared_at=statement_timestamp();
  PERFORM student_portal.pin_publication_auto_approval_v2(p_year,expanded_ids);
  INSERT INTO student_portal.publication_preparation_metrics_v3
    VALUES(p_year,source_generation||':'||source_revision::text,
      CASE WHEN expanded_ids IS NULL THEN 'full' ELSE 'incremental' END,scanned,written,
      extract(epoch FROM clock_timestamp()-started)*1000,statement_timestamp())
  ON CONFLICT(academic_year) DO UPDATE SET revision=EXCLUDED.revision,mode=EXCLUDED.mode,
    scanned_students=EXCLUDED.scanned_students,written_sources=EXCLUDED.written_sources,
    elapsed_ms=EXCLUDED.elapsed_ms,prepared_at=EXCLUDED.prepared_at;
END;
$fn$;

CREATE OR REPLACE FUNCTION student_portal.prune_publication_source_v1()
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog
AS $fn$
DECLARE v_year smallint; removed integer;
BEGIN
  -- The same locks as the preparation of a new edition: no capture runs meanwhile.
  PERFORM pg_advisory_xact_lock_shared(613,0);
  FOR v_year IN SELECT academic_year FROM student_portal.publication_source_head_v2 ORDER BY academic_year LOOP
  PERFORM pg_advisory_xact_lock(613,v_year);
  WITH h AS (
    SELECT generation, revision FROM student_portal.publication_source_head_v2 WHERE academic_year=v_year
  ), students AS (
    SELECT DISTINCT s.student_id FROM student_portal.publication_source_v2 s, h
    WHERE s.academic_year=v_year AND s.generation=h.generation
  ), targets AS (
    SELECT st.student_id, split_part(p.published_revision,':',2)::numeric AS revision
    FROM students st
    JOIN gradebook.aluno person ON person.id=st.student_id
    JOIN student_portal.account a ON a.student_uid=person.student_uid
    JOIN student_portal.publication p ON p.account_id=a.id AND p.academic_year=v_year, h
    WHERE p.published_revision IS NOT NULL AND split_part(p.published_revision,':',1)=h.generation::text
    UNION
    SELECT st.student_id, split_part(r.target_revision,':',2)::numeric
    FROM students st CROSS JOIN student_portal.publication_release_v2 r, h
    WHERE r.academic_year=v_year AND r.target_revision IS NOT NULL
      AND split_part(r.target_revision,':',1)=h.generation::text
    UNION
    -- A family sees the later of a target and of its approval (scoped-source-v2.ts): one or the other,
    -- whatever the class of each, for the student may go back to it.
    SELECT pin.student_id, pin.revision FROM student_portal.publication_auto_approval_v2 pin, h
    WHERE pin.academic_year=v_year AND pin.generation=h.generation
    UNION
    SELECT st.student_id, h.revision FROM students st, h
  ), kept AS MATERIALIZED (
    -- Each shows the newest edition up to it: the ones between two of them, none does.
    SELECT DISTINCT t.student_id, e.revision
    FROM targets t CROSS JOIN h
    JOIN LATERAL (SELECT s.revision FROM student_portal.publication_source_v2 s
      WHERE s.academic_year=v_year AND s.student_id=t.student_id AND s.generation=h.generation
        AND s.revision<=t.revision ORDER BY s.revision DESC LIMIT 1) e ON true
  ), unreachable AS (
    SELECT s.student_id, s.generation, s.revision
    FROM student_portal.publication_source_v2 s, h
    WHERE s.academic_year=v_year AND s.generation=h.generation
      AND NOT EXISTS (SELECT 1 FROM kept k WHERE k.student_id=s.student_id AND k.revision=s.revision)
      -- Who releases the newest edition reads it a moment before, without a lock: the one another took the
      -- place of only now may still become a target.
      AND EXISTS (SELECT 1 FROM student_portal.publication_source_v2 next WHERE next.academic_year=v_year
        AND next.student_id=s.student_id AND next.generation=s.generation AND next.revision>s.revision
        AND next.prepared_at<now()-interval '10 minutes')
    UNION
    -- A student who left the year's Banco has no class left to see an edition: all of them go.
    SELECT s.student_id, s.generation, s.revision
    FROM student_portal.publication_source_v2 s, h
    WHERE s.academic_year=v_year AND s.generation=h.generation
      AND NOT EXISTS (SELECT 1 FROM student_portal.academic_student_v1 st
        WHERE st.academic_year=v_year AND st.student_id=s.student_id)
  ), batch AS (
    -- One bounded batch: a backlog drains over the calls instead of failing whole.
    SELECT * FROM unreachable ORDER BY revision, student_id LIMIT 500
  )
  DELETE FROM student_portal.publication_source_v2 s
  USING batch b
  WHERE s.academic_year=v_year AND s.student_id=b.student_id AND s.generation=b.generation
    AND s.revision=b.revision;
  GET DIAGNOSTICS removed = ROW_COUNT;
  -- An event is asked for only until the next capture. Three months stay, for whoever looks into something.
  DELETE FROM student_portal.revision_event WHERE event_id IN (
    SELECT e.event_id FROM student_portal.revision_event e JOIN student_portal.publication_source_head_v2 h
      ON h.academic_year=e.academic_year
    WHERE e.academic_year=v_year AND e.occurred_at<now()-interval '90 days'
      AND NOT (e.affects_academic AND split_part(e.data_version,':',1)=h.generation::text
        AND split_part(e.data_version,':',2)::numeric>h.revision)
    ORDER BY e.occurred_at LIMIT 5000);
  EXIT WHEN removed > 0;
  END LOOP;
  RETURN COALESCE(removed,0);
END $fn$;

SELECT student_portal.capture_publication_source_v2(academic_year) FROM student_portal.publication_control_v2 ORDER BY academic_year ASC;
COMMIT;
