-- The godparents of a class (BN-DEC-196): up to three of its teachers, by their account, and only they arrange the
-- class's Mapa de Sala (`mapa_sala`). Three places a class, each of one teacher: a fourth has nowhere to go.
-- Without one, nobody arranges it. That they still teach the class is asked by the application at each change.
-- The school year of test (0047), when there is one, gets the same table, as empty.
-- Additive. Apply BEFORE the deploy, after 0047.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

DO $$
DECLARE esquema text;
BEGIN
  -- A copy being made counts its tables from the start: one more in the middle would leave another out.
  IF EXISTS (SELECT 1 FROM ano_teste.estado WHERE feitos < passos) THEN
    RAISE EXCEPTION 'ano-teste-em-andamento';
  END IF;
  FOREACH esquema IN ARRAY ARRAY['gradebook', 'teste_gradebook'] LOOP
    CONTINUE WHEN to_regnamespace(esquema) IS NULL;
    EXECUTE format('CREATE TABLE %1$I.padrinho ('
      'turma_id integer NOT NULL REFERENCES %1$I.turma(id) ON DELETE CASCADE, '
      'vaga smallint NOT NULL CHECK (vaga BETWEEN 1 AND 3), '
      'oid uuid NOT NULL REFERENCES %1$I.professor_conta(oid) ON DELETE CASCADE, '
      'por uuid NOT NULL, '
      'em timestamptz NOT NULL DEFAULT now(), '
      'PRIMARY KEY (turma_id, vaga), '
      'UNIQUE (turma_id, oid))', esquema);
    EXECUTE format('CREATE INDEX padrinho_oid_idx ON %I.padrinho (oid)', esquema);
    EXECUTE format('ALTER TABLE %I.padrinho ENABLE ROW LEVEL SECURITY', esquema);
    EXECUTE format('CREATE POLICY gradebook_app_backend_v1 ON %I.padrinho FOR ALL TO gradebook_app USING (true) WITH CHECK (true)', esquema);
    EXECUTE format('REVOKE ALL ON %I.padrinho FROM PUBLIC', esquema);
    EXECUTE format('GRANT SELECT, INSERT, DELETE ON %I.padrinho TO gradebook_app', esquema);
  END LOOP;
END
$$;
COMMIT;
