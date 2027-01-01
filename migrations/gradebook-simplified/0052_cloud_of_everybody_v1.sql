-- The folders the school shows to every teacher also take what they put there (BN-DEC-195):
-- - `nuvem_de_todos`: who put each thing in one of those folders by the portal. Only they give it another name, move it
--   or delete it there; what is not here is of nobody in the portal, and is only seen and copied.
-- - `nuvem_lixeira.inicio`: where the way back (`de`) begins, as in the address of the page: the teacher's own folder
--   ('minha') or the `nuvem_envio` of the one of everybody.
-- - `nuvem_indice` and `nuvem_leitura` (0051): a new reading of the whole OneDrive goes on beside what is known, which
--   holds until it ends. `vista`: this reading saw it; `perguntar`: with whom it is shared is to be asked again.
-- The Nuvem is the school's also in the test year (0047), which does not use these: a copy made from now on starts with
-- them empty, and without the index of the OneDrive (0051).
-- Additive. Apply BEFORE the deploy, after 0051.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

DO $$
BEGIN
  -- A copy being made counts its tables from the start: one more in the middle would leave another out.
  IF EXISTS (SELECT 1 FROM ano_teste.estado WHERE feitos < passos) THEN
    RAISE EXCEPTION 'ano-teste-em-andamento';
  END IF;
END
$$;

ALTER TABLE gradebook.nuvem_lixeira ADD COLUMN inicio text NOT NULL DEFAULT 'minha';
ALTER TABLE gradebook.nuvem_leitura ADD COLUMN relendo boolean NOT NULL DEFAULT false;
ALTER TABLE gradebook.nuvem_indice ADD COLUMN vista boolean NOT NULL DEFAULT true,
  ADD COLUMN perguntar boolean NOT NULL DEFAULT false;
UPDATE gradebook.nuvem_indice SET perguntar=true WHERE partilhada AND contas IS NULL;
DROP INDEX gradebook.nuvem_indice_espera_idx;
CREATE INDEX nuvem_indice_espera_idx ON gradebook.nuvem_indice (item) WHERE perguntar;
CREATE TABLE gradebook.nuvem_de_todos (
  item text PRIMARY KEY CHECK (item ~ '^[A-Za-z0-9!_-]{8,120}$'),
  oid uuid NOT NULL REFERENCES gradebook.professor_conta(oid),
  em timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX nuvem_de_todos_oid_idx ON gradebook.nuvem_de_todos (oid);
ALTER TABLE gradebook.nuvem_de_todos ENABLE ROW LEVEL SECURITY;
CREATE POLICY gradebook_app_backend_v1 ON gradebook.nuvem_de_todos FOR ALL TO gradebook_app USING (true) WITH CHECK (true);
REVOKE ALL ON gradebook.nuvem_de_todos FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON gradebook.nuvem_de_todos TO gradebook_app;

-- As in 0048, and without what came after it.
CREATE OR REPLACE FUNCTION ano_teste.copiar_tabela_v1(qual ano_teste.tabela_v1) RETURNS void LANGUAGE plpgsql
SET search_path = pg_catalog AS $$
DECLARE origem text := format('%I.%I', qual.esquema, qual.nome); destino text := format('%I.%I', 'teste_'||qual.esquema, qual.nome);
  colunas text; item record;
BEGIN
  IF origem NOT IN ('student_portal.session','student_portal.auth_challenge','student_portal.live_event_outbox_v1',
    'gradebook.assistente_pedido','gradebook.assistente_uso','gradebook.nuvem_professor','gradebook.nuvem_lixeira',
    'gradebook.nuvem_envio','gradebook.nuvem_mudanca','gradebook.nuvem_de_todos','gradebook.nuvem_indice',
    'gradebook.nuvem_leitura') THEN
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
