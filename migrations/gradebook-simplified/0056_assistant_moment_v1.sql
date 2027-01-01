-- What there was around each request to the robot of the teachers' portal (BN-DEC-210): the page in sight, why the page
-- did not understand it by itself, how it was said, from what device and what the teacher did next (`retrato`, one
-- document with its version, of up to 4 KB), and since when the school takes it as solved (`resolvido_em`). They are
-- of the same line as the request, and go with it after the same 90 days (0043).
-- The school year of test (0047), when there is one, takes them too.
-- Additive. Apply BEFORE the deploy, after 0055: the portal writes the one and the Painel reads both.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

DO $$
DECLARE esquema text;
BEGIN
  -- A copy being made still takes its rules from the school: one that is there already would stop it.
  IF EXISTS (SELECT 1 FROM ano_teste.estado WHERE feitos < passos) THEN
    RAISE EXCEPTION 'ano-teste-em-andamento';
  END IF;
  FOREACH esquema IN ARRAY ARRAY['gradebook', 'teste_gradebook'] LOOP
    CONTINUE WHEN to_regclass(format('%I.assistente_pedido', esquema)) IS NULL;
    EXECUTE format('ALTER TABLE %I.assistente_pedido '
      'ADD COLUMN retrato jsonb CHECK (jsonb_typeof(retrato) = ''object'' AND octet_length(retrato::text) <= 4096), '
      'ADD COLUMN resolvido_em timestamptz', esquema);
    EXECUTE format('GRANT UPDATE (retrato, resolvido_em) ON %I.assistente_pedido TO gradebook_app', esquema);
  END LOOP;
END
$$;
COMMIT;
