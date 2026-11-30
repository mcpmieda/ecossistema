-- Audit findings BD-005 and BD-006 (owner decision D19 of 29/11/2026).
-- 1) gradebook.nota_historico and gradebook.instrumento_historico, empty since #863 and closed to writes
--    (BN-DEC-039, which left their physical removal to a separate migration). Their keys, foreign keys
--    and the two indexes of student-portal 0010 go with them.
-- 2) Three indexes of gradebook.student_source_observation_v1 that no query can use: the identity lookup
--    enters by name_key (reconciliation_observation_name_v1), INEP, birth date and filiation are residual
--    filters, and nothing filters by enrollment_hash.
-- Runs after the student-portal lineage, which still indexes nota_historico (0010). Apply after the code
-- that no longer counts, locks or deletes the two histories. Aborts without changing anything if either
-- holds a row.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM gradebook.nota_historico)
     OR EXISTS (SELECT 1 FROM gradebook.instrumento_historico) THEN
    RAISE EXCEPTION 'granular-history-not-empty';
  END IF;
END $$;

DROP TABLE gradebook.nota_historico, gradebook.instrumento_historico;
DROP INDEX gradebook.reconciliation_observation_hash_v1,
  gradebook.reconciliation_observation_person_v1,
  gradebook.reconciliation_observation_inep_birth_v1;

COMMIT;
