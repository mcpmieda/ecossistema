-- The Portal by school year (BN-DEC-132). Until here everything of the Portal was of 2026: the views
-- over the Banco, the publication, the settings and the account itself. From here on:
-- - The views, the publication and the settings are of a year, each on its own.
-- - An account is of a person (`student_uid`), of no year: it goes with the student from one year to
--   the next. `student_year_v1` says where the person is in each year (student, class, situation) and
--   which account is theirs. It is created when the first QR is issued, so its insert guard goes.
-- - Removing an account removes what is its own (cascades); the audit keeps the name.
-- Applied BEFORE the deploy: the code before it keeps working (its columns, functions and the account
-- synchronization stay until 0057), only without keeping the seal totals, which it counts again. No
-- mark, account or setting changes. Depends on 0054 and on gradebook-simplified/0035, and ends with the
-- full capture (rule of 0046: the views and functions that build an edition changed).
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '120s';
SELECT pg_advisory_xact_lock_shared(613,0);
SELECT pg_advisory_xact_lock(613,2026);

-- 1. The views over the Banco: every year of the Portal, 2026 the first.
CREATE OR REPLACE VIEW student_portal.academic_binding_v1 WITH (security_barrier=true) AS
SELECT v.ano AS academic_year, v.aluno_id AS student_id, v.turma_id AS class_id, t.codigo AS class_code,
  t.nome AS class_name, v.numero AS class_number, v.situacao AS status, v.turma_relacionada_id AS related_class_id
FROM gradebook.vinculo v JOIN gradebook.turma t ON t.id=v.turma_id AND t.ano=v.ano WHERE v.ano>=2026;
CREATE OR REPLACE VIEW student_portal.academic_class_v1 WITH (security_barrier=true) AS
SELECT ano AS academic_year, id AS class_id, codigo AS class_code, nome AS class_name,
  CASE upper(btrim(turno)) WHEN 'MATUTINO' THEN 'MATUTINO' WHEN 'VESPERTINO' THEN 'VESPERTINO'
    WHEN 'NOTURNO' THEN 'NOTURNO' ELSE NULL END AS shift
FROM gradebook.turma t WHERE ano>=2026;
CREATE OR REPLACE VIEW student_portal.academic_closure_v1 WITH (security_barrier=true) AS
SELECT f.oferta_id AS offer_id, f.aluno_id AS student_id, f.am1_fonte, f.am2_fonte, f.am3_fonte,
  f.rec1, f.rec2, f.rec3, f.rec_nc_mask, f.u_fonte
FROM gradebook.fechamento f JOIN gradebook.oferta o ON o.id=f.oferta_id
JOIN gradebook.aluno a ON a.id=f.aluno_id AND a.ano=o.ano WHERE o.ano>=2026;
CREATE OR REPLACE VIEW student_portal.academic_council_decision_v1 WITH (security_barrier=true) AS
SELECT c.aluno_id AS student_id, a.ano AS academic_year, c.decisao AS decision
FROM gradebook.conselho_decisao c JOIN gradebook.aluno a ON a.id=c.aluno_id WHERE a.ano>=2026;
CREATE OR REPLACE VIEW student_portal.academic_instrument_v1 WITH (security_barrier=true) AS
SELECT i.id AS assessment_id, i.oferta_id AS offer_id, i.trimestre AS term, i.slot, i.maximo AS maximum, i.descricao AS label
FROM gradebook.instrumento i JOIN gradebook.oferta o ON o.id=i.oferta_id WHERE o.ano>=2026;
CREATE OR REPLACE VIEW student_portal.academic_mark_v1 WITH (security_barrier=true) AS
SELECT n.instrumento_id AS assessment_id, n.aluno_id AS student_id, n.valor AS value
FROM gradebook.nota n JOIN gradebook.instrumento i ON i.id=n.instrumento_id
JOIN gradebook.oferta o ON o.id=i.oferta_id JOIN gradebook.aluno a ON a.id=n.aluno_id AND a.ano=o.ano WHERE o.ano>=2026;
CREATE OR REPLACE VIEW student_portal.academic_offer_v1 WITH (security_barrier=true) AS
SELECT o.id AS offer_id, o.ano AS academic_year, o.turma_id AS class_id, o.disciplina_id AS subject_id, d.nome AS subject_label
FROM gradebook.oferta o JOIN gradebook.disciplina d ON d.id=o.disciplina_id AND d.ano=o.ano WHERE o.ano>=2026;
CREATE OR REPLACE VIEW student_portal.academic_previous_council_v1 WITH (security_barrier=true) AS
SELECT a.id AS student_id, y.bloquear_conselho_anterior AND c.approved IS TRUE AS previous_council
FROM gradebook.aluno a JOIN gradebook.ano_letivo y ON y.ano=a.ano
JOIN gradebook.previous_council_v1 c ON c.student_id=a.id WHERE a.ano>=2026;
CREATE OR REPLACE VIEW student_portal.academic_year_policy_v1 WITH (security_barrier=true) AS
SELECT ano AS academic_year, minimo_aprovacao AS minimum_approval, max_componentes_conselho AS max_council_components,
  nomes_avaliacoes AS assessment_names, max_recuperacoes_regimento AS regiment_limit
FROM gradebook.ano_letivo WHERE ano>=2026;
-- Only the owner may replace this one: borrow the bridge role, as 0033 did, and give it back.
GRANT student_reconciliation_bridge_v1 TO CURRENT_USER WITH SET TRUE, INHERIT FALSE;
GRANT CREATE ON SCHEMA student_portal TO student_reconciliation_bridge_v1;
DO $$ DECLARE migrator name := current_user; BEGIN
  SET LOCAL ROLE student_reconciliation_bridge_v1;
  CREATE OR REPLACE VIEW student_portal.academic_student_v1 WITH (security_barrier=true) AS
    SELECT student_id, academic_year, name FROM gradebook.student_presentation_v1 WHERE academic_year>=2026;
  EXECUTE format('SET LOCAL ROLE %I', migrator);
END $$;
REVOKE CREATE ON SCHEMA student_portal FROM student_reconciliation_bridge_v1;
REVOKE student_reconciliation_bridge_v1 FROM CURRENT_USER;

-- 2. Where a person is in each year. The Banco keeps at most one current class per student (a "foi
-- para" line, 6, is history), so there is one row per person and year; without a class it has none.
-- Who has no account yet gets, as its id, the person's own: it is the one the account will have.
CREATE VIEW student_portal.student_year_v1 AS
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
LEFT JOIN student_portal.account account ON account.student_uid=a.student_uid AND account.closed_at IS NULL
WHERE a.ano>=2026;
-- The year of birth, the first access's PIN: the newest registration of the person that nobody has to
-- check. It is read when it is needed, so a date corrected in the Smecel is the one that counts.
CREATE VIEW student_portal.student_birth_v1 AS
SELECT DISTINCT ON (p.student_uid) p.student_uid, extract(year FROM o.birth_date)::smallint AS birth_year
FROM gradebook.student_report_profile_v1 p
JOIN gradebook.student_source_observation_v1 o ON o.id=p.observation_id
JOIN gradebook.student_source_link_v1 l ON l.academic_year=p.academic_year AND l.source_id=p.source_id
  AND l.student_uid=p.student_uid AND NOT l.review_required
WHERE NOT p.review_required
ORDER BY p.student_uid, p.academic_year DESC;
REVOKE ALL ON student_portal.student_year_v1, student_portal.student_birth_v1 FROM PUBLIC;
DO $$ DECLARE client_role text; BEGIN
  FOREACH client_role IN ARRAY ARRAY['anon','authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname=client_role) THEN
      EXECUTE format('REVOKE ALL ON student_portal.student_year_v1,student_portal.student_birth_v1 FROM %I', client_role);
    END IF;
  END LOOP;
END $$;
GRANT SELECT ON student_portal.student_year_v1 TO student_portal_app, gradebook_app, student_reconciliation_bridge_v1;
GRANT SELECT ON student_portal.student_birth_v1 TO student_portal_app;

-- 3. The account of a person.
DROP TRIGGER account_00_student_uid_input_v1 ON student_portal.account;
DROP FUNCTION student_portal.guard_student_uid_input_v1();
ALTER TABLE student_portal.account
  DROP CONSTRAINT student_portal_account_link_lifecycle_v1,
  -- It no longer holds the student of one year, who may be removed without it.
  DROP CONSTRAINT student_portal_account_gradebook_fk_v1,
  DROP CONSTRAINT account_academic_identity_fk_v1,
  ALTER COLUMN eligibility SET DEFAULT 'eligible',
  ADD CONSTRAINT account_student_uid_uk_v1 UNIQUE (student_uid);
ALTER TABLE student_portal.auth_challenge ALTER COLUMN pin_version SET DEFAULT 0;
ALTER TABLE student_portal.publication_release_v2 DROP CONSTRAINT publication_release_v2_account_id_fkey,
  ADD CONSTRAINT publication_release_v2_account_id_fkey FOREIGN KEY (account_id)
    REFERENCES student_portal.account(id) ON DELETE CASCADE;
ALTER TABLE student_portal.reconciliation_birth_v1 DROP CONSTRAINT reconciliation_birth_v1_account_id_fkey,
  ADD CONSTRAINT reconciliation_birth_v1_account_id_fkey FOREIGN KEY (account_id)
    REFERENCES student_portal.account(id) ON DELETE CASCADE;
ALTER TABLE student_portal.reconciliation_credential_stage_v1 DROP CONSTRAINT reconciliation_credential_stage_v1_account_id_fkey,
  ADD CONSTRAINT reconciliation_credential_stage_v1_account_id_fkey FOREIGN KEY (account_id)
    REFERENCES student_portal.account(id) ON DELETE CASCADE;

-- Who removed each account stays in the audit, with the student's name.
ALTER TABLE student_portal.audit_event DROP CONSTRAINT student_portal_audit_kind_v1,
  ADD CONSTRAINT student_portal_audit_kind_v1 CHECK (kind IN ('login','login-failed','activated','password-reset',
    'account-reset','qr-issued','qr-reprinted','qr-regenerated','blocked','unblocked','session-revoked','birth-changed',
    'settings-changed','published','unpublished','projection-updated','links-closed','account-removed'));

-- 4. Each year its own settings, bells, releases, editions, seals and notices.
ALTER TABLE student_portal.seal_count_cache_v1 ADD COLUMN academic_year smallint NOT NULL DEFAULT 2026,
  DROP CONSTRAINT seal_count_cache_v1_pkey, ADD PRIMARY KEY (account_id,academic_year);
ALTER TABLE student_portal.setting ALTER COLUMN academic_year DROP DEFAULT,
  DROP CONSTRAINT student_portal_setting_year_v1,
  ADD CONSTRAINT student_portal_setting_year_v1 CHECK (academic_year>=2026),
  DROP CONSTRAINT student_portal_setting_scope_v1,
  ADD CONSTRAINT student_portal_setting_scope_v1 CHECK (
    (scope_kind='school' AND class_id IS NULL AND account_id IS NULL)
    OR (scope_kind='class' AND class_id IS NOT NULL AND class_id>0 AND account_id IS NULL)
    OR (scope_kind='shift' AND class_id IS NULL AND account_id IS NULL
      AND scope_key ~ ('^shift:'||academic_year||':(MATUTINO|VESPERTINO|NOTURNO)$'))
    OR (scope_kind='account' AND class_id IS NULL AND account_id IS NOT NULL));
ALTER TABLE student_portal.school_bells_v1 DROP CONSTRAINT school_bells_v1_academic_year_check,
  ADD CONSTRAINT school_bells_v1_academic_year_check CHECK (academic_year>=2026);
ALTER TABLE student_portal.publication_release_v2 DROP CONSTRAINT publication_release_v2_academic_year_check,
  ADD CONSTRAINT publication_release_v2_academic_year_check CHECK (academic_year>=2026),
  DROP CONSTRAINT publication_release_v2_check,
  ADD CONSTRAINT publication_release_v2_check CHECK (
    (scope_kind='school' AND class_id IS NULL AND account_id IS NULL AND bound_class_id IS NULL
      AND scope_key='school:'||academic_year)
    OR (scope_kind='class' AND class_id>0 AND account_id IS NULL AND bound_class_id IS NULL
      AND scope_key='class:'||academic_year||':'||class_id)
    OR (scope_kind='account' AND class_id IS NULL AND account_id IS NOT NULL AND bound_class_id>0
      AND scope_key='account:'||academic_year||':'||account_id));
DO $$ DECLARE item text; BEGIN
  FOREACH item IN ARRAY ARRAY['publication_control_v2','publication_source_head_v2','publication_source_v2',
    'publication_auto_approval_v2','publication_preparation_metrics_v3'] LOOP
    EXECUTE format('ALTER TABLE student_portal.%I DROP CONSTRAINT %I, ADD CONSTRAINT %I CHECK (academic_year>=2026)',
      item, item||'_academic_year_check', item||'_academic_year_check');
  END LOOP;
END $$;
ALTER TABLE student_portal.live_event_outbox_v1 ALTER COLUMN academic_year DROP DEFAULT,
  DROP CONSTRAINT student_portal_live_event_year_v1,
  ADD CONSTRAINT student_portal_live_event_year_v1 CHECK (academic_year>=2026);

-- 5. The publication of a year: the same functions, with the year as an argument.
CREATE OR REPLACE FUNCTION student_portal.publication_source_rows_v3(p_year smallint, p_student_ids integer[])
RETURNS TABLE(student_id integer, class_id integer, payload_json jsonb, period_mask integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog
AS $fn$
WITH context AS MATERIALIZED (
  SELECT s.student_id,s.name,y.minimum_approval,y.max_council_components,y.regiment_limit,y.assessment_names,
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
        FROM student_portal.academic_closure_v1 f WHERE f.offer_id=o.offer_id AND f.student_id=target.student_id)))
      FROM (SELECT * FROM student_portal.academic_offer_v1 WHERE academic_year=p_year AND class_id=target.class_id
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
$fn$;
REVOKE ALL ON FUNCTION student_portal.publication_source_rows_v3(smallint,integer[]) FROM PUBLIC;

CREATE OR REPLACE FUNCTION student_portal.pin_publication_auto_approval_v2(p_year smallint)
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
REVOKE ALL ON FUNCTION student_portal.pin_publication_auto_approval_v2(smallint) FROM PUBLIC;

CREATE OR REPLACE FUNCTION student_portal.capture_publication_source_v2(p_year smallint)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog SET work_mem='16MB'
AS $fn$
DECLARE
  source_generation char(32); source_revision numeric(20,0); previous_revision numeric(20,0);
  covered numeric; unknown_scope boolean; changed_ids integer[]; class_wide_ids integer[];
  expanded_ids integer[];
  scanned integer; written integer; started timestamptz := clock_timestamp();
  previous_format text; source_format text;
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
  PERFORM student_portal.pin_publication_auto_approval_v2(p_year);
  INSERT INTO student_portal.publication_preparation_metrics_v3
    VALUES(p_year,source_generation||':'||source_revision::text,
      CASE WHEN expanded_ids IS NULL THEN 'full' ELSE 'incremental' END,scanned,written,
      extract(epoch FROM clock_timestamp()-started)*1000,statement_timestamp())
  ON CONFLICT(academic_year) DO UPDATE SET revision=EXCLUDED.revision,mode=EXCLUDED.mode,
    scanned_students=EXCLUDED.scanned_students,written_sources=EXCLUDED.written_sources,
    elapsed_ms=EXCLUDED.elapsed_ms,prepared_at=EXCLUDED.prepared_at;
END;
$fn$;
REVOKE ALL ON FUNCTION student_portal.capture_publication_source_v2(smallint) FROM PUBLIC;

-- A year has editions once it has a publication control: the years before the Portal never do.
CREATE OR REPLACE FUNCTION student_portal.prepare_publication_after_commit_v2()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $fn$
BEGIN
  IF EXISTS(SELECT 1 FROM student_portal.publication_control_v2 WHERE academic_year=NEW.academic_year) THEN
    PERFORM student_portal.capture_publication_source_v2(NEW.academic_year);
  END IF;
  RETURN NULL;
END;
$fn$;
CREATE OR REPLACE FUNCTION student_portal.pin_publication_after_policy_v2()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $fn$
BEGIN
  IF COALESCE(NEW.field_key,OLD.field_key)='autoUpdate' THEN
    PERFORM student_portal.pin_publication_auto_approval_v2(COALESCE(NEW.academic_year,OLD.academic_year));
  END IF;
  RETURN NULL;
END;
$fn$;
-- The cutover of 2026 to scoped publication ran in 2026; a new year is born with it.
DROP FUNCTION student_portal.activate_scoped_publication_v2();
DROP FUNCTION student_portal.capture_publication_source_v2();
DROP FUNCTION student_portal.pin_publication_auto_approval_v2();
DROP FUNCTION student_portal.publication_source_rows_v3(integer[]);

-- One year per call: the first one with something to remove (the caller repeats until nothing is left).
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
    SELECT st.student_id, h.revision FROM students st, h
  ), caps AS (
    -- The edition of a target is shown only in its own class, and the pin applies only in the pin's
    -- class: an edition of another class stays reachable when the student goes back there.
    SELECT t.student_id, CASE WHEN e.class_id<>pin.class_id THEN t.revision
      ELSE GREATEST(t.revision, COALESCE(pin.revision,0)) END AS cap
    FROM targets t CROSS JOIN h
    LEFT JOIN student_portal.publication_auto_approval_v2 pin ON pin.academic_year=v_year
      AND pin.student_id=t.student_id AND pin.generation=h.generation
    LEFT JOIN LATERAL (SELECT s.class_id FROM student_portal.publication_source_v2 s
      WHERE s.academic_year=v_year AND s.student_id=t.student_id AND s.generation=h.generation
        AND s.revision<=t.revision ORDER BY s.revision DESC LIMIT 1) e ON true
  ), keep_from AS (
    SELECT c.student_id, min(e.revision) AS revision
    FROM caps c CROSS JOIN h
    JOIN LATERAL (SELECT s.revision FROM student_portal.publication_source_v2 s
      WHERE s.academic_year=v_year AND s.student_id=c.student_id AND s.generation=h.generation
        AND s.revision<=c.cap ORDER BY s.revision DESC LIMIT 1) e ON true
    GROUP BY c.student_id
  ), unreachable AS (
    SELECT s.student_id, s.generation, s.revision
    FROM student_portal.publication_source_v2 s
    JOIN keep_from k ON k.student_id=s.student_id, h
    WHERE s.academic_year=v_year AND s.generation=h.generation AND s.revision<k.revision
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
  EXIT WHEN removed > 0;
  END LOOP;
  RETURN COALESCE(removed,0);
END $fn$;

-- 6. The audit names the student where the person is in the year of the event, or was last; the live
-- notices follow the year too.
CREATE OR REPLACE FUNCTION student_portal.capture_audit_entities_v1()
RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,student_portal AS $fn$
DECLARE v_year smallint := (NEW.scope_json->>'academicYear')::smallint;
BEGIN
  -- Only a name from the verified ADM identity, scoped to this transaction and this actor.
  NEW.actor_name := CASE WHEN NULLIF(current_setting('student_portal.audit_actor_id', true),'') = NEW.actor_id::text
    THEN left(NULLIF(current_setting('student_portal.audit_actor_name', true),''),200) ELSE NULL END;
  NEW.subject_name := NULL;
  NEW.subject_class_id := NULL;
  NEW.subject_class_label := NULL;
  IF NEW.account_id IS NOT NULL THEN
    SELECT left(s.name,200),s.class_id,left(s.class_name,80)
      INTO NEW.subject_name,NEW.subject_class_id,NEW.subject_class_label
      FROM student_portal.account a JOIN student_portal.student_year_v1 s ON s.student_uid=a.student_uid
      WHERE a.id=NEW.account_id ORDER BY s.academic_year=v_year DESC,s.academic_year DESC LIMIT 1;
  ELSIF NEW.scope_json->>'kind'='class' THEN
    NEW.subject_class_id := (NEW.scope_json->>'classId')::integer;
    SELECT left(c.class_name,80) INTO NEW.subject_class_label
      FROM student_portal.academic_class_v1 c WHERE c.class_id=NEW.subject_class_id;
  END IF;
  RETURN NEW;
END
$fn$;
CREATE OR REPLACE FUNCTION student_portal.enqueue_portal_live_event_v1()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,student_portal AS $fn$
DECLARE
  event_account uuid;
  event_class integer;
BEGIN
  IF NEW.result IS DISTINCT FROM 'success' OR NEW.kind NOT IN ('activated','password-reset',
    'account-reset','qr-regenerated','blocked','unblocked','session-revoked','settings-changed',
    'links-closed','account-removed') THEN
    RETURN NEW;
  END IF;
  event_account := COALESCE(NEW.account_id,
    CASE WHEN NEW.scope_json->>'kind'='account' THEN (NEW.scope_json->>'accountId')::uuid END);
  event_class := CASE WHEN NEW.scope_json->>'kind'='class' THEN (NEW.scope_json->>'classId')::integer END;
  INSERT INTO student_portal.live_event_outbox_v1
    (source_event_id,audience,domain,academic_year,version,account_id,class_id,occurred_at,security_relevant)
  VALUES (NEW.event_id,'student','portal',(NEW.scope_json->>'academicYear')::smallint,NEW.version::text,
    event_account,event_class,NEW.occurred_at,true)
  ON CONFLICT (source_event_id,audience,domain) DO NOTHING;
  RETURN NEW;
END
$fn$;
CREATE OR REPLACE FUNCTION student_portal.enqueue_revision_live_event_v1()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,student_portal AS $fn$
BEGIN
  IF NEW.cause NOT IN ('relation','academic-policy','portal-link') THEN
    RETURN NEW;
  END IF;
  INSERT INTO student_portal.live_event_outbox_v1
    (source_event_id,audience,domain,academic_year,version,student_ids,occurred_at,security_relevant)
  VALUES (NEW.event_id,'student','gradebook',NEW.academic_year,NEW.data_version,NEW.student_ids,NEW.occurred_at,true)
  ON CONFLICT (source_event_id,audience,domain) DO NOTHING;
  RETURN NEW;
END
$fn$;
DROP TRIGGER student_portal_revision_live_event_v1 ON student_portal.revision_event;
CREATE TRIGGER student_portal_revision_live_event_v1 AFTER INSERT ON student_portal.revision_event
FOR EACH ROW WHEN (NEW.academic_year>=2026) EXECUTE FUNCTION student_portal.enqueue_revision_live_event_v1();

SELECT student_portal.capture_publication_source_v2(2026::smallint);
COMMIT;
