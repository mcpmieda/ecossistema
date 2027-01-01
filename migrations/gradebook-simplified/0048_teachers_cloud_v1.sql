-- The Nuvem of the teachers' portal (BN-DEC-195): each teacher sees, in the portal, the folder they have in the
-- school's OneDrive. What is in the files stays there; here is only what the OneDrive does not know:
-- - `nuvem_professor`: the folder of each account, which the Secretaria links (`por`) or the rule does, and the
--   one where what they delete in the portal waits (`lixeira`).
-- - `nuvem_lixeira`: where each thing in there came from, to go back to: the teacher's folder (`pasta`), the way of
--   ids down from it (`de`) and the same way in names (`onde`).
-- - `nuvem_envio`: what a teacher sent to another or, without `de`, the school to all of them (without `para`).
--   Nothing of it changes who the OneDrive itself shares with.
-- - `nuvem_mudanca`: who did what, for the Secretaria and for the teacher.
-- - `painel_professores`: the cloud as a whole. It starts off.
-- The copy of the test year (BN-DEC-187), when there is one, gets the same, empty, so that it goes on without
-- being made again. A copy made from now on starts with them empty too: in it the files are of a folder of their
-- own, and never the teachers'. Additive. Apply BEFORE the deploy, after 0047; 0049 does not
-- depend on it.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

DO $$
DECLARE
  escola text;
  t text;
BEGIN
  -- A copy being made counts its tables from the start: more of them in the middle would leave others out.
  IF EXISTS (SELECT 1 FROM ano_teste.estado WHERE feitos < passos) THEN
    RAISE EXCEPTION 'ano-teste-em-andamento';
  END IF;
  FOREACH escola IN ARRAY ARRAY['gradebook', 'teste_gradebook'] LOOP
    CONTINUE WHEN to_regclass(escola || '.painel_professores') IS NULL;
    EXECUTE format($sql$
      ALTER TABLE %1$I.painel_professores
        ADD COLUMN nuvem boolean NOT NULL DEFAULT false,
        ADD COLUMN nuvem_pasta text CHECK (nuvem_pasta ~ '^[A-Za-z0-9!_-]{8,120}$'),
        ADD COLUMN nuvem_envios boolean NOT NULL DEFAULT true,
        ADD COLUMN assistente_nuvem boolean NOT NULL DEFAULT true;
      CREATE TABLE %1$I.nuvem_professor (
        oid uuid PRIMARY KEY REFERENCES %1$I.professor_conta(oid),
        pasta text UNIQUE CHECK (pasta ~ '^[A-Za-z0-9!_-]{8,120}$'),
        lixeira text UNIQUE CHECK (lixeira ~ '^[A-Za-z0-9!_-]{8,120}$'),
        por text,
        em timestamptz NOT NULL DEFAULT now()
      );
      CREATE TABLE %1$I.nuvem_lixeira (
        item text PRIMARY KEY CHECK (item ~ '^[A-Za-z0-9!_-]{8,120}$'),
        pasta text NOT NULL,
        nome text NOT NULL,
        de text NOT NULL,
        onde text NOT NULL,
        quem text NOT NULL,
        em timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX nuvem_lixeira_pasta_idx ON %1$I.nuvem_lixeira (pasta);
      CREATE TABLE %1$I.nuvem_envio (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        de uuid REFERENCES %1$I.professor_conta(oid),
        para uuid REFERENCES %1$I.professor_conta(oid),
        item text NOT NULL CHECK (item ~ '^[A-Za-z0-9!_-]{8,120}$'),
        trilha text NOT NULL,
        nome text NOT NULL,
        pasta boolean NOT NULL,
        em timestamptz NOT NULL DEFAULT now(),
        CHECK ((de IS NULL) = (para IS NULL)),
        UNIQUE NULLS NOT DISTINCT (de, para, item)
      );
      CREATE INDEX nuvem_envio_para_idx ON %1$I.nuvem_envio (para);
      CREATE TABLE %1$I.nuvem_mudanca (
        id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        oid uuid REFERENCES %1$I.professor_conta(oid),
        por uuid NOT NULL,
        quem text NOT NULL,
        robo boolean NOT NULL DEFAULT false,
        tipo text NOT NULL,
        nome text NOT NULL,
        antes text,
        em timestamptz NOT NULL DEFAULT now()
      );
      CREATE INDEX nuvem_mudanca_oid_idx ON %1$I.nuvem_mudanca (oid, id DESC);
    $sql$, escola);
    FOREACH t IN ARRAY ARRAY['nuvem_professor', 'nuvem_lixeira', 'nuvem_envio', 'nuvem_mudanca'] LOOP
      EXECUTE format('ALTER TABLE %I.%I ENABLE ROW LEVEL SECURITY', escola, t);
      EXECUTE format('CREATE POLICY gradebook_app_backend_v1 ON %I.%I FOR ALL TO gradebook_app USING (true) WITH CHECK (true)', escola, t);
      EXECUTE format('REVOKE ALL ON %I.%I FROM PUBLIC', escola, t);
      -- What was done is not written again.
      EXECUTE format('GRANT SELECT, INSERT, %sDELETE ON %I.%I TO gradebook_app',
        CASE t WHEN 'nuvem_mudanca' THEN '' ELSE 'UPDATE, ' END, escola, t);
    END LOOP;
    EXECUTE format('GRANT USAGE, SELECT ON SEQUENCE %I.nuvem_mudanca_id_seq TO gradebook_app', escola);
  END LOOP;
END
$$;

-- As in 0047, and without what is of the Nuvem.
CREATE OR REPLACE FUNCTION ano_teste.copiar_tabela_v1(qual ano_teste.tabela_v1) RETURNS void LANGUAGE plpgsql
SET search_path = pg_catalog AS $$
DECLARE origem text := format('%I.%I', qual.esquema, qual.nome); destino text := format('%I.%I', 'teste_'||qual.esquema, qual.nome);
  colunas text; item record;
BEGIN
  IF origem NOT IN ('student_portal.session','student_portal.auth_challenge','student_portal.live_event_outbox_v1',
    'gradebook.assistente_pedido','gradebook.assistente_uso','gradebook.nuvem_professor','gradebook.nuvem_lixeira',
    'gradebook.nuvem_envio','gradebook.nuvem_mudanca') THEN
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
COMMIT;
