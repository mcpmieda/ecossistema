-- Reprovado pelo regimento (owner decision of 09/12/2026, PR #1641). Each year keeps how many
-- trimester recoveries fail a student (0: no such rule), 18 today, edited in the Banco's settings.
-- The calculation counts the regimento itself, so the Conselho stops recording R/R (code 5): its
-- records go and the code is no longer accepted. Apply before the code that reads the column is
-- published only if convenient: that code reads it with a default of 0 while it is missing.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
ALTER TABLE gradebook.ano_letivo
  ADD COLUMN max_recuperacoes_regimento smallint NOT NULL DEFAULT 0,
  ADD CONSTRAINT ano_letivo_max_recuperacoes_regimento_ck
    CHECK (max_recuperacoes_regimento BETWEEN 0 AND 999);
UPDATE gradebook.ano_letivo SET max_recuperacoes_regimento = 18 WHERE max_recuperacoes_regimento = 0;
DELETE FROM gradebook.conselho_decisao WHERE decisao = 5;
ALTER TABLE gradebook.conselho_decisao DROP CONSTRAINT conselho_decisao_codigo_ck;
ALTER TABLE gradebook.conselho_decisao
  ADD CONSTRAINT conselho_decisao_codigo_ck CHECK ((decisao = ANY (ARRAY[1, 2, 3, 4])));
COMMIT;
