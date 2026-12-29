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
-- Same owner, grants and signatures as in 0055. Current body of publication_source_rows_v3: this one.
-- The format changed, so the capture of each year runs full at once (0046); in 2026, with the same
-- editions, it writes none. After gradebook-simplified 0038, which has the columns, and BEFORE the
-- deploy: the code before it reads the same columns and editions.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '120s';
SELECT pg_advisory_xact_lock_shared(613,0);
SELECT pg_advisory_xact_lock(613,academic_year) FROM student_portal.publication_control_v2 ORDER BY academic_year;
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
  -- The regimento counts once every component of the class has grades of the 3º trimestre.
  SELECT c.class_id,EXISTS (SELECT 1 FROM student_portal.academic_offer_v1 o
      WHERE o.academic_year=p_year AND o.class_id=c.class_id)
    AND NOT EXISTS (SELECT 1 FROM student_portal.academic_offer_v1 o
      WHERE o.academic_year=p_year AND o.class_id=c.class_id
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
SELECT student_portal.capture_publication_source_v2(academic_year) FROM student_portal.publication_control_v2 ORDER BY academic_year;
COMMIT;
