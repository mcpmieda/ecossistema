-- The school year of test (BN-DEC-187): a copy of the school's five schemas in this same database, under the
-- prefix teste_, where the whole Centro and the portals run without touching what is real. Nothing of the school
-- refers to it, and deleting it is dropping the five schemas. It is made in steps, each within the time of a
-- request: the empty structure, each table with its rows, what ties them, the year as it was in the middle of its
-- 3rd trimester, with the grades of that trimester still to give, and, by the application, whose each subject is.
-- In the copy the school's day is some weeks behind (ano_teste.atraso_v1), the same in what is written here and in
-- the application (server/platform/test-year-v1.ts, which renames the schemas the same way).
-- Additive. Apply BEFORE the deploy, after 0046.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

CREATE SCHEMA ano_teste;
REVOKE ALL ON SCHEMA ano_teste FROM PUBLIC;
GRANT USAGE ON SCHEMA ano_teste TO gradebook_app, student_portal_app;

CREATE TABLE ano_teste.estado (
  unico boolean PRIMARY KEY DEFAULT true CHECK (unico),
  ano smallint NOT NULL,
  semanas smallint NOT NULL CHECK (semanas BETWEEN 0 AND 104),
  feitos integer NOT NULL DEFAULT 0,
  passos integer NOT NULL,
  por uuid NOT NULL,
  em timestamptz NOT NULL DEFAULT now(),
  CHECK (feitos BETWEEN 0 AND passos)
);
ALTER TABLE ano_teste.estado ENABLE ROW LEVEL SECURITY;
CREATE POLICY estado_leitura_v1 ON ano_teste.estado FOR SELECT TO gradebook_app USING (true);
REVOKE ALL ON ano_teste.estado FROM PUBLIC;
GRANT SELECT ON ano_teste.estado TO gradebook_app;

-- Set for each copy, as a constant the planner sees through.
CREATE FUNCTION ano_teste.atraso_v1() RETURNS interval LANGUAGE sql IMMUTABLE PARALLEL SAFE
AS $$ SELECT interval '0 days' $$;

CREATE FUNCTION ano_teste.trocar_v1(texto text) RETURNS text LANGUAGE sql IMMUTABLE
SET search_path = pg_catalog AS $$
  SELECT regexp_replace(regexp_replace(regexp_replace(texto,
    '\m(gradebook|student_portal|attendance|student_photos|library)\.', 'teste_\1.', 'g'),
    '((?:nspname|schemaname) ?= ?|search_path TO ''pg_catalog'', )''(gradebook|student_portal|attendance|student_photos|library)''',
      '\1''teste_\2''', 'g'),
    '\m(now|clock_timestamp)\(\) AT TIME ZONE ''America/Bahia''',
      '(\1()-ano_teste.atraso_v1()) AT TIME ZONE ''America/Bahia''', 'g')
$$;

-- What is copied: each table of the school in a settled order.
CREATE VIEW ano_teste.tabela_v1 AS
  SELECT c.oid, n.nspname AS esquema, c.relname AS nome, c.relrowsecurity AS rls, c.relforcerowsecurity AS rls_forcada,
    row_number() OVER (ORDER BY n.nspname, c.relname)::integer AS ordem
  FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid=c.relnamespace
  WHERE c.relkind='r' AND n.nspname IN ('gradebook','student_portal','attendance','student_photos','library');
REVOKE ALL ON ano_teste.tabela_v1 FROM PUBLIC;

CREATE FUNCTION ano_teste.permissoes_v1(tipo text, nome text, acl aclitem[], dono oid, colunas text DEFAULT '')
RETURNS void LANGUAGE plpgsql SET search_path = pg_catalog AS $$
DECLARE item record;
BEGIN
  EXECUTE format('REVOKE ALL%s ON %s %s FROM PUBLIC', colunas, tipo, nome);
  FOR item IN SELECT * FROM aclexplode(acl) WHERE grantee<>dono LOOP
    EXECUTE format('GRANT %s%s ON %s %s TO %s', item.privilege_type, colunas, tipo, nome,
      CASE item.grantee WHEN 0 THEN 'PUBLIC' ELSE quote_ident(pg_get_userbyid(item.grantee)) END);
  END LOOP;
END $$;

CREATE FUNCTION ano_teste.apagar_v1() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET client_min_messages = warning
SET search_path = pg_catalog AS $$
BEGIN
  LOCK TABLE ano_teste.estado IN EXCLUSIVE MODE;
  DROP SCHEMA IF EXISTS teste_gradebook, teste_student_portal, teste_attendance, teste_student_photos,
    teste_library CASCADE;
  DELETE FROM ano_teste.estado WHERE unico;
END $$;

-- The structure, still without rows, indexes or what ties one table to another. Everything belongs to the owner of
-- the migration: the copy has no use for the roles that keep each reader of the school apart, and who may call what
-- is the same.
CREATE FUNCTION ano_teste.montar_v1() RETURNS void LANGUAGE plpgsql
SET search_path = pg_catalog SET check_function_bodies = off AS $$
DECLARE item record; coluna record;
BEGIN
  FOR item IN SELECT nspname AS nome, nspacl AS acl, nspowner AS dono FROM pg_namespace
    WHERE nspname IN ('gradebook','student_portal','attendance','student_photos','library') LOOP
    EXECUTE format('CREATE SCHEMA %I', 'teste_'||item.nome);
    PERFORM ano_teste.permissoes_v1('SCHEMA', quote_ident('teste_'||item.nome), item.acl, item.dono);
  END LOOP;
  FOR item IN SELECT t.*, c.relacl AS acl, c.relowner AS dono FROM ano_teste.tabela_v1 t JOIN pg_class c ON c.oid=t.oid LOOP
    EXECUTE format('CREATE TABLE %I.%I (LIKE %I.%I INCLUDING DEFAULTS INCLUDING GENERATED INCLUDING IDENTITY INCLUDING STORAGE)',
      'teste_'||item.esquema, item.nome, item.esquema, item.nome);
    PERFORM ano_teste.permissoes_v1('TABLE', format('%I.%I', 'teste_'||item.esquema, item.nome), item.acl, item.dono);
    FOR coluna IN SELECT attname AS nome, attacl AS acl, attidentity FROM pg_attribute
      WHERE attrelid=item.oid AND attnum>0 AND NOT attisdropped AND (attacl IS NOT NULL OR attidentity<>'') LOOP
      IF coluna.acl IS NOT NULL THEN
        PERFORM ano_teste.permissoes_v1('TABLE', format('%I.%I', 'teste_'||item.esquema, item.nome), coluna.acl, item.dono,
          format('(%I)', coluna.nome));
      END IF;
      IF coluna.attidentity<>'' THEN
        PERFORM ano_teste.permissoes_v1('SEQUENCE',
          pg_get_serial_sequence(format('%I.%I', 'teste_'||item.esquema, item.nome), coluna.nome), s.relacl, s.relowner)
        FROM pg_class s WHERE s.oid=pg_get_serial_sequence(format('%I.%I', item.esquema, item.nome), coluna.nome)::regclass;
      END IF;
    END LOOP;
    IF item.rls THEN
      EXECUTE format('ALTER TABLE %I.%I ENABLE ROW LEVEL SECURITY', 'teste_'||item.esquema, item.nome);
    END IF;
    IF item.rls_forcada THEN
      EXECUTE format('ALTER TABLE %I.%I FORCE ROW LEVEL SECURITY', 'teste_'||item.esquema, item.nome);
    END IF;
  END LOOP;
  FOR item IN SELECT p.oid, p.proacl AS acl, p.proowner AS dono, p.oid::regprocedure::text AS nome FROM pg_proc p
    JOIN pg_namespace n ON n.oid=p.pronamespace
    WHERE n.nspname IN ('gradebook','student_portal','attendance','student_photos','library') ORDER BY p.oid LOOP
    EXECUTE ano_teste.trocar_v1(pg_get_functiondef(item.oid));
    IF item.acl IS NOT NULL THEN
      PERFORM ano_teste.permissoes_v1('FUNCTION', ano_teste.trocar_v1(item.nome), item.acl, item.dono);
    END IF;
  END LOOP;
  -- Each view after those it reads.
  FOR item IN WITH RECURSIVE visao AS (SELECT c.oid FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
      WHERE c.relkind='v' AND n.nspname IN ('gradebook','student_portal','attendance','student_photos','library')),
    leitura AS (SELECT DISTINCT r.ev_class AS quem, d.refobjid AS de FROM pg_rewrite r JOIN pg_depend d ON d.objid=r.oid
      AND d.classid='pg_rewrite'::regclass AND d.refclassid='pg_class'::regclass AND d.refobjid<>r.ev_class),
    camada AS (SELECT oid, 0 AS nivel FROM visao UNION SELECT l.quem, c.nivel+1 FROM camada c JOIN leitura l ON l.de=c.oid)
    SELECT c.oid, format('%I.%I', 'teste_'||c.relnamespace::regnamespace::text, c.relname) AS nome, c.reloptions AS opcoes,
      c.relacl AS acl, c.relowner AS dono FROM pg_class c JOIN (SELECT oid, max(nivel) AS nivel FROM camada GROUP BY oid) n
      ON n.oid=c.oid ORDER BY n.nivel LOOP
    EXECUTE format('CREATE VIEW %s%s AS %s', item.nome, ' WITH ('||array_to_string(item.opcoes, ',')||')',
      ano_teste.trocar_v1(pg_get_viewdef(item.oid)));
    PERFORM ano_teste.permissoes_v1('TABLE', item.nome, item.acl, item.dono);
  END LOOP;
  FOR item IN SELECT p.*, (SELECT string_agg(CASE papel WHEN 'public' THEN 'PUBLIC' ELSE quote_ident(papel) END, ',')
      FROM unnest(p.roles) papel) AS papeis FROM pg_policies p
    WHERE p.schemaname IN ('gradebook','student_portal','attendance','student_photos','library') LOOP
    EXECUTE format('CREATE POLICY %I ON %I.%I AS %s FOR %s TO %s%s%s', item.policyname, 'teste_'||item.schemaname,
      item.tablename, item.permissive, item.cmd, item.papeis,
      ' USING ('||ano_teste.trocar_v1(item.qual)||')', ' WITH CHECK ('||ano_teste.trocar_v1(item.with_check)||')');
  END LOOP;
END $$;

-- One table: its rows, and only then its keys and indexes. Who is signed in to a portal, what is waiting to be told
-- to an open page and what was asked of the robot stay out: they are of the real days.
CREATE FUNCTION ano_teste.copiar_tabela_v1(qual ano_teste.tabela_v1) RETURNS void LANGUAGE plpgsql
SET search_path = pg_catalog AS $$
DECLARE origem text := format('%I.%I', qual.esquema, qual.nome); destino text := format('%I.%I', 'teste_'||qual.esquema, qual.nome);
  colunas text; item record;
BEGIN
  IF origem NOT IN ('student_portal.session','student_portal.auth_challenge','student_portal.live_event_outbox_v1',
    'gradebook.assistente_pedido','gradebook.assistente_uso') THEN
    SELECT string_agg(quote_ident(attname), ',' ORDER BY attnum) INTO colunas FROM pg_attribute
      WHERE attrelid=qual.oid AND attnum>0 AND NOT attisdropped AND attgenerated='';
    EXECUTE format('INSERT INTO %s(%s) OVERRIDING SYSTEM VALUE SELECT %s FROM %s', destino, colunas, colunas, origem);
  END IF;
  FOR item IN SELECT format('ALTER TABLE %s ADD CONSTRAINT %I %s', destino, conname,
      ano_teste.trocar_v1(pg_get_constraintdef(oid))) AS comando
    FROM pg_constraint WHERE conrelid=qual.oid AND contype IN ('c','p','u','x')
    UNION ALL SELECT ano_teste.trocar_v1(pg_get_indexdef(i.indexrelid)) FROM pg_index i
    WHERE i.indrelid=qual.oid AND NOT EXISTS(SELECT 1 FROM pg_constraint c WHERE c.conindid=i.indexrelid AND c.conrelid=qual.oid) LOOP
    EXECUTE item.comando;
  END LOOP;
  FOR item IN SELECT pg_get_serial_sequence(destino, attname) AS nova, pg_get_serial_sequence(origem, attname) AS antiga
    FROM pg_attribute WHERE attrelid=qual.oid AND attidentity<>'' LOOP
    EXECUTE format('SELECT setval(%L,last_value,is_called) FROM %s', item.nova, item.antiga);
  END LOOP;
  EXECUTE 'ANALYZE '||destino;
END $$;

-- What ties the tables, with all of them in place. The rows are the school's, where it already holds: only what is
-- written from now on is looked at.
CREATE FUNCTION ano_teste.amarrar_v1() RETURNS void LANGUAGE plpgsql SET search_path = pg_catalog AS $$
DECLARE item record;
BEGIN
  FOR item IN SELECT format('ALTER TABLE %I.%I ADD CONSTRAINT %I %s%s', 'teste_'||t.esquema, t.nome, c.conname,
      ano_teste.trocar_v1(pg_get_constraintdef(c.oid)), CASE WHEN c.convalidated THEN ' NOT VALID' ELSE '' END) AS comando
    FROM pg_constraint c JOIN ano_teste.tabela_v1 t ON t.oid=c.conrelid WHERE c.contype='f' ORDER BY t.ordem, c.conname LOOP
    EXECUTE item.comando;
  END LOOP;
END $$;

-- The year as it was some weeks into its 3rd trimester, with the teachers giving the grades: nothing given in that
-- trimester, and none of what comes only after it.
CREATE FUNCTION ano_teste.ajustar_v1() RETURNS void LANGUAGE plpgsql SET search_path = pg_catalog AS $$
DECLARE v_ano smallint := (SELECT ano FROM ano_teste.estado);
  v_hoje date := ((now()-ano_teste.atraso_v1()) AT TIME ZONE 'America/Bahia')::date;
  item record;
BEGIN
  UPDATE teste_gradebook.ano_letivo SET notas_no_site=true WHERE ano=v_ano;
  UPDATE teste_gradebook.painel_professores SET portal_aberto=false WHERE unico;
  DELETE FROM teste_gradebook.nota n USING teste_gradebook.instrumento i, teste_gradebook.oferta o
    WHERE i.id=n.instrumento_id AND o.id=i.oferta_id AND o.ano=v_ano AND i.trimestre=3;
  DELETE FROM teste_gradebook.instrumento i USING teste_gradebook.oferta o
    WHERE o.id=i.oferta_id AND o.ano=v_ano AND i.trimestre=3 AND i.slot>10;
  UPDATE teste_gradebook.fechamento f SET am3_fonte=NULL,u_fonte=NULL,rec1=NULL,rec2=NULL,rec3=NULL,rec_nc_mask=0,rec_rr_mask=0
    FROM teste_gradebook.oferta o WHERE o.id=f.oferta_id AND o.ano=v_ano;
  DELETE FROM teste_gradebook.conselho_decisao d USING teste_gradebook.aluno a WHERE a.id=d.aluno_id AND a.ano=v_ano;
  DELETE FROM teste_gradebook.conselho_votacao WHERE ano=v_ano;
  DELETE FROM teste_gradebook.conselho_sessao WHERE ano=v_ano;
  INSERT INTO teste_gradebook.instrumento(oferta_id,trimestre,slot,maximo)
    SELECT o.id,t,s,CASE s WHEN 1 THEN y.trimestre_avaliacao1[t]
      WHEN 2 THEN y.trimestre_total[t]-y.trimestre_qualitativo[t]-y.trimestre_avaliacao1[t] END
    FROM teste_gradebook.oferta o JOIN teste_gradebook.ano_letivo y ON y.ano=o.ano
    CROSS JOIN generate_series(1,3) t CROSS JOIN generate_series(1,3) s WHERE o.ano=v_ano
    ON CONFLICT(oferta_id,trimestre,slot) DO NOTHING;
  -- The 1st and the 2nd closed as the next began; the 3rd and the recoveries with the end of the school's dates.
  DELETE FROM teste_gradebook.prazo_lancamento WHERE ano=v_ano;
  INSERT INTO teste_gradebook.prazo_lancamento(ano,trimestre,fecha_em)
    SELECT v_ano,d.trimestre,(d.em AT TIME ZONE 'America/Bahia')::date-1
    FROM teste_student_portal.setting s CROSS JOIN LATERAL (VALUES
      (1::smallint,(s.value_json->>'t2StartsAt')::timestamptz),(2::smallint,(s.value_json->>'t3StartsAt')::timestamptz),
      (3::smallint,(s.value_json->>'t3EndsAt')::timestamptz),(4::smallint,(s.value_json->>'yearEndsAt')::timestamptz)
    ) d(trimestre,em) WHERE s.scope_kind='school' AND s.field_key='calendar' AND s.academic_year=v_ano AND d.em IS NOT NULL;
  UPDATE teste_attendance.incident_v2 i SET removed_at=now() FROM teste_attendance.incident_version_v2 v
    WHERE v.id=i.current_version_id AND v.occurred_on>v_hoje AND i.removed_at IS NULL;
  -- Only now: what was just put right is the start, not a change the school made.
  FOR item IN SELECT ano_teste.trocar_v1(pg_get_triggerdef(g.oid)) AS comando FROM pg_trigger g
    JOIN ano_teste.tabela_v1 t ON t.oid=g.tgrelid WHERE NOT g.tgisinternal ORDER BY g.oid LOOP
    EXECUTE item.comando;
  END LOOP;
  ANALYZE teste_gradebook.nota,teste_gradebook.instrumento,teste_gradebook.fechamento;
END $$;

-- Begins a copy, in place of the one there was: of the newest year with grades, two weeks into its 3rd trimester.
CREATE FUNCTION ano_teste.criar_v1(quem uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog AS $$
DECLARE v_ano smallint; v_semanas integer;
BEGIN
  PERFORM ano_teste.apagar_v1();
  SELECT max(o.ano) INTO v_ano FROM gradebook.oferta o JOIN gradebook.instrumento i ON i.oferta_id=o.id
    JOIN gradebook.nota n ON n.instrumento_id=i.id;
  IF v_ano IS NULL THEN RAISE EXCEPTION 'ano-teste-sem-notas' USING ERRCODE='P0002'; END IF;
  SELECT ((now() AT TIME ZONE 'America/Bahia')::date-(((s.value_json->>'t3StartsAt')::timestamptz AT TIME ZONE 'America/Bahia')::date+14))/7
    INTO v_semanas FROM student_portal.setting s
    WHERE s.scope_kind='school' AND s.field_key='calendar' AND s.academic_year=v_ano;
  v_semanas := least(greatest(coalesce(v_semanas,0),0),104);
  EXECUTE format('CREATE OR REPLACE FUNCTION ano_teste.atraso_v1() RETURNS interval LANGUAGE sql IMMUTABLE '
    'PARALLEL SAFE AS %L', format('SELECT interval ''%s days''', v_semanas*7));
  PERFORM ano_teste.montar_v1();
  INSERT INTO ano_teste.estado(ano,semanas,passos,por)
    SELECT v_ano,v_semanas,count(*)+3,quem FROM ano_teste.tabela_v1;
END $$;

-- Goes on with the copy for some seconds and says how far it is. The last step is of the application (concluir_v1).
CREATE FUNCTION ano_teste.continuar_v1() RETURNS ano_teste.estado LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog AS $$
DECLARE v_estado ano_teste.estado; v_tabela ano_teste.tabela_v1; v_ate timestamptz := clock_timestamp()+interval '6 seconds';
BEGIN
  SELECT * INTO v_estado FROM ano_teste.estado FOR UPDATE;
  WHILE v_estado.feitos<v_estado.passos-1 AND clock_timestamp()<v_ate LOOP
    SELECT * INTO v_tabela FROM ano_teste.tabela_v1 t WHERE t.ordem=v_estado.feitos+1;
    IF FOUND THEN PERFORM ano_teste.copiar_tabela_v1(v_tabela);
    ELSIF v_estado.feitos=v_estado.passos-3 THEN PERFORM ano_teste.amarrar_v1();
    ELSE PERFORM ano_teste.ajustar_v1();
    END IF;
    v_estado.feitos := v_estado.feitos+1;
  END LOOP;
  UPDATE ano_teste.estado SET feitos=v_estado.feitos WHERE unico;
  RETURN v_estado;
END $$;

CREATE FUNCTION ano_teste.concluir_v1() RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = pg_catalog AS $$
  UPDATE ano_teste.estado SET feitos=passos WHERE feitos=passos-1
$$;

-- Whether a teacher the school's portal does not let in has the one of the test open.
CREATE FUNCTION ano_teste.aberto_v1(quem uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog AS $$
BEGIN
  IF NOT EXISTS(SELECT 1 FROM ano_teste.estado WHERE feitos=passos) THEN RETURN false; END IF;
  RETURN EXISTS(SELECT 1 FROM teste_gradebook.professor_conta c CROSS JOIN teste_gradebook.painel_professores p
    WHERE c.oid=quem AND c.no_grupo AND c.acesso AND p.portal_aberto);
END $$;

REVOKE ALL ON ALL FUNCTIONS IN SCHEMA ano_teste FROM PUBLIC;
GRANT EXECUTE ON FUNCTION ano_teste.criar_v1(uuid),ano_teste.continuar_v1(),ano_teste.concluir_v1(),
  ano_teste.apagar_v1(),ano_teste.aberto_v1(uuid) TO gradebook_app;
GRANT EXECUTE ON FUNCTION ano_teste.atraso_v1() TO PUBLIC;
COMMIT;
