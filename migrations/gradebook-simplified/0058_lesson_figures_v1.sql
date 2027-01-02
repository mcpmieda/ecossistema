-- How many times each person looked for a figure on the internet, on each day (BN-DEC-234): the service gives the school
-- so many searches a month for nothing, and the count keeps it there. What was looked for is not kept anywhere.
-- The school year of test (0047), when there is one, takes the same column, with nothing else of it touched: its searches
-- are counted in the school's own table, as what Claude costs is.
-- Additive. Apply BEFORE the deploy, after 0057.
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
    CONTINUE WHEN to_regclass(format('%I.assistente_uso', esquema)) IS NULL;
    EXECUTE format('ALTER TABLE %I.assistente_uso ADD COLUMN figuras integer NOT NULL DEFAULT 0 CHECK (figuras >= 0)', esquema);
  END LOOP;
END
$$;
COMMIT;
