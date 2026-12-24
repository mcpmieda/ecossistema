-- "Não reprova" (1, what the Relação calls ESPECIAL) and Assistido (2), marked by the school on the
-- student (BN-DEC-139). Up to 2026 the Relação says it; the Smecel list of the later years does not.
-- The class roll goes on having it in `vinculo.situacao`, where everything reads it. Here it survives
-- what writes the roll again: a new list, a change of class, who leaves the school and comes back.
-- `_por` and `_em`: who marked and when; both null in a mark that came from the year before.
-- No data is changed. Apply before the code that reads and writes these columns.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
ALTER TABLE gradebook.aluno
  ADD COLUMN marca_escola smallint CHECK (marca_escola IN (1, 2)),
  ADD COLUMN marca_escola_por uuid,
  ADD COLUMN marca_escola_em timestamptz,
  ADD CONSTRAINT aluno_marca_escola_ck CHECK ((marca_escola_por IS NULL) = (marca_escola_em IS NULL)
    AND (marca_escola IS NOT NULL OR marca_escola_por IS NULL));
COMMIT;
