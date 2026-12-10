-- Reprovado pelo regimento (owner decision of 09/12/2026, PR #1641). The publication carries the
-- year's limit and whether the class has every component's 3º trimestre, which the Portal's
-- calculation needs; R/R stops coming from the sheets, so the closure view and the publication
-- stop reading its mask. Requires gradebook-simplified/0029; gradebook-simplified/0030 comes after.
-- Editions published before keep working: without the two fields the rule is off for them.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='30s';
SELECT pg_advisory_xact_lock_shared(613,0);
SELECT pg_advisory_xact_lock(613,2026);
CREATE OR REPLACE VIEW student_portal.academic_year_policy_v1 WITH (security_barrier=true) AS
SELECT ano AS academic_year, minimo_aprovacao AS minimum_approval,
       max_componentes_conselho AS max_council_components, nomes_avaliacoes AS assessment_names,
       max_recuperacoes_regimento AS regiment_limit
FROM gradebook.ano_letivo WHERE ano=2026;
DROP VIEW student_portal.academic_closure_v1;
CREATE VIEW student_portal.academic_closure_v1 WITH (security_barrier = true) AS
SELECT f.oferta_id AS offer_id, f.aluno_id AS student_id,
       f.am1_fonte, f.am2_fonte, f.am3_fonte,
       f.rec1, f.rec2, f.rec3, f.rec_nc_mask, f.u_fonte
FROM gradebook.fechamento f
JOIN gradebook.oferta o ON o.id = f.oferta_id
JOIN gradebook.aluno a ON a.id = f.aluno_id AND a.ano = o.ano
WHERE o.ano = 2026;
REVOKE ALL ON student_portal.academic_closure_v1 FROM PUBLIC;
GRANT SELECT ON student_portal.academic_closure_v1 TO student_portal_app;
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
      WHERE c.academic_year=2026 AND c.student_id=s.student_id) AS decision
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
    'bindings',target.bindings,'decision',target.decision,
    'offers',COALESCE((SELECT jsonb_agg(jsonb_build_object('offerId',o.offer_id,'subjectId',o.subject_id,'label',o.subject_label,
      'instruments',COALESCE((SELECT jsonb_agg(jsonb_build_object('id',i.id,'term',i.trimestre,'slot',i.slot,
        'maximum',i.maximo,'label',i.descricao,'value',n.value,'observed',n.assessment_id IS NOT NULL) ORDER BY i.trimestre,i.slot)
        FROM (SELECT assessment_id AS id,offer_id AS oferta_id,term AS trimestre,slot,maximum AS maximo,label AS descricao
          FROM student_portal.academic_instrument_v1) i
        LEFT JOIN student_portal.academic_mark_v1 n ON n.assessment_id=i.id AND n.student_id=target.student_id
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
COMMIT;
