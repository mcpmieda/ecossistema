-- The grades typed by the teachers in their own portal, straight into the tables every screen already
-- reads: `oferta`, `instrumento`, `nota` and `fechamento` (owner decisions of 29/12/2026, #1796,
-- stage 5).
-- - `nota_mudanca`: who changed each grade, when, and what it was: null for a blank one, 'NF' for "Não
--   fez", or the thousandths. `slot` 0 is a trimester's final recovery ('NC': the student missed it).
--   What a workbook changed keeps no such line (BN-DEC-039).
-- - `mapa_sala`: who sits where in a class, from the front row, by the door; null on an empty seat. A
--   class has one map, whatever the subject.
-- - `professor_conta.foto`: the picture the person has in the Microsoft account, kept here; `foto_em`
--   is when it was last asked for, also when there is none. `lembretes`: the teacher's own notes.
-- - The portal shows each lesson at its time: the bells the school marked in the Painel do Aluno.
-- - The approval of a Conselho no longer stands by itself when a grade changed after the vote
--   (BN-DEC-100), and a grade now changes here too. Same columns as in 0035.
-- Additive. Apply BEFORE the deploy, after 0038.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

CREATE TABLE gradebook.nota_mudanca (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  oferta_id integer NOT NULL REFERENCES gradebook.oferta(id) ON DELETE CASCADE,
  aluno_id integer NOT NULL REFERENCES gradebook.aluno(id) ON DELETE CASCADE,
  trimestre smallint NOT NULL CHECK (trimestre BETWEEN 1 AND 3),
  slot smallint NOT NULL CHECK (slot BETWEEN 0 AND 20),
  descricao text,
  antes text CHECK (antes ~ '^([0-9]{1,7}|NF|NC)$'),
  depois text CHECK (depois ~ '^([0-9]{1,7}|NF|NC)$'),
  por uuid NOT NULL,
  nome text NOT NULL CHECK (btrim(nome) <> ''),
  em timestamptz NOT NULL DEFAULT now(),
  CHECK (antes IS DISTINCT FROM depois)
);
CREATE INDEX nota_mudanca_oferta_idx ON gradebook.nota_mudanca (oferta_id, id);
CREATE INDEX nota_mudanca_aluno_idx ON gradebook.nota_mudanca (aluno_id, em);
CREATE TABLE gradebook.mapa_sala (
  turma_id integer PRIMARY KEY REFERENCES gradebook.turma(id) ON DELETE CASCADE,
  lugares jsonb NOT NULL CHECK (jsonb_typeof(lugares) = 'array' AND jsonb_array_length(lugares) <= 80),
  por uuid NOT NULL,
  em timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE gradebook.professor_conta
  ADD COLUMN foto bytea CHECK (octet_length(foto) <= 262144),
  ADD COLUMN foto_em timestamptz,
  ADD COLUMN lembretes jsonb NOT NULL DEFAULT '[]' CHECK (jsonb_typeof(lembretes) = 'array');

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['nota_mudanca', 'mapa_sala'] LOOP
    EXECUTE format('ALTER TABLE gradebook.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY gradebook_app_backend_v1 ON gradebook.%I FOR ALL TO gradebook_app USING (true) WITH CHECK (true)', t);
    EXECUTE format('REVOKE ALL ON gradebook.%I FROM PUBLIC', t);
  END LOOP;
END
$$;
-- Nobody rewrites what was changed.
GRANT SELECT, INSERT, DELETE ON gradebook.nota_mudanca TO gradebook_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON gradebook.mapa_sala TO gradebook_app;

GRANT SELECT ON student_portal.school_bells_v1 TO gradebook_app;
CREATE POLICY gradebook_app_read_v1 ON student_portal.school_bells_v1
  FOR SELECT TO gradebook_app USING (true);

CREATE OR REPLACE VIEW gradebook.previous_council_v1 AS
SELECT a.id AS student_id, COALESCE(a.conselho_anterior, before.approved) AS approved
FROM gradebook.aluno a
LEFT JOIN LATERAL (
  SELECT CASE
    WHEN d.decisao IS DISTINCT FROM 1 OR NOT (v.situacao IS NULL OR v.situacao = 7) THEN false
    WHEN NOT EXISTS (
      SELECT 1 FROM gradebook.fechamento_historico h
      JOIN gradebook.importacao i ON i.id = h.importacao_id
      WHERE h.aluno_id = p.id AND h.campo <> 7 AND i.criado_em > d.registrado_em
    ) AND NOT EXISTS (
      SELECT 1 FROM gradebook.nota_mudanca m WHERE m.aluno_id = p.id AND m.em > d.registrado_em
    ) THEN true
  END AS approved
  FROM gradebook.aluno p
  JOIN gradebook.vinculo v ON v.aluno_id = p.id AND v.situacao IS DISTINCT FROM 6
  LEFT JOIN gradebook.conselho_decisao d ON d.aluno_id = p.id
  WHERE a.ano >= 2027 AND p.student_uid = a.student_uid AND p.ano = a.ano - 1
    AND v.situacao IS DISTINCT FROM 4
) before ON true;
COMMIT;
