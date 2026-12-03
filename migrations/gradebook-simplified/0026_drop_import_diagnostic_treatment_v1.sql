-- Audit finding ENX-001 (owner decision D19 of 29/11/2026). gradebook.importacao_diagnostico_tratamento
-- (0006, #674) kept the Auditoria's "Reconhecer"/"Adicionar anotação" trail. BN-DEC-046 removed both
-- buttons and the route, service and contract went with this change, so nothing reads or writes the
-- table any more. Its identity sequence, keys and indexes go with it. Earlier migrations that mention it
-- stay as applied history. Apply after the code that no longer deletes, counts, locks or resets it.
-- Aborts without changing anything if it holds a row.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM gradebook.importacao_diagnostico_tratamento) THEN
    RAISE EXCEPTION 'treatment-not-empty';
  END IF;
END $$;

DROP TABLE gradebook.importacao_diagnostico_tratamento;

COMMIT;
