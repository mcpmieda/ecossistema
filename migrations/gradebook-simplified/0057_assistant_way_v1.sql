-- Who understands what a teacher writes or says to the robot of the portal, chosen in the Painel dos Professores
-- (BN-DEC-226): only Claude (`so-ia`), which is how it starts, or first the page, which costs nothing, and Claude for
-- the rest (`gratis-ia`), as it was until now.
-- The school year of test (0047), when there is one, takes the same column, with nothing else of it touched. The table
-- is granted whole to gradebook_app in both, and so is the column.
-- Additive. Apply BEFORE the deploy, after 0056: the portal and the Painel read it.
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
    CONTINUE WHEN to_regclass(format('%I.painel_professores', esquema)) IS NULL;
    EXECUTE format('ALTER TABLE %I.painel_professores ADD COLUMN assistente_caminho text NOT NULL DEFAULT ''so-ia'' '
      'CHECK (assistente_caminho IN (''so-ia'', ''gratis-ia''))', esquema);
  END LOOP;
END
$$;
COMMIT;
