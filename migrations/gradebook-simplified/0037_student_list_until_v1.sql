-- Until which day the Coletor reads the year's student list (BN-DEC-146), chosen in Configurações >
-- Ano letivo. Null: the default, 31 December of the year; so every year opened starts with its own.
-- Applied BEFORE the deploy: the Coletor's status and that screen read the column. No data changes.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
ALTER TABLE gradebook.ano_letivo
  ADD COLUMN lista_alunos_ate date,
  ADD CONSTRAINT ano_letivo_lista_alunos_ate_ck
    CHECK (extract(year FROM lista_alunos_ate) BETWEEN ano AND ano + 1);
COMMIT;
