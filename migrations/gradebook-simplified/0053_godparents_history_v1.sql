-- Who was chosen as godparents of a class stays in its history (BN-DEC-196), as what changes in it already does
-- (`turma_mudanca`, 0039): `padrinho`, with the names there were and the ones there are.
-- The school year of test (0047), when there is one, takes it too.
-- Only widens what is accepted. Apply BEFORE the deploy, after 0049.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

DO $$
DECLARE esquema text;
BEGIN
  FOREACH esquema IN ARRAY ARRAY['gradebook', 'teste_gradebook'] LOOP
    CONTINUE WHEN to_regclass(format('%I.turma_mudanca', esquema)) IS NULL;
    EXECUTE format('ALTER TABLE %I.turma_mudanca DROP CONSTRAINT turma_mudanca_tipo_check, '
      'ADD CONSTRAINT turma_mudanca_tipo_check CHECK (tipo IN '
      '(''atividade'', ''avaliacoes'', ''prazo'', ''saida'', ''mapa'', ''sala'', ''padrinho''))', esquema);
  END LOOP;
END
$$;
COMMIT;
